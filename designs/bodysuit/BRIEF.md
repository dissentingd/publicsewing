# Bodysuit

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. The [swimsuit](../swimsuit/BRIEF.md)'s one-piece draft (`lib/bodysuit.mjs`), with a sleeve and a lap for snaps.

**Status:** draft. Not sewn.

**Threadloop (2026-12-24):** "bodysuit" finds 18 free patterns or more (Mood's Davallia, Avens, Foxglove and others, La'forme's 0904), and "leotard" three (Katkow's, Mood's Clara, FreeSewing's Onyx). Whether the others are drafted from measurements wasn't checked.

## What we took

A close body drafted straight from the measurements, with the front and back alike but for the neck and leg. The sleeve is one shape front and back, folded down its middle. The gusset is a separate piece, narrow in front and wider behind.

It's a design of its own, not a swimsuit variant: it has sleeves, a round neck, snaps, and jersey in place of lined swimwear.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Size against the body | 7% smaller at the chest, the source's; 8% at the waist, near it; 9% at the hips (ours) | `chestEase`, `waistEase`, `seatEase` |
| Length between the legs | the wearer's own, waist to waist, less 3% (ours) | `crotchEase`, `bodyLength` |
| Neck | round; as wide as 38% of the neck measurement, 36% of the way down to the underarm in front (ours) | `neckWidth`, `frontNeckDepth`, `backNeckDepth` |
| Shoulders | set in to 90% of the way to the shoulder point (ours) | `shoulderWidth` |
| Sleeve | 4% smaller than the upper arm (ours), 6% room at the wrist, the source's; its cap as long as the armhole | `sleeves`, `sleeveLength`, `shortSleeve`, `bicepsEase`, `wristEase` |
| Leg | meets the side 48% of the way from the waist to the top of the leg (ours) | `legCut`, `frontLegCurve`, `backCoverage` |
| Crotch | the gusset laps 18 mm over the front, with three snaps | `snapCrotch`, `crotchWidth` |

**Getting into it.** Two things follow the wearer's measurements, whatever the options say:
- With snaps, the front neck is made deep enough to pull over the head, stretching by 45%. An adult's stays as set. On small children, whose heads are big for their necks, it can drop most of the way to the underarm.
- Closed, the neck is at least wide and deep enough to step in through.

**Fabric.** Cotton or viscose jersey with elastane, stretching at least 50% across and 30% down, that springs back. For the leotard, a dancewear knit that stretches as much both ways.

## Variants

| Variant | Options |
|---|---|
| `short-sleeves` | `sleeves: short` |
| `leotard`: closed, long-sleeved, scooped neck and back, closer fit, higher leg | `snapCrotch` off, `neckWidth` 28%, `frontNeckDepth` 80%, `backNeckDepth` 100%, `chestEase` −11%, `seatEase` −12%, `legCut` 36% |

## Changes and what isn't modelled

- **The snapped gusset is ours.** The source's is sewn in.
- **No bust shaping.** The knit has to stretch over the bust. On a fuller figure, add `bodyLength`.
- **On a man's body** no room is allowed in front.
- **Not for babies.** It isn't offered at baby sizes: snaps and close necks there need the infant safety review our sleepsuit had.
- Neck elastic can be swapped for a binding or a narrow rib band; neither is drafted.
- The sleeve has no difference between front and back, and no elbow shaping.

## Pieces

Front and back, each on the fold; gusset on the fold, cut again in lining; sleeve on the fold, cut 2 (unless `sleeves` is none); and elastics for the neck and legs, and for the armholes of a sleeveless one.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces. Use a stretch needle, and a narrow zigzag or an overlocker for the seams.

1. Sew the A shoulders of the front (1) and back (2), with a stay tape in the seam.
2. Set the sleeves (7) at C while the sides are open, then sew the F underarms and B sides in one. Without sleeves, sew the B sides, and finish the C armholes with their elastic in step 4.
3. Lay the back between the gusset (3) and its lining, right sides in, and sew K. For a snapped crotch, close the gusset's front end across the lap, turn it, and turn the front's lap to the wrong side over a strip of interfacing. For a closed one, sew the gusset to the front at G in the same way as the back.
4. Join each elastic (4, 6) into a ring, or, at a snapped crotch, leave the leg elastics open and end them at the laps. Zigzag them to the wrong side of the N neck and L legs, stretching to fit; turn the edges in and zigzag again.
5. Turn up the H sleeve hems and stitch them with a twin needle.
6. Set the snaps through the interfaced laps where marked: three, one in the centre and one each side.

## Checks

`test/bodysuit.test.mjs` (with `test/bodysuit-checks.mjs`), at every size: the seams; the length between the legs; the leg openings; the neck going over the head, or over the seat when closed; the snaps meeting; the sleeve's cap in its armhole, its fit on the arm and its length.
