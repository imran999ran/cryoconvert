// Conversion checks against published values. Used by run.mjs (Node) and index.html (browser).
import { CATEGORIES, unitOf } from '../js/units.js';
import { convert, parseNumber, format, search } from '../js/convert.js';
import { FLUIDS, gasDensity, saturatedLiquid } from '../js/fluids.js';

export const SOURCES = {
  SP811: 'NIST SP 811 Appendix B (nist.gov/pml/special-publication-811)',
  WEBBOOK: 'NIST Chemistry WebBook, SRD 69, fluid properties (webbook.nist.gov/chemistry/fluid), values read 26 Dec 2026',
  AIRGAS: 'Airgas MCM-562, Converting Units of Measure for Gas, 2023',
  SEATTLE: '2021 Seattle Fire Code, Appendix G, Table G101.2',
  EXACT: 'Follows from the exact definitions (NIST SP 811, 0 °C = 273.15 K = 32 °F, 1 atm = 101 325 Pa)',
  INTERNAL: 'Internal consistency check, no outside source',
};

const PSI = 6894.757293168;
export const CTX = {
  atm: 14.696 * PSI, gasModel: 'real',
  scf: { T: (70 + 459.67) / 1.8, P: 14.696 * PSI }, nm3: { T: 273.15, P: 101325 },
  liq: { N2: 101325, O2: 101325, Ar: 101325, He: 101325, H2: 101325, CO2: 314.696 * PSI },
};
const cv = (c, f, t, x = 1, g, ctx = CTX) => convert(c, f, t, x, ctx, g).value;

export const cases = [];
const add = (group, name, got, want, tol, src) => cases.push({ group, name, got, want, tol, src });

