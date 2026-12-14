// node test.mjs
import assert from 'node:assert/strict';
import { target, per100, portion, totals, dayKey, dayNum, dayOf, mealAt, trend, smooth, measuredMaintenance } from './logic.js';

// 30-year-old man, 180 cm, 80 kg: BMR 10*80 + 6.25*180 - 150 + 5 = 1780
const t = target({ sex: 'male', age: 30, heightCm: 180, weightKg: 80, activity: 'sedentary', lossPerWeekKg: 0.5 });
assert.equal(t.maintenance, 2492); // 1780 * 1.4
assert.equal(t.kcal, 1942); // 2492 - 550
// 53-year-old woman, 168 cm, 96 kg, mostly sitting: the case that showed 1351 at a factor of 1.2
const her = target({ sex: 'female', age: 53, heightCm: 168, weightKg: 96, activity: 'sedentary', lossPerWeekKg: 0.5 });
assert.equal(her.kcal, 1668);
assert.equal(her.satfat, 19); // 10% of 1668 kcal at 9 kcal a gram
assert.equal(her.protein, 99); // 1.4 g per kg of 70.6 kg, her weight at BMI 25, not of 96
assert.equal(t.deficit, 550);
assert.equal(t.floored, false);
assert.equal(t.protein, 112); // 1.4 * 80, under BMI 25 so his own weight counts
assert.ok(Math.abs(t.protein * 4 + t.carbs * 4 + t.fat * 9 - t.kcal) < 10, 'macros add up to the target');

// A small woman asking for 1 kg/week is held at the floor, not sent to 700 kcal.
const f = target({ sex: 'female', age: 40, heightCm: 155, weightKg: 55, activity: 'sedentary', lossPerWeekKg: 1 });
assert.equal(f.kcal, 1200);
assert.equal(f.floored, true);
assert.equal(f.deficit, f.maintenance - 1200);

// The deficit is never more than 30% of maintenance: 1 kg a week would need 1100 of her 2218.
const w = { sex: 'female', age: 53, heightCm: 168, weightKg: 96, activity: 'sedentary', lossPerWeekKg: 1 };
assert.deepEqual([target(w).kcal, target(w).floored], [1553, true]);
// At the bottom of the healthy range (BMI 18.5 is 52.2 kg at 168 cm) there is no deficit at all.
const lean = target({ ...w, weightKg: 52 });
assert.deepEqual([lean.kcal, lean.deficit, lean.lean, lean.floored], [lean.maintenance, 0, true, false]);
assert.equal(target({ ...w, weightKg: 53 }).lean, false);

// Open Food Facts parsing
const p = per100({ product_name: 'Nutella', brands: 'Ferrero,Nutella', serving_quantity: '15',
  nutriments: { 'energy-kcal_100g': 539, proteins_100g: 6.3, carbohydrates_100g: 57.5, fat_100g: 30.9, sugars_100g: 56.3, 'saturated-fat_100g': 10.6 } });
assert.deepEqual(p, { code: '', name: 'Nutella, Ferrero', kcal: 539, protein: 6.3, carbs: 57.5, fat: 30.9, sugar: 56.3, satfat: 10.6, serving: 15, pack: 0 });
// the search API gives brands as a tagged list, and a code
const s = per100({ code: '3017620422003', product_name: 'Nutella', brands: ['xx:nutella'], product_quantity: 400, nutriments: { 'energy-kcal_100g': 539 } });
assert.equal(s.name, 'Nutella'); // brand already in the name is not repeated
assert.deepEqual([s.code, s.serving, s.pack], ['3017620422003', 0, 400]);
assert.equal(per100({ nutriments: { energy_100g: 418.4 } }).kcal, 100); // kJ only
assert.equal(per100({ product_name: 'x', nutriments: {} }), null);
assert.equal(per100(undefined), null);

