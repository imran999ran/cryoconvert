// Settings, favorites and recents. Kept on this device only.
import { CAT, unitOf, toBase, fromBase } from './units.js';
import { FLUIDS, REF_LIMITS } from './fluids.js';

const KEY = 'cryoconvert:v1';

const q = (v, u) => ({ v, u });
export const DEFAULTS = {
  theme: 'auto', sig: 5, gas: 'N2', gasModel: 'real',
  atm: q(14.696, 'psia'),
  scfT: q(70, 'F'), scfP: q(14.696, 'psia'),
  nm3T: q(0, 'C'), nm3P: q(1.01325, 'bara'),
  liq: { N2: q(1, 'atma'), O2: q(1, 'atma'), Ar: q(1, 'atma'), He: q(1, 'atma'), H2: q(1, 'atma'), CO2: q(300, 'psig') },
  fav: [], recent: [], pairs: {}, tipHidden: false,
};

const clone = x => JSON.parse(JSON.stringify(x));
export const state = clone(DEFAULTS);

export const qtyCat = key => (key === 'scfT' || key === 'nm3T' ? 'temperature' : 'pressure');
const T_UNITS = ['F', 'C', 'K'];
const ABS = ['psia', 'bara', 'kpaa', 'atma'];
export const qtyUnits = key => key === 'scfT' || key === 'nm3T' ? T_UNITS
  : key === 'atm' ? ['psia', 'kpaa', 'mbara', 'bara', 'inhga']
  : key.startsWith('liq.') ? ['psig', 'psia', 'barg', 'bara', 'kpaa', 'atma'] : ABS;

export const getQty = (key, s = state) => key.startsWith('liq.') ? s.liq[key.slice(4)] : s[key];
export const setQty = (key, val) => { if (key.startsWith('liq.')) state.liq[key.slice(4)] = val; else state[key] = val; };

/** SI limits for each adjustable condition. */
export function limits(key) {
  if (qtyCat(key) === 'temperature') return [REF_LIMITS.Tmin, REF_LIMITS.Tmax];
  if (key === 'atm') return [4e4, 1.2e5];
  if (key.startsWith('liq.')) { const f = FLUIDS[key.slice(4)]; return [f.pmin, f.pmax]; }
  return [REF_LIMITS.Pmin, REF_LIMITS.Pmax];
}

export const atmPa = (s = state) => toBase(unitOf('pressure', s.atm.u), s.atm.v, { atm: 0 });
export const qtySI = (key, val = getQty(key), s = state) =>
  toBase(unitOf(qtyCat(key), val.u), val.v, { atm: key === 'atm' ? 0 : atmPa(s) });
export const siToQty = (key, si, u) => fromBase(unitOf(qtyCat(key), u), si, { atm: atmPa() });

export function inRange(key, si) {
  const [a, b] = limits(key);
  return si >= a * (1 - 1e-6) && si <= b * (1 + 1e-6);
}
export function isDefault(key) {
  const a = qtySI(key), b = qtySI(key, getQty(key, DEFAULTS), key.startsWith('liq.') ? state : DEFAULTS);
  return Math.abs(a / b - 1) < 2e-6;
}

/** Everything the conversion engine needs, in SI units. */
export function context() {
  const liq = {};
  for (const id in FLUIDS) liq[id] = qtySI('liq.' + id);
  return {
    atm: atmPa(), gasModel: state.gasModel, liq,
    scf: { T: qtySI('scfT'), P: qtySI('scfP') },
    nm3: { T: qtySI('nm3T'), P: qtySI('nm3P') },
  };
}

const okPair = p => p && CAT[p.c] && unitOf(p.c, p.f) && unitOf(p.c, p.t) && (!CAT[p.c].gas || FLUIDS[p.g]);
const okQty = (key, x) => x && Number.isFinite(x.v) && qtyUnits(key).includes(x.u);

export function load() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* unreadable: use defaults */ }
  if (['auto', 'light', 'dark'].includes(s.theme)) state.theme = s.theme;
  if (Number.isInteger(s.sig) && s.sig >= 2 && s.sig <= 10) state.sig = s.sig;
  if (FLUIDS[s.gas]) state.gas = s.gas;
  if (['real', 'ideal'].includes(s.gasModel)) state.gasModel = s.gasModel;
  if (okQty('atm', s.atm) && inRange('atm', qtySI('atm', s.atm))) state.atm = s.atm;
  for (const k of ['scfT', 'scfP', 'nm3T', 'nm3P']) if (okQty(k, s[k]) && inRange(k, qtySI(k, s[k]))) state[k] = s[k];
  for (const id in FLUIDS) {
    const k = 'liq.' + id, x = s.liq?.[id];
    if (okQty(k, x) && inRange(k, qtySI(k, x))) state.liq[id] = x;
  }
  if (Array.isArray(s.fav)) state.fav = s.fav.filter(okPair).slice(0, 60);
  if (Array.isArray(s.recent)) state.recent = s.recent.filter(r => okPair(r) && Number.isFinite(r.v)).slice(0, 15);
  for (const c in s.pairs || {}) {
    const p = s.pairs[c];
    if (Array.isArray(p) && unitOf(c, p[0]) && unitOf(c, p[1])) state.pairs[c] = [p[0], p[1]];
  }
  state.tipHidden = s.tipHidden === true;
}

export let storageWorks = true;
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); storageWorks = true; } catch { storageWorks = false; }
}

/** Puts settings back to defaults. Favorites and recents stay. */
export function resetSettings() {
  const { fav, recent, pairs, tipHidden } = state;
  Object.assign(state, clone(DEFAULTS), { fav, recent, pairs, tipHidden });
  save();
}
export function resetReference(keys) {
  for (const k of keys) setQty(k, clone(getQty(k, DEFAULTS)));  // also accepts plain settings such as gasModel
  save();
}
