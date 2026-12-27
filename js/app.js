import { CATEGORIES, CAT, unitOf } from './units.js';
import { FLUIDS, gasDensity, saturatedLiquid } from './fluids.js';
import { convert, format, parseNumber, search, line } from './convert.js';
import * as S from './state.js';
import { aboutPage } from './about.js';

const { state } = S;
const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = x => format(x, state.sig);
const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v15m-4-4 4 4 4-4M16 20V5m-4 4 4-4 4 4"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';

// ---------- Small helpers ----------
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 1800);
}
function applyTheme() {
  if (state.theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = state.theme;
}
const link = p => `#/c/${p.c}/${p.f}/${p.t}${CAT[p.c].gas ? '/' + p.g : ''}`;
const same = (a, b) => a.c === b.c && a.f === b.f && a.t === b.t && (!CAT[a.c].gas || a.g === b.g);
const symOf = (c, id) => unitOf(c, id).sym;
const pairText = p => `${CAT[p.c].gas ? FLUIDS[p.g].sym + ' ' : ''}${symOf(p.c, p.f)} to ${symOf(p.c, p.t)}`;

// Last number typed in each category, for this visit only.
const START = { pressure: '100', temperature: '70', dtemperature: '10', gas: '100' };
const typed = {};

// ---------- Home ----------
function homePage() {
  view.innerHTML = `
    <h1>CryoConvert</h1>
    <input class="search" id="q" type="search" placeholder="Try psig to barg, or LIN gal to SCF" aria-label="Search units and conversions" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search">
    <div id="hits" aria-live="polite"></div>
    <div id="homebody"></div>`;
  drawHome();
  const box = $('#q');
  box.addEventListener('input', drawHits);
  box.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const a = $('#hits a'); if (a) a.click(); else box.blur(); }
  });
}
function drawHits() {
  const text = $('#q').value, hits = search(text);
  $('#homebody').hidden = !!text.trim();
  $('#hits').innerHTML = !text.trim() ? '' : !hits.length
    ? '<p class="note">No unit matches that. Try a symbol such as <b>kPa</b>, or a quantity such as <b>viscosity</b>.</p>'
    : `<ul class="list note">${hits.map(h => {
      const c = CAT[h.cat], p = { c: h.cat, f: h.from || (state.pairs[h.cat] || c.pair)[0], t: h.to || (state.pairs[h.cat] || c.pair)[1], g: h.gas || state.gas };
      let right = c.name;
      if (h.value !== null) {
        const r = convert(p.c, p.f, p.t, h.value, S.context(), p.g);
        right = 'value' in r ? `${fmt(r.value)} ${symOf(p.c, p.t)}` : r.error;
      }
      const left = h.from ? pairText(p) : c.name;
      return `<li><a class="row" href="${link(p)}" data-v="${h.value ?? ''}" data-c="${p.c}"><span class="pairtext">${esc(left)}</span><span>${esc(h.from ? right : pairText(p))}</span></a></li>`;
    }).join('')}</ul>`;
}
function drawHome() {
  const ctx = S.context();
  const group = (g, title) => `<h2>${title}</h2><ul class="list">${CATEGORIES.filter(c => c.group === g).map(c =>
    `<li><a class="row" href="${link(lastPair(c.id))}"><b>${c.name}</b><span>${esc(c.pair.map(u => unitOf(c.id, u).sym).join(', '))}</span></a></li>`).join('')}</ul>`;
  $('#homebody').innerHTML = installTip()
    + (state.fav.length ? `<h2>Favorites</h2><ul class="list">${state.fav.map(p =>
      `<li><a class="row" href="${link(p)}"><span class="pairtext">${esc(pairText(p))}</span><span>${CAT[p.c].name}</span></a></li>`).join('')}</ul>` : '')
    + (state.recent.length ? `<div class="head"><h2>Recent</h2><button class="textbtn" id="clear-recent" type="button">Clear</button></div><ul class="list">${state.recent.slice(0, 6).map(p => {
      const r = convert(p.c, p.f, p.t, p.v, ctx, p.g);
      return `<li><a class="row" href="${link(p)}" data-v="${p.v}" data-c="${p.c}"><span class="pairtext">${CAT[p.c].gas ? FLUIDS[p.g].sym + ' ' : ''}${esc(format(p.v, 10))} ${esc(symOf(p.c, p.f))} = ${'value' in r ? esc(fmt(r.value)) : '—'} ${esc(symOf(p.c, p.t))}</span></a></li>`;
    }).join('')}</ul>` : '')
    + group('cryo', 'Cryogenic') + group('mech', 'Mechanical')
    + (state.fav.length ? '' : '<p class="note">Tap the star on any conversion to keep it at the top of this page.</p>');
}
const lastPair = c => { const p = state.pairs[c] || CAT[c].pair; return { c, f: p[0], t: p[1], g: state.gas }; };

