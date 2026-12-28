# Double-dart jacket

**Source:** Mitchell, *The New "Standard" Work on Designing… Ladies' Tailor-Made Garments*
(1921), corpus `newstandardworko00mitc` (tracked). "Tight-Fitted Jacket, Double Dart", pp.
46–47; the tight-fitted foundation, p. 42. US 1921, public domain. Inches are Mitchell's (bust 39).
The archived reading of this draft (`archive/recipes/mitchell/FINDINGS.md`) gives the
construction below.

**Block:** FreeSewing's Breanna, through the fitted jacket (`extends:
../fitted-jacket/spec.yaml`, `lib/jacket.mjs`): its princess seams, under-arm panel, shaped CB,
shawl collar, facings, lining and two-piece sleeve. Added for this jacket: a second front seam on
`jacketLayout` (`second`), which splits the side front in two.

**Status:** draft. Not sewn.

## What the source shows
- **Seven body parts and the sleeve**: back, side back, under-arm, side front, middle front,
  front, on the tight-fitted foundation (the CB in 2 in at the waist).
- **Two "darts"** on the front (52–46 and 57/58–47): above the bust they're seams carried over
  the shoulder (57–58 opens 1¼ in there); below, each opens into the waist suppression.
- **Shoulder width** "in this case 5½" (p. 36's foundation has 6).
- No length, lap or hem is printed ("finish as represented"); the lap is 1¼ in as drawn. **No
  collar** is drawn or described, and no pockets.

## How it maps onto the block
| Feature | Mitchell | Here (option default) |
|---|---|---|
| First dart | Seam 52–46 over the shoulder | The fitted jacket's princess seam (Breanna's bust dart split shoulder/waist) |
| Second dart | Seam 57/58–47 over the shoulder | `secondAt` 50% along the side front's shoulder, down to the waist half way to the under-arm seam, `secondSuppression` 12% of half the seat less half the waist, flaring to the hem |
| Back, under-arm, CB | Tight-fitted | The fitted jacket's (`cbSuppression` 30%, `underarmSuppression` 18%) |
| Collar | None drawn | The fitted jacket's shawl collar |
| Pockets | None drawn | None (`pockets`, `breastPocket` off) |
| Length, lap | As drawn, 1¼ in lap | The fitted jacket's: `lengthBelowWaist` 42%, `buttonExtension` 3.2% |

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The second seam moves in on a narrow chest.** Where the armhole would cut across it, it starts nearer the
  princess seam and runs straight down below the waist.
- **The second seam doesn't open at the shoulder** (Mitchell's 1¼ in at 57–58): its top is a
  point, so the front shoulder still matches the back's.
- **The shoulder width is Breanna's**, not 5½ in.
- **A shawl collar**: Mitchell's draft has none; it's the fitted jacket's.

## Pieces
As the fitted jacket without its pockets, plus the middle front: front, middle front, side front,
under-arm, side back, back (all cut 2), facing, back-neck facing, top and under sleeves, lining.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. PF, SD, PB, SF, SB and CB: join each front (1), middle front (21) and side front (4) in that order, matching the bust notches; join the side backs (3) to the backs (2) and the under-arm panels (20) between the front and back assemblies, then sew the centre-back seam.
2. A and D: close the shoulder seams, join the shawl collar at centre back, and sew its neck edge to the back neckline.
3. E: join the facings (5) and their shawl collar at centre back, sew them to the front edges and outer collar, turn and press.
4. F, G and C: sew each top sleeve (7) and under sleeve (8) together, then set the sleeves into the armholes, including the under-arm panels at their lower edges.
5. H and BH: assemble the lining (10, 11; cut the side panels, under-arm panel and sleeves again by the green dashed line) and attach it to the facings, finish the jacket and sleeve hems, then work the front buttonholes and sew on the buttons. This draft has no pockets.

## Collar and sleeve (2026-12-26)
The shawl collar's lean and the optional tailored sleeve (`sleeveCut`) are the fitted-jacket's: see [its brief](../fitted-jacket/BRIEF.md).

## Fitting the figure (2026-12-27)
`fitStance`, `fitBack` and `fitChest`, all 0 by default, are the fitted-jacket's: see [its brief](../fitted-jacket/BRIEF.md). Not draped or sewn.

`fitSway`, 0 by default, is a sway back, also the fitted jacket's. Not draped or sewn.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