// ---- 1. NIST SP 811 factors. Published to 7 digits, so allow 1 part in a million. ----
const sp = (c, f, t, want, tol = 1e-6) => add('NIST SP 811 factors', `1 ${unitOf(c, f).sym} in ${unitOf(c, t).sym} (${c})`, () => cv(c, f, t), want, tol, 'SP811');
[
  ['length', 'in', 'm', 2.54e-2], ['length', 'ft', 'm', 3.048e-1], ['length', 'yd', 'm', 9.144e-1], ['length', 'mi', 'm', 1.609344e3], ['length', 'mil', 'mm', 2.54e-2], ['length', 'um', 'm', 1e-6],
  ['area', 'in2', 'm2', 6.4516e-4], ['area', 'ft2', 'm2', 9.290304e-2],
  ['volume', 'gal', 'm3', 3.785412e-3], ['volume', 'ft3', 'm3', 2.831685e-2], ['volume', 'in3', 'm3', 1.638706e-5], ['volume', 'yd3', 'm3', 7.645549e-1], ['volume', 'qt', 'l', 9.463529e-1], ['volume', 'bbl', 'm3', 1.589873e-1], ['volume', 'igal', 'l', 4.54609],
  ['mass', 'lb', 'kg', 4.535924e-1], ['mass', 'oz', 'g', 2.834952e1], ['mass', 'ston', 'kg', 9.071847e2], ['mass', 'lton', 'kg', 1.016047e3], ['mass', 'slug', 'kg', 1.459390e1], ['mass', 'gr', 'mg', 6.479891e1],
  ['density', 'lb_ft3', 'kg_m3', 1.601846e1], ['density', 'lb_gal', 'kg_m3', 1.198264e2], ['density', 'lb_in3', 'kg_m3', 2.767990e4],
  ['force', 'lbf', 'N', 4.448222], ['force', 'kip', 'kN', 4.448222], ['force', 'ozf', 'N', 2.780139e-1], ['force', 'tonf', 'N', 8.896443e3], ['force', 'kgf', 'N', 9.80665],
  ['torque', 'lbf_ft', 'Nm', 1.355818], ['torque', 'lbf_in', 'Nm', 1.129848e-1], ['torque', 'ozf_in', 'Nm', 7.061552e-3], ['torque', 'kgfm', 'Nm', 9.80665],
  ['dpressure', 'psi', 'pa', 6.894757e3], ['dpressure', 'psf', 'pa', 4.788026e1], ['dpressure', 'inh2o', 'pa', 2.490889e2], ['dpressure', 'fth2o', 'pa', 2.989067e3], ['dpressure', 'inhg', 'pa', 3.386389e3], ['dpressure', 'mmhg', 'pa', 1.333224e2], ['dpressure', 'mmh2o', 'pa', 9.80665],
  ['pressure', 'psia', 'kpaa', 6.894757], ['pressure', 'atma', 'kpaa', 1.01325e2], ['pressure', 'torr', 'kpaa', 1.333224e-1], ['pressure', 'inhga', 'kpaa', 3.386389],
  ['dtemperature', 'dF', 'dK', 5.555556e-1], ['dtemperature', 'dR', 'dK', 5.555556e-1],
  ['energy', 'btu', 'j', 1.055056e3], ['energy', 'ftlbf', 'j', 1.355818], ['energy', 'kwh', 'mj', 3.6], ['energy', 'kcal', 'j', 4.1868e3], ['energy', 'kcalth', 'j', 4.184e3],
  ['power', 'hp', 'w', 7.456999e2], ['power', 'btuh', 'w', 2.930711e-1], ['power', 'ps', 'w', 7.354988e2], ['refrigeration', 'tr', 'rw', 3.516853e3], ['refrigeration', 'rbtuh', 'rw', 2.930711e-1],
  ['massflow', 'lb_h', 'kg_s', 1.259979e-4], ['massflow', 'lb_min', 'kg_s', 7.559873e-3], ['massflow', 'lb_s', 'kg_s', 4.535924e-1],
  ['volflow', 'gpm', 'm3_s', 6.309020e-5], ['volflow', 'cfm', 'm3_s', 4.719474e-4], ['volflow', 'cfs', 'm3_s', 2.831685e-2],
  ['velocity', 'fpm', 'm_s', 5.08e-3], ['velocity', 'fps', 'm_s', 3.048e-1], ['velocity', 'mph', 'm_s', 4.4704e-1], ['velocity', 'kn', 'm_s', 5.144444e-1],
  ['dynvisc', 'lb_fts', 'pas', 1.488164], ['dynvisc', 'lb_fth', 'pas', 4.133789e-4], ['dynvisc', 'lbfs_ft2', 'pas', 4.788026e1], ['dynvisc', 'cp', 'pas', 1e-3], ['dynvisc', 'p', 'pas', 0.1],
  ['kinvisc', 'ft2_s', 'm2_s', 9.290304e-2], ['kinvisc', 'ft2_h', 'm2_s', 2.58064e-5], ['kinvisc', 'cst', 'm2_s', 1e-6], ['kinvisc', 'st', 'm2_s', 1e-4],
  ['conductivity', 'btu_hftf', 'w_mk', 1.730735], ['conductivity', 'btuin_hft2f', 'w_mk', 1.442279e-1],
  ['specificheat', 'btu_lbf', 'j_kgk', 4.1868e3], ['entropy', 'btu_lbf', 'j_kgk', 4.1868e3],
  ['htc', 'btu_hft2f', 'w_m2k', 5.678263], ['htc', 'btu_sft2f', 'w_m2k', 2.044175e4],
  ['heatflux', 'btu_hft2', 'w_m2', 3.154591], ['heatflux', 'btu_sft2', 'w_m2', 1.135653e4], ['heatflux', 'w_in2', 'w_m2', 1.550003e3], ['heatflux', 'w_cm2', 'w_m2', 1e4],
  ['latent', 'btu_lb', 'j_kg', 2.326e3], ['enthalpy', 'btu_lb', 'j_kg', 2.326e3], ['enthalpy', 'kcal_kg', 'j_kg', 4.1868e3],
].forEach(a => sp(...a));
// SP 811 lists the acre on the survey foot; the app uses the international foot (4 ppm smaller).
sp('area', 'acre', 'm2', 4.046873e3, 5e-6);

