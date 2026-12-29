# Peacoat

**Source:** Simons, *Designing Overcoat Patterns for Men and Young Men* (The Clothing Designer
Co., New York, 1916), corpus `designingovercoa00simo` (book page = PDF page − 4). D.B.
overcoat pp. 10–11, D.B. ulster collar overcoat pp. 28–29. US 1916, public domain. Inches below
are Simons' (the ulster is for a 38 breast, drafted by the 42).

**Block:** FreeSewing's Brian, through the mackinaw (`designs/mackinaw`, Simons 1918), whose
double-breasted front, convertible collar and sleeves it shares. The peacoat is the mackinaw's
spec with these defaults.

**Status:** draft. Not sewn.

## What the source shows
Simons has no reefer or pea jacket as such; a peacoat is his double-breasted overcoat cut to the
hip. Two of his drafts give its details:
- **D.B. overcoat (p. 10, diagram p. 11):** drafted as the single-breasted coat, plus a button
  stand 2½" each side of CF (5" in all), with a ½" V at the waist making it "semi-form fitting".
- **D.B. ulster collar overcoat (pp. 28–29):** a 7" stand (3½" each side of CF); the diagram
  draws one row of three buttons about 2⅝" from CF, the top about 5¼" below the chest line and
  the others about 6¾" apart. The collar is 4" deep at the back, cut to button up to the
  throat. A slanted welt pocket runs from just above the waist line down to the hip line
  (about 8" long, its foot about 12° toward the side), its top about 8" behind CF.
- **Length:** the overcoats run 40–50" from the nape; a peacoat is hip length.

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Ease | Semi-form fitting; the ulster is drafted four sizes up | `chestEase` 22% (the mackinaw's 24% is a work coat's), `bicepsEase` 32% |
| Length | 40–50" (overcoats) | `lengthBelowWaist` 130% of waist-to-seat: about 31½" from the nape at FreeSewing's men's 38 |
| Stand | 3½" each side of CF (ulster) | `buttonExtension` 9.2% of chest (3½/38) |
| Buttons | Three to a row, 2⅝" from CF, the top 5¼" below the chest line | `buttons` 3; `buttonRow` 74% of the half stand (2⅝/3½); `buttonTop` 150% of it (5¼/3½); `buttonBottom` 90% of waist-to-seat below the waist |
| Collar | Ulster collar: a notched lapel rolling to the top button, a deep collar sewn to the gorge (pp. 28–29) | `collarStyle` ulster: the lapel breaks at the top button, its crease through `neck` × 5% beyond the neck point; the gorge `gorgeAt` 55% along the front neck; `lapelWidth` 30% of neck from the crease (about 4½", the lapel point near the front edge line as drawn); the collar `collarWidth` 29% of neck (4" plus its stand), its point 8% of neck. Convertible, military and shawl collars stay available |
| Back | A centre seam, B–H (p. 29) | `vent` on: a CB seam with a vent `ventLength` 70% of waist-to-seat up from the hem (about 7½"), lapping `ventWidth` 5% of chest (2"), its top cut at 45° |
| Lining | (not drafted) | `lining` on: a back-neck facing (`neckFacingWidth` 14% of neck deep and along the shoulder, where the front facing meets it), a front lining from the facing to the side seam, a back lining on the fold below the facing with `liningPleat` 2.5% of chest extra at CB (cut in pairs with a vent); the sleeves cut again in lining |
| Pockets | Slanted welt, waist to hip line | `handPockets` on: a welt pocket, its top `handPocketTop` 10% of waist-to-seat above the waist and `handPocketAt` 56% of the front's chest width behind CF, `handPocketLength` 58% of that width long, leaning `handPocketLean` 21% toward the side per unit down (12°), the welt `handPocketWelt` 12% of the mouth; kept off the side seam and the hem |
| Belt, patch pockets | none | `belt`, `breastPockets`, `lowerPockets` off |
| Front hem | (overcoat) | `frontDrop` 10% of waist-to-seat |

## Construction order
1. Make the hand pockets: interface and fold the welts, stitch each welt and bag to the mouth, cut and turn the opening, secure the welt ends, then close the bags.
2. If breast pockets are selected, prepare them and stitch them at P6 with their flaps.
3. If lower patch pockets are selected, prepare them and stitch them at P8 with their flaps.
4. Sew the CB seam and vent, folding the left vent lap as its facing; join the A shoulders and B side seams.
5. Sew the G collar outer edge, turn it, then attach it at D to the neckline and gorge. Sew the E front facings around the fronts and lapels.
6. Sew the F sleeve underarm seams, then set the sleeves at C, easing the caps.
7. Make the lining (cut the sleeves again by the green dashed line): join its back and fronts with an ease pleat at CB, make and set the sleeve linings, finish around the vent, and attach it to the facings.
8. If a belt is selected, prepare it and attach it at BT before finishing the coat hem.
9. Finish the H coat and sleeve hems, leaving ease in the lining hem.
10. Work the BH buttonholes in two rows on the overlapping front (the wearer's left for men's, right for women's) and sew buttons opposite.

**With raglan sleeves**, there are no shoulder seams: leave the B sides open in step 4. Join each sleeve's front and back halves over the arm at A, sew them to the raglan lines of the front and back at C, then close the F underarm and B side in one,
from cuff to hem. That takes the place of setting the sleeves. The collar goes on after the sleeves. There is no lining: bind or fell the seams.

## Changes and what isn't modelled
- **Raglan sleeves** (the `raglan` variant; 2026-12-29): the mackinaw's raglan sleeve and military collar on this coat, ours, not Simons'. Raglan needs a convertible or military
  collar; with the notched or shawl one the sleeves stay set in, and the pattern tool says so. Unlined, as on the overcoat.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Not one of Simons' garments.** The peacoat is his double-breasted overcoat at hip length,
  with the ulster's stand, buttons, collar and pocket; the length and the ease are ours.
- **The ulster collar and lapel** are drafted our way (lib/lapel.mjs, shared with the women's
  jackets): Simons shapes the lapel "as illustrated" and refers the collar to his shawl collar
  draft; the depths and widths here are read off p. 29.
- **The vent and the lining are ours.** Simons draws a CB seam but no vent, and no lining. A
  naval peacoat often has neither (heavy melton, unlined); turn both off for that.
- **Both rows of buttons** are marked on the front, which is cut in pairs; only the outer row
  of the overlapping front shows.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). The front and back linings are drafted with it, and the sleeve carries a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
