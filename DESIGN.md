---
name: Deficit
description: A calorie deficit tracker set like the nutrition panel on a food package.
colors:
  ink: "#201812"
  paper: "#fdf5e6"
  soft: "#5d5043"
  over: "#b5301a"
  mark: "#f5b324"
typography:
  display:
    fontFamily: "Archivo, Helvetica, Arial, sans-serif"
    fontSize: "min(76px, calc(50vw - 119px))"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo, Helvetica, Arial, sans-serif"
    fontSize: "40px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo, Helvetica, Arial, sans-serif"
    fontSize: "26px"
    fontWeight: 900
    lineHeight: 1.05
  heading:
    fontFamily: "Archivo, Helvetica, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 900
    lineHeight: 1.3
  body:
    fontFamily: "Archivo, Helvetica, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.3
    fontFeature: "tnum"
  value:
    fontFamily: "Archivo, Helvetica, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 800
    lineHeight: 1.3
    fontFeature: "tnum"
  small:
    fontFamily: "Archivo, Helvetica, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.3
rounded:
  none: "0px"
spacing:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  section: "20px"
components:
  panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "6px 10px 12px"
  hero-figure:
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    padding: "6px 0 4px"
  hero-figure-over:
    textColor: "{colors.over}"
  fact-row:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "5px 0"
    height: "34px"
  field-row:
    typography: "{typography.value}"
    padding: "5px 0"
    height: "52px"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.value}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "40px"
    width: "96px"
  input-focus:
    backgroundColor: "{colors.mark}"
  input-stacked:
    height: "48px"
    width: "100%"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.heading}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "54px"
  button-primary-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.heading}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "54px"
  button-secondary-active:
    backgroundColor: "{colors.mark}"
  tab:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.soft}"
    typography: "{typography.value}"
    height: "52px"
  tab-current:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.ink}"
  list-row:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    height: "44px"
  remove-button:
    textColor: "{colors.ink}"
    size: "44px"
  remove-button-active:
    backgroundColor: "{colors.mark}"
---

# Design System: Deficit

## Overview

**Creative North Star: "The Nutrition Label"**

Every screen is one printed nutrition panel: a warm carton-stock ground, a single brown-black frame, a heavy title, then facts stacked between rules of graded weight. The app looks like the thing the user is already holding and reading, so the day reads the way a package does: one big figure first, then a column of names on the left and numbers on the right.

Hierarchy comes from two things only: the weight of the type and the weight of the rule under it. A thick bar closes a group, a hairline separates rows inside it. There are no cards, no shadows, no rounded corners, no rings or progress bars; a percent is printed as a number in the right-hand column.

Colour is rationed like a second and third ink on a print job. Black does the work. Red means one thing (over the calorie budget, or an error). Yellow means one thing (this is selected, focused, pressed, or being scanned).

**Key Characteristics:**
- One framed panel per screen, filling the height, nothing outside it but the action bar and tabs.
- Rules of graded weight (1, 3, 6, 12px) carry the grouping.
- Names left, numbers right, tabular figures, heavy weight on the number.
- Square corners everywhere, flat ink, no depth.
- Black, white and grey, plus red and yellow with one job each.

## Colors

A one-colour print job on warm carton stock, with two spot inks held back for a single meaning each. The ground and ink were warmed from pure white and black at the user's request (2026-12-13); the cream ground is that request, not a default.

### Primary
- **Label Ink** (`ink`): all text, every rule and frame, the filled primary button, the camera viewfinder ground, focus outlines, the remove cross, the scrollbar.

### Secondary
- **Over Red** (`over`): the calories figure and its label when the day is over budget, the percent on the Eaten row when it passes 100, and error status text (camera refused, product not found). 6:1 on paper.

### Tertiary
- **Highlighter Yellow** (`mark`): the current tab, a focused input or select, a pressed secondary or remove button, the focus outline inside the black primary button, text selection, and the moving scan line. Always carries Label Ink on top, never white.

### Neutral
- **Paper** (`paper`): the ground of everything, including inputs, the footer, the dialog and its backdrop.
- **Soft Grey** (`soft`): secondary reading only: units after a field (g, kcal, kg), the amount beside a logged food, weight change deltas, notes, empty states, placeholders, tabs that are not current. 7:1 on paper.

### Named Rules
**The Two Spot Inks Rule.** Red is only "over budget or failed". Yellow is only "selected, focused, pressed or scanning". Neither is ever decoration, a category colour, or a fill for a group.

