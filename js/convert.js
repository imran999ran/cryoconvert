// Conversion, number reading and number formatting. No page code in here.
import { CAT, CATEGORIES, unitOf, toBase, fromBase } from './units.js';
import { FLUIDS, kgPerUnit } from './fluids.js';

/** Returns { value } or { error }. */
export function convert(catId, fromId, toId, x, ctx, gasId) {
  const cat = CAT[catId], a = unitOf(catId, fromId), b = unitOf(catId, toId);
  if (!cat || !a || !b || !Number.isFinite(x)) return { error: 'Enter a number.' };
  if (cat.gas) {
    const v = x * kgPerUnit(a, gasId, ctx) / kgPerUnit(b, gasId, ctx);
    return Number.isFinite(v) ? { value: a === b ? x : v } : { error: 'Check the reference conditions below.' };
  }
  const base = toBase(a, x, ctx);
  // Small allowance so that exactly 0 K or full vacuum is not rejected by rounding.
  if (catId === 'temperature' && base < -1e-9) return { error: 'Below absolute zero.' };
  if (catId === 'pressure' && base < -1e-6 * ctx.atm) return { error: 'Below full vacuum.' };
  const value = a === b ? x : fromBase(b, base, ctx);
  return Number.isFinite(value) ? { value } : { error: 'Number is too large.' };
}

/** Every conversion is a straight line, to = m * from + c. Used by the dual scale. */
export function line(catId, fromId, toId, ctx, gasId) {
  const cat = CAT[catId], a = unitOf(catId, fromId), b = unitOf(catId, toId);
  if (cat.gas) return { m: kgPerUnit(a, gasId, ctx) / kgPerUnit(b, gasId, ctx), c: 0 };
  return { m: a.k / b.k, c: fromBase(b, toBase(a, 0, ctx), ctx) };
}

const localeComma = (() => {
  try { return (1.5).toLocaleString().includes(','); } catch { return false; }
})();

/** Reads typed text. Accepts 1,234.5  1 234.5  -3  1.2e-4. Returns NaN if unclear. */
export function parseNumber(text, comma = localeComma) {
  let s = String(text).trim().replace(/[−–]/g, '-').replace(/(\d)[\s\u00a0\u202f](?=\d)/g, '$1');
  if (comma) {
    // Comma is the decimal mark. A period is only grouping when a comma also appears.
    if (s.includes(',')) s = s.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  } else if (s.includes(',')) {
    if (!/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?(e[+-]?\d+)?$/i.test(s)) return NaN;
    s = s.replace(/,/g, '');
  }
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s) ? Number(s) : NaN;
}

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

/** Rounds to `sig` significant figures. plain = no grouping, for copying. */
export function format(x, sig = 5, { plain = false, comma = localeComma } = {}) {
  if (!Number.isFinite(x)) return '—';
  if (x === 0) return '0';
  const e = x.toExponential(sig - 1);
  const [m, exp] = e.split('e');
  const p = Number(exp), neg = m.startsWith('-') ? '−' : '';
  const trim = s => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);
  if (p >= 9 || p < -4) {
    if (plain) return trim(m) + 'e' + p;
    return neg + trim(m.replace('-', '')) + ' × 10' + String(p).replace(/./g, c => SUP[c]);
  }
  let s = trim(Number(e).toFixed(Math.max(0, sig - 1 - p)));
  if (plain) return s;
  s = s.replace('-', '');
  const [i, d] = s.split('.');
  // Space grouping where a comma would look like a decimal mark.
  const g = i.length > 3 ? i.replace(/\B(?=(\d{3})+$)/g, comma ? '\u202f' : ',') : i;
  return neg + g + (d ? '.' + d : '');
}

// ---------- Search ----------
const norm = s => s.toLowerCase().replace(/[²]/g, '2').replace(/[³]/g, '3').replace(/₂/g, '2')
  .replace(/µ|μ/g, 'u').replace(/°/g, '').replace(/[·*]/g, '-').replace(/[()]/g, '').replace(/\s+/g, ' ').trim();

