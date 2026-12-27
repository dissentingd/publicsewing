# Swing coat

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. New in `lib/swing.mjs`: `swingPiece`, which draws the body and sleeve flat on one line from the neck point and cuts them apart. The collar is our shared coat collar.

**Status:** draft. Not sewn.

**Threadloop (2026-12-27):** "swing coat" finds 27 free patterns, among them Indygo Junction's Sophia Swing Coat (listed as unavailable) and Mood Sewciety's Dahlia Coat. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

A wide coat whose sleeves start out in one with the body and are then cut off along raglan seams. Panel seams run down from the raglans, and the panels flare to the hem.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Body | 18% ease at the chest, and more below it from the flare (ours) | `chestEase`, `underarmDrop` |
| Swing | each panel's edge runs out by 13% of its length, for a hem about twice the seat (ours) | `swing` |
| Length | 42% of the way from the waist to the floor (ours) | `coatLength` |
| Raglan | leaves the neckline 34% of the way from its side to the centre | `raglanNeck` |
| Panel seams | 58% of the way down the raglan | `panelPlace` |
| Sleeve | 42% ease over the arm (ours), and 12% of the arm added under it | `bicepsEase`, `armLift`, `sleeveLength`, `sleeveWidth` |
| Collar | 21% of the neck deep (ours), curved by 24 degrees | `collarWidth`, `collarTurn`, `collarPoint` |
| Buttons | three (ours), all above the waist | `buttons`, `buttonFoot`, `buttonStand` |
| Pockets | in the front panel seams (ours) | `pockets` |

Values not marked as ours were set with the source as a guide.

## How it's drawn

- The shoulder and the top of the arm are one straight line, at the slope of the wearer's shoulder. The sleeve's front and back halves are joined on it, so there's no seam over the arm.
- Each raglan seam is one line, used for the body and for the sleeve. So are the panel seams and side seams.
- Under the arm, the sleeve's edge swings outward until its seam is longer by the arm lift. The raglan seam is then bent to the same length as before.

## Variants

| Variant | Options |
|---|---|
| `jacket`: to the hip | `coatLength` 22% |
| `bracelet-sleeves`: wide, short of the wrist | `sleeveLength` 80%, `sleeveWidth` 90%, `swing` 16% |

## Changes and what isn't modelled

- **The flare is at the seams.** The source also opens the middle of each panel. Here the centre back is a fold and hangs straight.
- **No bust shaping.** The coat hangs from the shoulders and clears the bust. On a full bust the front hem may lift: lengthen the front panels at the hem after a trial.
- **Folds under the arm.** A sleeve cut this flat has some when the arm hangs down.
- **Pockets are in the panel seams,** in place of the source's welts. The sleeve is cut in one length, without the source's separate lower part.
- **No lining.** Bind the seams, which show when the coat swings.

## Pieces

1. Centre back, on the fold.
2. Side back, cut 2.
3. Centre front, cut 2.
4. Side front, cut 2.
5. Sleeve, cut 2. The notch drawn as a crossed circle is on the back edge, the plain dot on the front.
6. Facing, cut 2.
7. Collar, cut 2 on the fold, and interface them.
8. Pocket bag, cut 4 (with `pockets`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P and K: sew a pocket bag (8) to each edge of the front panel seams between the notches. Sew the centre fronts (3) to the side fronts (4), going round the bags. Press the bags toward the front.
2. Sew the centre back (1) to the side backs (2) at P in the same way, without pockets.
3. R: sew each sleeve (5) to a front and to the back along the raglan seams, from the neck to the underarm, matching its notches to the panel seams.
4. B and F: sew the side seams from the hem up, and on along the underside of the sleeves in one. Clip the curve under the arm.
5. D and E: sew the two collars (7) together round the outer edge, turn and press. Sew the collar to the neckline between the fronts, its middle at the centre back. Interface the facings (6), sew them to the front edges and over the collar's ends, and turn them in. Bind the neck seam between the facings.
6. H: let the coat hang for a day, level the hem, then turn it up. Hem the sleeves.
7. BH: topstitch the seams if you like. Work the buttonholes and sew on the buttons.

## Checks

`test/swing-coat.test.mjs`, at every size: every pair of seams as drawn on both pieces, the collar against the neckline, the neck, waist, seat and arm against the wearer, the sleeve's length, the facing against the front, and the pocket openings and buttons.
