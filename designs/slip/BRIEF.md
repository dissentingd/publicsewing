# Bias slip

**Source:** inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** Bella supplies the measurement context. The front and back are newly drafted flat
panels rather than altered Bella dart pieces; narrow straps are separate. The bias panels are
cut on the fold, with their marked grainlines at 45 degrees to the fold.

**Threadloop (2026-12-02):** [Mood's Hana bias dress](https://threadloop.app/patterns/hana-bias-cut-dress-mdf316-by-mood-sewciety)
is a free graded alternative. Its pattern was not used here.

**Status:** draft. Not sewn or tested in fabric.

## What we took

Bias fabric widens when pulled across the body and lengthens when hung. Measure a sample's
crosswise stretch on the true bias, reduce the body width accordingly, then fit and hang the cut
garment before marking its final hem. Front and back must be laid in the same bias direction so
their side seams hang alike.

## How it maps onto the block

| Feature | Here (option default) |
|---|---|
| Bias stretch | `biasStretch` 10%; each quarter width is divided by `1 + biasStretch` |
| Fit before stretch | `chestEase` 8%, `waistEase` 9%, `seatEase` 9% |
| Slip length | `slipLength` 37% of waist to floor below the waist |
| Hem flare | `hemFlare` 8% of the seat added to each side at the hem |
| Straps | `strapWidth` 1.5% of the chest, cut as strips and folded into tubes |
| Dress variant | `slipLength` 62%, `hemFlare` 12% |

## Changes and what isn't modelled

- The source's first slip-like dress has a gathered bra and separate princess support. This
  simpler slip has continuous front and back panels and no structured bra.
- The 10% stretch is an example input, not a universal property of bias fabric. Measure the
  fabric to set `biasStretch`; a test garment and a hanging hem correction remain necessary.
- The front and back use equal side-seam positions to sew together. Their necklines have
  different depths; strap length is trimmed in fitting.
- The curved torso shaping of the source's all-in-one example is simplified to straight
  segments between chest, waist, seat and hem. The sides may need truing after a fabric test.
- The dress is a length and flare variant of the same construction, without a waist seam or zip.

## Pieces

1. Front, cut one on the fold on the bias.
2. Back, cut one on the fold on the same bias direction.
3. Shoulder straps, cut two; fold each strip into a narrow tube.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. Measure the fabric's bias stretch, then cut a test garment with the grainlines parallel on the front (1) and back (2). Keep the fabric supported while handling and sewing it.
2. B: sew the side seams, matching the waist and seat notches, and finish them lightly.
3. N and S: finish the neckline and arm openings with a narrow turned edge or bias binding. Fold, stitch and turn each strap (3) and attach it at the marked strap ends; adjust its length on the wearer.
4. H: let the slip hang overnight, fit its side seams, then mark a level hem while it is worn or on a form. Trim the uneven drop and make a narrow hem.
