# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS, no build step, hosted on GitHub Pages and used as an iPhone home-screen web app (user's choice, 2026-12-13).

## Users

The owner and a few friends or family, each on their own phone. No accounts. They are trying to lose weight by eating under their maintenance calories, and they log food at the moment of eating: in the kitchen, at a shop shelf, at a table, one hand holding the package.

## Product Purpose

Tell the user how many calories they have left today while staying in their deficit, and make logging a packaged food as quick as pointing the camera at its barcode. Success: logging a scanned food takes a few seconds, and the number left today is always the first thing visible.

## Operating Context

Opened many times a day for a few seconds each. Packaged food is scanned by barcode and looked up in the Open Food Facts database; food without a barcode is typed in by hand. Body weight is logged every so often.

## Capabilities and Constraints

- Daily calorie target is calculated: sex, age, height, weight, activity level and a weekly loss goal give maintenance calories minus the deficit.
- The target is held inside health limits: a minimum intake, a deficit of at most 30% of maintenance, no deficit at or below a healthy weight, no goal weight below it, adults only. README.md lists the numbers and their sources.
- Barcode scan with the phone camera, product lookup, amount in grams.
- Flashlight button in the scanner.
- Foods added before are kept on the phone and searchable; a barcode the database cannot fill is remembered once its label values are typed.
- Search Open Food Facts by name.
- Meals (breakfast, lunch, dinner, snack), copy yesterday's meal, change or remove a logged food with undo.
- Manual food entry (name, calories, optional macros).
- Protein, carbs and fat per food and per day, plus sugars and saturated fat ("of which" lines, as on an EU label). Saturated fat has a daily limit; sugars are shown without one.
- Weight log with a trend chart, a goal weight, and maintenance calories measured from logged intake and weight once there is enough data.
- English and Romanian.
- Backup to a file and restore from it.
- Works offline after the first visit (except new product lookups).
- All data stays on the device (localStorage). No server, no sign-in, no sync.
- Not built: history of past days, accounts, sharing between phones.
- It has to make sense to someone who is not the owner.

## Evidence on Hand

Nutrition data comes from Open Food Facts (open database, coverage varies by country and product). No product name or brand assets exist yet.

## Product Principles

- The number left today comes first.
- Logging must be faster than deciding not to bother.
- A missing or wrong database entry never blocks logging: the user can always type it.
- Nothing leaves the phone.
- Every number is for healthy weight loss (owner, 2026-12-14): when a calculation could go either way, it takes the more cautious figure.
