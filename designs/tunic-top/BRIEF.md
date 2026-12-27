# Tunic top

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Bibi (knit block) gives the armhole, the shoulder and the body's width. New in `lib/square-yoke.mjs`: `tunicBody`, which redraws its back as the gathered body, the `squareYoke` pieces and `gatheredHeadSleeve`.

**Status:** draft. Not sewn.

**Threadloop (2026-12-27):** "jersey tunic" finds 626 free patterns, most of them other kinds of top; Mood Sewciety's Jasmine Tunic and SBCC's Tonic Tee are among the first. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

A jersey body gathered below a square-necked yoke, the front and back alike. One version has elastic in a casing a little below the waist; the other is flared, with sleeves gathered at the head.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Chest | 8% ease before the gathers (ours) | `chestEase` |
| Yoke | its edge 54% of the way from the shoulder to the underarm, its end set in 3% of the shoulder width | `yokeDepth`, `yokeInset` |
| Neck | 36% of the way along the shoulder (ours); 66% of the way down the yoke in front and 40% behind (ours) | `yokeNeckWidth`, `yokeFrontNeck`, `yokeBackNeck` |
| Gathers | half the yoke's width again (ours) | `bodyGather` |
| Length | past the seat by a quarter of waist to seat (ours) | `tunicLength`, `tunicFlare` |
| Elastic | in a casing 30% of the way from the waist to the seat | `waistElastic`, `casingDrop`, `casingHeight` |
| Sleeves | off; when on, 35% room before the gathers, and a head 60% longer than the yoke's edge (ours) | `headSleeves`, `sleeveRoom`, `sleeveGather`, `underarmLength` |

Values not marked as ours were set with the source as a guide.

**Over the head.** The top pulls on, and its double yoke stretches less than the knit does. The neck is measured against the wearer's head, and opened wider and deeper until it needs to stretch no more than 8% (`neckStretch`). At the default settings only small children need that. A very shallow yoke may not leave enough room on a small child; if so, make `yokeDepth` bigger.

## Variants

| Variant | Options |
|---|---|
| `smock`: flared, no elastic, gathered sleeves | `waistElastic` off, `headSleeves` on, `tunicFlare` 20%, `bodyGather` 65% |

## Changes and what isn't modelled

- **One body piece** serves for the front and back. A full bust takes its room from the gathers, so the hem may lift a little in front.
- **The flare is all at the side seams.** The source also opens the panel between them.
- **Bound armholes** in the sleeveless top. The source doesn't say how it finishes them.
- **Sleeve hems are plain and loose.** Turn them up as a casing for elastic if you want them to puff.
- **The casing** is a strip stitched inside the body. Its ends meet at the side seams.

## Pieces

1. Front yoke, cut 2 on the fold: one to show and one to line it.
2. Back yoke, cut 2 on the fold.
3. Body, cut 2 on the fold: the front and the back.
4. Sleeve, cut 2 (with `headSleeves`).
5. Waist casing, cut 2 (with `waistElastic`).
6. Armhole binding, cut 2 (without `headSleeves`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. A: join a front yoke (1) and a back yoke (2) at the shoulders. Join the other pair the same way, for the lining.
2. N: put the two yokes right sides together and sew round the square neck. Clip into each corner, right up to the stitching. Turn the lining inside, press, and topstitch the neck.
3. G: gather the top of each body piece (3) between its notches, to fit the yoke. Sew one to the outer front yoke and one to the outer back yoke. Turn in the lining's lower edges and stitch them down over the seams.
4. C and B: for the smock, gather the heads of the sleeves (4) between their outer notches and sew them into the armholes, each middle notch at the shoulder. Then sew the side and sleeve seams in one. For the sleeveless top, sew the side seams, join each binding (6) into a ring, fold it lengthwise, and sew it round an armhole, stretched a little.
5. E: join the casing strips (5) into a ring, leaving one end open. Press in their long edges and stitch them inside the body along the marked lines. Thread the elastic, join its ends and close the gap.
6. H: turn up and stitch the hems.

## Checks

`test/tunic-top.test.mjs`, at every size: the body's gathers against the yokes and their notches, the shoulders, the neck against the wearer's head, the armhole against the sleeve or its binding, the casing against the body, and the body round the chest and seat, all from the drawn pieces.
