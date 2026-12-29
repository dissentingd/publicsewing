# Swimsuit

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own. The bust support, short legs and skirt are credited below.

**Block:** none. Every piece is drafted from the measurements (`lib/bodysuit.mjs`), so it fits any size.

**Status:** draft. Not sewn, and not tried in water.

**Threadloop (2026-12-24):** "swimsuit" finds 18 free patterns or more (Mood's Marlowe, Abelia, Bay and others, La Maison Victor's Aloha). Whether any is drafted from measurements wasn't checked. "One piece swimsuit" (2026-12-29) leads with about ten of the same kind and FreeSewing's Onyx, which is made to measure; "swim dress" finds 37, mostly cover-ups.

## What we took

A one-piece drafted straight from the body and smaller than it, front and back sharing a shoulder and side seam and differing only in the neck and leg. A gusset joins them at the crotch.

An earlier try at this garment was dropped because its crotch seams didn't match on every body. Here the gusset takes its two edges from the front's and back's, so they always do.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Size against the body | 14% smaller at the chest, 10% at the waist; 14% at the hips (ours) | `chestEase`, `waistEase`, `seatEase` |
| Length between the legs | the wearer's own, waist to waist, less 8% (ours): 45% of it in the back, 36% in the front, 19% in the gusset | `crotchEase` |
| Body length | shoulder to waist as measured, front and back averaged | `bodyLength` |
| Front neck | three quarters of the way from the shoulder to the underarm | `frontNeckDepth`, `neckWidth` |
| Back neck | level with the underarm | `backNeckDepth` |
| Straps | 10% of the shoulders wide (ours) | `strapWidth` |
| Leg | meets the side 42% of the way from the waist to the top of the leg (ours) | `legCut` |
| Leg curves | the front hollowed, the back bowed out over the seat | `frontLegCurve`, `backCoverage` |
| Gusset | 7% of the seat wide at the front, 13% at the back | `crotchWidth` |
| Elastic | 10% shorter than its edge (ours) | `elasticStretch` |

Values not marked as ours were set with the source as a guide.

## Bust support, short legs and a skirt

Added 2026-12-29, all off by default, and they can be combined. Without them the pattern is exactly as it was. All the numbers are ours.

| Feature | Default | Option |
|---|---|---|
| Bust support | off | `bustSupport` |
| Room over the bust | the front is longer by 25% of the difference between bust and under bust, about 4 cm on a women's 36 | `bustRoom` |
| Legs | cut away; or `short` | `swimLegs` |
| Short legs' length | 14% of the way from the top of the leg to the knee | `shortInseam` |
| Skirt | off | `swimSkirt` |
| Where it's sewn on | 40% of the way from the waist to the top of a cut-away leg | `skirtDrop` |
| Its length, from the waist | 62% of waist to knee, and always past the top of the legs | `swimSkirtLength` |
| Its flare | the hem 28% wider than the hips | `swimSkirtFlare` |

- **Bust support:** the front is cut longer than the back over the bust, and the extra is gathered into each side seam between two notches. Behind it goes a
  shelf lining, the front's own top down to the level under the bust, with a wider elastic along its lower edge. On a body with no difference between bust and under
  bust the front is the plain one. It holds and shapes lightly, as a shelf does. It isn't a bra: sew cups between the shelf and the front if you want more.
- **Short legs:** front and back are each cut twice, with seams down the centre front and back, and run on between the legs into a short
  leg. There's no gusset. The length between the legs is still the wearer's own, eased, and the two inseams match.
- **Skirt:** one flared piece, cut twice, joined at the sides into a ring and sewn flat round a line marked on the suit. It isn't stretched to fit: it hangs.

Inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy, not in the repository; in copyright. From it come
more length over the bust gathered into the side, a lining behind it with elastic under the bust, legs run on into shorts with centre seams, and a skirt
over the suit. How ours are drafted, joined and sized is our own.

