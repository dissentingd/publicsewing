# Waist cincher

**Source:** inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. The panels are drafted from the wearer's girths (`lib/corset.mjs`), on a hidden Brian part that only carries the measurements. Our blocks all have wearing ease, which this has to do without.

**Status:** draft. Not sewn, and not tried on a body or in 3D. Fit needs a muslin.

**Threadloop (2026-12-27):** "corset" finds 80 free patterns, among them Burda's Corset Belt, Corset Training's Easy Corset Belt and Mood's Adonis Corset Belt. FreeSewing's Cathrin, also there, is an underbust corset drafted from measurements; ours is a shorter belt with points, worn over clothes.

## Wearing it safely
- **For adults.** The pattern tool offers no children's sizes for it, because it is boned and presses on the ribs and stomach.
- Lace it so that you can breathe in deeply, sit and bend. Loosen it at once if it hurts, pinches or makes you short of breath or numb.
- Anyone who is pregnant, or has a condition of the chest, stomach or back, should ask a doctor first. It isn't a medical support.

## What we took
A short belt in many fitted panels from under the bust to the top of the hips, rising to a point above and below at the centres and narrowest at the sides,
worn over other clothes and laced down one centre through a faced edge.

## Options and proportions
| Feature | Our default | Option |
|---|---|---|
| Waist | taken in 4% (ours) | `waistReduction` |
| Ribs and hips | 1% and 3% room (ours) | `underbustRoom`, `hipRoom` |
| Points above | 105% of waist to under the bust in front, 90% behind; 60% at the sides (ours) | `frontPointTop`, `backPointTop`, `sideTop` |
| Points below | 80% of waist to hips in front, 55% behind; 32% at the sides (ours) | `frontPointBottom`, `backPointBottom`, `sideLength` |
| Lacing | down the back, 6% of the waist left open | `lacing`, `lacingGap` |
| Eyelets | at most 6% of the back waist length apart (ours) | `eyeletSpacing` |

Values not marked as ours were set with the source as a guide.

## How it is drafted
As the [bustier](../bustier/BRIEF.md): the half body starts as one strip as wide as its widest girth between the ribs and the hips, divided equally into five
panels, and what the waist doesn't need is taken in at the four seams, the same curve on both edges of each.

## Changes and what isn't modelled
- **Five panels a side,** where the source shows six.
- **No busc**, as on the bustier.
- **It is measured on the body,** so over thick clothes let it out with `waistReduction`, or lace it wider.
- **Boning, eyelets, lace and tape** aren't pattern pieces.

## Variants
- **Laced in front** (`lacing: front`), the back in one piece.
- **Straight edges**, the same height all round.

## Pieces
1. Front: on the fold, or cut two when it laces in front. Again in lining.
2. Side front, cut two, and two in lining.
3. Side panel, cut two, and two in lining.
4. Side back, cut two, and two in lining.
5. Back: cut two, or on the fold when it laces in front. Again in lining.
6. Lacing facing, cut two.
7. Panel behind the lacing, cut two and sewn together.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P, B, D and C: sew the front (1), side fronts (2), side panels (3), side backs (4) and backs (5) together in order, matching the notches at the waist. Do the same in lining. Try the outer layer on and correct the seams before going on.
2. Stitch a boning channel to the wrong side of the outer layer on each guide, and press the seam allowances flat over the seams as casings for more.
3. Interface each facing (6), sew it to a laced edge, turn it to the inside and stitch a channel either side of the eyelet line.
4. T: sew the lining to the outer layer along the top edge, turn it and press the points sharp.
5. Cut the bones 1 cm shorter than their channels, cover or round their ends, and slide them in.
6. T: turn in the lower edges and topstitch them together, or bind them.
7. L: set the eyelets through all the layers. Sew the two lacing panels (7) together, turn them, and sew one side of the panel inside one laced edge, so that it lies behind the gap. Lace it from the top and bottom to the waist.