// ---------- Converter ----------
let cur = null, recentTimer = 0;

function converterPage(c, f, t, g) {
  const cat = CAT[c];
  cur = { c, f, t, g: cat.gas ? g : null };
  state.pairs[c] = [f, t];
  if (cat.gas) state.gas = g;
  S.save();
  const opts = sel => ['us', 'si'].map(sys => `<optgroup label="${sys === 'us' ? 'US customary' : 'SI and metric'}">${cat.units.filter(x => x.sys === sys).map(x =>
    `<option value="${x.id}"${x.id === sel ? ' selected' : ''}>${esc(x.sym)}, ${esc(x.name)}</option>`).join('')}</optgroup>`).join('');
  view.innerHTML = `
    <div class="top"><a class="icon" href="#/" aria-label="Back to all conversions">${BACK}</a><h1>${cat.name}</h1>
      <button class="icon star" id="star" type="button">${STAR}</button></div>
    ${cat.gas ? `<div class="gases" role="group" aria-label="Gas">${Object.values(FLUIDS).map(x => `<button type="button" data-gas="${x.id}" aria-label="${x.name}" aria-pressed="${x.id === g}">${x.sym}</button>`).join('')}</div>` : ''}
    <div class="dial">
      <div class="side">
        <div class="entry"><input id="x" aria-label="Value to convert" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-describedby="msg">
          ${cat.signed ? '<button class="small" id="sign" type="button" aria-label="Change sign">+/−</button>' : ''}</div>
        <div class="unitrow"><label for="from">From</label><select class="pick" id="from">${opts(f)}</select></div>
      </div>
      <div class="side">
        <div class="entry"><output id="y" for="x from to"></output><button class="small" id="copy" type="button">Copy</button></div>
        <div class="unitrow"><label for="to">To</label><select class="pick" id="to">${opts(t)}</select></div>
      </div>
      <button class="swap" id="swap" type="button">${SWAP}Swap units</button>
      <div class="scale" id="scale" aria-hidden="true"></div>
    </div>
    <p class="note" id="msg"></p>
    ${cat.note ? `<p class="note">${cat.note}</p>` : ''}
    <div id="basis"></div>
    <h2>In every unit</h2>
    <ul class="list all" id="all"></ul>`;
  const x = $('#x');
  x.value = typed[c] ?? START[c] ?? '1';
  x.addEventListener('focus', () => setTimeout(() => x.select(), 0));
  x.addEventListener('input', () => { typed[c] = x.value; drawResult(); queueRecent(); });
  x.addEventListener('keydown', e => { if (e.key === 'Enter') x.blur(); });
  $('#from').addEventListener('change', e => changePair(e.target.value, cur.t === e.target.value ? cur.f : cur.t));
  $('#to').addEventListener('change', e => changePair(cur.f === e.target.value ? cur.t : cur.f, e.target.value));
  $('#swap').addEventListener('click', () => changePair(cur.t, cur.f));
  $('#star').addEventListener('click', toggleStar);
  $('#sign')?.addEventListener('click', () => {
    x.value = /^\s*[-−]/.test(x.value) ? x.value.replace(/^\s*[-−]/, '') : '-' + x.value.trim();
    typed[c] = x.value; drawResult(); queueRecent();
  });
  $('#copy').addEventListener('click', copyResult);
  $('#all').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    changePair(cur.f === b.dataset.u ? cur.t : cur.f, b.dataset.u);
  });
  view.querySelectorAll('[data-gas]').forEach(b => b.addEventListener('click', () => {
    cur.g = state.gas = b.dataset.gas; S.save();
    view.querySelectorAll('[data-gas]').forEach(k => k.setAttribute('aria-pressed', k === b));
    replaceUrl(); drawBasis(); drawResult(); drawStar(); queueRecent();
  }));
  drawBasis(); drawResult(); drawStar();
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) x.focus();
}
const replaceUrl = () => history.replaceState(null, '', link(cur));

