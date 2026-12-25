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

## Before you sew
Our own advice for this coat at its default options.

1. **Pick the cloth.** A medium-weight [woven](https://publicsewing.org/learn#woven) wool coating that presses well, and a smooth [lining](https://publicsewing.org/learn#lining) fabric.
   Avoid very thick or loosely woven wool for a first try: the pocket [welts](https://publicsewing.org/learn#welt) and [lapels](https://publicsewing.org/learn#lapel) fold it several times.
2. **Gather the rest.** Iron-on or sew-in [interfacing](https://publicsewing.org/learn#interfacing), matching thread, a [needle](https://publicsewing.org/learn#machine-needle) for heavy cloth, four coat
   buttons and a [press cloth](https://publicsewing.org/learn#press-cloth). A [tailor's ham](https://publicsewing.org/learn#tailor-s-ham) helps with the collar and sleeves. If you change the button
   count, buy that many.
3. **Shrink the wool first.** Steam it all over with the [iron](https://publicsewing.org/learn#iron) held just above it and let it dry flat, or
   ask a dry cleaner to do it. Pressing can shrink wool that hasn't been steamed.
4. **Make a [muslin](https://publicsewing.org/learn#muslin).** Try the coat in cheap cloth, over what you'll wear under it. Coat wool is
   expensive, and the fit is hard to change once the pockets are cut.
5. **Print and check.** Print at 100% and [measure the test square](https://publicsewing.org/sew-and-test#print) before cutting.
6. **Lay out and cut.** Keep each [grainline](https://publicsewing.org/learn#grainline) parallel to the [selvedge](https://publicsewing.org/learn#selvedge). If the wool has a [nap](https://publicsewing.org/learn#nap), lay
   every piece the same way up. The cloth, lining and interfacing are cut separately, so follow the
   label on each piece. The side panel **3** and sleeves **4** and **5** are cut again in lining.
7. **Cut the interfacing.** The labels ask for it on one collar layer **6** and the pocket welts **10** and **16**.
   Most wool coats also want it on the fronts **1** and [facings](https://publicsewing.org/learn#facing) **7**: cut it from those same pieces.
8. **Mark the cloth.** Copy the [notches](https://publicsewing.org/learn#notch), [centre front](https://publicsewing.org/learn#centre-front-and-back), pocket openings, button positions and the top of
   the [vent](https://publicsewing.org/learn#vent). Use thread or [chalk](https://publicsewing.org/learn#tailor-s-chalk) on wool, not a pen.
9. **Try a scrap.** Make one whole welt pocket in spare wool and lining before you cut into the fronts.

## Construction order
1. If lower pockets are selected, make their P welts and bags in the foreparts while they are flat.
2. If a breast pocket is selected, make its P8 welt and bag before closing the coat body.
3. Join the B front-body and C back-body seams; close CB to the top of the vent and fold its left lap back as a facing.
4. Sew the A shoulder seams.
5. Attach the under collar at E to the neckline and the top collar to the facings; sew the F facings to the front edges, turn and press.
6. Sew each sleeve's G front and H back seam, then set it at D into the armhole, easing the cap.
7. Make the lining: add the inside pocket, join front, side and back linings with a CB ease pleat, make and set sleeve linings, then bag to the coat and finish around the vent.
8. Finish the J body and sleeve hems; work BH buttonholes on the right front and attach buttons opposite.

## Changes and what isn't modelled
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
