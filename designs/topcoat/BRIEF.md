# Topcoat

**Source:** inspired by ЕМКО СЭВ, vol. 3, *Base constructions of men's clothing* (Moscow, 1988):
its men's spring and autumn coat. A private copy, not in the repository. In copyright: only its methods and
proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Bent, through the military blouse (`designs/military-tunic`, Simons
1918), whose three-piece body (back, side panel, forepart: `lib/body3.mjs`), welt pockets and
two-piece sleeve it shares. The topcoat is the military blouse's spec with these changes.

**Status:** draft. Not sewn.

## What we took
A semi-fitted overcoat in the cut of a suit jacket: side panels, a centre back seam with a vent, slanted hip
welts, a turn-down collar and two-piece sleeves. Our defaults are guided by its proportions; the draft is ours.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Ease | `chestEase` 25%, `waistEase` 22%, `seatEase` 14%; the waist taken in at the two body seams as the military blouse's |
| Length | `lengthBelowWaist` 230% of waist-to-seat |
| Back | `vent` on: a CB seam with a vent `ventLength` 140% of waist-to-seat up from the hem, lapping `ventWidth` 4.5% of chest, its top cut at 45° |
| Side panel | The military blouse's side body, seams leaving the armhole 30% up the back and 12% up the front |
| Closure | `buttonExtension` 3.2% of chest; `buttons` 4 on CF, from below the collar to below the waist |
| Pockets | `lowerPockets` on: a welt below the waist, slanting down toward the front, its welt 18% of the mouth; `breastPockets` off |
| Collar | A turn-down collar `collarWidth` 27% of neck, front edge to front edge |
| Sleeves | FreeSewing's two-part sleeve fitted to the armhole; `cuffEase` 85% of the wrist |
| Lining | `lining` on: the facing runs to the shoulder and meets a back-neck facing `neckFacingWidth` 14% of neck deep; a front lining from the facing to the front seam, the side panel and sleeves cut again from lining, a back lining below the neck facing with `liningPleat` 2.5% of chest extra at CB (cut in pairs above the vent); `insidePockets` on: a welt in the left front lining at the chest line, half the front's width long |

## Construction order
1. If lower pockets are selected, make their P welts and bags in the foreparts while they are flat.
2. If a breast pocket is selected, make its P8 welt and bag before closing the coat body.
3. Join the B front-body and C back-body seams; close CB to the top of the vent and fold its left lap back as a facing.
4. Sew the A shoulder seams.
5. Attach the under collar at E to the neckline and the top collar to the facings; sew the F facings to the front edges, turn and press. With a fly front, stitch its strip at FL as below.
6. Sew each sleeve's G front and H back seam, then set it at D into the armhole, easing the cap.
7. Make the lining (cut the side body and sleeves again by the green dashed line): add the inside pocket, join front, side and back linings with a CB ease pleat, make and set sleeve linings, then bag to the coat and finish around the vent.
8. Finish the J body and sleeve hems; work BH buttonholes on the wearer's left front (men's; right for women's) and attach buttons opposite.

**With a fly front**, before step 5: sew the two fly strips together round the front and ends, turn them, and work the buttonholes in them. After the facings are on, lay the strip inside the front that laps over (the wearer's left for men, right for women), its front edge a little back from the coat's between the edge notches, and stitch it at FL through the front and facing. Leave out the buttonholes in step 8.

## Changes and what isn't modelled
- **Fly front** (`flyFront`, off; the `fly-front` variant; 2026-12-27): the buttons hidden behind the front that laps over, their holes in a strip `flyLap` 170% of the lap wide, as on the raincoat. Ours; the idea of a separate strip behind the facing, stitched down past centre front, is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only.
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Geometry from Bent**, through the military blouse's three-piece body; only ЕМКО's
  proportions are kept.
- **No chest or belly dart.** The waist is taken in at the side panel's seams instead, and stout
  figures are handled by Bent's own drafting.
- **The lining pieces are ours** (`lib/body3.mjs`, the coat library's lining on the three-piece
  body, 2026-11-01): ЕМКО lines the coat but gives no lining pattern. Turning `lining` off
  gives the old facing, which stops at the neckline.
- **The vent's length is ours.** ЕМКО's vent has no stated size.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
