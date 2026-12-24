// Each plan holds everything in the ones before it, so each adds one box to the tiffin.
export const PLANS = [
  { id: 'first-talk', name: 'First talk', price: 1500, per: 'once', box: 't_chawal', food: 'chawal', line: 'You want to know where to start.', adds: ['A 40 minute talk, online or in person', 'A look at what you eat on a normal day', 'Three changes to make first, in writing'] },
  { id: 'two-weeks', name: 'Two-week plan', price: 2500, per: 'once', box: 't_daal', food: 'daal', line: 'You want to try a plan before you commit.', adds: ['A 14 day meal plan from food you already cook', 'Portions in rotis, cups and spoons', 'One check-in at the end'] },
  { id: 'monthly', name: 'Monthly plan', price: 4500, per: 'a month', box: 't_palak', food: 'palak', line: 'You have weight to lose or gain, or habits to change.', adds: ['A plan for the whole month', 'A check-in every week, with weight and waist', 'A swap list for roti, rice, fruit and snacks', 'Questions on WhatsApp between check-ins'] },
  { id: 'condition-care', name: 'Condition care', price: 6500, per: 'a month', box: 't_kabab', food: 'kabab', line: 'You have diabetes, PCOS, high cholesterol, or a baby on the way.', adds: ['Your lab reports read and built into the plan', 'A new version of the plan every two weeks', 'Meals set around your medicine times'] },
  { id: 'three-months', name: 'Three months', price: 16500, per: 'for 3 months', box: 't_salad', food: 'salad', line: 'You want the change to stay.', adds: ['Three months together, at 5,500 a month', 'Plans for Ramadan, weddings and travel', 'A final plan to keep going on your own'] },
];
export const rupees = (n) => `Rs ${n.toLocaleString('en')}`;
export const plan = (id) => PLANS.find((p) => p.id === id);
