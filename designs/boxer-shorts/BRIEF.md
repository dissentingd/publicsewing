# Boxer shorts

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 4th ed. (Blackwell, 2006), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Titan through the pyjama trousers' `gatheredLeg` operation, shortened to
an underwear leg. It already makes a pull-on waist wide enough to pass the seat. The base uses
separate front and back legs, so the result has an outseam.

**Threadloop (2026-12-02):** [Pattern Index](https://patternindex.app/patterns/boxer-shorts/)
offers a made-to-measure woven boxer with a fly; [So Sew Easy](https://so-sew-easy.com/classic-man-boxer-shorts-pattern/)
offers a free graded boxer PDF. Neither pattern was used. This version follows the held book's
patch-pocket and casing arrangement and is drafted from the wearer's measurements.

**Status:** draft. Not sewn.

## What we took

The source combines a short woven trouser leg with a top casing, a shallow shaped hem, and a
front patch pocket with a folded facing. It leaves the leg length to the maker.

## How it maps onto the block

| Feature | Here (option default) |
|---|---|
| Full seat | `seatEase` 10%; the pull-on waist is widened to pass the seat |
| Leg length | `shortsInseam` 18% of waist-to-floor less waist-to-upper-leg below the fork |
| Side shaping | `legFlare` 0%; a straight outseam |
| Top casing | `casingDepth` 5.5% of seat, about 5 cm on the reference adult |
| Hem turn | `hemDepth` 4.4% of waist to floor, about 4 cm on the reference adult |
| Hem curve | `boxerHemDip` 2% of seat at the back and half that at the front |
| Front pockets | `boxerPocket` on; `boxerPocketWidth` 11% and `boxerPocketHeight` 12% of seat; `boxerPocketFacing` 4% of seat; `boxerPocketDrop` 22% of waist to upper leg |

## Changes and what isn't modelled

- Titan's shape and the pull-on width differ from the source's flat trouser block. The ease,
  leg length and pocket dimensions are our scalable defaults; the source does not specify them.
- The short-leg depth uses waist-to-floor less waist-to-upper-leg because those two measures are
  available in the browser's size sets; this can differ slightly from a measured full inseam.
- The hem curves between balanced inseam and outseam endpoints, keeping the front and back leg
  seams sewable. It does not lower the inner hem endpoints as far as the source sketch.
- The source has a front patch pocket and no fly. This draft has no fly; the optional pocket is
  cut separately and its placement is marked on each front.
- This draft uses the cut-on casing and does not offer the source's separate waistband alternative.
- The pocket facing is an extension of the pocket piece, folded at its marked line. Elastic goes
  through the casing; its cut length is fitted to the wearer and is not a pattern piece.

## Pieces

1. Front leg, cut 2.
2. Back leg, cut 2.
3. Patch pocket, cut 2 if selected.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement
codes on the pattern pieces; numbers are the pieces.
1. P: when selected, fold the pocket's (3) top extension inside at its marked line and finish the raw edge, then stitch the pocket to its placement on the front (1), leaving its top open.
2. O and I: sew each front (1) to its back (2) at the outseam and inseam. Finish the allowances for wear next to the skin.
3. X: sew the centre front and centre back crotch seams together without leaving a fly opening.
4. C: fold and stitch the waist casing, leaving a short gap. Thread in elastic, join its ends, and close the gap.
5. H: turn and stitch the curved leg hems.