// ---- 2. Temperature, gauge and absolute pressure ----
const ex = (name, got, want, tol = 1e-9) => add('Temperature and gauge/absolute pressure', name, got, want, tol, 'EXACT');
ex('32 °F in °C', () => cv('temperature', 'F', 'C', 32), 0);
ex('212 °F in °C', () => cv('temperature', 'F', 'C', 212), 100);
ex('−40 °F in °C', () => cv('temperature', 'F', 'C', -40), -40);
ex('0 K in °F', () => cv('temperature', 'K', 'F', 0), -459.67);
ex('70 °F in K', () => cv('temperature', 'F', 'K', 70), 294.2611111111);
ex('0 °C in °R', () => cv('temperature', 'C', 'R', 0), 491.67);
ex('Difference of 180 Δ°F in Δ°C', () => cv('dtemperature', 'dF', 'dC', 180), 100);
ex('Difference of 32 Δ°F in Δ°C is not zero', () => cv('dtemperature', 'dF', 'dC', 32), 17.7777777778);
ex('0 psig in psia at 14.696 psia atmosphere', () => cv('pressure', 'psig', 'psia', 0), 14.696);
ex('0 psia in psig', () => cv('pressure', 'psia', 'psig', 0), -14.696);
ex('100 psig in barg', () => cv('pressure', 'psig', 'barg', 100), 6.894757293168);
ex('100 psig in bara', () => cv('pressure', 'psig', 'bara', 100), 114.696 * PSI / 1e5);
ex('1 atm in Torr', () => cv('pressure', 'atma', 'torr', 1), 760);
ex('100 psig in psia at 12.2 psia (high altitude)', () => cv('pressure', 'psig', 'psia', 100, null, { ...CTX, atm: 12.2 * PSI }), 112.2);
ex('100 psig in barg does not depend on altitude', () => cv('pressure', 'psig', 'barg', 100, null, { ...CTX, atm: 12.2 * PSI }), 6.894757293168);
add('Temperature and gauge/absolute pressure', 'Below absolute zero is refused', () => (convert('temperature', 'F', 'C', -460, CTX).error ? 1 : 0), 1, 0, 'EXACT');
add('Temperature and gauge/absolute pressure', 'Below full vacuum is refused', () => (convert('pressure', 'psig', 'psia', -15, CTX).error ? 1 : 0), 1, 0, 'EXACT');

// ---- 3. NIST WebBook gas density at 1 atm and 5 atm. ----
const gas = {
  N2: [[273.15, 1.25039, 6.26303], [288.70555556, 1.18281, 5.92052], [294.26111111, 1.16042, 5.80723]],
  O2: [[273.15, 1.42903, 7.17282], [288.70555556, 1.35175, 6.77909], [294.26111111, 1.32614, 6.64891]],
  Ar: [[273.15, 1.78396, 8.95338], [288.70555556, 1.68749, 8.46226], [294.26111111, 1.65553, 8.29985]],
  He: [[273.15, 0.178481, 0.890510], [288.70555556, 0.168870, 0.842660], [294.26111111, 0.165683, 0.826794]],
  H2: [[273.15, 0.0898825, 0.448293], [288.70555556, 0.0850412, 0.424178], [294.26111111, 0.0834362, 0.416183]],
  CO2: [[273.15, 1.97681, 10.1677], [288.70555556, 1.86818, 9.56136], [294.26111111, 1.83228, 9.36364]],
};
for (const id in gas) for (const [T, d1, d5] of gas[id]) {
  const t = Math.round(T * 1.8 - 459.67) + ' °F';
  add('NIST WebBook gas density', `${FLUIDS[id].name} at ${t}, 1 atm, kg/m³`, () => gasDensity(id, T, 101325), d1, 1e-4, 'WEBBOOK');
  add('NIST WebBook gas density', `${FLUIDS[id].name} at ${t}, 5 atm, kg/m³`, () => gasDensity(id, T, 506625), d5, 1e-4, 'WEBBOOK');
}

