---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Today screen (whole app shell)

Scope: index.html, the single-page phone web app: Today, Weight, Target tabs and the add-food dialog.
Mode: Operate. Audience: the owner and a few friends, phone in one hand, a few seconds per visit.
Job: see calories left today; log a food by barcode or by typing.
Constraints: static files, no build step, iPhone Safari home-screen app, data in localStorage.

## Direction contract

**THESIS:** The day is set as the nutrition panel printed on every package, so the app looks like the thing the user is already reading in their hand. It refuses the green ring on white cards.

**OWN-WORLD:** Warm carton ground #fdf5e6 and brown-black ink #201812 (warmed from white and #111 at the user's request), a 3px black frame, 12px and 6px black bars between groups, 1px hairlines between rows, heavy Archivo numerals right-aligned in a column. Red #b5301a only for over budget and errors (darkened from the sketch's #d92b1e so 13px error text keeps 5.6:1 on white). Yellow #f5b324 only for selection, focus and the scan line. Square corners everywhere.

**STORY:** The user reads the number left, sees how protein, carbs and fat stand against target, taps Scan barcode, confirms grams, and sees the number drop.

**FIRST VIEWPORT:** At 390x844: framed panel with the title, date and budget line, a thick bar, "Calories left" beside a 76px numeral (it shrinks with the screen only below 390px wide), percent-of-target rows for eaten and the three macros, a thick bar, then today's foods between hairlines. Fixed at the bottom: a full-width black Scan barcode button with Type it beside it, then the three tabs.

**FORM:** The user's pick on the decision page (IMPECCABLE'S PICK card, grounded candidate 1 of 7), seed:9f57635525a9d949.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Open decisions

App name (working title: Deficit).
