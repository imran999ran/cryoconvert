// Unit definitions. Every factor is built from exact defining constants, so
// there are no rounded factors to drift. k = SI base units per one of this unit.

export const IN = 0.0254;               // m, exact
export const FT = 0.3048;               // m, exact
export const LB = 0.45359237;           // kg, exact
export const G0 = 9.80665;              // m/s2, exact (standard gravity)
export const LBF = LB * G0;             // N, exact
export const BTU = 1055.05585262;       // J, exact (International Table)
export const GAL = 231 * IN ** 3;       // m3, exact (US liquid gallon)
export const PSI = LBF / IN ** 2;       // Pa
export const ATM = 101325;              // Pa, exact
export const KELVIN_PER_F = 5 / 9;      // K per Fahrenheit degree
export const TON_REF = 12000 * BTU / 3600; // W
const FT2 = FT ** 2, FT3 = FT ** 3, HR = 3600, F = KELVIN_PER_F;

// u(id, symbol, name, k, system, basis, search words)
const u = (id, sym, name, k, sys, basis, words = '') => ({ id, sym, name, k, sys, basis, words });
const US = 'us', SI = 'si';

const energyPerMass = [
  u('btu_lb', 'BTU/lb', 'BTU per pound', BTU / LB, US, '2326 J/kg exactly'),
  u('kj_kg', 'kJ/kg', 'kilojoule per kilogram', 1e3, SI, '1000 J/kg', 'j/g'),
  u('j_kg', 'J/kg', 'joule per kilogram', 1, SI, 'SI unit'),
  u('kcal_kg', 'kcal/kg', 'kilocalorie (IT) per kilogram', 4186.8, SI, '4186.8 J/kg', 'cal/g'),
  u('kwh_kg', 'kWh/kg', 'kilowatt-hour per kilogram', 3.6e6, SI, '3.6 MJ/kg'),
];
const energyPerMassTemp = [
  u('btu_lbf', 'BTU/(lb·°F)', 'BTU per pound degree Fahrenheit', BTU / LB / F, US, '4186.8 J/(kg·K) exactly', 'btu/lb-f btu/lbf btu/lb-r btu/lb°r'),
  u('kj_kgk', 'kJ/(kg·K)', 'kilojoule per kilogram kelvin', 1e3, SI, '1000 J/(kg·K)', 'kj/kg-k kj/kgk'),
  u('j_kgk', 'J/(kg·K)', 'joule per kilogram kelvin', 1, SI, 'SI unit', 'j/kg-k j/kgk'),
  u('kcal_kgk', 'kcal/(kg·K)', 'kilocalorie (IT) per kilogram kelvin', 4186.8, SI, '4186.8 J/(kg·K)', 'cal/g-k cal/gk'),
];