**Fabric.** Four-way stretch swimwear knit (nylon or polyester with elastane) that stretches at least 60% both ways and springs back. Check a swatch: 10 cm should reach 16 cm without strain. Use swimwear lining and chlorine-resistant elastic.

## Variants

| Variant | Options |
|---|---|
| `full`: more cover, with lower legs, a higher neck and back and broader straps | `legCut` 62%, `frontNeckDepth` 60%, `backNeckDepth` 72%, `strapWidth` 14% |
| `low-back`: a back scooped below the underarms, narrow straps, a higher leg | `backNeckDepth` 125%, `strapWidth` 7%, `legCut` 30% |
| `supported`: bust room, a shelf lining, broader straps and a higher neck | `bustSupport` on, `frontNeckDepth` 65%, `strapWidth` 13% |
| `short-leg`: close short legs, a higher neck and back | `swimLegs` short, `frontNeckDepth` 65%, `backNeckDepth` 80% |
| `skirted`: a flared skirt over the suit, broader straps | `swimSkirt` on, `strapWidth` 13% |

## Changes and what isn't modelled

- **No bust shaping unless you ask for it.** Without `bustSupport` the knit has to stretch over the bust, which pulls the front up on a fuller figure. No cups are drafted.
- **The new options aren't draped or sewn.** How much `bustRoom` a body wants, and how firmly the shelf holds, need a trial suit.
- **The leg opening** never starts so low that it leaves no room above the crotch, whatever `legCut` says.
- **On a man's body** the draft makes a tank suit with no room allowed in front.
- **Wet cloth grows.** Try it wet before trusting the length.
- **For children,** this is clothing, not a swimming aid. Use bright colours, and leave off ties and loose trim.
- The elastic lengths assume a firm braided or rubber swimwear elastic. Check yours on a scrap.

## Pieces

Front and back, each on the fold; gusset on the fold, cut again in lining; the front cut again in lining unless `frontLining` is off; and the elastics to cut: one for the neck, two for the armholes and two for the legs. With bust support, also the shelf (7), in lining on the fold, and its elastic (8). With short legs, front and back are cut twice, there's no gusset, and the leg elastics are (9). With a skirt, the skirt (10), cut twice on the fold.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces. Use a stretch needle, and a narrow zigzag or an overlocker throughout.

1. Lay the back between the gusset (3) and its lining, right sides in, and sew K. Lay the front in the same way at the gusset's other end and sew G, so that both seams are enclosed. With short legs there's no gusset: sew the R centre front and centre back seams instead, down from the neck and round to the inseam.
2. Baste the front's lining to the front (1) round its edges, wrong sides together, if it's lined. For bust support, zigzag the elastic (8) to the shelf's (7) lower edge at U, stretching it to fit, and baste the shelf to the inside of the front round the neck, armholes and sides. Then gather both together at F, between the front's side notches, until they match the back's.
3. Sew the B side seams and A shoulders, front to back (2). With short legs, sew the I inseam in one, from hem to hem. For a skirt (10), sew its H sides, hem it with a narrow zigzag, and sew its upper edge flat round the marked line at J, matching the side seams, with the suit lying unstretched.
4. Join each elastic (4, 5, 6, or 9 for short legs) into a ring. Mark the rings and the edges they go to in quarters.
5. Zigzag each elastic to the wrong side of its edge, matching the quarters and stretching the elastic to fit: the L legs, the N neck and the C armholes. On the legs, stretch it more round the back than the front. Turn each edge in over its elastic and zigzag again from the right side.

## Checks

`test/swimsuit.test.mjs` (with `test/bodysuit-checks.mjs`), at every size: the side, shoulder and gusset seams; the length between the legs against the wearer's; the leg openings round the thigh; how far the knit stretches at the chest and waist; the neck stretching over the seat, to step into it; the elastics; and the lining. For the added options, alone and together: the front longer than the back by the bust room, all of it between the notches; the shelf against the front; the elastic reaching round under the bust; the inseams and the length between the legs; the short legs round the thigh; and the skirt against its line, past the top of the legs and as wide as the seat.
