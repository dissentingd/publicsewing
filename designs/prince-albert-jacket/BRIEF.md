# Prince Albert jacket

**Source:** Mitchell, *The New "Standard" Work on Designing and Pattern-Making of Ladies'
Tailor-Made Garments* (1921), corpus `newstandardworko00mitc` (book page = PDF page − 4). "Prince
Albert" cut tight-fitted jacket p. 48 (diagram p. 49), its skirt p. 50 (diagram p. 51). US 1921,
public domain. Inches below are Mitchell's (his standard figure: bust 36, waist 26½, hips 40).

**Block:** FreeSewing's Breanna, through the fitted jacket (`extends`), and `lib/jacket.mjs`, which
gained two things for this jacket: `waistSeam` and `backArmhole`.

**Status:** draft. Not sewn.

**Threadloop:** no free equivalent by name. 3 free results for "prince albert" (2026-11-03), none of them jackets; 48 for "peplum jacket", the closest a jacket from SHOWstudio and a blazer from Sewing Lab Milano. Their listings don't say either is drafted from measurements.

## What the source shows
"A tight-fitted waist line, cut through at the waistline and the skirt part cut in one piece from
the center front to the back seam."
- **Foundation:** the tight-fitted jacket's, single dart, with the same seams (p. 48).
- **Back seam:** curves into the armhole at 29, 3 in up from the chest line. At 28, on the chest
  line, the back is twice as wide as at the waist (26). The side part follows, ¼ in in front of 28
  and 29.
- **Pleat:** 1 in at the waist and 1½ in at the bottom, from 26 and from 30 downward.
- **Vent:** at the CB from 7 downward, also 1 in at the waist and 1½ in at the bottom.
- **Lap:** 2¼ in about 2½ in below the bust line, 1½ in at the waist, 2¼ in again at the hip line:
  "a semi-double breasted effect".
- **Lapel:** "generally, although not exclusively" peaked.
- **Skirt (pp. 50–51):** the parts below the waist, traced and laid together as one piece. Spread
  them at the bottom if more flare is wanted; no amount is given.
- **No length, button positions or pockets are printed or drawn.** The diagram's length below the
  waist reads about 16 in.

## How it maps onto the block
| Feature | Mitchell | Here (option default) |
|---|---|---|
| Back seam on the armhole | 3 in above the chest line | `backSeamRise` 55% of the way from the under-arm seam's top to the shoulder point (p. 49: 3 of about 5½ in) |
| Back seam at the chest | 28 from 8 is twice 26 from 7 | `backSeamChest` 200% of the back's waist width, kept inside half the way to the armhole |
| Lap at the break | 2¼ in, 2½ in below the bust line | `buttonExtension` 6.25% of the chest (2¼ of 36); `breakBelowBust` 11.4% of `hpsToWaistFront` (2½ of 22) |
| Lap at the waist, hip | 1½ in, 2¼ in | `lapWaist` 4.2%, `lapHip` 6.25% of the chest; straight on from the hip to the hem |
| Pleat | 1 in, 1½ in | `backPleatWaist` 2.8%, `backPleatHem` 4.2% of the chest, on the back and on the skirt |
| Vent | 1 in, 1½ in | `ventWaist` 2.8%, `ventHem` 4.2% of the chest |
| Skirt length | About 16 in (read) | `lengthBelowWaist` 40% of `waistToFloor` (16 of about 40) |
| Skirt laid together | Double lines, p. 51 | Laid edge to edge as an even fan: each panel keeps its waist width and flares by the jacket's usual share, so the seat stays as drafted |
| Extra flare | "the amount necessary" | `skirtSpread` 0% by default; the `flared` variant uses 4% of the chest at each of the 3 seams, our number |
| Lapel | Peaked, generally | `lapelStyle` peak; `notch` is a variant |
| CB, under-arm panel, ease, sleeve | As the tight-fitted jacket | Inherited from `fitted-jacket` |
| Collar | Not described | The tailored jacket's "mannish" collar, with its curve and narrower front end |
| Buttons | Not printed | 3 (inherited), on CF from the break to just above the waist seam |

## Pieces
Front, side front, under-arm panel and side back, all to the waist; the back, in one to the hem;
the skirt, in one from the front edge to the back seam; the facing, in one to the hem; back-neck
facing; collar; two-piece sleeve; lining for the front, back and skirt (side panels and sleeves are
cut in lining too).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. PF, SB and SF: join the front (1) to the side front (4), the side back (3) to the under-arm panel (20), then the under-arm panel to the side front.
2. W: join the bodice to the skirt (21) at the waist seam, matching the skirt's seam ends to the bodice's.
3. PB and CB: sew the back seam from the armhole down to the waist, back (2) to side back, then the centre-back seam to the top of the vent.
4. K: press the back's extension and the skirt's under together as the pleat and close the rest of that seam to the waist; lap the vent extensions.
5. A, D and E: sew the shoulders, then the collar (6) and facings (5), as the tailored jacket.
6. F, G and C: sew the top (7) and under (8) sleeves together, then set them in.
7. H and BH: line the body and skirt (10, 11, 22; cut the side panels, under-arm panel and sleeves again by the green dashed line), hem, and work the buttonholes and buttons.

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The ¼ in at 28 and 29 is left out.** Back and side back share one point on the chest line and
  one on the armhole, so the two sides of the seam can be matched to the same length. Mitchell's
  armhole is reshaped between that ¼ in and 32; ours keeps the armhole, and the sleeve that fits it.
- **Skirt's waist curve:** smoothed through the seam ends, where the bodice's is straight between
  them; the test allows 4 mm between the two.
- **Children and stout figures:** the CB and under-arm shaping scale away as on the fitted jacket,
  so their skirts are nearly straight. The vent stays, so the back is always cut in pairs.
- **Back lining:** one piece to the hem on the fold, with no vent or pleat of its own, left open
  over both when sewn. Not spelled out by the source.
- **No pockets**, as none are drawn. The bodice's seams and skirt could take them, unbuilt.

## Collar and sleeve (2026-12-26)
The collar's curve and front end are the tailored jacket's, and the optional tailored sleeve (`sleeveCut`) the fitted jacket's: see
[the tailored jacket's brief](../tailored-jacket/BRIEF.md).

## Fitting the figure (2026-12-27)
`fitStance`, `fitBack` and `fitChest`, all 0 by default, are the fitted-jacket's: see [its brief](../fitted-jacket/BRIEF.md). Not draped or sewn.

`fitSway`, 0 by default, is a sway back, also the fitted jacket's. Only the back runs on below the waist here, so it alone turns; the
skirt is unchanged, and hangs from the shorter waist seam at the back. Not draped or sewn.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
