# Surtout

**Source:** Simons, *Designing Overcoats* (1916), corpus `designingovercoa00simo` (tracked). "Two Button D. B. Y. Men's Surtout", text p. 38, text and diagram
p. 39 (PDF pp. 42-43). US 1916, public domain. Inches below are Simons', for a 38 breast, drafted on a 20 and 21 scale.

**Block:** FreeSewing's Bent, through the suit jacket (`extends: ../suit-jacket/spec.yaml`, `lib/body3.mjs`): back, side body, front, lapel, collar, two-piece
sleeve. Added for this coat: a body cut off above the seat line, buttons in two rows on `body3Front`, and `body3Skirt`, the skirt.

**Status:** draft. Not sewn.

**Threadloop:** no free frock coat or surtout among the 6 results for frock coat (2026-11-03), all of them dresses and tops by name.

## What the source shows
- **The coat** (p. 38): "drafted with a high waist effect and a narrow shoulder". Breast 38, waist 16½, "fashionable waist" 18, full length 40.
- **Body:** back, side body, forepart, cut through at the fashionable waist; the forepart's waist falling toward the front (7 to 18).
- **Front:** double-breasted: "X to Y is 2¼ inches, ½ of the button stand". The lapel from 17 down 14 in to 16, two rows of two buttons, the first near the natural waist.
- **Vee:** "take out ¼ inch Vee at point 20".
- **Skirt** (p. 39): one piece: 26 down through 24 to 25, "1 inch longer than J-K"; the top from 26 to 21 "hollowing out 1 inch at point 27"; squared down from 21 to 22, out ¼ in at 22; the back seam
  "rounding out 1 inch at point 24".
- **Pockets:** a breast welt is drawn. Nothing else.

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Waist seam | 18 in against 16½ | `lengthBelowWaist` 14% of waist to seat |
| Front fall | About 3¾ in as drawn | `frontDrop` 35% |
| Stand | 2¼ in, half of it | `buttonExtension` 5.9% of the chest |
| Buttons | Two rows of two | `buttons` 2, `buttonRow` 62% of the stand (ours), `buttonBottom` 38% (about 4 in below the waist, as drawn) |
| Lapel break | At the top button | `breakAt` 100% |
| Skirt length | 23 in down the back seam | `skirtSeam` 216% of waist to seat |
| Skirt flare | 23°, measured off the diagram | `skirtLean` 23° |
| Back seam rounding | 1 in | `skirtRound` 9.4% |
| Chest | Drafted on 20-21 for 38 | `chestEase` 22%, `waistEase` 14% (ours) |

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Bent's body, not Simons' draft.** So the "narrow shoulder" is Bent's, and the side body's seams are the library's.
- **The skirt's top:** its length fits the three panels' bottoms, hollowed and rising by the front's fall. Simons rules it from 26 to 21.
- **The front's fall** is on the forepart only, the back and side body level, not a straight line 7-18 across all three.
- **The ¼ in Vee at 20 isn't drafted.**
- **The CF hem** is set from the back seam and the fall, a little shorter at the front than his: compare in a muslin.
- **Skirt facing:** cut on and folded back (ours). The body's is the suit jacket's.
- **Skirt pockets and the lining are ours.** The book draws neither, but a real coat wants both. A set-in flap pocket each side of the skirt: `skirtPocketWidth` 16% of the chest (6 in of 38), its
  level mouth `skirtPocketBelow` 38% of waist to seat below the waist seam, `skirtPocketAt` 30% of the way along. The lining as the suit jacket's: front and back linings on a back-neck facing, side body and
  sleeves cut again, an inside breast pocket; and the skirt cut again from the facing's inner edge. Both can be turned off.
- **No vent or sleeve vent:** none drawn.
- **Fit:** Simons draws a young man's coat. Children's and stout sizes draft, but it's a young man's cut.

## Pieces
Front, back (fold), side body (cut 2 each but the back), skirt (cut 2), facing, back-neck facing, collar, top and under sleeves, breast welt and bag, skirt pocket flap, welt and bag. In lining: front, back, side body, sleeves, skirt, inside pocket.

## Construction
1. If lower body pockets are selected as a variant, make their P welts and bags before closing the fronts.
2. If breast pockets are selected, make their P8 welts and bags while the fronts are flat.
3. If skirt pockets are selected, make their bags and flaps, hanging the flaps from the mouths.
4. Join the C back-body and B front-body seams, then close the skirt's CB seam and attach the skirt at the waist, matching each panel seam and the front edge.
5. Sew the A shoulders; attach the collar at E and the F front facings, turn the lapels and fold the skirt facing back.
6. Join each sleeve at its G front and H back seams, then set it at D into the armhole.
7. Make the lining (cut the side body and sleeves again by the green dashed line) the same way, skirt to body at the waist, and attach it around the facings and cuffs.
8. Finish the J body, skirt and sleeve hems; work the BH buttonholes and attach buttons.

## Checks
`test/surtout.test.mjs`: every size, the default, long, plain, and a wider stand and skirt. Seams between the panels, shoulders, collar, sleeve cap, the skirt's
top against the body's bottom, the buttons and the break, the pocket on the skirt with its bag above the hem, the lining's pieces.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.

## Collar curve (2026-12-29)

The collar is now the suit jacket's: its neck edge turns `fallCurve` 20 degrees from CB to the gorge, so the outer edge is longer than the seam and lies down, and its front end is `collarEnd` 120% of the lapel's notch edge. Until now it kept the first draft's slight curve and an end two to three times the notch. Checked by its lengths only: not draped or sewn. For its source see [the suit jacket](../suit-jacket/BRIEF.md).
