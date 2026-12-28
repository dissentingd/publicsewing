# Women's peacoat

**Source:** Merz, *Merz's Practical Cutting System for Ladies' Jackets and Cloaks* (New York,
1911), corpus `merzspracticalcu00merz` (not tracked). Diagram XXI, "Double-Breasted Jacket, Storm
Collar, Tight Back, Semi-Fitted Front", pp. 52–53 (PDF p. 55). US 1911, public domain. Inches
below are Merz's.

**Block:** FreeSewing's Breanna, through Mitchell's tailored jacket (`extends:
../tailored-jacket/spec.yaml`, `lib/jacket.mjs`): its princess seams, flare, lapel, collar,
facings, lining, set-in flap pockets and two-piece sleeve. Added for this coat: a
double-breasted front (`jacketLayout`'s `rows`), with two rows of buttons.

**Status:** draft. Not sewn.

## What the source shows
- **Double-breasted:** an overlap of 4¾ in at the top (9–49), ¾ in less at the waist (M–48,
  3¾), 4 in below (V–47 and at 25); the edge drawn through those points.
- **"For this style of overlap, it needs a 1¼-inch dart at 25"**: a dart at the neck.
- **Storm collar:** a deep collar, 4¼ in at the front (52–53), 3¾ at the back (25–58), its
  outer edge swept out ⅓ of the height for the turn; it can be worn up.
- **Tight back** (CB seam and side backs), **semi-fitted front** with its dart line.
- **Hip length** (diagram); buttons in two rows, from high on the chest to below the waist.
- No pockets are drawn.

## How it maps onto the block
| Feature | Merz | Here (option default) |
|---|---|---|
| Fit | Tight back, semi-fitted front | The tailored jacket's princess seams, looser: `chestEase` 18%, `waistEase` 20%, `seatEase` 12% (worn over a sweater) |
| Length | Hip length | `lengthBelowWaist` 28% of waist to floor (about 11 in below the waist) |
| Overlap | 3¾–4¾ in | `buttonExtension` 11% of the chest (4 in at bust 36), straight |
| Buttons | Two rows | `doubleBreasted` on; `buttons` 3 to a row, each row `buttonRow` 62% of the lap from CF (2½ in); holes on the outer row |
| Front seam | About 4¼ in from CF at the waist, the inner row about 1 in inside it | `frontSeamClear` 2.8% of the chest past the row (2.8% is 1 in of 36): the seam moves out from Breanna's waist dart, about 3¾ in from CF at Women 36 |
| Lapel and collar | Storm collar: no lapel, the front buttoned to the neck; the collar sewn from the front edge (25) round to CB, 3¾ in deep at the front and 4¼ at CB, its outer edge swept out ⅓ of the height | `lapelStyle` storm (`lib/jacket.mjs` `closed`): the top edge runs from CF neck straight out to the front edge, the top button 40% of the lap below the neck, the collar from CB to the front edge with square ends, `collarWidth` 28% of neck, constant depth (the default). Or `lapelStyle` notch, `lapelWidth` 32% and `collarWidth` 28% of the neck: a wide lapel turning at the bust line (`breakBelowBust` 0) and a deep turn-down collar |
| Pockets | None drawn | The tailored jacket's hip flap pocket; no breast welt or ticket pocket |
| Lining | Not given | `lining` on, as the tailored jacket |
| Facing | Not given | `facingWidth` 17% of the chest (wider than the lap) |

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The storm collar** (2026-11-01) is the default, `lapelStyle` storm (Dave, 2026-11-02); the
  notched or peaked lapel with a deep collar, and a single-breasted front, are the page's
  variants (`variants` in the spec). The storm collar's depth is constant, not 3¾ in at the front and 4¼ at
  CB, and no tab is drafted to fasten it across the throat when worn up.
- **Merz's neck dart** isn't taken; the bust shaping goes into the princess seams, as on the
  tailored jacket.
- **The overlap is straight**, not narrowed ¾ in at the waist.
- **The front seam's move** (2026-11-03): before it, the inner row's bottom button fell off the front piece on 95 of the 98 sizes. The
  seam moves out with the dart's width unchanged, which takes it away from the bust point (about 1 in at Women 36, more on men's sizes,
  where the dart reached CF) and narrows the side front. Merz's semi-fitted front has no seam over the bust, only a dart line from the
  chest down.
- **The inner row of buttons** can fall behind the facing's edge (the facing stops short of
  the princess seam); sew those buttons through the front and its interfacing.

## Pieces
As the tailored jacket, without the breast welt and ticket pocket: front, back, side back, side
front, facing, collar, top and under sleeves, back-neck facing, front and back lining, and the
hip pocket's flap, jet and bag.

## Construction
Proposed making-up order for this unsewn draft:

1. If hip pockets are selected, make each P14 pocket on the side fronts: prepare its flap and folded jet, stitch at the mouth, cut and turn, then close the bag.
2. If a breast pocket is selected as a variant, make its P12 welt and bag; the source draft has none.
3. If a ticket pocket is selected as a variant, make its P17 welt and bag; the source draft has none.
4. Join the PF front and PB back princess seams, then sew the A shoulder and B side seams.
5. Make the storm collar and attach it at D to the neckline; join the E front and back-neck facings and turn the front edges, lapels and collar.
6. Join each sleeve at its F front and G back seams, then set it at C into the armhole, easing the cap.
7. Make the body and sleeve linings (cut the side panels and sleeves again by the green dashed line) with a back ease pleat. Attach them to the facings and finish the H body and sleeve hems with lining ease.
8. Work BH buttonholes on the overlapping right front. Sew buttons on its inner row and on the left front beneath the holes, securing the inner row through interfacing where needed.

## Collar and sleeve (2026-12-26)
With lapels, the collar takes the tailored jacket's curve and front end; closed to the neck it's drafted as before. The
tailored sleeve (`sleeveCut`) is optional: see [the tailored jacket's brief](../tailored-jacket/BRIEF.md).

## Fitting the figure (2026-12-27)
`fitStance`, `fitBack` and `fitChest`, all 0 by default, are the tailored-jacket's: see [its brief](../tailored-jacket/BRIEF.md). Not draped or sewn.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
