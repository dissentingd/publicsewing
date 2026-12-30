# Fitted kameez

**Source:** inspired by Central Board of Secondary Education with the National Institute of Fashion
Technology, *Basic Pattern Development: Students Handbook + Practical Manual, Class XII* (CBSE, Delhi,
2014), the maintainer's copy; not in the repository. In copyright: only its methods and proportions
are used. This text and the pattern are our own.

**Threadloop (2026-11-16):** not searched for this one (the kameez found no salwar either).

**Block:** FreeSewing's Bella, as the shell top uses it: its darted back and front (side bust dart,
waist darts) carried below the waist in one piece by `bodiceHip`. `lib/bodice.mjs` gained, opt-in:
`bodiceHip`'s tunic side seam (`seat`, `hipDepth`, `dartLength`, `slit`, `zip`), `bodiceSleeve` (Bella's
sleeve cut short, a turned hem) and `bodiceSlit` (a slit at the front neck). The shell top, fitted
dress, wrap dress and princess dress snapshot identical.

**Status:** draft. Not sewn.

## What we took
The dart placement, the waist and hip ease, the line of the hip, the side slits and the sleeve
proportions of a fitted kameez.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Bust ease | Bella's `chestEase`, 11% |
| Waist ease | `waistEase` 20%, Bella's most |
| Hip | `seatEase` 11%: the side seam let out to a quarter of it at the hip line |
| Hip line | The wearer's waist to seat |
| Below the hip | Straight; `hemFlare` 0%, up to 15% of the seat |
| Waist dart | Bella's waist darts, closing `lowerDart` 57% of waist to seat below the waist |
| Bust dart | Bella's side bust dart |
| Length | `skirtLength` 50% of waist to floor |
| Slits | `sideSlit` 50% of the waist to hem |
| Neck | Round, `neckDepth` 19% of neck point to front waist, `neckWiden` 5% |
| Back neck | Bella's own (`backNeckDepth` 0) |
| Opening | `neckSlit` 30% at centre front, and a zip in the left side seam, `zipLength` 100% of waist to seat below the waist, kept 40 mm above the slit |
| Sleeve | `sleeves` short, `shortSleeve` 46% of shoulder to wrist, turned hem |

## Changes and what isn't modelled
- **Bella's draft** makes the bodice: its armhole, shoulder, neck width and dart positions are Bella's,
  and its waist ease is capped at 20%.
- **The hip** is reached by each piece on its own: the side seam goes out from the waist to a quarter
  of the seat with ease. Front and back side seams are the same length; the second piece drafted
  matches the first's below the hip, so its hem's side end can sit up to 2.5% of the length off a
  line parallel to its waist (about 1 cm at the defaults on the smaller women's sizes). Level the
  hem at the fitting.
- **The hem** runs parallel to each piece's waist line (Bella's front waist dips at the side, the
  back's rises).
- **The openings** are our own: a fitted kameez needs a way over the head and a way over the bust and
  hips.
- **The back** is cut on the fold in one piece, unless `fitSway` is used (below); Bella's is cut in two, with its centre curving in at the waist.
  Ours runs straight from the neck to the hem, leaning in by about 7 mm on a women's 36, so it lies along a
  fold. Lay that edge on the fold, not the edge of the paper: the grain follows it. (Until 2026-12-26 the pattern
  gave this edge 1 cm of allowance and no fold mark, which cut the back about 2 cm too wide.)
- **Facings** for the neck, neck slit and slits aren't separate pieces: bind or face them.

## Fitting the figure

`fitStance`, `fitBack` and `fitChest` (2026-12-26) are the fitted dress's settings for a rounded back, an upright stance, and a long
or short upper back or chest: see [its brief](../fitted-dress/BRIEF.md). All 0 by default; not draped or sewn. The method is inspired
by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear* (2015), in copyright: the idea only.

## Sway back

`fitSway` (2026-12-27), 0 by default, is for a hollow lower back, where the kameez folds across the back of the waist. It's a share of
the back length to the waist (`sway`, `lib/bodice.mjs`, as on the [princess dress](../princess-dress/BRIEF.md)):

- It takes a wedge out of the back at the waist, that deep at the centre back and nothing at the side seam. Below 0 it lets length in.
  The side seam's length, its slit and zip, the front and the hem's width don't change.
- The waist darts move up with the waist, upright, their two sides still equal.
- A bent edge can't be on a fold, so the back is then cut as a pair, with a centre back seam and its allowance.

Not draped or sewn: pin the fold out on a muslin and measure it. The idea is Aldrich's, from the same book; the construction and its
limits are our own.

## Variants
- **Kurti:** to mid-thigh (`skirtLength` 32%), shorter slits (30%).
- **Long sleeves:** Bella's sleeve to the wrist, hemmed.

## Pieces
1. Front, on the fold.
2. Back, on the fold; cut two with `fitSway`.
3. Sleeve, cut two.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. CB and D: with `fitSway`, first sew the centre back seam; the back is on the fold otherwise. Sew the waist darts on the front (1) and back (2) through their lower points, and the front bust darts.
2. L, A and N: cut and face or bind the neck slit, sew the shoulders, and bind the neck.
3. C: set the sleeves (3) in flat (on a bent sleeve first sew the elbow dart (D) and press it toward the hem, and match the front edge's notch to it when closing the sleeve).
4. B and Z: sew the right side seam from the sleeve's hem to the slit's notch; sew the left from the zip's notch to the slit's, and from the sleeve's hem to just below the armhole. Set the zip.
5. SL and H: finish the slits, then hem the kameez and the sleeves.

## Bent sleeve (2026-12-29)

A long sleeve can bend at the elbow, off by default: `sleeveShape: elbow`, with `elbowBend` 6 degrees and `elbowDart` 34% of the sleeve's width there. It's the fitted dress's: see [its brief](../fitted-dress/BRIEF.md) for how it turns, and its source. Not draped or sewn.
