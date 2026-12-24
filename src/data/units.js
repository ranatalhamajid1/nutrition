// Every measure is kept in one base unit and shown in whichever unit the visitor picks.
const IN = 2.54;
const LB = 0.45359237;

export const KINDS = {
  height: { base: 'cm', units: [
    { id: 'ftin', name: 'ft in', parts: ['ft', 'in'], to: ([ft, inch]) => (ft * 12 + inch) * IN, from: (cm) => split(cm / IN, 12) },
    { id: 'cm', name: 'cm', factor: 1, dp: 1 },
    { id: 'm', name: 'm', factor: 100, dp: 2 },
    { id: 'in', name: 'inches', factor: IN, dp: 1 },
  ] },
  weight: { base: 'kg', units: [
    { id: 'kg', name: 'kg', factor: 1, dp: 1 },
    { id: 'lb', name: 'lb', factor: LB, dp: 1 },
    { id: 'st', name: 'st lb', parts: ['st', 'lb'], to: ([st, lb]) => (st * 14 + lb) * LB, from: (kg) => split(kg / LB, 14) },
  ] },
  length: { base: 'cm', units: [
    { id: 'in', name: 'inches', factor: IN, dp: 1 },
    { id: 'cm', name: 'cm', factor: 1, dp: 1 },
    { id: 'mm', name: 'mm', factor: 0.1, dp: 0 },
  ] },
  energy: { base: 'kcal', units: [{ id: 'kcal', name: 'kcal', factor: 1, dp: 0 }, { id: 'kj', name: 'kJ', factor: 1 / 4.184, dp: 0 }] },
  glucose: { base: 'mg/dL', units: [{ id: 'mg', name: 'mg/dL', factor: 1, dp: 0 }, { id: 'mmol', name: 'mmol/L', factor: 18, dp: 1 }] },
  cholesterol: { base: 'mg/dL', units: [{ id: 'mg', name: 'mg/dL', factor: 1, dp: 0 }, { id: 'mmol', name: 'mmol/L', factor: 38.67, dp: 2 }] },
  triglycerides: { base: 'mg/dL', units: [{ id: 'mg', name: 'mg/dL', factor: 1, dp: 0 }, { id: 'mmol', name: 'mmol/L', factor: 88.57, dp: 2 }] },
  salt: { base: 'g of salt', units: [{ id: 'g', name: 'g of salt', factor: 1, dp: 1 }, { id: 'tsp', name: 'teaspoons', factor: 6, dp: 2 }, { id: 'na', name: 'mg of sodium', factor: 1 / 393.4, dp: 0 }] },
};

// 5.999 ft in must read 6 ft 0 in, never 5 ft 12 in
function split(total, size) {
  const tenths = Math.round(total * 10);
  return [Math.floor(tenths / (size * 10)), (tenths % (size * 10)) / 10];
}

export const unitOf = (kind, id) => KINDS[kind].units.find((u) => u.id === id) || KINDS[kind].units[0];
export const toBase = (kind, id, value) => { const u = unitOf(kind, id); return u.parts ? u.to(value) : value * u.factor; };
export const fromBase = (kind, id, base) => { const u = unitOf(kind, id); return u.parts ? u.from(base) : Number((base / u.factor).toFixed(u.dp)); };

const num = (v, dp) => Number(v.toFixed(dp)).toLocaleString('en');
export function say(kind, id, base) {
  const u = unitOf(kind, id);
  if (u.parts) { const [a, b] = u.from(base); return `${a} ${u.parts[0]} ${num(b, 1)} ${u.parts[1]}`; }
  return `${num(base / u.factor, u.dp)} ${u.name}`;
}

// The converter page. Factors are to grams, centimetres, millilitres and kilocalories.
export const CONVERT = {
  Weight: { milligram: 0.001, gram: 1, kilogram: 1000, ounce: 28.349523125, pound: 453.59237, stone: 6350.29318, tola: 11.6638, 'pao (shop, 250 g)': 250, 'ser (old, 80 tola)': 933.104, 'mann (40 kg)': 40000 },
  'Height and length': { millimetre: 0.1, centimetre: 1, metre: 100, inch: 2.54, foot: 30.48, yard: 91.44, kilometre: 100000, mile: 160934.4 },
  Kitchen: { millilitre: 1, litre: 1000, teaspoon: 5, tablespoon: 15, 'cup (240 ml)': 240, 'glass (250 ml)': 250, 'fluid ounce (US)': 29.5735, 'pint (UK)': 568.261, 'gallon (US)': 3785.41, 'gallon (UK)': 4546.09 },
  Energy: { kilocalorie: 1, kilojoule: 1 / 4.184 },
};
export const convert = (group, from, value) => Object.entries(CONVERT[group]).map(([name, f]) => [name, (value * CONVERT[group][from]) / f]);
