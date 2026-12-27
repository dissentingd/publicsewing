# Winter coat

**Source:** inspired by ЕМКО СЭВ, vol. 3, *Base constructions of men's clothing* (Moscow, 1988):
its men's winter coat. A private copy, not in the repository. In copyright: only its methods and
proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, through the windbreaker (`designs/windbreaker`), whose
yoked back and front it shares, with a button front, turn-down collar and lining.

**Status:** draft. Not sewn.

## What we took
A straight winter overcoat with a shallow back yoke, a deep front yoke, a near-level welt on each hip and a
turn-down collar. Our defaults are guided by its proportions; the draft is ours.

The hidden stand is inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the idea only. So is the zip covered by a buttoned front;
there the front itself is cut on to cover the zip, here a separate flap does it, so that both fronts are cut alike.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Ease | `chestEase` 27%, `seatEase` 16%; `hemFlare` 3% of seat at each side seam, room to walk |
| Length | `lengthBelowWaist` 230% of waist-to-seat |
| Back yoke | `yokeDepth` 40% |
| Front yoke | `frontYokeDepth` 86% and `frontYokeArm` 92% of CF neck to the chest line |
| Closure | `buttonExtension` 3.2% of chest; `buttons` 4 on CF, from below the collar to just below the pockets |
| Zip under a flap | `zipFlap` off; in the `zip-flap` variant the fronts meet at CF over a zip, and a flap `zipFlapWidth` 5.5% of the chest wide (at least 3 cm), sewn into the edge of the front that laps over, buttons to the other. Not with the funnel, which buttons across. Ours |
| Pockets | `handPockets` on: front end `handPocketTop` 35% of waist-to-seat below the waist and `handPocketAt` 50% of the front's chest width behind CF, running back `handPocketLength` 43% of that width (kept off the side seam), rising `handPocketLean` 5% |
| Collar | A turn-down collar, `collarWidth` 27% of neck, front edge to front edge |
| Lining | `lining` on: the yokes, body pieces and sleeves cut again in lining |
| Hidden stand | `hiddenStand` off; on, the turn-down collar is cut in two on a curve under its fold: a stand `hiddenStandHeight` 36% of the collar's width high at CB, tapering to nothing over three quarters of the way to the front, turning `standCurve` 8° in to the neck, and a fall turning `fallCurve` 20° the other way. Ours. A setting, not a variant: worn, it looks the same |
| Funnel | `funnel` off; in the `funnel` variant it takes the turn-down collar's place: `funnelHeight` 24% of the neck, widening by `funnelFlare` 4°, front edge to front edge, two buttons on CF; the neckline eased to 22%. Ours |
| Hood | `hood` off; the windbreaker's hood can be turned on in place of the collar |

## Construction order
The joining order below is a proposed method for this unsewn draft.
1. P: with hand pockets on, make each lower-front welt and bag through the outer fabric, securing the welt ends before closing the bags.
2. X and Y: join the back and front yokes to the lower panels and topstitch their seams.
3. A and B: close shoulder and side seams.
4. R and K: if the hood is selected, join its crown and make its casing before attaching it.
5. D and E (and Z, the zip, under a flap: see below): attach the under collar to the neckline, the upper collar to the facings, then sew the facings to the front edges and turn. With the hood variant, attach the hood at the neck instead. With a hidden stand, first sew each stand to its fall, clipping the fall's curve, from CB to the notches; press the seams open and treat the two as one collar. The funnel goes on as the collar does, its ends in line with the front edges; work its two buttonholes with the coat's.
6. F and C: make the sleeves and set them into the armholes.
7. With the lining on, make it to match the shell and join it to the facings and back neck, allowing an ease fold at the hem.
8. H and BH: turn and secure coat and sleeve hems; work front buttonholes and sew on buttons.

**With a zip under a flap**, before step 5: sew the two flap pieces together round the outer edge and ends, turn, and work its buttonholes. In step 5, sew one side of the zip to each front edge at Z, face down, its top just under the collar seam; lay the flap over the zip
on the front that laps over (the wearer's left for men, right for women), raw edges together, before the facings go on. In step 8, sew the buttons at their marks on the other front only.

## Changes and what isn't modelled
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Geometry from Brian.** Only ЕМКО's proportions are kept.
- **The back is cut on the fold**, without ЕМКО's centre seam; a vent isn't drafted.
- **No side-seam shift, no belly dart, no pocket-line dart.** Brian's side seam stays where it is;
  stout figures get the front share of the waist (`lib/coat.mjs`) instead of ЕМКО's swing of
  the lower front.
- **No darts into the yoke seams**: Brian's back and front have none to close.
- **The sleeve** is FreeSewing's one-piece sleeve, not ЕМКО's two-piece sleeve.
- **The pocket's welt and bag** are the windbreaker's (`lib/body3.mjs` welt parts), sized from
  the mouth.
