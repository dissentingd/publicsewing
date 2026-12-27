# Wrap top

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** the [wrap dress](../wrap-dress/BRIEF.md) on FreeSewing's Bella: its crossing fronts, back, sleeves and ties, with its skirt shortened to a peplum. New in `lib/wrap-top.mjs`: `wrapMidriff`, which gathers the fronts over a midriff, and the `midriff` piece.

**Status:** draft. Not sewn.

**Threadloop (2026-12-27):** "wrap top" finds 230 free patterns, among them Sew Guide's Wrap top, Patterned by Rachel's Bia Wrap Top and Jess Dang's Puff Sleeve Wrap Top. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

A crossing front whose bust dart becomes gathers under the bust. They sit over a shaped midriff that crosses with it.

## Options and proportions

The wrap dress's options for the neck, overlap, sleeves and ties all work here. These are new:

| Feature | Our default | Option |
|---|---|---|
| Midriff at the front edge | 52% of the way from the waist to just under the bust (ours) | `midriffHeight` |
| Midriff at the side seam | 60% of that height | `midriffSide` |
| Front edge | 3% shorter than the body it lies on (ours) | `neckSnug` |
| Peplum | to 12% of waist to seat below the seat, with a slight flare (ours) | `peplum`, `peplumLength`, `peplumFlare` |

Values not marked as ours were set with the source as a guide.

## How the front works

- The front is cut along the midriff line. Above it, the bust dart is closed and the waist dart is left open, so all the shaping is in the gathers.
- A narrow wedge is folded out of the front edge toward the bust, which adds a little to the gathers and helps the edge to lie flat.
- Below the line the waist dart is closed into the midriff's curve, so the midriff has no dart.
- The fuller the bust, the more there is to gather: about a fifth more cloth than the midriff at a middling size, a third more at the largest women's size, and very little on a child or a stout man.

## Fitting the figure

`fitStance`, `fitBack` and `fitChest` are the fitted dress's settings for a rounded back, an upright stance, and a long or short upper back or chest: see [its brief](../fitted-dress/BRIEF.md). All 0 by default.

## Variants

| Variant | Options |
|---|---|
| `cropped`: ends at the waist | `peplum` off |
| `sleeveless`: bound armholes | `sleeves` off |

## Changes and what isn't modelled

- **Sleeves, ties and the peplum** are our wrap dress's; the source shows only the bodice.
- **Straight grain.** The fronts and midriffs are cut with the grain up and down. Cut on the bias they would cling more, and stretch more too.
- **No facing pieces.** Bind the front edges and neck, or cut facings from the pieces.
- **The opening for the inner tie** isn't marked. Leave a gap in one side seam at the waist, as wide as the finished tie, and reinforce its ends.
- **The front's cover** hasn't been checked on a body. Widen `wrapOverlap` if the fronts part.

## Pieces

1. Front, cut 2.
2. Back, cut 2.
3. Midriff, cut 2.
4. Front peplum, cut 2, and 5. back peplum, cut 2 (with `peplum`).
6. Sleeve, cut 2 (with `sleeves`).
7. Tie, cut 2.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. G: gather the lower edge of each front (1) between its notches. Pin it to the top of a midriff (3), matching the ends and notches, and spread the gathers. Sew, and press the seam down.
2. D: sew the darts of the back (2) and of the peplum pieces (4, 5). Sew the backs together down the centre, and the back peplums too.
3. A: join the fronts and back at the shoulders, easing in the back.
4. W: sew each front peplum (4) to a midriff's lower edge, and the back peplum (5) to the back. The cropped top has no peplum: skip this.
5. B: sew the side seams in one from the armhole down. In one of them, leave a gap at the waist for the inner tie, and reinforce its ends.
6. F and C: close the sleeves (6) and set them in, or bind the armholes.
7. H: hem the peplum and sleeves. On the cropped top, face or bind the waist edge.
8. N and T: bind the edges in one, up one front, round the back neck and down the other. Fold the ties (7) along the marked line, sew and turn them, and sew one to each midriff's point at the waist.

## Checks

`test/wrap-top.test.mjs`, at every size: the gathers against the midriff and their notches, the side seams, shoulders, armhole and sleeve, the peplum against the midriff and back, the waist and seat against the wearer, and the fronts' overlap, all from the drawn pieces.
