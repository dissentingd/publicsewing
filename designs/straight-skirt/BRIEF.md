# Straight skirt

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. Drafted from the waist, seat, waist to seat and waist to floor (`lib/straight-skirt.mjs`). Our other skirts take in the waist only at their seams, and FreeSewing's Sarah has no rule for a waist as big as the seat.

**Status:** draft. Not sewn.

**Threadloop (2026-12-25):** "pencil skirt" finds 93 free patterns, among them Sew House Seven's Elemental and Mood's Sycamore and Pasadena. "godet skirt" finds five, two of them skirts. Whether any is drafted from measurements wasn't checked. FreeSewing's Penelope is a made-to-measure pencil skirt.

## What we took

A skirt straight from hip to hem, with one dart each side in front, two behind and shaped sides. For the variant, panel lines in place of the inner darts, with a triangular godet at the foot of each.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Room | 2% at the waist, 4% over the seat (ours) | `waistEase`, `seatEase` |
| Waist shaping | half in the side seams, the rest in the darts (ours) | `sideShaping` |
| Front dart | 48% of the way from waist to seat, halfway along the waist | `frontDart` |
| Back darts | 66% of the way, the outer ones a tenth shorter | `backDart` |
| Length | 58% of waist to floor, just below the knee (ours) | `skirtLength` |
| Hem | straight; each side can run out or in | `hemFlare` |
| Vent | 34% of the skirt's length, its lap 5% of the seat wide (ours) | `vent`, `ventLength`, `ventWidth` |
| Zip | centre back, 88% of waist to seat (ours) | `zipLength` |
| Waistband | 3% of waist to floor high, buttoned, with an underlap (ours) | `waistbandHeight` |
| Godets | 36% of the skirt's length high, 21% of the seat across at the hem (ours) | `godets`, `godetLength`, `godetWidth` |

Values not marked as ours were set with the source as a guide.

## Variants

| Variant | Options |
|---|---|
| `godet`: longer, with panel seams and six godets, no vent | `godets` on, `skirtLength` 74% |

## Changes and what isn't modelled

- **The vent is ours.** It's left out with godets, and on a skirt so short that the zip leaves it no room.
- **No gathers** on the panelled front. The source gathers its side fronts into the panel seams; ours are plain.
- **Wide darts are held back.** A single front dart is kept narrow enough not to poke, and the side seam takes the rest. The back's two take more, and its side seam is then matched to the front's.
- **A waist as big as the seat** gets no darts and straight sides. The skirt is as wide as the larger of the two.
- **No lining.** For one, cut the front and back again without the vent's lap, and leave the seam open there.
- **Children's sizes** draft, but an elastic waist suits the youngest better than a zip and band.

## Pieces

Front (on the fold), back (cut 2), waistband. With godets: front panel (on the fold), side front, back panel and side back (cut 2 each), godet (cut 6) and waistband.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces.

1. Sew the D darts and press them toward the centre.
2. With godets, sew the side fronts (4) to the front panel (3) at PF and the side backs (6) to the back panels (5) at PB, from the waist down to the godet notches. Leave the seams open below.
3. Set the zip into the centre back above its notch, and sew the CB seam below it: to the top of the vent, or to the hem on a skirt without one.
4. For a vent, sew across its slanted top at V. Turn one side in on the marked line, so that it laps over the other, and stitch the slanted edge through to hold it.
5. Sew the S side seams, matching the hip notches; with godets, only down to theirs.
6. Set in the godets (7) at G: sew one side from the point to the hem, then the other, stopping exactly at the point.
7. Interface the waistband (8). Sew it to the W waist, matching its notches to the side seams and centre front, with the underlap past the zip. Fold it over and finish it inside.
8. Let a godet skirt hang for a day and level it. Turn up the H hem, with the vent's edges finished first. Work the BH buttonhole and sew on the button.

## Checks

`test/straight-skirt.test.mjs`, at every size: the finished waist and seat against the body, both measured from the drawn pieces; every seam against its partner; the darts' legs, width and depth; the vent clear of the zip; the godets against the seams they open; and the waistband against the waist.
