// Pure calculations, shared by app.js and test.mjs.

// Measured activity levels, not the classic 1.2 to 1.725 ladder, which sits below what people really burn:
// FAO/WHO/UNU 2001 and the NIH Body Weight Planner put sedentary at 1.4 to 1.5, UK SACN 2011 measured a median of 1.63.
// Each step is the low end of its band, because people overstate their activity.
export const ACTIVITY = { sedentary: 1.4, light: 1.5, moderate: 1.6, active: 1.75 };
const KCAL_PER_KG_FAT = 7700;
const FLOOR = { male: 1500, female: 1200 }; // never suggest eating below this
// Our own cautious cap, so a small person is not given a big person's deficit. The 2013 AHA/ACC/TOS obesity
// guideline recommends a 500 or 750 kcal deficit; 30% appears there only as one of the methods trials used.
const MAX_DEFICIT = 0.3;
// Lowest healthy weight for a height (BMI 18.5): no deficit at or below it, and no goal below it.
export const healthyMinKg = (heightCm) => 18.5 * (heightCm / 100) ** 2;

// Mifflin-St Jeor maintenance, minus the deficit a weekly loss in kg needs.
// `measured` (from measuredMaintenance) replaces the formula, held between 10% under and 20% over it:
// people log less than they eat (12 to 20% even when trying), so a low reading is the one to distrust.
export function target({ sex, age, heightCm, weightKg, activity, lossPerWeekKg }, measured = null) {
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
  const formula = Math.round(bmr * ACTIVITY[activity]);
  const maintenance = measured == null ? formula : Math.round(Math.min(formula * 1.2, Math.max(formula * 0.9, measured)));
  const lean = weightKg <= healthyMinKg(heightCm);
  const wanted = lean ? maintenance : Math.round(maintenance - (lossPerWeekKg * KCAL_PER_KG_FAT) / 7);
  const kcal = lean ? maintenance : Math.max(wanted, FLOOR[sex], Math.round(maintenance * (1 - MAX_DEFICIT)));
  // 1.2 to 1.6 g per kg is the range for losing weight; counted on weight up to BMI 25, so extra fat does not raise it.
  const protein = Math.round(1.4 * Math.min(weightKg, 25 * (heightCm / 100) ** 2));
  const fat = Math.round((kcal * 0.25) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const satfat = Math.round((kcal * 0.1) / 9); // a limit, not a target: WHO 2023, at most 10% of energy from saturated fat
  return { maintenance, formula, kcal, deficit: maintenance - kcal, floored: kcal > wanted, lean, protein, carbs, fat, satfat };
}

// Open Food Facts product -> values per 100 g, or null when it has no energy value.
export function per100(product) {
  const n = product?.nutriments ?? {};
  const kcal = n['energy-kcal_100g'] ?? (n.energy_100g != null ? n.energy_100g / 4.184 : null);
  if (kcal == null || !isFinite(kcal)) return null;
  // brands is "A,B" from the product API and ["xx:a"] from the search API
  const brand = String([].concat(product.brands ?? [])[0] ?? '').split(',')[0].replace(/^\w\w:/, '').trim();
  const name = product.product_name || 'Unnamed product';
  return {
    code: product.code ? String(product.code) : '',
    name: brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${name}, ${brand}` : name,
    kcal: Math.round(kcal * 10) / 10,
    protein: +n.proteins_100g || 0,
    carbs: +n.carbohydrates_100g || 0,
    fat: +n.fat_100g || 0,
    sugar: +n.sugars_100g || 0,
    satfat: +n['saturated-fat_100g'] || 0,
    serving: +product.serving_quantity || 0, // grams, 0 when the database has none
    pack: +product.product_quantity || 0,
  };
}

export function portion(p, grams) {
  const f = grams / 100;
  const r = (x) => Math.round((x || 0) * f * 10) / 10; // foods saved before sugars and saturates were kept have none
  return { kcal: Math.round(p.kcal * f), protein: r(p.protein), carbs: r(p.carbs), fat: r(p.fat), sugar: r(p.sugar), satfat: r(p.satfat) };
}

export function totals(entries) {
  const t = { kcal: 0, protein: 0, carbs: 0, fat: 0, sugar: 0, satfat: 0 };
  for (const e of entries) for (const k in t) t[k] += e[k] || 0;
  return t;
}

// Local calendar day, not UTC: a midnight snack belongs to the day the user is in.
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Day keys as day numbers, so dates can be subtracted.
export const dayNum = (key) => Date.UTC(+key.slice(0, 4), key.slice(5, 7) - 1, +key.slice(8, 10)) / 864e5;
export const dayOf = (num) => new Date(num * 864e5).toISOString().slice(0, 10);

export function mealAt(hour) {
  return hour < 11 ? 'breakfast' : hour < 16 ? 'lunch' : hour < 22 ? 'dinner' : 'snack';
}

// Least-squares slope of weight in kg per day.
function slope(ws) {
  const xs = ws.map((w) => dayNum(w.date)), ys = ws.map((w) => w.kg);
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return den ? xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / den : 0;
}

// Weigh-ins of the last 28 days -> rate of change and, with a goal, the day it is reached.
// Null until there are 3 weigh-ins at least a week apart: fewer is noise, not a trend.
export function trend(weights, goalKg = 0, today = dayKey()) {
  const ws = weights.filter((w) => dayNum(w.date) > dayNum(today) - 28);
  if (ws.length < 3 || dayNum(ws.at(-1).date) - dayNum(ws[0].date) < 7) return null;
  const perDay = slope(ws);
  const now = smooth(weights).at(-1).kg;
  const toGo = goalKg ? goalKg - now : 0;
  // only when moving towards the goal, and not further than a year out
  const days = toGo && perDay && Math.sign(toGo) === Math.sign(perDay) ? Math.ceil(toGo / perDay) : 0;
  return { perWeek: perDay * 7, now, reach: days > 0 && days <= 365 ? dayOf(dayNum(today) + days) : null };
}

// Exponential moving average: daily water swings fade, the direction stays.
export function smooth(weights, alpha = 0.3) {
  let avg;
  return weights.map((w) => ({ date: w.date, kg: (avg = avg == null ? w.kg : avg + alpha * (w.kg - avg)) }));
}

// What the body actually burns: average intake minus the energy in the weight that changed.
// Needs 10 logged days and weigh-ins two weeks apart within the last 28 days; today is left out (not finished).
export function measuredMaintenance(days, weights, today = dayKey()) {
  const from = dayNum(today) - 28;
  const ws = weights.filter((w) => dayNum(w.date) >= from);
  const eaten = Object.entries(days)
    .filter(([d]) => dayNum(d) >= from && d !== today)
    .map(([, entries]) => totals(entries).kcal)
    .filter((kcal) => kcal >= 800); // a day with less was almost certainly not logged in full
  if (eaten.length < 10 || ws.length < 3 || dayNum(ws.at(-1).date) - dayNum(ws[0].date) < 14) return null;
  const intake = eaten.reduce((a, b) => a + b) / eaten.length;
  return { kcal: Math.round(intake - slope(ws) * KCAL_PER_KG_FAT), days: eaten.length };
}