function changePair(f, t) {
  cur.f = f; cur.t = t; state.pairs[cur.c] = [f, t]; S.save();
  $('#from').value = f; $('#to').value = t;
  replaceUrl(); drawResult(); drawStar(); queueRecent();
}
function drawStar() {
  const on = state.fav.some(p => same(p, cur)), b = $('#star');
  b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites');
}
function toggleStar() {
  const i = state.fav.findIndex(p => same(p, cur));
  if (i >= 0) state.fav.splice(i, 1); else state.fav.push({ ...cur });
  S.save(); drawStar();
  toast(!S.storageWorks ? 'Your browser is blocking saved data' : i >= 0 ? 'Removed from favorites' : 'Added to favorites');
  if (i < 0) navigator.storage?.persist?.().catch(() => {});
}

let result = null;
function drawResult() {
  const ctx = S.context(), x = parseNumber($('#x').value), { c, f, t, g } = cur, cat = CAT[c];
  const blank = !$('#x').value.trim();
  const r = Number.isFinite(x) ? convert(c, f, t, x, ctx, g) : { error: blank ? '' : 'Enter a plain number, such as 1250.5' };
  result = 'value' in r ? r.value : null;
  const y = $('#y'), text = result === null ? (r.error || '—') : fmt(result);
  y.textContent = text;
  y.classList.toggle('err', result === null && !!r.error);
  y.classList.toggle('long', result !== null && text.length > 9);
  $('#copy').disabled = result === null;
  const L = line(c, f, t, ctx, g), a = unitOf(c, f), b = unitOf(c, t);
  $('#msg').textContent = a === b || !Number.isFinite(L.m) ? '' : (a.zero || b.zero || a.gauge || b.gauge)
    ? `${b.sym} = ${a.sym} × ${format(L.m, 7)}${Math.abs(L.c) < 1e-9 * Math.max(1, Math.abs(ctx.atm / b.k)) ? '' : (L.c < 0 ? ' − ' : ' + ') + format(Math.abs(L.c), 7)}`
    : `1 ${a.sym} = ${format(L.m, 7)} ${b.sym}`;
  $('#all').innerHTML = cat.units.map(un => {
    const v = Number.isFinite(x) ? convert(c, f, un.id, x, ctx, g) : {};
    return `<li><button type="button" data-u="${un.id}"${un.id === t ? ' aria-current="true"' : ''}><span class="un">${esc(un.sym)}<small>${esc(un.name)}</small></span><span class="val">${'value' in v ? esc(fmt(v.value)) : '—'}</span></button></li>`;
  }).join('');
  drawScale(Number.isFinite(x) && result !== null ? x : null, L, ctx);
}

// Two scales on one line, like a dual-unit pressure gauge.
function niceStep(span, n) {
  const raw = span / n, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}
