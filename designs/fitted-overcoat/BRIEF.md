# Fitted overcoat

**Source:** Simons, *Designing Overcoats* (1916), corpus `designingovercoa00simo` (tracked). "Young Men's Three Button S. B. Form Fitting Overcoat", text p. 18, text and diagram p. 19 (PDF pp.
22-23). US 1916, public domain. Inches below are Simons', for a 36 breast, drafted on a 20 and 21 scale.

**The name:** the book's contents list "Form Fitting Overcoats, Y. Men's" at p. 18 and "French Overcoat, Y. Men's" at p. 19, but p. 19 is this coat's diagram and there's no other French draft. So this is the
French overcoat the queue asked for, if the book has one, under a plain name. The queue's pp. 42-44 are a mackinaw.

**Block:** FreeSewing's Bent, through the suit jacket (`extends: ../suit-jacket/spec.yaml`, `lib/body3.mjs`): body, lapel, collar, two-piece sleeve, lining. Added for this coat: `flare` on `body3Back` and `body3Front`.

**Status:** draft. Not sewn.

**Threadloop:** 3 free results for overcoat (2026-11-03): two coats and a cape, none of them a fitted overcoat by name.

## What the source shows
- **The coat:** form-fitting, three-button, single-breasted; breast 36, length 40.
- **Back:** CB shaped in 1¼ in at the waist (E to 20), a vent from 22 to the hem, with the skirt flared at the side seam (R to S 1 in; the forepart's seam crossing it to 5 at the hem).
- **Forepart:** a waist dart with a long slanted flap pocket below the waist, and a long slanted breast welt.
- **Front:** the lapel rolling from 9 to 16, about at the top button; three buttons; the hem falling 2 in to the front (11 to 12).

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Length | 23½ in below the waist | `lengthBelowWaist` 221% of waist to seat |
| Front hem | 2 in lower | `frontDrop` 19% |
| Flare | Measured off p. 19 | `hemFlare` 3.2% of the seat, on each panel's edge |
| Break | About half way from the chest line to the waist | `breakAt` 48% |
| Last button | About 6 in below the waist | `buttonBottom` 57% |
| Vent | About 21 in, 22 to the hem | `ventLength` 198%, `ventWidth` 4% of the chest |
| Pockets | A rising welt, a falling flap | `breast` and `lower` welts, `rise` as drawn |
| Chest and waist | Drafted on 20-21 for 36 | `chestEase` 18%, `waistEase` 14% (ours) |

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Three panels, not two.** Simons has a back and forepart with a waist dart; here Bent's side body does the shaping in two seams. The look from outside is closer to a fitted coat than a seam-for-seam copy.
- **Flare:** it goes on the seam edges, not by crossing the two pieces at the side seam as he draws it.
- **Lining and inside pocket** are the suit jacket's. He doesn't mention one, and a real overcoat wants it. It can be turned off.
- **Sleeves:** Bent's two-piece; no vent.
- **Sizes:** drafted for a young man, for any figure here.

## Pieces
Front, back (cut 2, CB seam and vent), side body (cut 2), facing, back-neck facing, collar, top and under sleeves, flap, welts and bags. In lining: front, back, side body, sleeves, inside pocket.

## Construction
1. If lower pockets are selected, make their P welts and bags on the flat fronts.
2. If breast pockets are selected, make their P8 welts and bags before closing the coat body.
3. Close the back CB seam and finish the vent; join the C back-body and B front-body seams.
4. Sew the A shoulders; attach the collar at E and the F facings, then turn the lapels.
5. Join each sleeve at its G front and H back seams and set it at D into the armhole.
6. Make the lining (cut the side body and sleeves again by the green dashed line) in the same order, attach it around the facings and cuffs, and leave it free at the vent.
7. Finish the J body and sleeve hems; work the BH front buttonholes and attach buttons.

## Checks
`test/fitted-overcoat.test.mjs`: every size, the default, a plain unlined one with no flare or vent, and a short, flared one. Seams, shoulders, collar, sleeve cap, the vent below the waist, the welts clear of the seam, the buttons and the break.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.

## Collar curve (2026-12-29)

The collar is now the suit jacket's: its neck edge turns `fallCurve` 20 degrees from CB to the gorge, so the outer edge is longer than the seam and lies down, and its front end is `collarEnd` 120% of the lapel's notch edge. Until now it kept the first draft's slight curve and an end two to three times the notch. Checked by its lengths only: not draped or sewn. For its source see [the suit jacket](../suit-jacket/BRIEF.md).
