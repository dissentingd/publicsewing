# Infant sleepsuit

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Children's Wear and Babywear*, 4th ed. (Wiley-Blackwell, 2009), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** Measured flat jersey body with separate front and back halves, sleeves, a diamond crotch gusset and rib cuffs, or closed feet on a separate sole.

**Status:** draft; not sewn or certified for sleepwear use.

**Threadloop (2026-12-03):** Community baby patterns were not used as drafting sources. This design drafts from measurements; the held Aldrich book supplied the construction lead.

## What we took

The source adapts a flat jersey body into a one-piece sleepsuit with sleeves, a diamond gusset and a snap opening at the front and inner legs. Its legs end in enclosed feet, the front running over the toes and the back round the heel to an oval sole, or in ankle rib. Ours are cuffed by default, with feet as a variant.

## Options and proportions

The body width is based on the larger of chest and seat quarters. All percentages in the spec are our starting proportions, not source measurements.

| Feature | Our default | Option |
|---|---|---|
| Body width ease | 7% of chest quarter or 5% of seat quarter | `bodyEase`, `seatEase` |
| Rise and leg length | 11% of chest below crotch depth; 85% of inseam | `nappyRoom`, `babyLegLength` |
| Hem and cuffs | 50% extra ankle width, gathered to rib | `legHemEase`, `babyCuffStretch` |
| Sleeve and wrist | 16% of biceps per half sleeve; wrist rib | `babySleeveEase`, `babyWristCuffStretch` |
| Snap facing | 18% of ankle for finished width | `babyPlacketWidth` |
| Feet | off; the foot 28% of waist to floor, 14% toe room, the sole 45% of the heel measurement wide | `feet`, `babyFootLength`, `babyFootRoom`, `babyFootWidth` |

Sleeve and cuff lengths and heights, wrist ease and the lower end of the snap opening are also adjustable.

## Variants

`roomy` adds body and leg space for an in-between size. Check the actual garment, fabric recovery and applicable sleepwear requirements before use.

`footed` closes the legs with a sole. The leg then reaches the floor with 5% of the chest to spare, so that it never pulls on the toes. **Measure the baby's foot**, heel to longest toe, and set `babyFootLength` to match. Our default comes from the median foot at each size (Snyder and others, 1975, a public-domain survey), and plenty of babies are above it.

## Changes and limitations

The feet are the same shape left and right, and wider than a baby's foot, as the source's are. Front and inner-leg facings are separate. The geometry is calculated from the six baby and toddler measurement sets and has not been fit in cloth. The draft has not been checked against regulatory tight-fit dimensions or flammability requirements. Follow the [infant safety review](../safety/infant-reviews.yaml) and verify the finished garment under the applicable requirements; see [CPSC children's sleepwear guidance](https://www.cpsc.gov/FAQ/Childrens-Sleepwear).

## Pieces

1. Front and back body halves, cut two each in stretch jersey.
2. Sleeve, cut two on the fold; diamond gusset, cut one.
3. Ankle and wrist rib cuffs, cut two each (no ankle cuffs with `feet`); front facing, cut two; inner-leg facing, cut four.
4. Sole, cut two (with `feet`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. Mark the snap lines and cut all pieces with the stretch across the body. Stabilize the front (7) and inner-leg (8) facings where the snaps will sit.
2. G, A, B and C: sew the gusset (4) to the four crotch edges of the fronts (1) and backs (2), join the shoulders and outer side seams, and set the sleeves (3) into the matched armholes.
3. FC: sew the sleeve seams and the closed lower parts of the inner legs, then fold the front and inner-leg facings and sew them behind the open edges, which run half a facing's width past the snap lines, so the two sides lap with the snaps down the middle. Lap the fronts and catch both in the seam at the gusset.
4. R and S: join and fold the wrist (6) and ankle (5) rib cuffs and attach them without twisting. With feet, there are no ankle cuffs. Set infant-clothing snaps through the reinforced facings and pull-test each snap.
5. T: with feet, sew the front's edge round the toe end of the sole (9) and the back's round the heel end, matching the notches at the sides, the toe and the heel. Sew it twice, or overlock it, and trim every thread close: a loose one can wind round a toe.
6. Secure thread ends and check the finished openings and cuffs on the wearer. Keep the head uncovered during sleep.
