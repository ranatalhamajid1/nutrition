// The equations behind the calculators page. Nothing here is sent anywhere.
const inRange = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;

export const LIMITS = {
  age: [18, 100, 'Age should be between 18 and 100.'],
  height: [120, 220, 'Height should be between 120 and 220 cm.'],
  weight: [30, 250, 'Weight should be between 30 and 250 kg.'],
};
export const ACTIVITY = { low: 1.2, light: 1.375, moderate: 1.55, high: 1.725 };

export function problems(p) {
  const out = {};
  for (const [key, [lo, hi, text]] of Object.entries(LIMITS)) if (!inRange(p[key], lo, hi)) out[key] = text;
  return out;
}

export const bmi = (weight, height) => weight / (height / 100) ** 2;

// WHO expert consultation, 2004: health risk rises earlier in Asian adults,
// so 23 and 27.5 are used here in place of 25 and 30.
export function bmiBand(v) {
  if (v < 18.5) return { id: 'under', text: 'Under the usual range' };
  if (v < 23) return { id: 'usual', text: 'In the usual range for South Asian adults' };
  if (v < 27.5) return { id: 'raised', text: 'Above the usual range for South Asian adults' };
  return { id: 'high', text: 'Well above the usual range for South Asian adults' };
}

// Mifflin-St Jeor
export const bmr = ({ sex, age, height, weight }) => 10 * weight + 6.25 * height - 5 * age + (sex === 'male' ? 5 : -161);
export const dailyEnergy = (p) => bmr(p) * ACTIVITY[p.activity];
export const weightRange = (height) => [18.5, 22.9].map((b) => b * (height / 100) ** 2);
export const water = (weight) => (weight * 33) / 1000;
