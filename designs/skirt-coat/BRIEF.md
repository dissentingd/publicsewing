# Skirt coat

**Source:** N. S. Sheifer, *System of Designing and Grading Ladies', Misses' & Children's Garments* (1908), "Drafting a Skirt Coat," text PDF p. 80 and plate PDF p. 81 (`nssheiferssystem00shei`). Public domain.

**Block:** FreeSewing Breanna through the built `girls-coat`, which supplies the box body, neck dart, notched lapel, collar, pockets, two-piece sleeves, and child proportions.

**Threadloop:** A search for skirt and flared coats found similar commercial patterns, including [Erica Coat](https://threadloop.app/patterns/erica-coat-by-eseriel-patterns), but no free equivalent drafted from measurements.

**Status:** Draft, not sewn.

## What the source shows

Sheifer first cuts the coat's plain body parts. The skirt begins about 2 inches below the waist; this placement is a style choice. Its join curves around the body, and the front is about 1 inch lower than the back. The plate shows a broad, flared skirt and a small hip dart at B. The text places the front and side gore 3/4 inch apart about 1 1/2 inches below the waist, then laps them at the hip. The plate does not provide separate full-size cutting dimensions for the skirt.

## How it maps onto the block

The original box coat is divided into upper front/back and lower front/back pieces by one curved line on each half body. Both side cuts start the same distance from their armholes, keeping the bodice side seams matched. The hip dart is cloth added to the front skirt at the join: the side part moves out by the intake, and the side seam keeps its length and runs back in to the hem. The two top segments keep their original combined length, so after the dart is sewn the skirt join matches the bodice. The buttons stop above the join. The skirt-coat page has no pocket instruction or drawing, so the inherited pockets are off.

| Feature | Source | Draft default |
|---|---|---|
| Back skirt join | About 2 in below waist, by taste | `skirtDrop` 5.6% of chest, 2.02 in at a 36 in chest |
| Front drop | About 1 in lower than back | `frontSkirtDrop` 2.8% of chest, 1.01 in at 36 in |
| Side height and curve | Read from the plate | `skirtSideDrop` 1.4% and `skirtCurve` 0.7% of chest |
| Hip dart intake | 3/4 in separation at B | `hipDartIntake` 2.1% of chest, 0.76 in at 36 in |
| Hip dart depth and position | Shape and position read from the plate | `hipDartDepth` 6% of chest and `hipDartAt` 55% along the join |
| Body, flare, collar, sleeve | Plain coat parts | Inherited from `girls-coat` |

## Changes and what is not modelled

- **Double-breasted** (the `double` variant; 2026-12-29): two rows on the girl's coat's wider lap, stopping above the curved join. Ours.
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.

The plate lays several existing gores together to draw one skirt. This draft uses separate front and back skirts sewn at the side for the inherited box body. The dart takes out a small wedge at the join, with equal-length legs, and the cloth added for it leaves some fullness over the hip below its point; its depth is a plate estimate. The source's overlapping gore layout is represented by the curved join and dart, not reproduced as a one-piece skirt. The inherited lapel is a design choice from the built base; Sheifer gives no new lapel for this skirt treatment.

## Pieces

Upper front (1) and back (2), facing (3), collar (4), top and under sleeves (7, 8), front skirt
(13) and back skirt (14). Use the matching curved cut edges when joining the skirts; the front
skirt's dart intake is taken out before that seam is sewn. The letters are the codes on the
pattern map; Sheifer gives no sewing order, so this one is ours.

## Construction

1. Mark the dart legs, tips and curved joins. Sew the hip darts M on each front skirt (13) from the upper edge toward the tip, and press them toward the side.
2. Sew the neck darts N on the upper fronts (1) and press them toward the centre.
3. Join the upper fronts (1) and back (2) at the shoulders, A, and press the seams open.
4. Join the front skirts (13) to the upper fronts (1) along the curved edge J, and the back skirt (14) to the back (2) along K, matching centre and side ends. Press toward the bodice; the front hem should fall below the back as drafted.
5. Sew each side as one seam, B above the join and L below it, through upper front (1), back (2), front skirt (13) and back skirt (14). Press open.
6. Assemble each sleeve: join the top sleeve (7) to the under sleeve (8) at the front seam F and the back seam G, and press open.
7. Set each sleeve (7, 8) into its armhole C on the front (1) and back (2), matching the shoulder and pitch marks; press toward the sleeve.
8. Sew the collar (4) to the neckline D of the fronts (1) and back (2), then the facing (3) to the front edges E of the upper front and front skirt (13). Turn and press.
9. Turn and stitch the hems H of the skirts (13, 14) and sleeves (7, 8). Work the buttonholes BH at the marks on the upper fronts (1), above the skirt join, and sew on the buttons.

## Collar and sleeve (2026-12-26)
The collar's curve and front end and the optional tailored sleeve (`sleeveCut`) are the womens-box-coat's: see [its brief](../womens-box-coat/BRIEF.md).

## Fitting the figure (2026-12-27)
`fitStance`, `fitBack` and `fitChest`, all 0 by default, are the womens-box-coat's: see [its brief](../womens-box-coat/BRIEF.md). Not draped or sewn.