export const CATEGORIES = [
  { id: 'length', name: 'Length', group: 'mech', base: 'm', pair: ['in', 'mm'], units: [
    u('in', 'in', 'inch', IN, US, '25.4 mm exactly', 'inches "'),
    u('ft', 'ft', 'foot', FT, US, '12 in', "feet '"),
    u('yd', 'yd', 'yard', 3 * FT, US, '3 ft', 'yards'),
    u('mi', 'mi', 'mile', 5280 * FT, US, '5280 ft', 'miles'),
    u('mil', 'mil', 'mil (0.001 inch)', IN / 1000, US, '0.001 in', 'thou'),
    u('mm', 'mm', 'millimeter', 1e-3, SI, '0.001 m', 'millimetre'),
    u('cm', 'cm', 'centimeter', 1e-2, SI, '0.01 m', 'centimetre'),
    u('m', 'm', 'meter', 1, SI, 'SI unit', 'metre meters'),
    u('km', 'km', 'kilometer', 1e3, SI, '1000 m', 'kilometre'),
    u('um', 'µm', 'micrometer', 1e-6, SI, '10⁻⁶ m', 'um micron'),
  ] },
  { id: 'area', name: 'Area', group: 'mech', base: 'm²', pair: ['ft2', 'm2'], units: [
    u('in2', 'in²', 'square inch', IN ** 2, US, '(0.0254 m)²', 'in2 sq in sqin'),
    u('ft2', 'ft²', 'square foot', FT2, US, '(0.3048 m)²', 'ft2 sq ft sqft'),
    u('yd2', 'yd²', 'square yard', 9 * FT2, US, '9 ft²', 'yd2 sq yd'),
    u('acre', 'acre', 'acre (international)', 43560 * FT2, US, '43 560 ft², international foot', 'acres'),
    u('mm2', 'mm²', 'square millimeter', 1e-6, SI, '10⁻⁶ m²', 'mm2'),
    u('cm2', 'cm²', 'square centimeter', 1e-4, SI, '10⁻⁴ m²', 'cm2'),
    u('m2', 'm²', 'square meter', 1, SI, 'SI unit', 'm2 sqm'),
    u('ha', 'ha', 'hectare', 1e4, SI, '10 000 m²'),
  ] },
  { id: 'volume', name: 'Volume', group: 'mech', base: 'm³', pair: ['gal', 'l'],
    note: 'Plain volume only. For SCF or Nm³ of a gas, use Industrial gas quantity.', units: [
    u('gal', 'gal', 'US gallon', GAL, US, '231 in³', 'gallon gallons usgal'),
    u('ft3', 'ft³', 'cubic foot', FT3, US, '(0.3048 m)³', 'ft3 cu ft cuft cf'),
    u('in3', 'in³', 'cubic inch', IN ** 3, US, '(0.0254 m)³', 'in3 cu in'),
    u('qt', 'qt', 'US liquid quart', GAL / 4, US, '¼ gal', 'quart'),
    u('floz', 'fl oz', 'US fluid ounce', GAL / 128, US, '1/128 gal', 'floz'),
    u('bbl', 'bbl', 'barrel (42 US gallons)', 42 * GAL, US, '42 gal', 'barrel'),
    u('yd3', 'yd³', 'cubic yard', 27 * FT3, US, '27 ft³', 'yd3'),
    u('igal', 'imp gal', 'imperial (UK) gallon', 4.54609e-3, US, '4.546 09 L exactly', 'uk gallon'),
    u('l', 'L', 'liter', 1e-3, SI, '0.001 m³', 'litre liters'),
    u('ml', 'mL', 'milliliter', 1e-6, SI, '1 cm³', 'cc cm3 cm³'),
    u('m3', 'm³', 'cubic meter', 1, SI, 'SI unit', 'm3'),
  ] },
  { id: 'mass', name: 'Mass', group: 'mech', base: 'kg', pair: ['lb', 'kg'], units: [
    u('lb', 'lb', 'pound', LB, US, '0.453 592 37 kg exactly', 'lbs lbm pounds'),
    u('oz', 'oz', 'ounce', LB / 16, US, '1/16 lb', 'ounces'),
    u('ston', 'short ton', 'short ton (US)', 2000 * LB, US, '2000 lb', 'ton tons'),
    u('lton', 'long ton', 'long ton (UK)', 2240 * LB, US, '2240 lb'),
    u('slug', 'slug', 'slug', LBF / FT, US, '1 lbf·s²/ft'),
    u('gr', 'gr', 'grain', LB / 7000, US, '1/7000 lb', 'grain grains'),
    u('kg', 'kg', 'kilogram', 1, SI, 'SI unit', 'kgs kilo'),
    u('g', 'g', 'gram', 1e-3, SI, '0.001 kg', 'grams'),
    u('mg', 'mg', 'milligram', 1e-6, SI, '10⁻⁶ kg'),
    u('t', 't', 'tonne (metric ton)', 1e3, SI, '1000 kg', 'mt tonnes metric ton'),
  ] },
  { id: 'density', name: 'Density', group: 'mech', base: 'kg/m³', pair: ['lb_ft3', 'kg_m3'], units: [
    u('lb_ft3', 'lb/ft³', 'pound per cubic foot', LB / FT3, US, 'lb ÷ ft³', 'lb/ft3 pcf lbm/ft3'),
    u('lb_gal', 'lb/gal', 'pound per US gallon', LB / GAL, US, 'lb ÷ gal', 'ppg'),
    u('lb_in3', 'lb/in³', 'pound per cubic inch', LB / IN ** 3, US, 'lb ÷ in³', 'lb/in3'),
    u('slug_ft3', 'slug/ft³', 'slug per cubic foot', LBF / FT / FT3, US, 'slug ÷ ft³', 'slug/ft3'),
    u('kg_m3', 'kg/m³', 'kilogram per cubic meter', 1, SI, 'SI unit', 'kg/m3 g/l'),
    u('kg_l', 'kg/L', 'kilogram per liter', 1e3, SI, '1000 kg/m³', 'g/cm3 g/cm³ g/cc g/ml'),
  ] },
  { id: 'force', name: 'Force', group: 'mech', base: 'N', signed: true, pair: ['lbf', 'N'], units: [
    u('lbf', 'lbf', 'pound-force', LBF, US, 'lb × 9.806 65 m/s²', 'lb-f'),
    u('kip', 'kip', 'kip (1000 lbf)', 1e3 * LBF, US, '1000 lbf', 'kips'),
    u('ozf', 'ozf', 'ounce-force', LBF / 16, US, '1/16 lbf'),
    u('tonf', 'tonf', 'short ton-force', 2e3 * LBF, US, '2000 lbf'),
    u('N', 'N', 'newton', 1, SI, 'SI unit', 'newtons'),
    u('kN', 'kN', 'kilonewton', 1e3, SI, '1000 N'),
    u('kgf', 'kgf', 'kilogram-force', G0, SI, '9.806 65 N', 'kp'),
  ] },
  { id: 'torque', name: 'Torque', group: 'mech', base: 'N·m', signed: true, pair: ['lbf_ft', 'Nm'], units: [
    u('lbf_ft', 'lbf·ft', 'pound-force foot', LBF * FT, US, 'lbf × ft', 'ft-lb ft-lbf lb-ft lbf-ft ft·lbf foot pound'),
    u('lbf_in', 'lbf·in', 'pound-force inch', LBF * IN, US, 'lbf × in', 'in-lb in-lbf lb-in lbf-in'),
    u('ozf_in', 'ozf·in', 'ounce-force inch', LBF / 16 * IN, US, 'ozf × in', 'oz-in'),
    u('Nm', 'N·m', 'newton meter', 1, SI, 'SI unit', 'nm n-m'),
    u('kNm', 'kN·m', 'kilonewton meter', 1e3, SI, '1000 N·m', 'knm'),
    u('kgfm', 'kgf·m', 'kilogram-force meter', G0, SI, '9.806 65 N·m', 'kgm kgf-m'),
  ] },
  { id: 'pressure', name: 'Pressure', group: 'mech', base: 'Pa', signed: true, pair: ['psig', 'barg'], atm: true,
    note: 'Gauge readings are relative to the atmospheric pressure shown here. For a pressure drop, use Pressure difference.', units: [
    { ...u('psig', 'psig', 'psi, gauge', PSI, US, 'lbf ÷ in², above atmospheric', 'psi pound per square inch gage'), gauge: true },
    u('psia', 'psia', 'psi, absolute', PSI, US, 'lbf ÷ in², above vacuum', 'psi absolute'),
    { ...u('inh2og', 'inH₂O (g)', 'inch of water, gauge', 1000 * G0 * IN, US, 'conventional, 1000 kg/m³', 'inh2o inwc iwc "wc'), gauge: true },
    u('inhga', 'inHg (a)', 'inch of mercury, absolute', 13595.1 * G0 * IN, US, 'conventional, 13 595.1 kg/m³', 'inhg'),
    { ...u('barg', 'barg', 'bar, gauge', 1e5, SI, '100 kPa, above atmospheric', 'bar gage'), gauge: true },
    u('bara', 'bara', 'bar, absolute', 1e5, SI, '100 kPa, above vacuum', 'bar absolute'),
    { ...u('kpag', 'kPa (g)', 'kilopascal, gauge', 1e3, SI, '1000 Pa, above atmospheric', 'kpag kpa'), gauge: true },
    u('kpaa', 'kPa (a)', 'kilopascal, absolute', 1e3, SI, '1000 Pa, above vacuum', 'kpaa kpa'),
    { ...u('mpag', 'MPa (g)', 'megapascal, gauge', 1e6, SI, '10⁶ Pa, above atmospheric', 'mpag mpa'), gauge: true },
    u('mpaa', 'MPa (a)', 'megapascal, absolute', 1e6, SI, '10⁶ Pa, above vacuum', 'mpaa mpa'),
    { ...u('kgcm2g', 'kgf/cm² (g)', 'kgf per square centimeter, gauge', G0 * 1e4, SI, '98.0665 kPa, above atmospheric', 'kg/cm2 kgf/cm2'), gauge: true },
    u('atma', 'atm (a)', 'standard atmosphere, absolute', ATM, SI, '101 325 Pa exactly', 'atm atma atmosphere'),
    u('mbara', 'mbar (a)', 'millibar, absolute', 100, SI, '100 Pa, above vacuum', 'mbar mbara'),
    u('torr', 'Torr (a)', 'torr, absolute (mmHg)', ATM / 760, SI, '101 325/760 Pa', 'torr mmhg'),
    u('mtorr', 'mTorr (a)', 'millitorr, absolute (micron of vacuum)', ATM / 760e3, SI, '0.001 Torr', 'mtorr micron microns vacuum'),
  ] },
  { id: 'dpressure', name: 'Pressure difference', group: 'mech', base: 'Pa', signed: true, pair: ['psi', 'kpa'],
    note: 'For pressure drops and differentials. Gauge and absolute do not apply.', units: [
    u('psi', 'psi', 'psi difference', PSI, US, 'lbf ÷ in²', 'psid dp delta p pressure drop'),
    u('psf', 'psf', 'pound-force per square foot', LBF / FT2, US, 'lbf ÷ ft²', 'lbf/ft2'),
    u('inh2o', 'inH₂O', 'inch of water', 1000 * G0 * IN, US, 'conventional, 1000 kg/m³', 'inh2o inwc iwc "wc'),
    u('fth2o', 'ftH₂O', 'foot of water', 1000 * G0 * FT, US, 'conventional, 1000 kg/m³', 'fth2o ft head'),
    u('inhg', 'inHg', 'inch of mercury', 13595.1 * G0 * IN, US, 'conventional, 13 595.1 kg/m³', 'inhg'),
    u('pa', 'Pa', 'pascal', 1, SI, 'SI unit', 'pascal'),
    u('kpa', 'kPa', 'kilopascal', 1e3, SI, '1000 Pa', 'kpa'),
    u('mpa', 'MPa', 'megapascal', 1e6, SI, '10⁶ Pa', 'mpa n/mm2'),
    u('bar', 'bar', 'bar difference', 1e5, SI, '100 kPa', 'bard'),
    u('mbar', 'mbar', 'millibar', 100, SI, '100 Pa'),
    u('mmhg', 'mmHg', 'millimeter of mercury', 13595.1 * G0 * 1e-3, SI, 'conventional, 13 595.1 kg/m³', 'mmhg torr'),
    u('mmh2o', 'mmH₂O', 'millimeter of water', G0, SI, 'conventional, 1000 kg/m³', 'mmh2o'),
  ] },
  { id: 'temperature', name: 'Temperature', group: 'mech', base: 'K', signed: true, pair: ['F', 'C'],
    note: 'Actual thermometer readings. For a temperature rise or drop, use Temperature difference.', units: [
    { ...u('F', '°F', 'degree Fahrenheit', F, US, 'K = (°F + 459.67) ÷ 1.8', 'f fahrenheit degf deg f'), zero: 459.67 },
    u('R', '°R', 'degree Rankine', F, US, 'K = °R ÷ 1.8', 'r rankine degr'),
    { ...u('C', '°C', 'degree Celsius', 1, SI, 'K = °C + 273.15', 'c celsius degc deg c centigrade'), zero: 273.15 },
    u('K', 'K', 'kelvin', 1, SI, 'SI unit', 'k kelvin'),
  ] },
  { id: 'dtemperature', name: 'Temperature difference', group: 'mech', base: 'K', signed: true, pair: ['dF', 'dC'],
    note: 'For a rise, drop or ΔT. The 32° offset does not apply.', units: [
    u('dF', 'Δ°F', 'Fahrenheit degrees of difference', F, US, '5/9 K', 'df delta f f fahrenheit'),
    u('dR', 'Δ°R', 'Rankine degrees of difference', F, US, '5/9 K', 'dr delta r rankine'),
    u('dC', 'Δ°C', 'Celsius degrees of difference', 1, SI, '1 K', 'dc delta c c celsius'),
    u('dK', 'ΔK', 'kelvins of difference', 1, SI, 'SI unit', 'dk delta k kelvin'),
  ] },
  { id: 'energy', name: 'Energy', group: 'mech', base: 'J', signed: true, pair: ['btu', 'kj'], units: [
    u('btu', 'BTU', 'BTU (International Table)', BTU, US, '1055.055 852 62 J exactly', 'btus'),
    u('mmbtu', 'MMBTU', 'million BTU', 1e6 * BTU, US, '10⁶ BTU', 'mmbtu'),
    u('ftlbf', 'ft·lbf', 'foot pound-force', LBF * FT, US, 'ft × lbf', 'ft-lb ft-lbf ftlb'),
    u('hph', 'hp·hr', 'horsepower-hour', 550 * LBF * FT * HR, US, '550 ft·lbf/s × 1 hr', 'hp-hr hph'),
    u('j', 'J', 'joule', 1, SI, 'SI unit', 'joules'),
    u('kj', 'kJ', 'kilojoule', 1e3, SI, '1000 J'),
    u('mj', 'MJ', 'megajoule', 1e6, SI, '10⁶ J'),
    u('wh', 'Wh', 'watt-hour', 3600, SI, '3600 J'),
    u('kwh', 'kWh', 'kilowatt-hour', 3.6e6, SI, '3.6 MJ', 'kw-hr'),
    u('kcal', 'kcal (IT)', 'kilocalorie, International Table', 4186.8, SI, '4186.8 J exactly', 'kcal'),
    u('kcalth', 'kcal (th)', 'kilocalorie, thermochemical', 4184, SI, '4184 J exactly', 'kcal calorie food'),
  ] },
  { id: 'power', name: 'Power', group: 'mech', base: 'W', signed: true, pair: ['hp', 'kw'], units: [
    u('hp', 'hp', 'horsepower (mechanical)', 550 * LBF * FT, US, '550 ft·lbf/s', 'horsepower bhp'),
    u('btuh', 'BTU/hr', 'BTU per hour', BTU / HR, US, 'BTU ÷ 3600 s', 'btu/h btuh'),
    u('mbh', 'MBH', 'thousand BTU per hour', 1e3 * BTU / HR, US, '1000 BTU/hr', 'mbtuh kbtu/h'),
    u('ftlbfs', 'ft·lbf/s', 'foot pound-force per second', LBF * FT, US, 'ft × lbf ÷ s', 'ft-lbf/s'),
    u('w', 'W', 'watt', 1, SI, 'SI unit', 'watts'),
    u('kw', 'kW', 'kilowatt', 1e3, SI, '1000 W'),
    u('mw', 'MW', 'megawatt', 1e6, SI, '10⁶ W'),
    u('ps', 'PS', 'metric horsepower', 75 * G0, SI, '75 kgf·m/s', 'cv metric hp'),
    u('kcalh', 'kcal/h', 'kilocalorie (IT) per hour', 4186.8 / HR, SI, '4186.8 J ÷ 3600 s', 'kcal/hr'),
  ] },
  { id: 'massflow', name: 'Mass flow', group: 'mech', base: 'kg/s', signed: true, pair: ['lb_h', 'kg_h'], units: [
    u('lb_h', 'lb/hr', 'pound per hour', LB / HR, US, 'lb ÷ 3600 s', 'lb/h pph lbs/hr lbm/hr'),
    u('lb_min', 'lb/min', 'pound per minute', LB / 60, US, 'lb ÷ 60 s', 'ppm lbs/min'),
    u('lb_s', 'lb/s', 'pound per second', LB, US, 'lb ÷ s', 'pps lbm/s'),
    u('ston_d', 'short ton/day', 'short ton per day', 2000 * LB / 86400, US, '2000 lb ÷ 24 hr', 'tpd ton/day stpd'),
    u('kg_h', 'kg/h', 'kilogram per hour', 1 / HR, SI, 'kg ÷ 3600 s', 'kg/hr'),
    u('kg_min', 'kg/min', 'kilogram per minute', 1 / 60, SI, 'kg ÷ 60 s'),
    u('kg_s', 'kg/s', 'kilogram per second', 1, SI, 'SI unit'),
    u('g_s', 'g/s', 'gram per second', 1e-3, SI, '0.001 kg/s'),
    u('t_d', 't/day', 'tonne per day', 1e3 / 86400, SI, '1000 kg ÷ 24 h', 'mtpd tonne/day t/d'),
  ] },
  { id: 'volflow', name: 'Volumetric flow', group: 'mech', base: 'm³/s', signed: true, pair: ['gpm', 'l_min'],
    note: 'Actual volume at flowing conditions. For SCFH or Nm³/h, use Industrial gas quantity.', units: [
    u('gpm', 'gpm', 'US gallon per minute', GAL / 60, US, 'gal ÷ 60 s', 'gal/min'),
    u('gph', 'gal/hr', 'US gallon per hour', GAL / HR, US, 'gal ÷ 3600 s', 'gph gal/h'),
    u('cfm', 'ft³/min', 'cubic foot per minute (actual)', FT3 / 60, US, 'ft³ ÷ 60 s', 'cfm acfm ft3/min'),
    u('cfh', 'ft³/hr', 'cubic foot per hour (actual)', FT3 / HR, US, 'ft³ ÷ 3600 s', 'cfh acfh ft3/hr ft3/h'),
    u('cfs', 'ft³/s', 'cubic foot per second', FT3, US, 'ft³ ÷ s', 'cfs ft3/s'),
    u('l_min', 'L/min', 'liter per minute', 1e-3 / 60, SI, 'L ÷ 60 s', 'lpm'),
    u('l_h', 'L/h', 'liter per hour', 1e-3 / HR, SI, 'L ÷ 3600 s', 'lph l/hr'),
    u('l_s', 'L/s', 'liter per second', 1e-3, SI, '0.001 m³/s', 'lps'),
    u('m3_h', 'm³/h', 'cubic meter per hour', 1 / HR, SI, 'm³ ÷ 3600 s', 'm3/h m3/hr cmh'),
    u('m3_s', 'm³/s', 'cubic meter per second', 1, SI, 'SI unit', 'm3/s'),
  ] },
  { id: 'velocity', name: 'Velocity', group: 'mech', base: 'm/s', signed: true, pair: ['fpm', 'm_s'], units: [
    u('fpm', 'ft/min', 'foot per minute', FT / 60, US, 'ft ÷ 60 s', 'fpm'),
    u('fps', 'ft/s', 'foot per second', FT, US, 'ft ÷ s', 'fps ft/sec'),
    u('mph', 'mph', 'mile per hour', 5280 * FT / HR, US, '5280 ft ÷ 3600 s', 'mi/h'),
    u('kn', 'knot', 'knot', 1852 / HR, US, '1852 m ÷ 3600 s', 'knots kt'),
    u('m_s', 'm/s', 'meter per second', 1, SI, 'SI unit'),
    u('m_min', 'm/min', 'meter per minute', 1 / 60, SI, 'm ÷ 60 s'),
    u('km_h', 'km/h', 'kilometer per hour', 1e3 / HR, SI, '1000 m ÷ 3600 s', 'kph km/hr'),
  ] },
  { id: 'dynvisc', name: 'Dynamic viscosity', group: 'mech', base: 'Pa·s', pair: ['lb_fth', 'cp'], units: [
    u('lb_fts', 'lb/(ft·s)', 'pound per foot second', LB / FT, US, 'lb ÷ (ft·s)', 'lbm/ft-s lb/ft-s'),
    u('lb_fth', 'lb/(ft·hr)', 'pound per foot hour', LB / FT / HR, US, 'lb ÷ (ft·hr)', 'lbm/ft-hr lb/ft-hr lb/ft-h'),
    u('lbfs_ft2', 'lbf·s/ft²', 'pound-force second per square foot', LBF / FT2, US, 'lbf·s ÷ ft²', 'lbf-s/ft2'),
    u('cp', 'cP', 'centipoise', 1e-3, SI, '0.001 Pa·s', 'centipoise mpa·s mpa-s'),
    u('p', 'P', 'poise', 0.1, SI, '0.1 Pa·s'),
    u('pas', 'Pa·s', 'pascal second', 1, SI, 'SI unit', 'pa-s'),
    u('upas', 'µPa·s', 'micropascal second', 1e-6, SI, '10⁻⁶ Pa·s', 'upa·s upa-s'),
  ] },
  { id: 'kinvisc', name: 'Kinematic viscosity', group: 'mech', base: 'm²/s', pair: ['ft2_s', 'cst'], units: [
    u('ft2_s', 'ft²/s', 'square foot per second', FT2, US, 'ft² ÷ s', 'ft2/s'),
    u('ft2_h', 'ft²/hr', 'square foot per hour', FT2 / HR, US, 'ft² ÷ 3600 s', 'ft2/hr ft2/h'),
    u('cst', 'cSt', 'centistokes', 1e-6, SI, '1 mm²/s', 'centistoke mm2/s'),
    u('st', 'St', 'stokes', 1e-4, SI, '1 cm²/s', 'stoke'),
    u('m2_s', 'm²/s', 'square meter per second', 1, SI, 'SI unit', 'm2/s'),
  ] },
  { id: 'conductivity', name: 'Thermal conductivity', group: 'mech', base: 'W/(m·K)', pair: ['btu_hftf', 'w_mk'], units: [
    u('btu_hftf', 'BTU/(hr·ft·°F)', 'BTU per hour foot degree Fahrenheit', BTU / HR / FT / F, US, 'BTU ÷ (hr·ft·°F)', 'btu/hr-ft-f btu/h-ft-f'),
    u('btuin_hft2f', 'BTU·in/(hr·ft²·°F)', 'BTU inch per hour square foot degree Fahrenheit', BTU * IN / HR / FT2 / F, US, '1/12 BTU/(hr·ft·°F)', 'btu-in/hr-ft2-f k-factor'),
    u('w_mk', 'W/(m·K)', 'watt per meter kelvin', 1, SI, 'SI unit', 'w/m-k w/mk'),
    u('mw_mk', 'mW/(m·K)', 'milliwatt per meter kelvin', 1e-3, SI, '0.001 W/(m·K)', 'mw/m-k mw/mk'),
    u('w_cmk', 'W/(cm·K)', 'watt per centimeter kelvin', 100, SI, '100 W/(m·K)', 'w/cm-k'),
    u('kcal_mhk', 'kcal/(h·m·K)', 'kilocalorie (IT) per hour meter kelvin', 4186.8 / HR, SI, '1.163 W/(m·K)', 'kcal/h-m-k'),
  ] },
  { id: 'specificheat', name: 'Specific heat', group: 'mech', base: 'J/(kg·K)', pair: ['btu_lbf', 'kj_kgk'], units: energyPerMassTemp },
  { id: 'htc', name: 'Heat transfer coefficient', group: 'mech', base: 'W/(m²·K)', pair: ['btu_hft2f', 'w_m2k'], units: [
    u('btu_hft2f', 'BTU/(hr·ft²·°F)', 'BTU per hour square foot degree Fahrenheit', BTU / HR / FT2 / F, US, 'BTU ÷ (hr·ft²·°F)', 'btu/hr-ft2-f u-value htc'),
    u('btu_sft2f', 'BTU/(s·ft²·°F)', 'BTU per second square foot degree Fahrenheit', BTU / FT2 / F, US, 'BTU ÷ (s·ft²·°F)', 'btu/s-ft2-f'),
    u('w_m2k', 'W/(m²·K)', 'watt per square meter kelvin', 1, SI, 'SI unit', 'w/m2-k w/m2k'),
    u('kw_m2k', 'kW/(m²·K)', 'kilowatt per square meter kelvin', 1e3, SI, '1000 W/(m²·K)', 'kw/m2-k'),
    u('kcal_hm2k', 'kcal/(h·m²·K)', 'kilocalorie (IT) per hour square meter kelvin', 4186.8 / HR, SI, '1.163 W/(m²·K)', 'kcal/h-m2-k'),
  ] },
  { id: 'heatflux', name: 'Heat flux', group: 'mech', base: 'W/m²', signed: true, pair: ['btu_hft2', 'w_m2'], units: [
    u('btu_hft2', 'BTU/(hr·ft²)', 'BTU per hour square foot', BTU / HR / FT2, US, 'BTU ÷ (hr·ft²)', 'btu/hr-ft2'),
    u('btu_sft2', 'BTU/(s·ft²)', 'BTU per second square foot', BTU / FT2, US, 'BTU ÷ (s·ft²)', 'btu/s-ft2'),
    u('w_in2', 'W/in²', 'watt per square inch', 1 / IN ** 2, US, 'W ÷ in²', 'w/in2'),
    u('w_m2', 'W/m²', 'watt per square meter', 1, SI, 'SI unit', 'w/m2'),
    u('kw_m2', 'kW/m²', 'kilowatt per square meter', 1e3, SI, '1000 W/m²', 'kw/m2'),
    u('w_cm2', 'W/cm²', 'watt per square centimeter', 1e4, SI, '10 000 W/m²', 'w/cm2'),
    u('kcal_hm2', 'kcal/(h·m²)', 'kilocalorie (IT) per hour square meter', 4186.8 / HR, SI, '1.163 W/m²', 'kcal/h-m2'),
  ] },
  { id: 'gas', name: 'Industrial gas quantity', group: 'cryo', base: 'kg', gas: true, pair: ['scf', 'lgal'],
    note: 'Also works for flow, as long as both sides use the same time. SCF per hour gives Nm³ per hour.', units: [
    u('scf', 'SCF', 'standard cubic foot of gas', null, US, 'ft³ × gas density at the SCF reference', 'scfh scfm standard cubic feet'),
    u('mscf', '1000 SCF', 'thousand standard cubic feet', null, US, '1000 SCF', 'mscf kscf'),
    u('lgal', 'gal liquid', 'US gallon of liquid', null, US, 'gal × liquid density', 'gal gallon gallons liquid gallons'),
    u('glb', 'lb', 'pound', LB, US, '0.453 592 37 kg exactly', 'lbs pound pounds'),
    u('gston', 'short ton', 'short ton (US)', 2000 * LB, US, '2000 lb', 'ton tons'),
    u('nm3', 'Nm³', 'normal cubic meter of gas', null, SI, 'm³ × gas density at the Nm³ reference', 'nm3 nm³/h nm3/h normal cubic meters'),
    u('lliter', 'L liquid', 'liter of liquid', null, SI, 'L × liquid density', 'l liter liters litre liquid liters'),
    u('gkg', 'kg', 'kilogram', 1, SI, 'SI unit', 'kilogram'),
    u('gt', 't', 'tonne (metric ton)', 1e3, SI, '1000 kg', 'tonne tonnes metric ton'),
  ] },
  { id: 'refrigeration', name: 'Refrigeration capacity', group: 'cryo', base: 'W', signed: true, pair: ['tr', 'rkw'], units: [
    u('tr', 'ton refrig.', 'ton of refrigeration', TON_REF, US, '12 000 BTU/hr', 'tr ton tons ton of refrigeration'),
    u('rbtuh', 'BTU/hr', 'BTU per hour', BTU / HR, US, 'BTU ÷ 3600 s', 'btu/h btuh'),
    u('rw', 'W', 'watt', 1, SI, 'SI unit', 'watts'),
    u('rkw', 'kW', 'kilowatt', 1e3, SI, '1000 W'),
    u('rkcalh', 'kcal/h', 'kilocalorie (IT) per hour', 4186.8 / HR, SI, '4186.8 J ÷ 3600 s', 'kcal/hr'),
  ] },
  { id: 'latent', name: 'Latent heat', group: 'cryo', base: 'J/kg', pair: ['btu_lb', 'kj_kg'], units: energyPerMass },
  { id: 'enthalpy', name: 'Enthalpy', group: 'cryo', base: 'J/kg', signed: true, pair: ['btu_lb', 'kj_kg'],
    note: 'Converts units only. Tables that use different zero points still need an offset.', units: energyPerMass },
  { id: 'entropy', name: 'Entropy', group: 'cryo', base: 'J/(kg·K)', signed: true, pair: ['btu_lbf', 'kj_kgk'],
    note: 'Converts units only. Tables that use different zero points still need an offset.',
    units: energyPerMassTemp.map(x => x.id === 'btu_lbf'
      ? { ...x, sym: 'BTU/(lb·°R)', name: 'BTU per pound degree Rankine' } : x) },
];

export const CAT = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));
export const unitOf = (catId, unitId) => CAT[catId]?.units.find(x => x.id === unitId);

/** Value in `unit` -> SI base. ctx.atm is atmospheric pressure in Pa. */
export function toBase(unit, x, ctx) {
  if (unit.gauge) return x * unit.k + ctx.atm;
  if (unit.zero) return (x + unit.zero) * unit.k;
  return x * unit.k;
}
export function fromBase(unit, b, ctx) {
  if (unit.gauge) return (b - ctx.atm) / unit.k;
  if (unit.zero) return b / unit.k - unit.zero;
  return b / unit.k;
}
