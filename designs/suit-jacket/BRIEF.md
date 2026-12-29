# Suit jacket

**Source:** inspired by ЕМКО СЭВ, vol. 3, *Base constructions of men's clothing* (Moscow, 1988):
its men's semi-fitted jacket. A private copy, not in the repository. In copyright: only its methods and
proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Bent, with the three-piece body from `lib/body3.mjs` (as the topcoat,
which this design extends), the notched lapel from `lib/coat.mjs` and a two-piece sleeve
from `lib/two-part-sleeve.mjs`: a tailored cut of our own, or Bent's.

**Status:** draft. Not sewn.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Chest ease | `chestEase` 15% |
| Waist | `waistEase` 17%, taken in at the two body seams (`backShare` 55% at the back seam) |
| Length | `lengthBelowWaist` 154% of waist to seat |
| Buttons | `buttons` 2, from the waist down 45% of waist to seat; `buttonExtension` 2% of chest |
| Lapel | `lapelWidth` 22% of neck from the crease, the gorge `gorgeAt` 55% along the front neck |
| Collar | A turn-down collar, `collarWidth` 19% of neck, cut in one, evenly curved from CB to the gorge (`fallCurve` 20°, ours), narrowing to a front end `collarEnd` 120% of the lapel's notch edge long (ours) |
| Front corners | `hemCurve` 70%: a radius of 7% of chest |
| Lower pockets | Level welts 58% of the front's chest width, 45% of waist to seat below the waist; `pocketFlaps` on, the flap 32% of the mouth deep |
| Breast pocket | `breastPockets` on |
| Vent | `vent` on, `ventLength` 110% of waist to seat |
| Sleeve | `sleeveCut` tailored (ours, below) or simple (Bent's); `sleeveVent` on: the back seam's last `sleeveVentLength` 47% of the wrist extended `sleeveVentWidth` 18% of the wrist on both sleeves, its top cut at 45°; `sleeveButtons` 2 on the top sleeve |
| Sleeve length | `sleeveLengthBonus` 0: the middle of the tailored hem at the wrist (ours; 3% past it until 2026-12-24) |
| Lining | The topcoat's: `lining` on (back-neck facing, front, side panel, back and sleeve linings), `insidePockets` on |

## Fitting the figure
**The front's own length** (`fitMeasured`, on; 2026-12-25). The block drafts the front to the wearer's back length. When the front length,
neck point to waist (`hpsToWaistFront`), has been measured too, the difference is taken up level across the front above the middle of the
armhole: about 1 cm shorter on FreeSewing's men's sets, ½ cm longer on the women's, none on the children's (their sets copy the back's). It's
capped at 6% of the back length: a full bust needs a dart, which this has none of. The measurement is optional.

Three settings for figures the measurements don't describe, ours (2026-12-25, `blocks/fit.mjs`), all 0 by default. Each is a
share of the back length to the waist and changes the pattern only above the middle of the armhole:
- `fitStance`: up for a stoop, which opens the back at CB, tapering to nothing at the armhole; down for a very upright stance,
  which opens the front the same way.
- `fitBack`, `fitChest`: the back or the front longer or shorter, level across, where the measurements don't settle it.

The neck and shoulder seams keep their lengths, near enough, and the sleeve is fitted to the new armhole. Sew a muslin to judge them. The
adjustments are inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only.

**Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28), for arms that hang forward (up) or back (down) of where the sleeve does. The
sleeve is cut the same but set in turned round the armhole, so its four cap marks move round it together, by that angle's share of
the armhole: about 1.5 mm a degree. The sleeve's seams then no longer sit where they did against the body's. Pin the sleeve at the
shoulder first and see how it hangs. Draped on a dress form with no arms (2026-12-26, men's 38, sewn mark to mark), the empty sleeve
hangs straight down at 0, and at 10 forward or back it swings about half that angle, its hem about 5 cm: its own weight takes back the rest.
Most arms hang a little forward, so the default is 5 (2026-12-28, ours; it was 0). Draped again, two runs at each setting, the hem hung
1.0 cm behind the armhole's centre at 0, and 0.6, 1.4 and 3.1 cm in front of it at 3, 5 and 7. For arms that hang straight, set it to 0. From the same book: turning the sleeve until it hangs right, then marking it again. Every design
with a two-piece sleeve has it.

## Construction order
1. If lower pockets are selected, make their P flaps, jets and bags while the fronts are flat.
2. If a breast pocket is selected, make its P8 welt and bag before closing the coat body.
3. Close CB and finish the vent, then join the C back-body and B front-body seams.
4. Sew the A shoulder seams.
5. Attach the collar at E to the gorges and back neck; sew the F facings and under collar, then turn the lapels and front edges.
6. Sew the G front and H back sleeve seams and vents, then set the sleeves at D into the armholes, matching the top mark to the shoulder seam and the single, double and underarm marks; ease or shrink the fullness between the single and double marks.
7. Make and attach the lining (cut the side body and sleeves again by the green dashed line); finish the J body and sleeve hems.
8. Work the BH front buttonholes and attach buttons, including the sleeve buttons on the vents.

## Changes and what isn't modelled
- **Geometry from Bent, not ЕМКО's tables**, so the jacket drafts at any size.
- **No chest or belly dart.** The three-piece body's two seams take the waist shaping; ЕМКО's
  darts into the pocket mouth aren't modelled (as on the topcoat).
- **The collar is cut in one**, not on a separate stand. Its curve (2026-12-24) makes the outer edge longer than the seam, so it lies
  lower and covers the seam; set from the pattern's geometry, not draped.
  It narrows evenly to the front (2026-12-25): as deep there as at the back, its end was about two and a half times the lapel's
  notch edge.
- **The lining pieces are ours**, as the topcoat's (2026-11-01): a back-neck facing, front, side
  panel, back and sleeve linings, and an inside breast welt (`insidePockets`) in the front
  lining at the chest line. The inside pocket's opening is half the
  front's width at the chest.
- **The tailored sleeve isn't ЕМКО's** (2026-12-24); see "What we took" below. The under sleeve's cap is
  the armhole's own lower part, widened if the arm needs it. `tailoredCapEase` 6% of the armhole is
  shrunk in over the crown between the two cap marks; below them the cap and armhole are the same
  length. It suits wool, which shrinks; choose simple for cotton or linen. Draped with the arms held
  out only, not with them hanging.
- **The sleeve vent's lap is ours** (2026-11-01): `sleeveVentWidth` 18% of the wrist (about 3 cm).

## What we took
From ЕМКО: a semi-fitted, single-breasted jacket with side panels, a notched lapel, flap pockets, a breast
welt, a back vent and two-piece sleeves with a buttoned vent. Our defaults are guided by its proportions; the
draft is ours.

The collar's curve and the tailored sleeve are inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 4th ed.
(Blackwell, 2006), the maintainer's own copy; in copyright and not in the repository. From it come the ideas
of turning the back of a collar so that it lies over its seam, and of an under sleeve that follows the armhole with the ease kept over the crown, and roughly how far the
inner seam sits from the fold and how much it hollows at the elbow. The curves, the way each length is
solved and the other proportions are our own.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm), cuts the lining higher under the arm, as on the [tailored
jacket](../tailored-jacket/BRIEF.md), with about 3 mm more at each side body seam. The side body and sleeves carry a dashed line for it; the
front and back linings are drafted with it. The jacket itself doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for
Women's Wear*, 2015, in copyright); the drafting is ours.

## Shoulder pads (2026-12-28)

`shoulderPad`, 0 by default, makes room for a pad, as on the [tailored jacket](../tailored-jacket/BRIEF.md): the shoulder and the upper armhole
rise, and the sleeve follows; the under sleeve and side body
sew in as before. Not draped or sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*, 2015, in copyright); the
drafting is ours.
