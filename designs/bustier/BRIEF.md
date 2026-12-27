# Bustier

**Source:** inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. The panels are drafted from the wearer's girths (`lib/corset.mjs`), on a hidden Brian part that only carries the measurements. Our blocks all have wearing ease, which this has to do without.

**Status:** draft. Not sewn, and not tried on a body or in 3D. Fit and support need a muslin.

**Threadloop (2026-12-27):** "bustier" finds 18 free patterns, among them Dressmaking Academy's Bustier Corset and Burda's 164 Bustier; "corset" finds 80, FreeSewing's Cathrin among them, an underbust corset drafted from measurements.

## Wearing it safely
- **For adults.** The pattern tool offers no children's sizes for it, because it is boned and presses on the ribs and stomach.
- Lace it so that you can breathe in deeply, sit and bend. Loosen it at once if it hurts, pinches or makes you short of breath or numb.
- Anyone who is pregnant, or has a condition of the chest, stomach or back, should ask a doctor first. It isn't a medical support.

## What we took
A strapless top in fitted panels, its top edge just above the bust point and lower behind, with or without shoulder straps; lining and boning; and one
centre laced through eyelets set in a faced edge, a gap left between the two edges.

## Options and proportions
| Feature | Our default | Option |
|---|---|---|
| Bust | no ease (ours) | `bustEase` |
| Waist and ribs | taken in 4% at the waist, half that under the bust (ours) | `waistReduction` |
| Hips | 2% room (ours) | `hipRoom` |
| Top edge | 3.3% of the chest above the bust point, dipping 1.5% at the centre; 88% of waist to armpit at the sides, 76% behind | `bustTopRise`, `centreDip`, `sideTop`, `backTop` |
| Lower edge | 85%, 55% and 65% of waist to hips at the front, sides and back (ours) | `frontLength`, `sideLength`, `backLength` |
| Lacing | down the back, 5% of the waist left open | `lacing`, `lacingGap` |
| Eyelets | at most 7% of the back waist length apart, about 3 cm | `eyeletSpacing` |
| Straps | none; 3.5% of the chest wide | `straps`, `strapWidth` |

Values not marked as ours were set with the source as a guide.

## How it is drafted
Half the body, centre front to centre back, starts as one strip as wide as its widest girth. At the top edge, bust, underbust, waist and hips the body is
narrower, and the difference is taken in at the three seams: mostly at the front seam above and below the bust, mostly at the sides and back at the
hips. Each seam's two edges are the same curve, so they are equally long. The front seam runs over the bust point.

## Changes and what isn't modelled
- **Panels from girths, not from darts.** The source closes and widens the darts of a torso block. Ours starts from the body's own girths.
- **The cup is shaped by one seam a side.** On a full bust it may flatten or gape. Pin the front seam on the muslin first.
- **Straps are separate strips,** not cut in one with the panels, with 4 cm to spare so that they can be fitted.
- **The front panel is never under 4 cm wide,** so on some figures laced in front its seam lies a little outside the bust point.
- **No busc.** A front opening with metal clasps would need its own facing. To take it off, unlace it completely, or loosen it enough to pass the shoulders.
- **Boning, eyelets, lace and tape** aren't pattern pieces. The guides on the panels show where the bones go; the seams take more.

## Variants
- **With shoulder straps** (`straps`).
- **Laced in front** (`lacing: front`), the back in one piece.

## Pieces
1. Front: on the fold, or cut two when it laces in front. Again in lining.
2. Side front, cut two, and two in lining.
3. Side back, cut two, and two in lining.
4. Back: cut two, or on the fold when it laces in front. Again in lining.
5. Lacing facing, cut two.
6. Panel behind the lacing, cut two and sewn together.
7. Strap, cut two, with `straps`.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P, B and C: sew the front (1), side fronts (2), side backs (3) and backs (4) together, matching the notches at the waist. Do the same in lining. Try the outer layer on over firm underwear and correct the seams before going on.
2. BC: stitch the boning channels to the wrong side of the outer layer, on the guides, and press the seam allowances flat over the seams as casings for more.
3. Interface each facing (5), sew it to a laced edge, turn it to the inside and stitch a channel either side of the eyelet line.
4. T: sew a stay tape round the top edge. With straps (7), fold each lengthwise, sew and turn it, and pin its ends at the tops of the front and back seams. Sew the lining to the outer layer along the top, catching the straps, and turn it.
5. Cut the bones 1 cm shorter than their channels, cover or round their ends, and slide them in.
6. T: turn in the lower edges of the outer layer and lining and topstitch them together, or bind them.
7. L: set the eyelets through all the layers. Sew the two lacing panels (6) together, turn them, and sew one side of the panel inside one laced edge, so that it lies behind the gap. Lace it from the top and bottom to the waist.
