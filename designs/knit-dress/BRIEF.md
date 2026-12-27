# Panelled knit dress

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. New in `lib/knit-dress.mjs`: `knitDressPanel`, a close dress in three shapes drawn from the measurements. Its sleeve is our [bodysuit](../bodysuit/BRIEF.md)'s, and its neck and armhole are drawn the same way.

**Status:** draft. Not sewn.

**Threadloop (2026-12-27):** "bodycon dress" finds 13 free patterns, among them Mood Sewciety's Rosalina, Margaux, Laurel and Vinca Dresses. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

A sleeveless jersey dress shaped by seams instead of darts: a side panel in each half of the front, running from the armhole to the hem, a seam down the back that comes in at the waist, and a little flare at every seam.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Chest, waist, seat | 3% under, 2% over and 1% under the body (ours) | `chestEase`, `waistEase`, `seatEase` |
| Shaping | the back and panel seams take 35% of the waist's shaping, the side seams the rest | `seamShaping` |
| Panel seam | from about halfway up the armhole to 58% of the way across the waist | `panelStart`, `panelPlace` |
| Length | 92% of waist to knee (ours) | `dressLength` |
| Hem | 12% bigger round than the seat | `hemFlare` |
| Neck | scooped to 62% of the way to the underarm in front and 40% behind | `frontNeckDepth`, `backNeckDepth`, `neckWidth` |
| Straps | 14% of the shoulders wide (ours) | `strapWidth` |
| Armhole | 6% lower than the armpit (ours) | `armholeDrop` |
| Sleeves | none; short or long (ours) | `sleeves`, `shortSleeve`, `sleeveLength`, `bicepsEase`, `wristEase` |
| Bindings | 3% of the neck wide, cut 10% short (ours) | `bindingWidth`, `bindingStretch` |

Values not marked as ours were set with the source as a guide.

**The shaping.** What the waist takes in comes first out of the back's middle seam and, by the same amount, the panel seam in front. That leaves the front and back with the same side seam. A figure with no waist to shape gets straight inner seams.

**Getting in.** There is no zip. The waist is never cut so close that it must stretch more than 40% over the chest. The front neck drops until the whole neck passes the head on 30% stretch, and starts wider on a small child.

**Walking.** Past the knee, the hem is flared more than `hemFlare` asks where a stride needs it.

## Variants

| Variant | Options |
|---|---|
| `midi`: mid-calf | `dressLength` 150%, `hemFlare` 42% |
| `long-sleeves`: close sleeves and a higher neck | `sleeves` long, `frontNeckDepth` 40%, `backNeckDepth` 12%, `armholeDrop` 0 |
| `short-sleeves` | `sleeves` short, `backNeckDepth` 20%, `armholeDrop` 0 |

## Changes and what isn't modelled

- **No bust shaping.** The panel seams shape the waist only; the knit stretches over the bust. For a full bust, raise `chestEase`, and curve the side panel's seam out over the bust at the fitting.
- **Bound edges.** The source's neck and armholes are turned and stitched. Ours are bound.
- **The front and back are the same length from shoulder to waist:** the mean of the wearer's two.
- **A wide neck with a deep front and back** can slip off the shoulders. Lower one of them at a time.
- **No lining and no pockets.**

## Pieces

1. Centre front, cut 1 on the fold.
2. Side front, cut 2.
3. Back, cut 2.
4. Sleeve, cut 2 on the fold (with `sleeves`).
5. Neck binding, cut 1.
6. Armhole binding, cut 2 (without sleeves).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces. Use a stretch stitch throughout.
1. P: join a side front (2) to both long edges of the centre front (1), matching the waist notches and the ends. Ease one onto the other over the curve above the waist.
2. K: sew the two backs (3) together down the middle, matching the waist notches.
3. A and N: sew the shoulders. Join the neck binding (5) into a ring, fold it lengthwise, and sew its raw edges to the neck, stretching it to fit, with its join at the middle of the back.
4. C, B and F: without sleeves, sew the side seams, then join, fold and sew an armhole binding (6) to each armhole the same way. With sleeves, sew each sleeve (4) into its open armhole first, its fold at the shoulder, then sew the side and sleeve seams in one.
5. H: turn up and stitch the hems.

## Checks

`test/knit-dress.test.mjs`, at every size: the panel, side and shoulder seams as drawn, the chest, waist, seat and hem round all the pieces, the stretch getting in, the neck over the head, the panels' widths, and the bindings and sleeves against their edges.
