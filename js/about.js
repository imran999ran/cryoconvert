// The About page. Its tables are generated from the same definitions the
// converter uses, so the page can never disagree with the results.
import { CATEGORIES } from './units.js';
import { FLUIDS, gasDensity, saturatedLiquid, R, REF_LIMITS } from './fluids.js';
import { COOLPROP_VERSION } from './fluid-data.js';
import { DEFAULTS, qtySI } from './state.js';
import { format } from './convert.js';

const big = x => format(x, 10);
const dense = x => format(x, 5);

export const SOURCES = [
  ['NIST SP 811, Guide for the Use of the International System of Units (SI), Appendix B: conversion factors', 'https://www.nist.gov/pml/special-publication-811'],
  ['NIST Chemistry WebBook, SRD 69: thermophysical properties of fluid systems', 'https://webbook.nist.gov/chemistry/fluid/'],
  ['CoolProp, open-source property library (MIT licence), used to make the density tables', 'http://www.coolprop.org/'],
  ['Airgas, Converting Units of Measure for Gas (MCM-562, 2023)', 'https://newemarket.airgas.com/mcm-562.pdf'],
  ['2021 Seattle Fire Code, Appendix G: cryogenic fluids, weight and volume equivalents', 'https://seattle.gov/documents/Departments/SDCI/Codes/SeattleFireCode/2021SFCAppendixG.pdf'],
];

export function aboutPage(view) {
  const D = { scf: [qtySI('scfT', DEFAULTS.scfT), qtySI('scfP', DEFAULTS.scfP)], nm3: [qtySI('nm3T', DEFAULTS.nm3T), qtySI('nm3P', DEFAULTS.nm3P)] };
  const factor = (c, x) => {
    if (x.gauge) return `(reading × ${big(x.k)}) + atmospheric`;
    if (x.zero) return x.basis;
    return x.k === null ? x.basis : big(x.k);
  };
  view.innerHTML = `<div class="prose"><h1>About CryoConvert</h1>
    <p class="note" id="version"></p>
    <div class="warn"><b>Verify critical calculations independently.</b> Before you use a result for design, safety, custody transfer or purchasing, check it against a second source. This tool comes with no warranty.</div>

    <h2>How conversions work</h2>
    <p>Each value is converted to the SI unit, then to the unit you want. Factors are built from exact definitions: 1 in = 0.0254 m, 1 lb = 0.453 592 37 kg, standard gravity 9.806 65 m/s², 1 BTU = 1055.055 852 62 J. Rounding happens only when a result is shown.</p>
    <p>BTU and kcal are the International Table values unless marked otherwise. Gallons are US gallons unless marked otherwise.</p>

    <h2>Reference conditions</h2>
    <ul>
      <li><b>SCF:</b> 70 °F and 14.696 psia by default.</li>
      <li><b>Nm³:</b> 0 °C and 1.01325 bara by default.</li>
      <li><b>Atmospheric pressure:</b> 14.696 psia by default. It links gauge and absolute pressure.</li>
      <li><b>Liquid N₂, O₂, Ar, He and H₂:</b> saturated liquid at 1 atm by default.</li>
      <li><b>Liquid CO₂:</b> saturated liquid at 300 psig by default. CO₂ has no liquid state below about 60 psig.</li>
    </ul>
    <p>Other companies use other references, such as 60 °F for SCF. Check which one a document means before you convert.</p>

    <h2>Gas and liquid densities</h2>
    <p>At the default conditions:</p>
    <div class="scroll"><table><thead><tr><th>Fluid</th><th>SCF gas, kg/m³</th><th>Nm³ gas, kg/m³</th><th>Liquid, kg/m³</th><th>Liquid temp.</th></tr></thead><tbody>
    ${Object.values(FLUIDS).map(f => { const s = saturatedLiquid(f.id, qtySI('liq.' + f.id, DEFAULTS.liq[f.id], DEFAULTS));
      return `<tr><td>${f.name}</td><td>${dense(gasDensity(f.id, ...D.scf))}</td><td>${dense(gasDensity(f.id, ...D.nm3))}</td><td>${dense(s.rho)}</td><td>${format(s.T - 273.15, 5)} °C</td></tr>`; }).join('')}
    </tbody></table></div>
    <p><b>Real gas</b> uses P = nRT(1 + Bn + Cn²), where n is molar density and B and C depend on temperature. <b>Ideal gas</b> uses P = nRT, with R = ${R.toFixed(8)} J/(mol·K). Reference conditions can be set from ${REF_LIMITS.Tmin - 273.15} to ${REF_LIMITS.Tmax - 273.15} °C and 0.1 to 10 bara.</p>
    <p>Liquid density is for saturated liquid, interpolated from 72 points per fluid generated with CoolProp ${COOLPROP_VERSION}. It does not account for subcooling, gas in the liquid or impurities. Liquid hydrogen is treated as parahydrogen.</p>
    <p><b>Nitrogen differs slightly from older tables.</b> Many industry tables use 6.745 lb/gal (93.11 SCF per gallon). Current NIST data gives 6.727 lb/gal (92.86 SCF per gallon), about 0.3% less. This app follows NIST.</p>
    <div class="scroll"><table><thead><tr><th>Fluid</th><th>Molar mass, g/mol</th><th>Liquid pressure range, bara</th></tr></thead><tbody>
    ${Object.values(FLUIDS).map(f => `<tr><td>${f.name}</td><td>${format(f.M * 1000, 7)}</td><td>${format(f.pmin / 1e5, 3)} to ${format(f.pmax / 1e5, 3)}</td></tr>`).join('')}</tbody></table></div>

    <h2>Accuracy checks</h2>
    <p>The factors are tested against NIST SP 811, and the densities against the NIST Chemistry WebBook and two published gas tables. <a href="tests/">Run the tests in this browser</a> (needs a connection).</p>

    <h2>Conversion factors</h2><p class="note">Multiply by the factor to get the SI unit. Shown to 10 significant figures.</p></div>
    <div class="tables note">${CATEGORIES.map(c => `<details><summary>${c.name}</summary><div class="scroll"><table><thead><tr><th>Unit</th><th>To ${c.base}</th><th>Basis</th></tr></thead><tbody>
      ${c.units.map(x => `<tr><td>${x.sym}</td><td>${factor(c, x)}</td><td>${x.k === null || x.zero ? x.name : x.basis}</td></tr>`).join('')}</tbody></table></div></details>`).join('')}</div>

    <div class="prose"><h2>Sources</h2><ol>${SOURCES.map(([t, u]) => `<li><a href="${u}" rel="noreferrer" target="_blank">${t}</a></li>`).join('')}</ol>
    <h2>Privacy</h2><p>No account, ads, tracking or outside requests. Everything you type and save stays on this device. The Barlow typeface is included under the SIL Open Font License.</p></div>`;
}