assert.deepEqual(portion(p, 15), { kcal: 81, protein: 0.9, carbs: 8.6, fat: 4.6, sugar: 8.4, satfat: 1.6 });
assert.equal(portion({ kcal: 100 }, 50).sugar, 0); // a food saved before sugars were kept
assert.deepEqual(totals([{ kcal: 100, protein: 5 }, { kcal: 50, protein: 2.5, carbs: 1, fat: 3 }]),
  { kcal: 150, protein: 7.5, carbs: 1, fat: 3, sugar: 0, satfat: 0 });
assert.deepEqual(totals([{ kcal: 1, sugar: 8.4, satfat: 1.6 }, { kcal: 1, sugar: 1, satfat: 1 }]), { kcal: 2, protein: 0, carbs: 0, fat: 0, sugar: 9.4, satfat: 2.6 });
assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
assert.equal(dayOf(dayNum('2026-02-28') + 1), '2026-03-01');
assert.deepEqual([8, 12, 19, 23].map(mealAt), ['breakfast', 'lunch', 'dinner', 'snack']);

// Weight trend: 0.1 kg lost a day for three weeks
const ws = Array.from({ length: 22 }, (_, i) => ({ date: dayOf(dayNum('2026-03-01') + i), kg: 90 - i * 0.1 }));
const tr = trend(ws, 85, '2026-03-22');
assert.ok(Math.abs(tr.perWeek + 0.7) < 1e-9);
assert.ok(tr.now > 87.9 && tr.now < 88.3, 'smoothed weight lags the last weigh-in a little');
assert.equal(tr.reach, dayOf(dayNum('2026-03-22') + Math.ceil((85 - tr.now) / -0.1)));
assert.equal(trend(ws, 95, '2026-03-22').reach, null); // moving away from the goal
assert.equal(trend(ws.slice(0, 2), 85, '2026-03-22'), null); // two weigh-ins are not a trend
assert.equal(smooth([{ date: 'a', kg: 80 }, { date: 'b', kg: 90 }])[1].kg, 83);

// Measured maintenance: eating 2000 a day while losing 0.1 kg a day means burning 2770
const eaten = Object.fromEntries(ws.slice(0, 21).map((w) => [w.date, [{ kcal: 2000 }]]));
assert.deepEqual(measuredMaintenance(eaten, ws, '2026-03-22'), { kcal: 2770, days: 21 });
assert.equal(measuredMaintenance({ ...eaten, '2026-03-22': [{ kcal: 9000 }] }, ws, '2026-03-22').kcal, 2770); // today is ignored
assert.equal(measuredMaintenance(Object.fromEntries(Object.entries(eaten).slice(0, 9)), ws, '2026-03-22'), null); // too few days
assert.equal(measuredMaintenance(eaten, ws.slice(0, 5), '2026-03-22'), null); // weigh-ins too close together
// the measured value replaces the formula but cannot go more than 10% under it
const man = { sex: 'male', age: 30, heightCm: 180, weightKg: 80, activity: 'sedentary', lossPerWeekKg: 0.5 };
assert.equal(target(man, 2300).maintenance, 2300);
assert.equal(target(man, 2300).kcal, 1750);
assert.equal(target(man, 900).maintenance, Math.round(2492 * 0.9));
assert.equal(target(man, 9000).maintenance, Math.round(2492 * 1.2));
assert.equal(target(man, 2300).formula, 2492);

// Every text the app can show has a Romanian version.
import RO from './ro.js';
import { readFileSync } from 'node:fs';
const used = [
  ...readFileSync('index.html', 'utf8').matchAll(/data-t>([^<]+)</g),
  ...readFileSync('app.js', 'utf8').matchAll(/\bt\('([^']+)'/g),
].map((m) => m[1]);
assert.ok(used.length > 60, 'found the strings');
assert.deepEqual(used.filter((s) => !(s in RO)), [], 'strings missing from ro.js');
assert.deepEqual(Object.keys(RO).filter((s) => !used.includes(s)), [], 'ro.js entries nothing uses');
for (const [en, ro] of Object.entries(RO)) assert.deepEqual(ro.match(/\{\d\}/g)?.sort(), en.match(/\{\d\}/g)?.sort(), 'placeholders match: ' + en);

console.log('ok');