**The Calories Only Rule.** Only the calorie budget turns red. A macro over 100 percent of target stays in Label Ink, because going over on protein is not a fault.

## Typography

**Display, Body and Label Font:** Archivo (self-hosted variable font, weights 100 to 900, latin and latin-ext), falling back to Helvetica, Arial, sans-serif.

One family at two poles: 900 for anything that names or counts, 400 for anything that describes. Tabular figures are on for the whole document so right-aligned numbers stack in a column.

### Hierarchy
- **Display** (900, 76px, shrinking with the screen under 390px wide, line-height 0.86, tracking -0.03em): the single hero figure per screen, calories left on Today and the daily budget on Target.
- **Headline** (900, 40px, line-height 1, tracking -0.02em, balanced wrap): the panel title, one per screen.
- **Title** (900, 26px, line-height 1.05): the two-line label that sits beside the hero figure.
- **Heading** (900, 18px): section headings inside a panel and the text of primary and secondary buttons.
- **Value** (800, 16px): row names, right-column numbers, text typed into inputs, tab labels. Status messages use the same size at 600.
- **Body** (400, 16px, line-height 1.3): the line under the title, values that follow a row name, food names, empty states (kept to 34ch).
- **Small** (13px): notes under a list at 400 in Soft Grey, and the right-aligned column header at 800 in Label Ink.

### Named Rules
**The Two Weights Rule.** A name or a number is 800 or 900; a description is 400. Hierarchy never comes from colour or from a new typeface.

## Layout

A single column for a phone, capped at 480px and centred, filling the dynamic viewport height. The main area scrolls inside a 16px gutter (top gutter respects the safe area); the footer is fixed below it with the same 16px side gutter and the bottom safe area.

Inside the panel (6px 10px 12px padding) there is no grid, only stacked rows: each row is a flex line with the name at the left and the number at the right, 12px apart. Fact rows are at least 34px tall, field rows 52px, list rows 44px. A new section starts with 20px above its heading. Buttons that end a form sit 12px below the last rule and take the full width. In the footer the action bar is a flexible primary button, an 8px gap, and a 120px secondary button; the three tabs share the width equally.

Touch targets: 54px buttons, 52px tabs and field rows (the whole row is the label, so tapping anywhere focuses its input), 44px remove buttons.

There are no breakpoints. Wider screens get the same 480px column.

## Elevation & Depth

None. No shadows, no tonal layers, no blur. The add-food dialog is a full-height sheet of the same paper with a paper-coloured backdrop, so it replaces the screen instead of floating over it. Separation is done with rules.

### Named Rules
**The Rule Weight Rule.** Depth is line weight: 1px hairline between rows, 2px around an input, 3px for the panel frame, a section heading's underline, buttons, the tab bar's top edge and the viewfinder, 6px under the hero figure, 12px to close a group.

## Shapes

Every corner is square (0px), including inputs, selects, buttons, the dialog and the viewfinder. Form comes from solid black borders and bars at the five weights above. The only drawn marks are a two-stroke cross (14px, 2.5px stroke) for remove and a two-stroke chevron (12 by 8px, 2px stroke) on selects, both in Label Ink. The camera viewfinder is a 4:3 black box with a 3px frame.

## Components

### Panel
The printed label itself. A 3px Label Ink frame on Paper that is at least as tall as the scroll area. It opens with the Headline, then a line of Body text (one or two facts, spread to both edges) closed by a 12px bar.

### Hero figure
The one number the screen exists for. Title label at the left, Display figure at the right, bottom-aligned, closed by a 6px rule. When the day is over budget both the label and the figure turn Over Red, the label changes to "Calories over", and the rule stays Label Ink. The figure counts to its new value over 450ms with a quartic ease-out.

### Fact row
A line of the label: an 800-weight name followed by its value at 400, and an 800-weight number at the right edge, over a hairline. The last row of a group swaps the hairline for the 12px bar. A right-aligned 13px, 800-weight header ("% of target") names the number column. On the Eaten row the percent turns Over Red past 100.

### Field row and input
A form is the same label, with an input where the number would be. The row is the `<label>`: 800-weight name at the left, then the input and its unit in Soft Grey. Inputs and selects are 40px tall, 2px Label Ink border, Paper fill, 800-weight text, right-aligned; number inputs are 96px wide, the barcode number 168px, selects up to 62 percent of the row with a chevron at the right. A long text field (the food name) stacks instead: name above, full-width 48px input. Focus fills the control with Highlighter Yellow and drops the outline; the 2px border stays. Placeholders are Soft Grey.

