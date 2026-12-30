# Wrap dress

**Source:** none. Our own design on FreeSewing's Bella darted bodice. The proportions are our choices and are adjustable.

**Block:** Bella, reshaped into two crossing surplice fronts. The skirt has two overlapping fronts that meet the bodice at the waist, and a separate back. The ties close the waist.

**Status:** draft. Not sewn.

**Threadloop (2026-11-12):** [Jess Dang's free wrap-dress tutorial](https://threadloop.app/patterns/vintage-wrap-dress-by-jess-dang) and [Untitled Thoughts' free Louise wrap dress](https://threadloop.app/patterns/louise-wrap-dress-by-untitled-thoughts) are existing alternatives. No third-party pattern pieces were used.

## The design

| Element | Default | Option | Why |
|---|---|---|---|
| Back neck | widened 5% of neck, lowered 5% of back neck-to-waist | `neckWiden`, `backNeckDepth` | Follows the shoulder of the front |
| Crossing fronts | each reaches 25% of waist past centre front | `wrapOverlap` | Coverage when tied |
| Sleeves | Bella's fitted sleeve | `sleeves` | Can be omitted for a bound armhole |
| Sleeve shape | straight | `sleeveShape` (`straight`, `elbow`), `elbowBend`, `elbowDart` | Bent, with a small dart at the elbow (below) |
| Skirt | A-line, 50% of waist-to-floor, 6% seat ease, 8% seat flare at the side | `skirtLength`, `seatEase`, `hemFlare` | Knee area length and walking room |
| Ties | 120% of waist long, 20% of waist-to-seat wide, folded in half | `tieLength`, `tieWidth` | Enough length to wrap and tie |

## Fitting the figure

`fitStance`, `fitBack` and `fitChest` (2026-12-26) are the fitted dress's settings for a rounded back, an upright stance, and a long
or short upper back or chest: see [its brief](../fitted-dress/BRIEF.md). All 0 by default; not draped or sewn. The method is inspired
by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear* (2015), in copyright: the idea only.

## Variants

- **Sleeveless:** omit the sleeve and bind the armhole.

## Changes and what isn't modelled

- Bella's centre front is replaced with a long diagonal from the shoulder to the far side of the waist. Cut two mirrored fronts.
- The waist darts stay in the bodice and skirt; the skirt uses two overlapping front panels. No zipper is needed.
- The pattern does not mark a side-seam pass-through for the inner tie. Make a reinforced opening in one side seam at the waist, sized to the finished tie. Secure the inner tie to the inner front and the outer tie to the outer front.
- Bind or face both diagonal neck edges. A facing is not separately drafted. A muslin must check front coverage and neck gaping before final fabric.

## Pieces

1. Front bodice, cut two mirrored.
2. Back bodice, cut two.
3. Front skirt, cut two mirrored.
4. Back skirt, cut two.
5. Tie, cut two.
6. Sleeve, cut two when selected.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. D: sew the bust and waist darts of the fronts (1) and back (2), and the skirt darts.
2. A and N: sew the shoulder seams and finish the front diagonals and the back neckline.
3. W: join each skirt front (3) to its bodice front, and the skirt back (4) to the back.
4. B and T: sew one side seam with a reinforced opening at the waist for the inner tie, then the other; fold the ties (5) along their marked middle, sew and turn them, and attach them to the two front waist tips.
5. C, F, E and H: set the sleeves (6) if selected, otherwise bind the armholes (on a bent sleeve first sew the elbow dart (D) and press it toward the hem, and match the front edge's notch to it when closing the sleeve); finish the overlapping skirt fronts and hem.

## Bent sleeve (2026-12-29)

The sleeve can bend at the elbow, off by default: `sleeveShape: elbow`, with `elbowBend` 6 degrees and `elbowDart` 34% of the sleeve's width there. It's the fitted dress's: see [its brief](../fitted-dress/BRIEF.md) for how it turns, and its source. Not draped or sewn.