// ---- 4. NIST WebBook saturated liquid: P (bar), T (K), density (kg/m3) ----
const sat = {
  N2: [[1.01089, 77.3352, 806.174], [2.00271, 83.6393, 776.730], [5.01808, 94.0411, 723.543], [9.97449, 103.707, 666.087]],
  O2: [[1.00463, 90.1061, 1141.58], [2.00946, 97.2886, 1105.13], [5.00271, 108.814, 1042.32], [10.0291, 119.671, 976.011]],
  Ar: [[1.00889, 87.2613, 1395.65], [1.99891, 94.2839, 1351.40], [4.98717, 105.765, 1273.70], [9.98803, 116.578, 1191.46]],
  He: [[0.499411, 3.55022, 135.279], [1.01377, 4.22435, 124.659], [1.49970, 4.66706, 113.807], [1.89991, 4.95885, 102.169]],
  H2: [[1.01504, 20.2772, 70.8213], [1.99736, 22.7966, 67.7000], [4.99054, 27.1019, 60.8101], [10.0053, 31.2478, 49.6349]],
  CO2: [[6.01483, 220.093, 1165.80], [10.0183, 233.078, 1116.71], [21.6619, 256.275, 1017.01], [40.0012, 278.451, 894.038], [59.9371, 295.083, 751.573]],
};
for (const id in sat) for (const [P, T, d] of sat[id]) {
  const n = `${id === 'H2' ? 'Parahydrogen' : FLUIDS[id].name} saturated at ${P} bara`;
  add('NIST WebBook saturated liquid', n + ', density kg/m³', () => saturatedLiquid(id, P * 1e5).rho, d, 5e-4, 'WEBBOOK');
  add('NIST WebBook saturated liquid', n + ', temperature K', () => saturatedLiquid(id, P * 1e5).T, T, 5e-5, 'WEBBOOK');
}

// ---- 5. Published industrial gas tables. These round their inputs, so allow 0.3 %. ----
const airgas = { // one gallon of liquid: SCF, Nm3, lb, kg
  N2: [93.110, 2.4470, 6.7450, 3.0600], O2: [115.100, 3.0250, 9.5270, 4.3214], Ar: [112.48, 2.9558, 11.630, 5.2753],
  He: [100.803, 2.64992, 1.04230, 0.47278], H2: [113.381, 2.98057, 0.59060, 0.26790],
};
for (const id in airgas) ['scf', 'nm3', 'glb', 'gkg'].forEach((t, i) =>
  add('Published gas tables', `1 gal liquid ${FLUIDS[id].name.toLowerCase()} in ${unitOf('gas', t).sym}`, () => cv('gas', 'lgal', t, 1, id), airgas[id][i], 3e-3, 'AIRGAS'));
const co2 = { ...CTX, liq: { ...CTX.liq, CO2: 21.42 * 101325 } };
[['scf', 74.039], ['glb', 8.4700], ['gkg', 3.8419]].forEach(([t, w]) =>
  add('Published gas tables', `1 gal liquid CO₂ at 21.42 atm in ${unitOf('gas', t).sym}`, () => cv('gas', 'lgal', t, 1, 'CO2', co2), w, 3e-3, 'AIRGAS'));
