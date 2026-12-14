# Deficit

A phone web app that shows how many calories are left today while staying in a calorie deficit. Food is logged by scanning its barcode, picking a food used before, searching by name, or typing it in.

Live: https://schlafyy.github.io/calorie-deficit/

On an iPhone: open the link in Safari, Share, "Add to Home Screen", and allow the camera on the first scan.

## What it does

- **Today:** calories left, protein / carbs / fat with the day's sugars and saturated fat, foods grouped by meal, copy yesterday's meal, change the amount of a logged food, remove with undo.
- **Scan:** reads EAN and UPC barcodes with the camera, with a light button for dark shelves. The product comes from Open Food Facts with calories, protein, carbs, sugars, fat and saturated fat. If the database has no values, type them from the label once and the phone remembers that barcode.
- **Foods:** everything added before, favourites first, plus name search in Open Food Facts.
- **Weight:** weigh-ins, a smoothed trend line, a goal line, and the date the goal is reached at the current pace.
- **Target:** daily calories from sex, age, height, weight, activity and weekly loss, held inside the health limits listed below. After about two weeks of logging, maintenance is measured from real intake and weight instead of the formula.
- **Also:** English and Romanian, backup to a file and restore, works offline after the first visit.

## Data

Everything is stored in the browser's `localStorage` on the phone: `profile`, `days`, `weights`, `foods`, `lang`, `introSeen`. There is no server and no account. The only outside requests are product lookups to Open Food Facts and, on browsers without a built-in barcode reader, the reader library from jsDelivr.

Clearing Safari's website data deletes the log. "Save backup" on the Target tab is the only copy outside the phone.

## Files

| File | What it holds |
|---|---|
| `index.html` | The single page: Today, Weight, Target, the add-food dialog, the introduction |
| `app.js` | All screen behaviour, scanning, lookups, storage |
| `logic.js` | Pure calculations: target, portions, totals, weight trend, measured maintenance |
| `ro.js` | Romanian text, keyed by the English text |
| `style.css` | The whole look |
| `sw.js` | Offline copy; always asks the network first |
| `test.mjs` | Tests for `logic.js` and for translation completeness |
| `PRODUCT.md`, `DESIGN.md` | What the product is for, and its visual system |

## Working on it

No build step and no dependencies to install.

```sh
python -m http.server 8137   # then open http://127.0.0.1:8137/
node test.mjs                # prints "ok"
```

- Every text shown to the user needs a Romanian entry in `ro.js`; the test fails otherwise. In `index.html`, mark text with `data-t` as the last attribute of its tag.
- Pushing to `main` publishes to GitHub Pages within a minute or two. On the phone, reload twice to get the new version.
- The camera only works over https or on `127.0.0.1`.

## How the numbers are calculated

- Maintenance: Mifflin-St Jeor resting energy times an activity factor (1.4 mostly sitting, 1.5 some walking, 1.6 exercise 3 to 5 days, 1.75 hard exercise daily).
- Deficit: weekly loss in kg × 7700 kcal ÷ 7 days.
- Limits: never below 1500 kcal a day for men or 1200 for women; the deficit is at most 30% of maintenance; no deficit at or below BMI 18.5, and no goal weight below it.
- Protein 1.4 g per kg of body weight (counted up to the weight at BMI 25), fat 25% of calories, carbs the rest.
- Saturated fat: a limit of 10% of calories (WHO). Sugars are totalled without a limit, since labels give total sugars and the health limits are for added sugars.
- Measured maintenance: average intake minus weight change × 7700, kept between 10% under and 20% over the formula. It needs 10 fully logged days and weigh-ins two weeks apart.
- Adults only: the age field starts at 18.

The owner's rule (2026-12-14): every number must be for healthy weight loss. A change to this maths stays inside the limits above, and when in doubt takes the more cautious number. `test.mjs` holds a worked case for each limit.

### Where the numbers come from

Researched on 2026-12-14. "Read" means the source's own text was read; the rest are choices made for this app.

| Number | Basis |
|---|---|
| Mifflin-St Jeor with actual weight | Within 10% of measured resting energy for about 75% of adults with obesity (Frankenfield 2013, Madden 2016; abstracts read). |
| Activity 1.4 / 1.5 / 1.6 / 1.75 | FAO/WHO/UNU 2001: sedentary or light is 1.40 to 1.69. UK SACN 2011: measured median 1.63, lower quarter 1.49. NIH Body Weight Planner: 1.4 sedentary, 1.6 default (all read). Each step is the low end of its band, because people overstate activity. The classic 1.2 to 1.725 ladder was dropped: no validation was found for it. |
| Pace 0.25 to 1 kg a week | NHS: 0.5 to 1 kg a week. CDC: 1 to 2 lb a week (both read). |
| 1200 / 1500 kcal minimum | 2013 AHA/ACC/TOS guideline, recommendation 3a: 1200 to 1500 kcal for women, 1500 to 1800 for men (read from a copy of the guideline). Under 800 kcal needs medical supervision. |
| Deficit at most 30% of maintenance | A choice for this app, so a small person is not given a large person's deficit. The same guideline recommends a 500 or 750 kcal deficit and mentions 30% only as a method used in trials. |
| No deficit or goal under BMI 18.5 | The usual lower edge of the healthy range; a choice for this app. |
| Protein 1.4 g per kg | 1.2 to 1.6 g per kg is the range proposed for active weight loss (Mozaffarian 2025 advisory, read). Counting weight only up to BMI 25 is a choice for this app; no guideline fixes which weight to use. |
| Fat 25% of calories | EFSA: 20 to 35%. WHO 2023: 30% or less (press releases read). |
| Saturated fat at most 10% of calories | WHO 2023 (read). |
| Sugars without a limit | WHO's 10% limit is for free sugars; EU labels give total sugars. |
| Measured maintenance, 10% down and 20% up | People under-report intake by 12 to 20% even in studies (Subar 2003, abstract read). The 10% is a choice for this app. |

These are general estimates for healthy adults, not medical advice. The Target screen tells anyone pregnant, breastfeeding, under medical care or with a history of an eating disorder to ask a doctor first.
