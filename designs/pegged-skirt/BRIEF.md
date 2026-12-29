# Pegged skirt

**Source:** inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy; not in the repository. In copyright: only its method is used. This text and the pattern are our own.

**Block:** none. Drafted from the waist, seat, waist to seat and waist to floor (`lib/pegged-skirt.mjs`). The back is our [straight skirt](../straight-skirt/BRIEF.md)'s, drawn in at the hem.

**Status:** draft. Draped in 3D once; not sewn.

**Threadloop (2026-12-28):** the two free results for "pegged skirt" aren't skirts. "Tulip skirt" finds 17 free patterns; Sew Different's Spring Tulip Skirt is the nearest. Whether it's drafted from measurements wasn't checked.

## What we took

Cuts slanting from the front waist to the side seam, each opened at the waist into a pleat, and side seams tapered to a narrow hem. The pleats take the darts' place in front.

## Options and proportions

All the numbers are ours.

| Feature | Default | Option |
|---|---|---|
| Room | 2% at the waist, 4% over the seat before the pleats | `waistEase`, `seatEase` |
| Waist shaping | 45% in the side seams, the rest in the front pleats and back darts | `sideShaping` |
| Pleats | 3 each side of the front | `pleats` (2 to 4) |
| Fullness | each opens by 6% of the waist, about 5 cm on a women's 36, plus its share of the darts | `pleatOpening` |
| Where they sit | from 38% to 86% of the half front waist | `pleatStart` |
| How low they point | the first to 78% of the way down the side seam, the last to just under the hip, the others between | `pleatReach` |
| Narrowing | each side seam in by 2.5% of the seat at the hem | `peg` |
| Length | 56% of waist to floor, about the knee | `skirtLength` |
| Back darts, vent, zip, waistband | as the straight skirt's | `backDart`, `vent`, `ventLength`, `ventWidth`, `zipLength`, `waistbandHeight` |

## How the front is drafted

- It starts as a quarter of a straight skirt with its side drawn in. Each cut stays joined at the side seam and turns there, so the side seam keeps its
  length while the waist opens. The bends this leaves in the side seam are rounded off.
- The width a front dart would take is shared between the pleats, so there are no front darts.
- The waist edge rises to a point inside each pleat. Folded, that edge lies along the waist and is caught in the waistband.
- The back's side seam is matched to the front's.

## Changes and what isn't modelled

- **A straight waistband.** The source's is pointed at the centre front, with the skirt dipped to match; ours is plain.
- **A vent** in place of a slit. A narrow hem needs one or the other: without it, check that you can walk and climb stairs.
- **A waist as big as the seat** gets no darts and straight sides; the pleats then add fullness only.
- **The pleats are held only at the waist.** How far they stand out depends on the cloth.
- **Children's sizes** draft, but an elastic waist suits the youngest better than a zip and band.

## Draped (2026-12-28)

One 3D drape on a women's 36, in cotton, standing. The skirt stays up at the waist, the front is full from the pleats down over the hips, and
the hem hangs level and narrow, just above the knee. The pleats' fullness doesn't stay in
straight lines to the side seams: below the hips it falls into soft folds that sweep round the front of the thighs from side to side. A crisper cloth may hold the fan further down;
that wasn't tried. The pleats were only closed at the waist edge, not folded flat and pressed, so they gaped by up to 2 cm at the top. The drape had
no zip, vent or hem, and didn't walk or sit: room to step is still for a muslin to show.

## Pieces

Front (1, on the fold), back (2, cut 2) and waistband (3).

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces.

1. On the front (1), fold each P pleat: bring its solid line onto its dashed line, right sides out, so that the fold faces the side seam and the cloth underneath lies toward the centre. Check that the waist edges lie level, and tack across them.
2. Sew the D darts in the backs (2) and press them toward the centre.
3. Set the zip into the centre back above its notch, and sew the CB seam below it, to the top of the vent, or to the hem without one.
4. For a vent, sew across its slanted top at V. Turn one side in on the marked line, so that it laps over the other, and stitch the slanted edge through to hold it.
5. Sew the S side seams, matching the hip notches. The front's curves in and the back's is nearly straight, but they're the same length.
6. Interface the waistband (3). Sew it to the W waist, matching its notches to the side seams and centre front, with the underlap past the zip. Fold it over and finish it inside.
7. Turn up the H hem, with the vent's edges finished first. Work the BH buttonhole and sew on the button. Press the pleats lightly at the waist only.

## Checks

`test/pegged-skirt.test.mjs`, at every size and four settings: each pleat's two lines the same length and its edge along the waist once folded; the pleats fanning out below the hip without crossing; the finished waist and the hips against the body; the side seams; a hem narrower than the hips but no less than 78% of the seat; the vent clear of the zip; and the waistband against the waist.