const seattle = { Ar: [9.67, 112.45], He: [96.72, 100.82], H2: [191.96, 113.37], O2: [12.00, 115.05], N2: [13.80, 93.11] };
for (const id in seattle) {
  // Seattle's oxygen figure (12.00 ft³/lb) is rounded more coarsely than the rest.
  add('Published gas tables', `1 lb ${FLUIDS[id].name.toLowerCase()} in SCF`, () => cv('gas', 'glb', 'scf', 1, id), seattle[id][0], id === 'O2' ? 7e-3 : 3e-3, 'SEATTLE');
  add('Published gas tables', `1 gal liquid ${FLUIDS[id].name.toLowerCase()} in SCF (Seattle)`, () => cv('gas', 'lgal', 'scf', 1, id), seattle[id][1], 3e-3, 'SEATTLE');
}

// ---- 6. Internal checks ----
const own = (name, got, want, tol = 0) => add('Internal checks', name, got, want, tol, 'INTERNAL');
own('Every unit pair converts there and back (worst error)', () => {
  let worst = 0;
  for (const c of CATEGORIES) for (const a of c.units) for (const b of c.units) for (const g of c.gas ? Object.keys(FLUIDS) : [null]) {
    const x = 123.456, back = cv(c.id, b.id, a.id, cv(c.id, a.id, b.id, x, g), g);
    worst = Math.max(worst, Math.abs(back - x));
  }
  return worst;
}, 0, 1e-7);
own('Ideal nitrogen at 0 °C, 1 atm = M ÷ 22.413 97 L/mol', () => gasDensity('N2', 273.15, 101325, 'ideal'), 28.01348 / 22.41397, 1e-6);
own('60 °F gas is denser than 70 °F gas by the ratio of absolute temperatures (ideal)', () =>
  gasDensity('N2', 288.70555556, 101325, 'ideal') / gasDensity('N2', 294.26111111, 101325, 'ideal'), 529.67 / 519.67, 1e-9);
own('CO₂ liquid at 1 atm is refused', () => (saturatedLiquid('CO2', 101325).error ? 1 : 0), 1);
own('Liquid above the critical pressure is refused', () => (saturatedLiquid('N2', 40e5).error ? 1 : 0), 1);
own('Reads 1,234.5', () => parseNumber('1,234.5', false), 1234.5);
own('Reads 1,5 as 1.5 where comma is the decimal mark', () => parseNumber('1,5', true), 1.5);
own('Refuses 1,5 where comma groups thousands', () => (Number.isNaN(parseNumber('1,5', false)) ? 1 : 0), 1);
own('Reads -1.2e-3', () => parseNumber('-1.2e-3', false), -1.2e-3);
const txt = (name, got, want) => own(`${name} gives "${want}"`, () => (got() === want ? 1 : 0), 1);
txt('0.45359237 to 5 significant figures', () => format(0.45359237, 5), '0.45359');
txt('1234567 to 5 significant figures', () => format(1234567, 5, { comma: false }), '1,234,600');
txt('999999.9 to 5 significant figures', () => format(999999.9, 5, { comma: false }), '1,000,000');
txt('0.00001234 to 3 significant figures', () => format(0.00001234, 3), '1.23 × 10⁻⁵');
const find = (q, want) => txt(`Search "${q}"`, () => { const r = search(q)[0] || {}; return [r.cat, r.from, r.to, r.gas, r.value].filter(z => z != null).join(' '); }, want);
find('psig to barg', 'pressure psig barg');
find('5 in to mm', 'length in mm 5');
find('LIN gal to SCF', 'gas lgal scf N2');
find('250 lb co2 to scf', 'gas glb scf CO2 250');
find('btu/hr-ft2-f to w/m2-k', 'htc btu_hft2f w_m2k');
find('viscosity', 'dynvisc');

export function runCase(c) {
  let got, ok = false;
  try {
    got = c.got();
    const err = c.want === 0 ? Math.abs(got) : Math.abs(got / c.want - 1);
    ok = Number.isFinite(got) && err <= c.tol;
    return { ...c, got, err, ok };
  } catch (e) { return { ...c, got: String(e), err: NaN, ok: false }; }
}