### Buttons
Two variants, same box: 54px tall, 3px Label Ink border, 900-weight 18px text, square.
- **Primary:** Label Ink fill, Paper text. Pressed: inverts to Paper fill, Label Ink text. Keyboard focus: a 3px Highlighter Yellow outline inset 8px.
- **Secondary:** Paper fill, Label Ink text. Pressed: Highlighter Yellow fill. Keyboard focus: a 3px Label Ink outline offset 2px (the default for every focusable element).

One primary per view. There are no hover states; the product is touch-first.

### Tabs
Three equal text buttons under a 3px rule, 52px tall, 800 weight. Not current: Soft Grey on Paper. Current: Label Ink on a full Highlighter Yellow cell. Focus outline is inset 3px.

### List row
A logged food or a weigh-in: Body text at the left that wraps, an optional Soft Grey amount, an 800-weight right-aligned number (at least 52px wide), and on foods a 44px remove button holding the cross, which fills Highlighter Yellow while pressed. Rows are at least 44px tall over a hairline. Lists sit under a Heading with a 3px underline; newest first.

### Status, note and empty state
Status: 600-weight Body text that takes no space when empty and turns Over Red for failures. Note: 13px Soft Grey, one sentence explaining where a figure came from. Empty state: Body text in Soft Grey, at most 34ch, saying what to do next.

### Add dialog and viewfinder
A full-screen sheet holding its own Panel, entering with a 24px rise and fade (280ms, `cubic-bezier(0.16, 1, 0.3, 1)`). The viewfinder is a 4:3 Label Ink box with a 3px frame; a 3px Highlighter Yellow line spans 84 percent of its width and sweeps 60px either side of centre (1.6s, ease-in-out, alternating). Both animations and the hero count are off under reduced motion.

## Do's and Don'ts

### Do:
- **Do** build every screen as one Panel: Headline, a line of Body text, a 12px bar, then rows.
- **Do** separate with rules at the five set weights (1, 2, 3, 6, 12px) and close each group with the 12px bar.
- **Do** put names at the left and numbers at the right, 800 weight, tabular figures.
- **Do** keep every corner at 0px.
- **Do** show a share of a target as a printed percent in the number column.
- **Do** use Highlighter Yellow with Label Ink on top for selected, focused and pressed states.
- **Do** keep touch targets at 44px or more, and make the whole field row the label.
- **Do** give any new motion a reduced-motion off switch, as the three existing ones have.

### Don't:
- **Don't** use rings, gauges or progress bars; the direction refuses "the green ring on white cards".
- **Don't** add cards, shadows, gradients, blur or tinted section backgrounds.
- **Don't** round a corner, anywhere.
- **Don't** use Over Red for anything except over the calorie budget and errors, and don't turn a macro red for passing its target.
- **Don't** use Highlighter Yellow as a decorative fill or put white text on it.
- **Don't** add a second typeface or a weight between 400 and 800 for emphasis (600 is for status messages only).
- **Don't** add a second primary button to a view.
- **Don't** float the dialog over a dimmed screen; it replaces the screen on plain paper.

## Added 2026-12-13 (same system, no new tokens)

- **Meal heading row**: a list row in weight 900 with the meal's calories right-aligned; when the meal is empty today it carries a small outlined "copy yesterday" button (13px/800, 2px border) instead.
- **Chip**: quick amounts under the Amount field (serving, pack, half pack, 100 g): 44px high, 2px border, 16px/800, Highlighter Yellow when pressed.
- **Checkbox**: a 40px square field; checked is Highlighter Yellow with an ink tick.
- **Undo bar**: an ink bar above the action buttons for seven seconds after a removal, paper text, one yellow button.
- **Weight chart**: one 2px ink line (the smoothed trend), soft 4px dots with a paper ring for weigh-ins, a dashed soft rule for the goal, 13px soft labels; the touched day turns its dot yellow. The weigh-in list under it is its table view.
- **Hero figure fit**: the 76px numeral steps down in 2px until its row fits, so no number can cross the frame.
- **Light button**: a Chip in the bottom-right corner of the camera picture, shown whenever the camera runs; Highlighter Yellow while the light is on, and its label names the next action ("Light on" / "Light off").
- **"Of which" row**: a row for a part of the nutrient above it (sugars under Carbs, saturates under Fat), in the food form, on Today and on Target: name at 400 weight, indented 16px, as on a printed label. Saturates carry a percent of their daily limit; sugars carry none, because labels count natural sugars too.
