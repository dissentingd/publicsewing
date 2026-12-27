# Sports skirt

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. New in `lib/knit-skirt.mjs`: `knitSkirt`, a flared skirt drawn as part of a ring. The shorts are our [leggings](../leggings/BRIEF.md)' leg (`lib/knit-leg.mjs`), which gained a `shorts` form: cut off above the knee, with a plain waist edge.

**Status:** draft. Not sewn.

**Threadloop (2026-12-27):** "skort" finds 18 free patterns, among them Mood Sewciety's Arbor and Biarritz Skorts, Peek-a-boo's Star Spangled Skort and Jess Dang's Mini Skirt with Inside Shorts. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

A short, flared jersey skirt whose front and back are the same piece, worn over close-fitting pants joined to it at the waist.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Waist | the wearer's own, or wider where it wouldn't stretch over the seat (ours) | `waistEase` |
| Waistband | 18% of waist to seat deep, folded over elastic (ours) | `bandDepth` |
| Skirt | 3% ease over the seat, and more where the flare gives it | `skirtEase` |
| Hem | 32% bigger round than the seat (ours) | `skirtFlare` |
| Length | 76% of waist to knee (ours) | `skirtLength` |
| Shorts | 8% smaller than the seat, their inside leg 30% of the way from the crotch to the knee (ours) | `shorts`, `seatEase`, `kneeEase`, `shortsInseam` |

Values not marked as ours were set with the source as a guide.

**One waist.** The skirt, the shorts and the band are the same size at the waist. It is at least two thirds of the wearer's seat, so that it needs to stretch by no more than half to pull on.

**The flare** is whichever asks for more: the hem's size, or room over the seat. On a small waist and full seat the skirt may flare a little more than `skirtFlare` asks.

## Variants

| Variant | Options |
|---|---|
| `skater`: much fuller | `skirtFlare` 95% |
| `skirt-only`: a longer pull-on skirt with no shorts | `shorts` off, `skirtLength` 95% |

## Changes and what isn't modelled

- **Shorts, not briefs.** The source's pants have a high-cut leg. Ours have a short leg, and no side seam.
- **At the default settings the skirt covers the shorts,** by 2 to 8 cm. A shorter skirt or longer shorts may not.
- **No gusset.** For hard exercise, add a cotton patch inside the crotch.
- **No pockets.** A ball pocket would go on the outside of the shorts' leg.

## Pieces

1. Skirt, cut 2 on the fold: the front and the back.
2. Shorts leg, cut 2 (with `shorts`).
3. Waistband, cut 1.

Elastic for the band: as wide as its finished depth, and cut to fit comfortably, a little shorter than the waist.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces. Use a stretch stitch throughout.
1. B: sew the two skirt pieces (1) together at the sides.
2. I and X: sew the inseam of each shorts leg (2). Put one leg inside the other, right sides together, and sew the crotch seam from front to back.
3. H: turn up and stitch the shorts' hems on the marked lines, then the skirt's.
4. Join the ends of the waistband (3) into a ring. Join the elastic into a ring, fold the band over it, and stitch the raw edges together.
5. W: put the shorts inside the skirt, both right side out, and match their waists: the shorts' front and back seams at the middle of the skirt's front and back. Sew both to the band (3) in one seam, matching its quarter notches.

## Checks

`test/sports-skirt.test.mjs`, at every size: the waists of the skirt, shorts and band as drawn, the stretch over the seat, the skirt round the seat and at the hem, the shorts' thigh, inseams and hem, and the skirt's cover over them.