function drawScale(x, L, ctx) {
  const box = $('#scale');
  if (x === null || !Number.isFinite(L.m) || L.m === 0) { box.innerHTML = ''; return; }
  const W = box.clientWidth || 340, H = 92, mid = 46, a = unitOf(cur.c, cur.f), b = unitOf(cur.c, cur.t);
  const offset = a.zero || b.zero || a.gauge || b.gauge;
  const half = Math.max(Math.abs(x) * 0.5, offset ? 10 * Math.min(1, 1 / Math.abs(L.m)) : 0) || 1;
  const lo = x - half, hi = x + half, px = v => (v - lo) / (hi - lo) * W;
  const n = Math.max(3, Math.min(8, Math.round(W / 95)));
  const floorA = cur.c === 'temperature' ? -(a.zero || 0) : cur.c === 'pressure' ? (a.gauge ? -ctx.atm / a.k : 0) : -Infinity;
  const floorB = L.m * floorA + L.c;
  let s = '';
  const draw = (from, to, pos, dir, floor) => {
    const step = niceStep(to - from, n), minor = step / 5;
    for (let i = Math.ceil(from / minor); i <= Math.floor(to / minor); i++) {
      const v = i * minor, X = pos(v), major = i % 5 === 0;
      if (v < floor - 1e-9 * Math.abs(floor)) continue;
      s += `<path class="tick" d="M${X.toFixed(1)} ${mid}v${dir * (major ? 14 : 7)}"/>`;
      if (major && X > 24 && X < W - 24) s += `<text x="${X.toFixed(1)}" y="${dir < 0 ? mid - 20 : mid + 31}">${esc(format(v, 4))}</text>`;
    }
  };
  draw(lo, hi, px, -1, floorA);
  draw(L.m * lo + L.c, L.m * hi + L.c, v => px((v - L.c) / L.m), 1, floorB);
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${s}<path class="axis" d="M0 ${mid}H${W}"/><path class="ptr" d="M${W / 2} ${mid - 17}V${mid + 17}"/></svg>`;
}

async function copyResult() {
  if (result === null) return;
  const text = format(result, state.sig, { plain: true });
  try { await navigator.clipboard.writeText(text); toast(`Copied ${text}`); }
  catch { getSelection().selectAllChildren($('#y')); toast('Press and hold the result to copy it'); }
}

function queueRecent() {
  clearTimeout(recentTimer); recentTimer = setTimeout(addRecent, 1500);
}
function addRecent() {
  clearTimeout(recentTimer); recentTimer = 0;
  if (!cur || !$('#x') || result === null) return;
  const v = parseNumber($('#x').value), item = { ...cur, v };
  // Replace the entry while a number is still being typed (12, then 125).
  const top = state.recent[0];
  if (top && same(top, item) && (String(v).startsWith(String(top.v)) || String(top.v).startsWith(String(v)))) state.recent.shift();
  state.recent = [item, ...state.recent.filter(p => !(same(p, item) && p.v === v))].slice(0, 15);
  S.save();
}
const flushRecent = () => { if (recentTimer) addRecent(); };

// ---------- Conditions shown with the result ----------
const zeroish = x => (Math.abs(x) < 0.005 ? 0 : x); // 1 atm and 14.696 psia differ by a hair
const pBoth = Pa => `${fmt(Pa / unitOf('pressure', 'psia').k)} psia (${fmt(zeroish((Pa - S.atmPa()) / unitOf('pressure', 'psig').k))} psig, ${fmt(Pa / 1e5)} bara)`;
const tBoth = K => `${format(K * 1.8 - 459.67, Math.min(state.sig, 6))} °F (${format(K - 273.15, Math.min(state.sig, 6))} °C)`;
const qText = key => { const v = S.getQty(key); return `${format(v.v, 7)} ${symOf(S.qtyCat(key), v.u)}`; };
const flag = keys => (keys.every(S.isDefault) ? '' : ' <span class="badge">Changed from default</span>');
const lbft3 = d => fmt(d / unitOf('density', 'lb_ft3').k), lbgal = d => fmt(d / unitOf('density', 'lb_gal').k);

function drawBasis() {
  const box = $('#basis'), cat = CAT[cur.c];
  if (cat.atm) {
    const was = $('details', box)?.open;
    box.innerHTML = `<h2>Atmospheric pressure used</h2><div class="basis"><div id="facts"></div>
      <details${was ? ' open' : ''}><summary>Change atmospheric pressure</summary>${field('atm', 'Atmospheric pressure')}</details></div>`;
    drawFacts(); bindFields(box, refresh);
  } else if (cat.gas) {
    const was = $('details', box)?.open, L = 'liq.' + cur.g, name = FLUIDS[cur.g].name.toLowerCase();
    box.innerHTML = `<h2>Conditions and densities used</h2><div class="basis"><div id="facts"></div>
      <details${was ? ' open' : ''}><summary>Change conditions</summary>
      ${field(L, `Liquid ${name} saturation pressure`)}
      ${field('scfT', 'SCF temperature')}${field('scfP', 'SCF pressure')}${field('nm3T', 'Nm³ temperature')}${field('nm3P', 'Nm³ pressure')}
      ${modelPicker()}
      <button class="wide" type="button" id="ref-reset">Use default conditions for ${name}</button></details></div>`;
    drawFacts(); bindFields(box, refresh); bindModel(box, refresh);
    $('#ref-reset').addEventListener('click', () => {
      S.resetReference([L, 'scfT', 'scfP', 'nm3T', 'nm3P', 'gasModel']); drawBasis(); drawResult();
    });
  }
}
const refresh = () => { drawFacts(); drawResult(); };
function drawFacts() {
  const f = $('#facts'), ctx = S.context();
  if (CAT[cur.c].atm) {
    f.innerHTML = `<span class="dens">${qText('atm')}${flag(['atm'])}</span><span class="soft">0 psig and 0 barg equal this pressure.</span>`;
    return;
  }
  const id = cur.g, fl = FLUIDS[id], sat = saturatedLiquid(id, ctx.liq[id]);
  const gas = r => gasDensity(id, r.T, r.P, ctx.gasModel);
  const s = gas(ctx.scf), n = gas(ctx.nm3), P = ctx.liq[id];
  f.innerHTML = `<div><b>SCF</b> at ${qText('scfT')} and ${qText('scfP')}${flag(['scfT', 'scfP'])}
      <span class="dens">${lbft3(s)} lb/ft³ (${fmt(s)} kg/m³)</span></div>
    <div><b>Nm³</b> at ${qText('nm3T')} and ${qText('nm3P')}${flag(['nm3T', 'nm3P'])}
      <span class="dens">${fmt(n)} kg/m³ (${lbft3(n)} lb/ft³)</span></div>
    <div><b>Liquid ${fl.sym}</b>, saturated at ${pBoth(P)}${flag(['liq.' + id])}
      ${sat.error ? `<span class="dens err">${rangeText('liq.' + id)}</span>` : `<span class="dens">${lbgal(sat.rho)} lb/gal (${fmt(sat.rho)} kg/m³)</span>at ${tBoth(sat.T)}`}
      ${fl.liquidNote ? `<div class="soft">${fl.liquidNote}</div>` : ''}${id === 'CO2' ? '<div class="soft">CO₂ has no liquid state at atmospheric pressure.</div>' : ''}</div>
    <div>${ctx.gasModel === 'real' ? '<b>Real gas</b> density, includes compressibility' : '<b>Ideal gas</b> density <span class="badge">Changed from default</span>'}</div>`;
}

// ---------- Editable conditions (shared by the converter and Settings) ----------
function field(key, label) {
  const v = S.getQty(key), id = 'q-' + key.replace('.', '-');
  return `<div class="field" data-key="${key}"><label for="${id}">${label}</label><div class="pairin">
    <input id="${id}" type="text" inputmode="${S.qtyCat(key) === 'temperature' ? 'text' : 'decimal'}" autocomplete="off" value="${format(v.v, 7, { plain: true })}" aria-describedby="${id}-e">
    <select aria-label="${label} unit">${S.qtyUnits(key).map(u => `<option value="${u}"${u === v.u ? ' selected' : ''}>${esc(symOf(S.qtyCat(key), u))}</option>`).join('')}</select></div>
    <div class="err" id="${id}-e" role="alert"></div></div>`;
}
function rangeText(key, unit = S.getQty(key).u) {
  const [a, b] = S.limits(key).map(si => format(S.siToQty(key, si, unit), 4));
  return `Enter ${a} to ${b} ${symOf(S.qtyCat(key), unit)}.`;
}
function bindFields(root, done) {
  root.querySelectorAll('.field[data-key]').forEach(el => {
    const key = el.dataset.key, inp = $('input', el), sel = $('select', el), err = $('.err', el);
    const read = () => {
      const val = { v: parseNumber(inp.value), u: sel.value };
      const ok = Number.isFinite(val.v) && S.inRange(key, S.qtySI(key, val));
      err.textContent = ok ? '' : rangeText(key, sel.value) + ' Still using the last valid value.';
      inp.setAttribute('aria-invalid', !ok);
      if (ok) { S.setQty(key, val); S.save(); done(key); }
    };
    inp.addEventListener('input', read);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); });
    // Changing the unit keeps the same physical condition.
    sel.addEventListener('change', () => {
      const v = S.siToQty(key, S.qtySI(key), sel.value);
      S.setQty(key, { v: Number(v.toPrecision(9)), u: sel.value }); S.save();
      inp.value = format(v, 7, { plain: true }); err.textContent = ''; inp.setAttribute('aria-invalid', false);
      done(key);
    });
  });
}
const modelPicker = () => `<div class="field"><span class="lab">Gas density</span><div class="seg" role="group" aria-label="Gas density">
  <button type="button" data-model="real" aria-pressed="${state.gasModel === 'real'}">Real gas</button>
  <button type="button" data-model="ideal" aria-pressed="${state.gasModel === 'ideal'}">Ideal gas</button></div></div>`;
function bindModel(root, done) {
  root.querySelectorAll('[data-model]').forEach(b => b.addEventListener('click', () => {
    state.gasModel = b.dataset.model; S.save();
    root.querySelectorAll('[data-model]').forEach(k => k.setAttribute('aria-pressed', k === b));
    done();
  }));
}

// ---------- Settings ----------
function settingsPage() {
  view.innerHTML = `<h1>Settings</h1>
    <h2>Display</h2><div class="panel">
      <div class="field"><span class="lab">Appearance</span><div class="seg" role="group" aria-label="Appearance">
        ${[['auto', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']].map(([k, n]) => `<button type="button" data-theme-pick="${k}" aria-pressed="${state.theme === k}">${n}</button>`).join('')}</div></div>
      <div class="field"><span class="lab">Significant figures</span><div class="stepper">
        <button class="small" type="button" id="sig-" aria-label="Fewer significant figures">−</button><b id="sig" aria-live="polite"></b>
        <button class="small" type="button" id="sig+" aria-label="More significant figures">+</button><span class="soft" id="sig-eg"></span></div></div></div>
    <h2>Gauge pressure</h2><div class="panel">${field('atm', 'Atmospheric pressure')}
      <p class="soft">Used to convert between gauge and absolute.</p></div>
    <h2>Gas reference conditions</h2><div class="panel">
      ${field('scfT', 'SCF temperature')}${field('scfP', 'SCF pressure')}${field('nm3T', 'Nm³ temperature')}${field('nm3P', 'Nm³ pressure')}${modelPicker()}</div>
    <h2>Liquid saturation pressure</h2><div class="panel">
      ${Object.values(FLUIDS).map(f => field('liq.' + f.id, f.name)).join('')}
      <p class="soft">Sets the temperature and density of each liquid. Subcooled liquid is slightly denser.</p></div>
    <h2>Saved data</h2><div class="panel">
      <p>Settings, favorites and recent conversions stay on this device.</p>
      <button class="wide" type="button" id="reset">Reset all settings to defaults</button>
      <button class="wide" type="button" id="clear">Clear favorites and recent</button></div>`;
  const sig = () => { $('#sig').textContent = state.sig; $('#sig-eg').textContent = '1 lb = ' + format(0.45359237, state.sig) + ' kg'; };
  sig();
  const step = d => () => { state.sig = Math.min(10, Math.max(2, state.sig + d)); S.save(); sig(); };
  document.getElementById('sig-').addEventListener('click', step(-1));
  document.getElementById('sig+').addEventListener('click', step(1));
  view.querySelectorAll('[data-theme-pick]').forEach(b => b.addEventListener('click', () => {
    state.theme = b.dataset.themePick; S.save(); applyTheme();
    view.querySelectorAll('[data-theme-pick]').forEach(k => k.setAttribute('aria-pressed', k === b));
  }));
  bindFields(view, () => {}); bindModel(view, () => {});
  $('#reset').addEventListener('click', () => { S.resetSettings(); applyTheme(); settingsPage(); toast('Settings reset'); });
  $('#clear').addEventListener('click', () => {
    if (!confirm('Clear all favorites and recent conversions?')) return;
    state.fav = []; state.recent = []; S.save(); toast('Favorites and recent cleared');
  });
}

// ---------- Install hint ----------
let installEvent = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installTip() {
  if (standalone() || state.tipHidden || !(isIOS || installEvent)) return '';
  return `<div class="tip"><p>${isIOS ? 'Install this app: in Safari, tap <b>Share</b> (it may be under the <b>…</b> button), then <b>Add to Home Screen</b>. It then opens without a connection.' : 'Install CryoConvert to open it like any app, with no connection needed.'}</p>
    <div class="acts">${installEvent ? '<button class="textbtn" type="button" id="install">Install</button>' : ''}<button class="textbtn" type="button" id="hide-tip">Hide this</button></div></div>`;
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if ($('#homebody')) drawHome(); });
addEventListener('appinstalled', () => { installEvent = null; if ($('#homebody')) drawHome(); });

view.addEventListener('click', async e => {
  const a = e.target.closest('a[data-c]');
  if (a) { if (a.dataset.v !== '') typed[a.dataset.c] = format(Number(a.dataset.v), 12, { plain: true }); return; }
  if (e.target.id === 'clear-recent') { state.recent = []; S.save(); drawHome(); }
  if (e.target.id === 'hide-tip') { state.tipHidden = true; S.save(); drawHome(); }
  if (e.target.id === 'install' && installEvent) { installEvent.prompt(); await installEvent.userChoice; installEvent = null; drawHome(); }
});

// ---------- Pages ----------
function route() {
  flushRecent(); cur = null;
  const [page, c, f, t, g] = location.hash.replace(/^#\/?/, '').split('/');
  let tab = 'home', title = 'CryoConvert';
  if (page === 'settings') { settingsPage(); tab = 'settings'; title = 'Settings'; }
  else if (page === 'about') { aboutPage(view, { fmtDensity: fmt }); tab = 'about'; title = 'About'; askVersion(); }
  else if (page === 'c' && Object.hasOwn(CAT, c)) {
    const p = lastPair(c);
    converterPage(c, unitOf(c, f) ? f : p.f, unitOf(c, t) ? t : p.t, Object.hasOwn(FLUIDS, g) ? g : state.gas);
    title = CAT[c].name;
  } else homePage();
  document.title = title === 'CryoConvert' ? title : `${title}, CryoConvert`;
  document.querySelectorAll('.tabs a').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}

// ---------- Offline use and updates ----------
function askVersion() {
  const out = $('#version'), sw = navigator.serviceWorker?.controller;
  if (!out) return;
  if (!sw) { out.textContent = 'Not saved for offline use yet. Open the app once more with a connection.'; return; }
  const ch = new MessageChannel();
  ch.port1.onmessage = e => { out.textContent = `Version ${e.data}. Ready to use offline.`; };
  sw.postMessage('GET_VERSION', [ch.port2]);
}
if ('serviceWorker' in navigator) {
  let updating = false;
  const offer = reg => {
    $('#update').hidden = false;
    $('#update-now').onclick = () => { updating = true; flushRecent(); reg.waiting?.postMessage('SKIP_WAITING'); };
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); else askVersion(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(reg); });
    });
    // Installed apps can stay open for days, so look again whenever the app comes back.
    let last = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Date.now() - last > 60000) { last = Date.now(); reg.update().catch(() => {}); }
    });
  }).catch(() => {});
}

// ---------- Start ----------
S.load(); applyTheme();
addEventListener('hashchange', route);
addEventListener('pagehide', flushRecent);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (cur) drawResult(); }, 120); });
route();
