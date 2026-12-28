# Baby dungarees

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Children's Wear and Babywear*, 4th ed. (Wiley-Blackwell, 2009), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. New in `lib/baby-dungarees.mjs`: a front and a back, each in one piece from the top to the hem, drafted from the baby's measurements, and facings cut from the same shapes.

**Status:** draft. Not sewn.

**Threadloop (2026-12-28):** "baby dungarees" and "baby overalls" find 268 free baby patterns each, few of them dungarees; the nearest are Sparkle & Roar's Roarsome Dungarees and Retro dungarees. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

Loose woven dungarees for a baby in nappies: the bib and trousers cut in one, with no waist seam; straps that grow out of the back and come over the shoulders to the bib; and inner legs that open from hem to hem, the front faced and the back edged with one long folded strip.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Room | 30% round the body; the crotch 30% lower than the body's | `bodyRoom`, `nappyRoom` |
| Seat | the middle of the back 15% of the crotch depth longer than the side | `seatRoom` |
| Legs | to 94% of the way to the floor, 50% bigger at the hem than the heel (ours) | `trouserLength`, `hemRoom` |
| Bib | 62% of the way up to the shoulder, 66% of the shoulders wide | `bibHeight`, `bibWidth` |
| Back | 64% of the way up at the middle | `backHeight` |
| Armholes | the sides stop 45% of the way from the armpit to the waist (ours) | `armholeRoom` |
| Straps | 7% of the chest wide (ours), with a second snap to let them out | `strapWidth` |
| Inner legs | the front laps the back by 5% of the chest, snaps down the middle | `lapWidth` |
| Pocket | one on the bib (ours) | `bibPocket` |

Values not marked as ours were set with the source as a guide.

**The seat.** Above the waist the back is turned about the side seam, so the middle of the back is longer than the sides. That gives a baby room to sit and crawl without the straps pulling.

**The straps** reach the bib with the lower of their two snaps when the dungarees are new. The one at the end lets them out by 5.5% of the chest as the baby grows.

## Variants

| Variant | Options |
|---|---|
| `short`: to about the knee | `trouserLength` 62%, `hemRoom` 70% |
| `roomy`: for a big nappy, or crawling | `bodyRoom` 40%, `nappyRoom` 38%, `seatRoom` 22%, `hemRoom` 65% |

## Changes and what isn't modelled

- **Snaps, not buttons,** at the straps and the legs. Set and test them as the [safety review](../safety/infant-reviews.yaml) says.
- **No side openings or elastic.** The dungarees go on over the feet, with the straps undone.
- **Baby and toddler sizes only:** 3 months to 3 years. For older children, see the dungaree dress and the work dungarees.
- **For play, not sleep.** They are loose and woven.

## Pieces

1. Front, cut 2.
2. Back, cut 2, straps and all.
3. Bib facing, cut 2.
4. Back facing, cut 2.
5. Inner leg facing, cut 2, and interfaced.
6. Inner leg band, cut 1, and interfaced.
7. Bib pocket, cut 1 (with `bibPocket`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. M: sew the two fronts (1) together down the middle, from the bib to the end of the crotch curve. Sew the two backs (2) together the same way.
2. P: hem the top of the pocket (7), turn in its other edges and stitch it to the bib, over the centre seam.
3. B: sew the front to the back at the sides, matching the waist notches.
4. M, B and E: join the bib facings (3) to each other and the back facings (4) to each other at the middle, then front to back at the sides. Turn up and stitch the lower edge. Right sides together, sew the facing to the dungarees all round the top, straps included, with interfacing where each snap will go. Clip the curves, trim, turn and press, and topstitch round the edge.
5. L: sew the two inner leg facings (5) end to end. Sew them along the front's inner legs, hem to hem, turn them to the inside and stitch down. Fold the band (6) lengthwise and sew it along the back's inner legs, its notch at the crotch seam, so that it stands out past the edge.
6. H: turn up a narrow double hem on each leg, the facing's and band's ends inside it.
7. S: lap the front over the band and mark each snap through onto it. Set the snaps down the legs, one on each side of the bib and two on each strap. Pull-test every one, and trim every thread.

## Checks

`test/baby-dungarees.test.mjs`, at every baby and toddler size: the side, inner leg and facing seams as drawn, the room round the body and through the crotch, the hem over the foot, the straps' reach to the bib, and the snaps inside the lap and clear of the edges.