function unitKeys(un) {
  // Multi-word entries are matched word by word and as a whole phrase.
  return { exact: [norm(un.sym), norm(un.name), un.id.toLowerCase(), ...norm(un.words).split(' '), norm(un.words)] };
}
const INDEX = CATEGORIES.flatMap(cat => cat.units.map(un => ({ cat, un, keys: unitKeys(un) })));

function scoreUnit(item, q) {
  if (norm(item.un.sym) === q) return 100;
  if (item.keys.exact.includes(q)) return 90;
  if (norm(item.un.name).split(' ').includes(q)) return 70;
  if (norm(item.un.name).startsWith(q)) return 60;
  if (q.length > 1 && item.keys.exact.some(k => k.startsWith(q))) return 50;
  if (q.length > 2 && item.keys.exact.some(k => k.includes(q))) return 30;
  return 0;
}

/**
 * Finds conversions for text such as "psig to barg", "25 lb in kg",
 * "nitrogen gal to scf" or "viscosity".
 * Returns [{ cat, from, to, gas, value }], best first.
 */
export function search(text) {
  let q = norm(text), gas = null, value = null;
  if (!q) return [];
  const num = q.match(/^(-?[\d.,]+(?:e[+-]?\d+)?)\s*(?=\S)/);
  if (num) {
    const v = parseNumber(num[1]);
    if (Number.isFinite(v)) { value = v; q = q.slice(num[0].length).trim(); }
  }
  for (const f of Object.values(FLUIDS)) {
    const words = [norm(f.name), ...f.words.split(' ').filter(w => w !== 'carbon' && w !== 'dioxide')];
    const hit = words.find(w => new RegExp('(^| )' + w + '( |$)').test(q));
    if (hit) { gas = f.id; q = q.replace(new RegExp('(^| )' + hit + '(?= |$)'), ' ').replace(/\s+/g, ' ').trim(); break; }
  }
  const make = (cat, from, to, s) => ({ cat: cat.id, from, to, gas: cat.gas ? gas : null, value, score: s });
  const out = [];
  let parts = q.split(/\s*(?:->|→|=|\bto\b|\binto\b)\s*/);
  if (parts.length !== 2) parts = q.split(/\s+(?:in|as)\s+/);
  if (parts.length === 2 && parts[0] && parts[1]) {
    for (const cat of CATEGORIES) {
      if (gas && !cat.gas) continue;
      const items = INDEX.filter(i => i.cat === cat);
      const best = (qq, not) => items.map(i => [i.un.id, scoreUnit(i, qq)])
        .filter(r => r[1] && r[0] !== not).sort((a, b) => b[1] - a[1])[0];
      const a = best(parts[0]);
      const b = a && best(parts[1], a[0]);
      if (a && b) out.push(make(cat, a[0], b[0], Math.min(a[1], b[1]) + (a[1] + b[1]) / 1000));
    }
    const top = Math.max(0, ...out.map(r => r.score));
    out.splice(0, out.length, ...out.filter(r => r.score > 0.65 * top));
  } else {
    for (const cat of CATEGORIES) {
      if (gas && !cat.gas) continue;
      const nm = norm(cat.name);
      const nameHit = !q || nm === q ? 120 : nm.startsWith(q) ? 95 : q.length > 2 && nm.includes(q) ? 80 : 0;
      if (nameHit) { out.push(make(cat, null, null, nameHit)); continue; }
      const u = INDEX.filter(i => i.cat === cat).map(i => [i.un.id, scoreUnit(i, q)])
        .sort((a, b) => b[1] - a[1])[0];
      if (u[1]) {
        const [p0, p1] = cat.pair;
        out.push(make(cat, u[0], u[0] === p1 ? p0 : p1, u[1]));
      }
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 8);
}
