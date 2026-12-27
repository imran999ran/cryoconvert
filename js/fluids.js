// Gas and liquid densities used by the industrial gas converter.
import { FLUID_DATA, TV } from './fluid-data.js';
import { FT, GAL } from './units.js';

export const R = 8.31446261815324; // J/(mol K), exact

export const FLUIDS = {
  N2: { name: 'Nitrogen', sym: 'N₂', words: 'nitrogen n2 lin gan' },
  O2: { name: 'Oxygen', sym: 'O₂', words: 'oxygen o2 lox gox' },
  Ar: { name: 'Argon', sym: 'Ar', words: 'argon ar lar' },
  He: { name: 'Helium', sym: 'He', words: 'helium he lhe' },
  H2: { name: 'Hydrogen', sym: 'H₂', words: 'hydrogen h2 lh2', liquidNote: 'Liquid is parahydrogen, the form liquid hydrogen is supplied in.' },
  CO2: { name: 'Carbon dioxide', sym: 'CO₂', words: 'co2 carbon dioxide lco2' },
};
for (const k in FLUIDS) Object.assign(FLUIDS[k], { id: k }, FLUID_DATA[k]);

/** Allowed range for the SCF and Nm3 reference conditions. */
export const REF_LIMITS = { Tmin: 233.15, Tmax: 373.15, Pmin: 1e4, Pmax: 1e6 };

/** Four-point Lagrange interpolation on an even grid; s is the fractional index. */
function interp(y, s) {
  const n = y.length;
  const i = Math.min(Math.max(Math.floor(s) - 1, 0), n - 4);
  const t = s - i;
  return y[i] * -(t - 1) * (t - 2) * (t - 3) / 6
    + y[i + 1] * t * (t - 2) * (t - 3) / 2
    - y[i + 2] * t * (t - 1) * (t - 3) / 2
    + y[i + 3] * t * (t - 1) * (t - 2) / 6;
}

/** Saturated liquid at absolute pressure P (Pa): { T (K), rho (kg/m3) } or { error }. */
export function saturatedLiquid(id, P) {
  const f = FLUIDS[id];
  if (!(P >= f.pmin * (1 - 1e-9) && P <= f.pmax * (1 + 1e-9))) {
    return { error: 'range', pmin: f.pmin, pmax: f.pmax };
  }
  const s = Math.log(P / f.pmin) / Math.log(f.pmax / f.pmin) * (f.T.length - 1);
  return { T: interp(f.T, s), rho: interp(f.D, s) };
}

/** Gas density (kg/m3) at T (K), P (Pa). model: 'real' (virial) or 'ideal'. */
export function gasDensity(id, T, P, model = 'real') {
  const L = REF_LIMITS;
  if (!(T >= L.Tmin - 1e-6 && T <= L.Tmax + 1e-6 && P >= L.Pmin * (1 - 1e-9) && P <= L.Pmax * (1 + 1e-9))) return NaN;
  const f = FLUIDS[id];
  let n = P / (R * T); // mol/m3
  if (model !== 'ideal') {
    const s = (T - TV[0]) / (TV[1] - TV[0]);
    const B = interp(f.B, s), C = interp(f.C, s), n0 = n;
    for (let i = 0; i < 30; i++) {
      const g = n * (1 + n * (B + n * C)) - n0;
      n -= g / (1 + n * (2 * B + 3 * n * C));
    }
  }
  return n * f.M;
}

/**
 * Kilograms in one of a gas-quantity unit.
 * ctx: { scf:{T,P}, nm3:{T,P}, gasModel, liq:{ N2: Pa, ... } }
 */
export function kgPerUnit(unit, gasId, ctx) {
  switch (unit.id) {
    case 'scf': return FT ** 3 * gasDensity(gasId, ctx.scf.T, ctx.scf.P, ctx.gasModel);
    case 'mscf': return 1000 * FT ** 3 * gasDensity(gasId, ctx.scf.T, ctx.scf.P, ctx.gasModel);
    case 'nm3': return gasDensity(gasId, ctx.nm3.T, ctx.nm3.P, ctx.gasModel);
    case 'lgal': return GAL * (saturatedLiquid(gasId, ctx.liq[gasId]).rho ?? NaN);
    case 'lliter': return 1e-3 * (saturatedLiquid(gasId, ctx.liq[gasId]).rho ?? NaN);
    default: return unit.k;
  }
}
