# Swimsuit

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. Every piece is drafted from the measurements (`lib/bodysuit.mjs`), so it fits any size.

**Status:** draft. Not sewn, and not tried in water.

**Threadloop (2026-12-24):** "swimsuit" finds 18 free patterns or more (Mood's Marlowe, Abelia, Bay and others, La Maison Victor's Aloha). Whether any is drafted from measurements wasn't checked.

## What we took

The source drafts a one-piece straight from the body, smaller than it all round, since the knit stretches to fit. The front and back are one shape with the same shoulder and side seam. They differ only in the depth of the neck and the curve of the leg. The front ends in a narrow edge at the crotch and the back in a wider one, and a gusset joins them.

An earlier try at this garment was dropped because its crotch seams didn't match on every body. Here the gusset takes its two edges from the front's and back's, so they always do.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Size against the body | 14% smaller at the chest, 10% at the waist, both near the source's; 14% at the hips (ours) | `chestEase`, `waistEase`, `seatEase` |
| Length between the legs | the wearer's own, waist to waist, less 8% (ours): 45% of it in the back, 36% in the front, 19% in the gusset | `crotchEase` |
| Body length | shoulder to waist as measured, front and back averaged | `bodyLength` |
| Front neck | three quarters of the way from the shoulder to the underarm, the source's | `frontNeckDepth`, `neckWidth` |
| Back neck | level with the underarm, the source's | `backNeckDepth` |
| Straps | 10% of the shoulders wide (ours) | `strapWidth` |
| Leg | meets the side 42% of the way from the waist to the top of the leg (ours; the source's is cut higher) | `legCut` |
| Leg curves | the front hollowed, the back bowed out over the seat, near the source's | `frontLegCurve`, `backCoverage` |
| Gusset | 7% of the seat wide at the front, 13% at the back, near the source's | `crotchWidth` |
| Elastic | 10% shorter than its edge (ours) | `elasticStretch` |

**Fabric.** Four-way stretch swimwear knit (nylon or polyester with elastane) that stretches at least 60% both ways and springs back. Check a swatch: 10 cm should reach 16 cm without strain. Use swimwear lining and chlorine-resistant elastic.

## Variants

| Variant | Options |
|---|---|
| `full`: more cover, with lower legs, a higher neck and back and broader straps | `legCut` 62%, `frontNeckDepth` 60%, `backNeckDepth` 72%, `strapWidth` 14% |
| `low-back`: a back scooped below the underarms, narrow straps, a higher leg | `backNeckDepth` 125%, `strapWidth` 7%, `legCut` 30% |

## Changes and what isn't modelled

- **No bust shaping or support.** The source offers a bust dart and cups. Here the knit has to stretch over the bust, which pulls the front up on a fuller figure: add `bodyLength`, and sew in a shelf lining or cups if you want support.
- **The leg opening** never starts so low that it leaves no room above the crotch, whatever `legCut` says.
- **On a man's body** the draft makes a tank suit with no room allowed in front.
- **Wet cloth grows.** Try it wet before trusting the length.
- **For children,** this is clothing, not a swimming aid. Use bright colours, and leave off ties and loose trim.
- The elastic lengths assume a firm braided or rubber swimwear elastic. Check yours on a scrap.

## Pieces

Front and back, each on the fold; gusset on the fold, cut again in lining; the front cut again in lining unless `frontLining` is off; and the elastics to cut: one for the neck, two for the armholes and two for the legs.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces. Use a stretch needle, and a narrow zigzag or an overlocker throughout.

1. Lay the back between the gusset (3) and its lining, right sides in, and sew K. Lay the front in the same way at the gusset's other end and sew G, so that both seams are enclosed.
2. Baste the front's lining to the front (1) round its edges, wrong sides together, if it's lined.
3. Sew the B side seams and A shoulders, front to back (2).
4. Join each elastic (4, 5, 6) into a ring. Mark the rings and the edges they go to in quarters.
5. Zigzag each elastic to the wrong side of its edge, matching the quarters and stretching the elastic to fit: the L legs, the N neck and the C armholes. On the legs, stretch it more round the back than the front. Turn each edge in over its elastic and zigzag again from the right side.

## Checks

`test/swimsuit.test.mjs` (with `test/bodysuit-checks.mjs`), at every size: the side, shoulder and gusset seams; the length between the legs against the wearer's; the leg openings round the thigh; how far the knit stretches at the chest and waist; the neck stretching over the seat, to step into it; the elastics; and the lining.
