# Raincoat

**Source:** Simons, *Designing Boys' and Juveniles' Clothing* (1922), corpus `designingboysjuv00simo`. "Raincoat", Diagram 36, pp. 105-107 (PDF pp. 111-113). The
book's contents page lists it at p. 118, which is wrong. US 1922, public domain. Size 12, in inches: breast 29, length 40, waist length 14¾.

**Block:** FreeSewing's Brian, through the overcoat (`extends`). No library changes: the stand and leaf are two `collar` pieces, as on the dress shirt. Drafted from
the wearer's measurements, so it fits men too.

**Status:** draft. Not sewn.

**Threadloop:** 10 free results for "raincoat" (2026-11-03), including coats from Modern Sewing Patterns and Bernina. Their listings don't say any is drafted from measurements.

## What the source shows
"This diagram is drafted three sizes larger than the regular breast measure. It is made to button up to the neck with a two piece collar."
- **Body:** a back and a forepart; the side seams leave the armhole at R and cross, so at the hem the forepart's reaches about 5½ in past S (to Z) and the back's about 2½ in the other way (to T). Those two are read from the plate.
- **Length:** 40 in; a slightly slanted CB (H, 1¼ in); a front 1¼ in lower at the hem (14 from 7).
- **Front:** a lap of 2¼ in (4 to 5); buttons as dots on CF, up to the neck.
- **Collar, "drafted in two parts":** a stand (15 to 17, 1½ in) and a leaf (17 to 18, 2¼ in).
- **Pockets:** a slanted mouth with a welt, from the waist line, and a large bag, drawn but not described.
- **Not given:** sleeve, lining, vent. "Shape the armhole, shoulder, neck and front as illustrated."

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Ease | Three sizes up | `chestEase` 26.5%: the overcoat's two sizes are 24%, the balmacaan's four 29% |
| Length | 25¼ in below the waist | `lengthBelowWaist` 315% of waist to seat (of the USDA boy C12's 8) |
| Sweep | 5½ and 2½ in at each side seam | `hemFlare` 12% of the seat at each edge: their mean, 4 of 33 |
| Front drop | 1¼ in | `frontDrop` 15% of waist to seat |
| Lap | 2¼ in on 29 | `buttonExtension` 7.8% of the chest |
| Buttons | Four, to the neck | `buttons` 4, `buttonTop` -210% of the lap, `buttonBottom` 75% of waist to seat (6 of 8) |
| Stand, leaf | 1½ in, 2¼ in | `standHeight` 10%, `collarWidth` 15%, `collarPoint` 5% of the neck |
| Pocket | Slanted, as drawn | `handPockets` on: `handPocketAt` 57%, `handPocketLength` 54%, `handPocketLean` 40%, `handPocketTop` 0 |
| Sleeve, vent, lining | Not given | The overcoat's sleeve; no vent, no lining |

## Pieces
Front, back on the fold, facing, sleeve, collar stand, collar leaf, and each pocket's welt and bag. With `flyFront`: the fly strip, cut 2 and interfaced.

## Construction
Proposed making-up order for this unsewn, unlined draft:

1. Make the slanted hand welt pockets on the fronts and close their bags.
2. If breast pockets are selected, prepare them and stitch them at P6 with their flaps.
3. If lower patch pockets are selected, prepare them and stitch them at P8 with their flaps.
4. Sew the centre-back seam and finish the vent, then join the A shoulders and B side seams. Finish exposed allowances for the chosen cloth; tape or fell them if a rainproof finish is required. Simons does not specify that finish.
5. Join the G collar outer edge and leaf to the stand, then sew it at D around the neckline to the front edges. Attach the E front facings and finish the collar and front edges. With a fly front, stitch its strip at FL as below.
6. Sew each F sleeve underarm seam, set the sleeves at C into the armholes, and finish the exposed armhole allowances.
7. If a belt is selected, prepare it and attach it at BT before finishing the coat hem.
8. Turn and secure the H coat and sleeve hems. Work a single row of BH front buttonholes and sew the buttons to the underlap.

**With a fly front**, before step 5: sew the two fly strips together round the front and ends, turn them, and work the buttonholes in them. After the facings are on, lay the strip inside the front that laps over (the wearer's left for men, right for women),
its front edge a little back from the coat's between the edge notches, and stitch it at FL through the front and facing. Leave out the buttonholes in step 8.

## Changes and what isn't modelled
- **Belted** (the `belted` variant; 2026-12-29): the mackinaw's belt, sewn on over the waist, where it holds the fullness in. Ours; Simons draws none.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Fly front** (`flyFront`, off; the `fly-front` variant; 2026-12-26): the buttons hidden behind the front that laps over, their holes in a strip `flyLap` 135% of the lap wide.
  Ours; the idea of a separate strip behind the facing, stitched down past centre front, is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only.
- **The sweep starts lower.** Simons' seams run straight from the armhole, so the coat widens all the way down. The coat family flares from the seat line, so this one is straighter to the hips and then widens to about the same hem.
- **The two sides' flare is equal,** not 5½ and 2½ in, and the panels don't cross on the pattern. The hem's total width is what's kept.
- **The back is cut on the fold,** without Simons' slight CB slant.
- **A very full coat on a stout figure:** the flare scales with the seat. Reduce `hemFlare` if it's more cloth than wanted.

## Lining ease (2026-12-28)

With `lining` on, `liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). The front and back linings are drafted with it, and the sleeve carries a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
