// Portions are counted in food exchanges, the way a dietitian counts them.
// Grams per one exchange:
export const EXCHANGES = {
  grain: { name: 'Roti, rice and grains', carbs: 15, protein: 3, fat: 1 },
  pulse: { name: 'Daal and beans', carbs: 15, protein: 7, fat: 0.5 },
  meat: { name: 'Meat, fish and eggs', carbs: 0, protein: 7, fat: 5 },
  veg: { name: 'Vegetables', carbs: 5, protein: 2, fat: 0 },
  milk: { name: 'Milk and dahi', carbs: 12, protein: 8, fat: 5 },
  fruit: { name: 'Fruit', carbs: 15, protein: 0, fat: 0 },
  fat: { name: 'Oil and ghee', carbs: 0, protein: 0, fat: 5 },
};

// part: which share of the plate it belongs to. "side" foods sit on the plate
// but are not counted in the half / quarter / quarter split.
export const FOODS = [
  { id: 'roti', name: 'Roti', portion: '1 medium', part: 'grain', r: 23, has: { grain: 2 } },
  { id: 'chawal', name: 'Chawal', portion: '1 cup, boiled', part: 'grain', r: 24, has: { grain: 3 } },
  { id: 'daal', name: 'Daal', portion: 'half a cup', part: 'protein', r: 17, has: { pulse: 1, fat: 1 } },
  { id: 'chana', name: 'Chana', portion: 'half a cup', part: 'protein', r: 17, has: { pulse: 1, fat: 1 } },
  { id: 'murgh', name: 'Chicken', portion: '1 piece, 85 g', part: 'protein', r: 19, has: { meat: 3 } },
  { id: 'kabab', name: 'Seekh kabab', portion: '1, about 60 g', part: 'protein', r: 17, has: { meat: 2 } },
  { id: 'anda', name: 'Egg', portion: '1, boiled', part: 'protein', r: 14, has: { meat: 1 } },
  { id: 'palak', name: 'Palak', portion: 'half a cup, cooked', part: 'veg', r: 20, has: { veg: 1, fat: 1 } },
  { id: 'salad', name: 'Salad', portion: '1 cup', part: 'veg', r: 23, has: { veg: 1 } },
  { id: 'dahi', name: 'Dahi', portion: 'half a cup', part: 'side', r: 15, has: { milk: 0.5 } },
  { id: 'seb', name: 'Apple', portion: '1 small', part: 'side', r: 14, has: { fruit: 1 } },
  { id: 'khajoor', name: 'Khajoor', portion: '3 small', part: 'side', r: 13, has: { fruit: 1 } },
];

export const food = (id) => FOODS.find((f) => f.id === id);

export function nutrition(ids) {
  const t = { carbs: 0, protein: 0, fat: 0 };
  for (const id of ids) {
    for (const [group, n] of Object.entries(food(id).has)) {
      for (const key of Object.keys(t)) t[key] += EXCHANGES[group][key] * n;
    }
  }
  return { ...t, kcal: t.carbs * 4 + t.protein * 4 + t.fat * 9 };
}

// How much of the counted plate each part covers, by area.
export function shares(ids) {
  const area = { veg: 0, grain: 0, protein: 0 };
  for (const id of ids) {
    const f = food(id);
    if (f.part in area) area[f.part] += f.r * f.r;
  }
  const total = area.veg + area.grain + area.protein;
  if (!total) return null;
  return { veg: area.veg / total, grain: area.grain / total, protein: area.protein / total };
}

// One plain sentence about the plate. The aim is the common plate method:
// about half vegetables, a quarter grains, a quarter protein.
export function advice(ids) {
  const s = shares(ids);
  if (!s) return ids.length ? 'Now add something from the main meal.' : 'The plate is empty. Add something you eat at home.';
  if (!s.veg) return 'No vegetables yet. Add palak or salad.';
  if (!s.protein) return 'No protein yet. Add daal, chana, egg or meat.';
  if (!s.grain) return 'No roti or rice. Fine for some people; add one if you want it.';
  if (s.grain > 0.4) return 'Roti and rice cover too much of the plate. Take one off, or add salad.';
  if (s.veg < 0.38) return 'Vegetables should cover about half. Add more salad or palak.';
  if (s.protein > 0.4) return 'More protein than one meal needs. Swap some for vegetables.';
  return 'This is a well shared plate: about half vegetables, the rest split between roti or rice and protein.';
}
