# Yoked duster

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 4th ed. (Blackwell, 2006), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, through our coat operations. New in `lib/over-yoke.mjs`: loose yokes that hang over the shoulders. The gathered back panel can now have a vent, and a shirt's front band can be cut for both fronts, as a strap.

**Status:** draft. Not sewn.

**Threadloop (2026-12-28):** "duster coat" finds 7 free patterns, among them Mood Sewciety's Glacial Duster Coat and Drosera Duster Jacket. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

A long coat with a full back: extra cloth gathered into a yoke, a vent below, and a belt to hold it in. Over the shoulders lie a second pair of yokes, loose at the arms and below, each running down to a buttoned point. A strap covers each front edge, the pockets slant, and a strap draws in each sleeve.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Room | 25% over the chest, 18% over the seat (ours) | `chestEase`, `seatEase`, `bicepsEase` |
| Length | 2.9 times waist to seat below the waist, about mid calf (ours) | `lengthBelowWaist` |
| Back yoke | 42% of the way from the neck to the chest line | `yokeDepth` |
| Back fullness | 9% of the chest each side, gathered in | `backFullness` |
| Vent | from about the seat down (ours) | `ventLength`, `ventWidth` |
| Over-yokes | 62% of the way from the shoulder to the chest line at the arm, 96% at their points | `overYokeDepth`, `overYokePoint` |
| Their reach | 7% of the upper arm past the shoulder and armhole | `overYokeReach` |
| Front straps | 5% of the chest wide | `strapWidth` |
| Hem | the side seams run out 4.5% of the seat; the front dips a little | `hemFlare`, `frontDrop` |
| Pockets | slanted, from 24% of waist to seat below the waist | `handPocketTop`, `handPocketLength` |
| Collar | on a stand, both curved (ours) | `standHeight`, `collarWidth`, `collarPoint` |

Values not marked as ours were set with the source as a guide.

**The over-yokes** are a little higher at the shoulder than the coat, so that they lie over its seams and the top of the sleeve. They always cover the back yoke's seam, however deep that is set.

**The straps** run down both fronts, the centre line along their middle, so the coat laps by one strap's width. On a figure with a full stomach the front edge bows out, and the straps are cut to its curve.

## Variants

| Variant | Options |
|---|---|
| `mid-length`: to just above the knee | `lengthBelowWaist` 195%, `backFullness` 6%, `ventLength` 95%, `sleeveStraps` off, 5 buttons |
| `unbelted` | `belt` off, `backFullness` 11% |

## Changes and what isn't modelled

- **No neck dart.** The source closes one in the front over-yoke and the facing. Brian has none.
- **The strap is a separate piece laid on the front.** The source cuts the front away under it and joins it there.
- **Unlined,** but for the over-yokes. Finish the seams inside, or bind them.
- **Not tested in cloth:** how the loose yokes hang on a heavier or sloping shoulder. Pin them on before finishing their edges.

## Pieces

1. Front, cut 2.
2. Back, cut 2.
3. Sleeve, cut 2.
4. Back yoke, cut 1 on the fold.
5. Facing, cut 2.
6. Front strap, cut 2, and interfaced.
7. Back over-yoke, cut 1 on the fold, and again in lining.
8. Front over-yoke, cut 2, and again in lining.
9. Collar stand, cut 2 on the fold, and interfaced.
10. Collar, cut 2 on the fold, and interfaced.
11. Sleeve strap, cut 4 (with `sleeveStraps`).
12. Pocket welt, cut 2, and interfaced.
13. Pocket bag, cut 4 from lining.
14. Belt, cut 1 (with `belt`).
15. Belt loops, cut 1 strip for two loops (with `belt`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P: make a welt pocket on each front (1) at the marked line, with the welt (12) and bags (13).
2. K and X: sew the two backs (2) together down the middle as far as the vent, and across its slanted top. Hem the vent's edges. Gather the backs' top edges to fit the back yoke (4), and sew them to it.
3. Y and L: sew the back over-yoke (7) to the front ones (8) at the shoulders; do the same with their linings. Right sides together, sew the two layers along the arm edges and the lower edge. Trim the points, turn, press and topstitch. Work a buttonhole above each point.
4. A: sew the coat's shoulders. Lay the over-yokes on top, right side up, and baste them to the coat round the neck and down each front to the bottom of their straight edge.
5. E and M: lay each strap (6), right side up, on its front, and the facing (5) on top of that, right side down. Sew all three together down the front edge, and the strap and facing's hem ends. Turn the facing to the inside. Turn in the strap's other long edge, over the edge of the over-yoke, and topstitch both sides of the strap.
6. G and D: make the collar (10) and set it into the stand (9). Sew the stand to the neck, through the coat, the over-yokes and the facings.
7. T, C, B and F: make the sleeve straps (11) and baste one across the back edge of each sleeve (3), at its marked lines. Sew the sleeves into the armholes, keeping the over-yokes clear. Cut two loops from the strip (15) and baste them to the sides at the waist. Sew the side and sleeve seams in one.
8. H and Z: hem the coat and sleeves. Make the belt (14). Work the buttonholes, and sew on the buttons: down the front, one under each over-yoke's point, and one on each sleeve for its strap.

## Checks

`test/yoked-duster.test.mjs`, at every size: the coat checks every coat passes, the gathers and yoke, the vent, the over-yokes' shoulders, neck and reach past the armhole, that they cover the back yoke's seam, the straps on the front edge and over the over-yokes, the collar, the pockets clear of the straps and side seams, the sleeve straps and the belt.
