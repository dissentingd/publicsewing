# Riding frock coat

**Source:** Merz, *Practical Cutting System for Ladies' Jackets and Cloaks* (1911), Diagram XIV,
"Riding Frock Coat", printed pp. 38–39 (text PDF p. 40, plate PDF p. 41), `merzspracticalcu00merz`.
US 1911, public domain.

**Block:** extends `fitted-jacket` (Breanna, `lib/jacket.mjs`), with `jacketLayout`'s `waistSeam`: every
panel but the back stops at the waist, and a one-piece skirt is laid out from the panels' waists.

**Threadloop:** no free riding coat or frock coat ("frock coat" finds only dresses). Nothing listed is
this garment or says it's drafted from measurements.

**Status:** draft. Not sewn.

## What the source shows
- **Length:** 36 in, R to 44; "the draft is the same for longer or shorter length".
- **Upper coat:** drawn as Diagram IV. The back opens opposite J, the "skirt seam effect", a little
  below the short waist line.
- **Opening:** M to d, 4 in below the level waist.
- **Lapels:** ¾ in out from M to 43 and from d to 48, as wide as from CF to the first dart, folded back
  on the line 49 to 51.
- **Skirt:** drafted on its own. It is swept from pivot 6 through the waist, the hip line and the hem,
  with the hip measured as 20 in plus ½ in ease on the half.
- **Plate (p. 41):** a long back seam curving into the armhole, a broad swept hem, a turned lapel.
- **Not given:** the hem's sweep as a number, sleeve, collar, pockets, buttons.

## How it maps onto the block
Reference size `cisFemaleAdult36`.

| Feature | Merz | Here (option default) |
|---|---|---|
| Length | 36 in overall | `lengthBelowWaist` 48% of waist to floor, about 20 in below the waist |
| Hip ease | ½ in on a 20 in half hip | `seatEase` 2.5% of the seat |
| Lapel extension | ¾ in | `buttonExtension`, `lapWaist`, `lapHip` 2.1% of the chest (¾ in at 36 in) |
| Skirt sweep | Broad, not numbered | `skirtSpread` 7% of the chest per skirt division, from the plate |
| Break | 4 in below the level waist (text) | `breakBelowBust` 11.4% of HPS to waist front, where the plate draws it, above the waist |
| Back seam | Curving into the armhole | `backSeamRise` 55%, `backSeamChest` 200%: ours |
| Back pleat, vent, CB shaping | None drawn | 0 |
| Collar | Not given | The parent's: `collarWidth` 20% of the neck, `fallCurve` 20 degrees from CB to the gorge and `collarEnd` 120% of the lapel's notch edge (both ours, see "Collar and sleeve"), `collarPoint` 5% |
| Pockets | None drawn | Off |

**Variant:** `fuller` (Fuller skirt): `skirtSpread` 11%. Ours.

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The break follows the plate, not the text:** the text puts the opening 4 in below the waist, but the
  plate draws the lapel's break above it.
- **The back is cut in pairs,** because the shared waist-skirt construction has a CB seam; Merz puts
  it on the fold.
- **The back's opening at the waist is left out.**
- **Sleeve and collar** are the fitted jacket's: Merz gives neither here.
- **The upper panels** are the parent's divisions, an approximation of the plate's.
- No pockets or pleats.

## Pieces
Front, side front, under-arm, side back and back (each cut 2), skirt (cut 2), facing, back neck facing,
collar, top and under sleeves; front, back and skirt lining.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. PF, PB, SF, SB and CB: sew the upper panels, front (1), side front (4), side back (3), back (2) and under-arm panel (20), and the centre-back seam.
2. W and K: join the skirt (21) to the upper coat at the waist, matching the division marks, and close the back pleat and vent.
3. A, D and E: sew the shoulders, then the collar (6) and facings (5), the lapels turned back on the roll line.
4. F, G and C: make the two-piece sleeves (7, 8) and set them, then line the coat and skirt (10, 11, 22; cut the side panels, under-arm panel and sleeves again by the green dashed line).
5. H and BH: hem, then make the buttonholes and sew on the buttons.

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
