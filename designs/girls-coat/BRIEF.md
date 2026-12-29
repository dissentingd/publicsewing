# Girls' coat

**Source:** N. S. Sheifer, *System of Designing and Grading Ladies', Misses' & Children's
Garments* (New York, 1908), corpus `nssheiferssystem00shei` (not tracked; PDF pp. 32–33 box coat,
84–85 children's garments, 96 grading children's patterns). US 1908, public domain. Inches
below are Sheifer's.

**Block:** FreeSewing's Breanna, through Mitchell's box coat (`extends: ../womens-box-coat/spec.yaml`,
`lib/jacket.mjs`), whose construction Sheifer's box coat shares: two body pieces with the side
seams flared from the armhole and crossing below the waist, a small dart at the front neck, a
notched lapel and collar, a two-piece sleeve. Drafted from the child's own measurements (the
USDA sets in `designs/sizes/`), so it fits any size, adults included.

**Status:** draft. Not sewn.

## What the source shows
- **Children's garments** (p. 84, size 8, bust 26½): the same foundation as the ladies', drafted
  "in proportion the same as Ladies". "Dotted lines show the box coat which is drafted in
  proportion the same as Ladies": ¾ in taken out between back and front at the armhole, ¼ in
  added at the top of the back neck. Hip line 4 in below the waist.
- **Box coat** (p. 32, diagram p. 33):
  - the back let out ½ to 2 in at the waist "according to fullness of back";
  - side seams flared and crossing below the waist;
  - 1 in added at the neck point; a small notch (dart) at the front neck;
  - length "according to style";
  - lap 2½ in single-breasted, 3½–4 double-breasted;
  - "Pocket 3 inches below waist line", one each side, a slanted mouth.
  - For a full-length loose coat, the back at least 18 in and the front 27 in at the hem.
- **Grading** (p. 96): children's sizes ½ in apart in height and 1 in in waist length, the back's
  waist width the same for all.

## How it maps onto the block
| Feature | Sheifer | Here (option default) |
|---|---|---|
| Ease, flare, neck dart, collar, sleeve | As the ladies' box coat | The box coat's: `chestEase` 18%, `flare` 4.4% of the seat each side, the neck dart, notched lapel and collar, two-piece sleeve |
| Length | By style | `lengthBelowWaist` 58% of waist to floor: just below the knee |
| Lap | 2½ in on a 36 bust; 3½–4 in double-breasted | `buttonExtension` 6.9% of the chest; `doubleBreasted` off: on, the lap is `doubleExtension` 10.4% of the chest (3¾ in on 36), two rows each `buttonRow` 62% of the lap from CF, the facing at least 1½ laps wide |
| Buttons | Not given | `buttons` 4 |
| Pocket | 3 in below the waist, one each side | `pocketBelow` 30% of waist to seat; flap pockets; `ticketPocket` off |
| Children's figure | ¾ in out at the armhole, ¼ in up at the back neck | Not applied: Breanna is drafted from the child's own measurements |
| Sizes | Graded from size 8 | Every FreeSewing adult set and all 75 USDA children's sets |

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The pocket is a straight flap pocket**, the box coat's, not Sheifer's slanted mouth.
- **Double-breasted** (2026-11-01) is an option, off by default as in Sheifer's diagram; the
  rows' spacing is the women's peacoat's, not Sheifer's (he gives only the lap).
- Sheifer's adjustments for a child's figure aren't applied by hand; the measurements carry the
  child's proportions.

## Pieces
As the box coat, without the ticket pocket: back, front, facing, collar, top and under sleeves,
and each hip pocket's flap, jet and bag.

## Construction
Proposed making-up order for this unsewn draft:

1. Sew the N neck darts.
2. If hip pockets are selected, make the slanted P7 welts and bags before joining the coat body.
3. If a ticket pocket is selected as a variant, make its P10 welt and bag; the source draft has none.
4. Sew the CB centre-back seam and vent, then the A shoulders and B sides. Preserve the loose box shape.
5. Attach the collar at D to the neckline and the E front and back-neck facings to the front edges and lapels; turn and press.
6. Close the F front and G back sleeve seams, then set the sleeves at C, easing their caps.
7. Make the body and sleeve linings, attach them to the facings and finish the vent and H hems with lining ease. Work the BH front buttonholes and attach buttons.

## Collar (2026-12-26)
The collar's curve and front end are the women's box coat's: see [its brief](../womens-box-coat/BRIEF.md). The sleeve is the simple one only.

## Fitting the figure (2026-12-27)
`fitStance`, `fitBack` and `fitChest`, all 0 by default, are the womens-box-coat's: see [its brief](../womens-box-coat/BRIEF.md). Not draped or sewn.
