// The equations behind the calculators. Everything is in kg, cm, kcal and mg/dL.
export const ACTIVITY = { low: 1.2, light: 1.375, moderate: 1.55, high: 1.725, very: 1.9 };
const between = (v, cuts) => cuts.findIndex((c) => v < c) === -1 ? cuts.length : cuts.findIndex((c) => v < c);

export const bmi = (kg, cm) => kg / (cm / 100) ** 2;
// WHO expert consultation, 2004: health risk rises earlier in Asian adults, so 23 and 27.5 stand in for 25 and 30.
export const BMI_CUTS = { asian: [18.5, 23, 27.5], world: [18.5, 25, 30] };
export const bmiBand = (v, scale = 'asian') => ['under', 'usual', 'raised', 'high'][between(v, BMI_CUTS[scale])];
export const weightRange = (cm) => [18.5, 22.9].map((b) => b * (cm / 100) ** 2);

const over5ft = (cm) => cm / 2.54 - 60;
export const IDEAL = {
  Devine: (sex, cm) => (sex === 'male' ? 50 : 45.5) + 2.3 * over5ft(cm),
  Robinson: (sex, cm) => (sex === 'male' ? 52 + 1.9 * over5ft(cm) : 49 + 1.7 * over5ft(cm)),
  Miller: (sex, cm) => (sex === 'male' ? 56.2 + 1.41 * over5ft(cm) : 53.1 + 1.36 * over5ft(cm)),
  Hamwi: (sex, cm) => (sex === 'male' ? 48 + 2.7 * over5ft(cm) : 45.5 + 2.2 * over5ft(cm)),
};

export const BMR = {
  'Mifflin-St Jeor': ({ sex, age, height, weight }) => 10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161),
  'Harris-Benedict (1984)': ({ sex, age, height, weight }) => (sex === 'male' ? 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age : 447.593 + 9.247 * weight + 3.098 * height - 4.33 * age),
};
export const bmr = BMR['Mifflin-St Jeor'];
export const katch = (lean) => 370 + 21.6 * lean;
export const dailyEnergy = (p) => bmr(p) * ACTIVITY[p.activity];

// Boer, 1984
export const leanMass = ({ sex, height, weight }) => (sex === 'male' ? 0.407 * weight + 0.267 * height - 19.2 : 0.252 * weight + 0.473 * height - 48.3);
// US Navy tape method, Hodgdon and Beckett, 1984
export function bodyFat({ sex, height, neck, waist, hip }) {
  const girth = sex === 'male' ? waist - neck : waist + hip - neck;
  if (!(girth > 0)) return NaN;
  const d = sex === 'male' ? 1.0324 - 0.19077 * Math.log10(girth) + 0.15456 * Math.log10(height) : 1.29579 - 0.35004 * Math.log10(girth) + 0.221 * Math.log10(height);
  return 495 / d - 450;
}

export const KCAL_PER_KG = 7700;
export const FLOOR = { female: 1200, male: 1500 };

export const water = (kg) => (kg * 33) / 1000;
export const fibre = (kcal) => (14 * kcal) / 1000;

// Institute of Medicine, 2009. kg over the whole pregnancy, then kg a week after week 13.
export const PREGNANCY = [
  { to: 18.5, total: [12.5, 18], week: [0.44, 0.58], twins: null },
  { to: 25, total: [11.5, 16], week: [0.35, 0.5], twins: [17, 25] },
  { to: 30, total: [7, 11.5], week: [0.23, 0.33], twins: [14, 23] },
  { to: Infinity, total: [5, 9], week: [0.17, 0.27], twins: [11, 19] },
];
export const pregnancyRow = (v) => PREGNANCY.find((r) => v < r.to);
export function pregnancyByWeek(row, week) {
  const first = [0.5, 2];
  return row.week.map((w, i) => (week <= 13 ? (first[i] * week) / 13 : first[i] + (week - 13) * w));
}

// Institute of Medicine energy equations for ages 3 to 18, 2005
const CHILD_PA = { male: { low: 1, light: 1.13, moderate: 1.26, high: 1.42 }, female: { low: 1, light: 1.16, moderate: 1.31, high: 1.56 } };
export function childEnergy({ sex, age, height, weight, play }) {
  const pa = CHILD_PA[sex][play], m = height / 100, grow = age < 9 ? 20 : 25;
  return sex === 'male' ? 88.5 - 61.9 * age + pa * (26.7 * weight + 903 * m) + grow : 135.3 - 30.8 * age + pa * (10 * weight + 934 * m) + grow;
}

export const averageSugar = (a1c) => 28.7 * a1c - 46.7; // ADAG study, 2008
export const a1cFrom = (mg) => (mg + 46.7) / 28.7;
export const a1cMmolMol = (a1c) => (a1c - 2.15) * 10.929;
export const ldl = (total, hdl, tg) => (tg < 400 ? total - hdl - tg / 5 : NaN); // Friedewald
