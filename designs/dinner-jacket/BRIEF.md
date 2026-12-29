# Dinner jacket

**Source:** Simons, *Designing Sack Coats and Vests* (The Clothing Designer Co., New York, 1918),
corpus `designingsackcoa00simo` (tracked). Young men's tuxedo, Diagram X: text p. 18, plate p. 19
(PDF pp. 22–23). It is "made similar to the young men's English coat" (Diagram VIII, pp. 14–15),
itself drafted from the conservative sack (Diagrams I–V). US 1918, public domain. Inches below are
Simons', for his size 36.

**Block:** FreeSewing's Bent, through the sack coat (`extends: ../sack-coat/spec.yaml`, and so the
suit jacket's three-piece body in `lib/body3.mjs`). `body3Front` gained `cutaway` for the front cut
away below the button. Drafted from the wearer's measurements, so it fits any size.

**Status:** draft. Not sewn.

**Threadloop (2026-11-10):** "tuxedo" finds one free pattern, a women's blouse; "dinner jacket"
finds 30, none a jacket. No free equivalent was found.

## What the source shows
- **As the English coat:** "all the allowances and measurements are the same": its three-piece
  forepart, 30 in long, a little closer at the waist than the conservative sack.
- **Stand:** "only 1 inch is allowed for the button stand from T to U".
- **One button** at 10, on the waist line, where the lapel turns. The plate draws the lapel folded
  over the forepart, its edge a long curve from the shoulder to 10, with its point turned up past
  the notch.
- **Cutaway:** "from 10 to 27 is 1¾ inches. Line 23-27 is then squared to line 13, which gives the
  run of front": the edge runs straight to 27, then away toward the side, about 3 in at the hem
  (11 to 13) on the plate, to a rounded corner.
- **Vees:** ¼ in at the gorge (20), "which gives the garment a slight chest effect", and ¼ in at
  18; the large dart from the armhole (16-17) as on the English coat.
- **Pocket:** a slash pocket "made to sew right into the Vee" at 18 (18-22), or "a regular pocket"
  (24-26, about 5⅞ in, slanting down to the front). No breast pocket or vent drawn.
- **Shoulders** "drafted rather narrow"; the sleeve head ⅜ in higher than the regular sleeve.

## How it maps onto the block
| Feature | Simons (size 36) | Here (option default) |
|---|---|---|
| Chest, waist | As the English coat | `chestEase` 14%, `waistEase` 16% (the sack coat's `english` variant) |
| Stand | 1 in, CF in its middle | `buttonExtension` 1.4% of the chest: ½ in |
| Button | One, at 10 on the waist line | `buttons` 1, `breakAt` 100% (chest line to waist) |
| Lapel | Point turned up past the notch | `lapelStyle: peak` |
| Cutaway start | 27, 1¾ in below 10 | `cutawayTop` 17% of waist to seat (the 36 set's 10.3 in) |
| Cutaway | About 3 in in at the hem, 11 to 13, read from the plate | `cutawayWidth` 8.3% of the chest |
| Corner | Rounded about 2½ in at 13 | `hemCurve` 70% (× 10% of the chest) |
| Pocket | The regular pocket 24-26, no flap | `pocketFlaps` off; `lowerPocketBelow` 43% of waist to seat (24 about 4½ in below the waist), `lowerPocketWidth` 16% of the chest (5⅞ in), `pocketFromCF` 16% (about 5¾ in), `pocketSlant` 22% (26 about 1¼ in higher than 24) |
| Length, seat, cuff | As the sack coat | Inherited: `lengthBelowWaist` 122%, `seatEase` 19%, `cuffEase` 87% |
| Breast pocket, vent, sleeve vent | None drawn | `breastPockets`, `vent`, `sleeveVent` off |

## Changes and what isn't modelled
- **Double-breasted** (the `double` variant; 2026-12-29): the lap, two rows of buttons and square corners of the sack coat's double-breasted variant, without the cutaway. Its lapel turns on
  the waist line, as this jacket's does. Ours: Simons' dinner jacket is single-breasted.
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **A side panel** (the three-piece body) in place of Simons' forepart and its Vees: the gorge Vee
  at 20, the ¼ in at 18 and the dart 16-17 aren't cut; their suppression is in the side panel.
- **The slash pocket** sewn into the Vee isn't offered; the regular pocket is.
- **Narrow shoulders and the higher sleeve head** are Bent's, from the wearer's measurements.
- **The cutaway** is a straight slope from 27 to the rounded corner; Simons squares 23-27 to 13
  for its run and draws it slightly curved.
- **Faced lapels** (silk or satin) are a choice of cloth for the facing, not a pattern change; the
  pattern's facing runs from the shoulder round the cutaway to the hem.

## Pieces
As the sack coat: back (CB seam), side panel, front, facing, collar, top and under sleeves, the
lower pockets' welts and bags, and the lining (back-neck facing, front and back linings, inside
pocket; `lining` and `insidePockets`, on by default).

## Construction
Proposed making-up order; Simons gives no making-up sequence:

1. If lower pockets are selected, make the flapless P jetted pockets in the fronts, attaching and closing their bags.
2. If a breast pocket is selected as a variant, make its P8 welt and bag; the source draft has no breast pocket.
3. Close CB, join the C back-body and B front-body seams, then sew the A shoulders. Keep the back hem continuous without a vent.
4. Attach the collar at E to the neckline and gorge. Sew the F facings, turn the lapels and front edges, and press. The facing and upper collar may use silk or satin facing cloth.
5. Join each top and under sleeve at the G front and H back seams without a vent, then set it at D into the armhole.
6. Make the body and sleeve linings (cut the side body and sleeves again by the green dashed line), including the inside pocket if selected. Attach the lining to the facings and finish the J body and sleeve hems.
7. Work the BH front buttonholes and sew on the corresponding buttons.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.

## Collar curve (2026-12-29)

The collar is now the suit jacket's: its neck edge turns `fallCurve` 20 degrees from CB to the gorge, so the outer edge is longer than the seam and lies down, and its front end is `collarEnd` 120% of the lapel's notch edge. Until now it kept the first draft's slight curve and an end two to three times the notch. Checked by its lengths only: not draped or sewn. For its source see [the suit jacket](../suit-jacket/BRIEF.md).
