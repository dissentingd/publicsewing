# Leggings

**Source:** inspired by Julie Cole, *Patternmaking with Stretch Knit Fabrics* (Fairchild Books, 2016), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** New flat, one-piece knit leg in `lib/knit-leg.mjs`, cut twice. It joins front and back around the outside of the leg with no outseam, and has an integral elastic casing.

**Status:** draft. Not sewn.

**Threadloop (2026-12-02):** Community leggings were not used as drafting sources. The fit method was checked against the held Cole book.

## What we took

Cole's leggings join the front and back four-way stretch pant foundations at their outseams, equalize the inseams, and add an elastic waist extension. We use those construction relationships with new geometry calculated from the wearer's waist, seat, knee, ankle and vertical leg measurements.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Seat, waist, knee and ankle ease | −8%, −2%, −5%, −5% | `seatEase`, `waistEase`, `kneeEase`, `leggingAnkleEase` |
| Crotch extension past hip | Front 3%, back 8% of seat | `leggingFrontExtension`, `leggingBackExtension` |
| Hem | 97% of waist to floor | `legLength` |
| Elastic casing | 10% of waist to upper leg | `leggingCasingDepth` |
| Turned hem | 3% of waist to floor | `hemDepth` |

The numbers are our starting fit, not values prescribed by Cole. The waist edge is widened as needed so it needs at most 50% stretch to pass over the wearer's own seat, however closely the leggings are cut to it. The knee and ankle controls keep their circumferences independent of the seat. The hem is also widened where it would have to stretch more than 70% to pass over the heel (ours).

## Variants

`capri` crops the leg below the knee, where the hem is as wide as the leg's taper there, not as narrow as the ankle. `roomier` and `close` change circumference ease for a firmer or more elastic knit. Use a four-way stretch fabric with good recovery that stretches at least 70% across, and verify the fit and pull-on opening with a swatch and muslin.

## Changes and limitations

**Corrected 2026-12-25:** earlier versions drew the leg at half the knee and ankle circumference, so they couldn't be worn. Don't use a pattern made before then; draft it again.

The draft uses a measured front and back joined into one leg piece rather than tracing Cole's slopers. Its crotch curves and negative-ease percentages are ours. The inseams are made equal from crotch to hem, and checked to within 1 mm across the measurement sets. The tests measure the drawn leg against the wearer's seat, thigh, knee, ankle and heel. A fabric's stretch category and recovery cannot be inferred from body measurements. The flat draft has not been fit in cloth; the crotch, knees, and waist need muslin review before relying on it for active use.

## Pieces

1. One combined leg, cut two mirror images from four-way stretch knit. Its waist extension folds over elastic.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. Cut two mirrored legs (1) with the fabric's strongest stretch across the body, and mark the hip, knee, waist fold and hem fold.
2. I and X: sew each inseam from ankle to crotch with a stretch-compatible seam. Turn one leg right side out, place it inside the other, and sew the continuous front and back crotch seam.
3. C: fold the waist extension at its marked line, enclose the elastic, and stitch, leaving a short opening. Check the elastic's comfortable finished length, join its ends, and close the opening.
4. H: turn and stitch the hems with a stretch-compatible stitch.
