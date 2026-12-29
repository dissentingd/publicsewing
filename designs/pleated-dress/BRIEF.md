# Pleated dress

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, through our yoke template (`templates/yoke.yaml`), which draws the yokes, armholes and sleeve. New in `lib/pleated-dress.mjs`: `pleatedPanel`, a bodice or skirt pleated between a yoke, a low band and a hem. The template's square neck gained a square back.

**Status:** draft. Not sewn.

**Threadloop (2026-12-28):** "pleated dress" finds 134 free patterns and "drop waist dress" 48. By their names none is this dress; the nearest are Mood Sewciety's Pyrite Pleated Dress and Tiana's Closet's Julie Drop Waist Dress. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

A straight, easy dress with square-necked yokes, parallel pleats falling from them to a band low on the hips, and a skirt pleated on the same lines with deeper folds. The yokes and the band are faced with themselves, the back yoke laps and buttons, and the sleeves are short.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Room | 14% over the chest, 9% over the hips (ours) | `chestEase`, `hipEase` |
| Yokes | to 62% of the way to the chest line | `yokeDepth` |
| Neck | square: 40% of the way to the chest line in front, 18% behind | `neckDrop`, `backNeckDrop`, `neckWiden` |
| Pleats | two each side, 34% and 70% of the way along the yoke seam | `pleats`, `pleatFirst`, `pleatLast` |
| Pleat depth | 2.5% of the chest above the band and 4% below it | `bodicePleat`, `skirtPleat` |
| Band | starts halfway from waist to seat, 28% of that length deep | `bandDrop`, `hipBandDepth` |
| Length | 47% of waist to floor, about the knee (ours) | `skirtLength`, `skirtFlare` |
| Buttons | two | `buttons` |
| Sleeves | short, hemmed (ours) | `sleeves`, `shortSleeve` |

Values not marked as ours were set with the source as a guide.

**The pleats** are plain folds: each solid line folds in to its dashed line, so the spare cloth lies towards the side. A fold is never deeper than the room beside it, so with three pleats, or pleats close together, they come out shallower than asked for.

**The band** sits on the hips, so it's cut to the wearer's seat, or to the waist where that is bigger. It is never narrower than the dress at the chest. The bodice's side seams run out to meet it.

**The neck** always leaves a strip of yoke below it.

## Variants

| Variant | Options |
|---|---|
| `sleeveless` | `sleeves` none |
| `gymslip`: three pleats, a deeper yoke and neck, to wear over a shirt | `sleeves` none, `pleats` 3, `pleatFirst` 24%, `pleatLast` 74%, `skirtPleat` 3.4%, `neckWiden` 13%, `neckDrop` 48%, `yokeDepth` 70%, `chestEase` 20%, `hipEase` 14% |

## Changes and what isn't modelled

- **Long sleeves** (the `long-sleeves` variant; 2026-12-29): the template's long sleeve. Ours.
- **No bust dart.** The source hides one in the outer front pleat. Brian has none, so the front is cut like the back; for a full bust, add `chestEase` and length at the front.
- **Only the back yoke opens.** The neck and the opening together pass the head at every size we test, a small child's with little to spare. Measure a child's head before cutting.
- **Seam allowance is drawn on the pleated edges flat.** Baste the pleats before trimming anything.
- **No pockets or lining.**

## Pieces

1. Front yoke, cut 2 on the fold: the yoke and its facing.
2. Back yoke, cut 4: a left and right, and their facings. It runs past the centre for the buttons.
3. Front bodice, cut 1 on the fold.
4. Back bodice, cut 1 on the fold.
5. Sleeve, cut 2 (with `sleeves`).
6. Front skirt, cut 1 on the fold.
7. Back skirt, cut 1 on the fold.
8. Hip band, cut 4: front and back, and their facings.

Sleeveless, bind the armholes with bias strips.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P: on both bodices (3, 4) and both skirts (6, 7), fold each solid line onto its dashed line. Press the folds, and baste them across the top and bottom edges of the bodices and the top edge of the skirts.
2. A, D and Z: sew the front yoke (1) to the back yokes (2) at the shoulders; do the same with the facings. Right sides together, sew yoke to facing round the neck and down both back opening edges. Clip into the square corners, turn and press.
3. Y: lap the back yokes, right over left, with their centre lines together, and baste. Sew each bodice to its outer yoke, matching centres. Turn in the facing's edge over the seam and topstitch.
4. C, B, F and W: baste the yoke to its facing at the armholes. Sew each sleeve (5) into its open armhole, then sew the bodice's side seam and the sleeve's underarm in one, and hem the sleeve. Without sleeves, sew the side seams and bind the armholes.
5. B: sew the skirts together at the sides. Sew the bands (8) together at the sides in pairs, one ring for the outside and one to face it.
6. K and T: sew the outer band's lower edge to the skirt and its top edge to the bodice, matching the sides, the centre notches and the pleats above and below. Turn in the facing's edges over both seams and topstitch.
7. H: turn up the hem and press the pleats down through it. Work the buttonholes in the right back yoke and sew the buttons on the left.

## Checks

`test/pleated-dress.test.mjs`, at every size: the seams between yoke, bodice, band and skirt with the pleats folded, that the pleats meet above and below the band and don't overlap, the room at the hips and waist, the sides and hem, the strip of yoke below the neck, the sleeve in the armhole, and the opening over the head.
