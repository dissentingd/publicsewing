# Draped wrap skirt

**Source:** inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy; not in the repository. In copyright: only its method is used. This text and the pattern are our own.

**Block:** none. Drafted from the waist, seat, waist to seat and waist to floor. The draped front shares its pleats with the [pegged skirt](../pegged-skirt/BRIEF.md) (`lib/pegged-skirt.mjs`); the skirt beneath is our [straight skirt](../straight-skirt/BRIEF.md)'s.

**Status:** draft. Draped in 3D; not sewn.

**Threadloop (2026-12-28):** "draped wrap skirt" finds 48 free patterns, mostly dresses and tops; Burda Style's 128 (12/12) and Alyssa Polaris's Anachronistic Skirt are skirts on the first page. Whether any is drafted from measurements wasn't checked.

## What we took

Pleats that fan across the whole front from one side of the waist to the opposite side seam, opened from cuts hinged at that seam, and a cascade cut in one with the drape, its free edge curving from the waist down to the hem.

## Options and proportions

All the numbers are ours.

| Feature | Default | Option |
|---|---|---|
| Room | 2% at the waist, 4% over the seat | `waistEase`, `seatEase` |
| Drapery pleats | 5 | `drapePleats` (3 to 6) |
| Fullness | each opens by 5% of the waist, about 4 cm on a women's 36, plus its share of the dart | `pleatOpening` |
| Where the drape stops | 45% of the half front waist past the centre | `wrapTo` |
| Gathers where it stops | 18% of the waist, gathered up to about a third of that | `cascadeWidth` |
| Free edge, on the flat piece | leaves the hem 15% of the half front past the centre | `cascadeCurve` |
| Length | 52% of waist to floor | `skirtLength` |
| Narrowing | each side seam in by 1% of the seat at the hem | `peg` |
| Darts, vent, zip, waistband | as the straight skirt's | `sideShaping`, `frontDart`, `backDart`, `vent`, `ventLength`, `ventWidth`, `zipLength`, `waistbandHeight` |

## How it's made up

- **A skirt with a drape over it.** The front, back and waistband make a whole darted skirt with a zip at the back. The draped front lies over it, sewn into one side seam and the
  waist, and is free along its other edge. So it looks like a wrap, but it can't blow open and needs no ties.
- **The draped front is one whole piece,** cut once, right side up, like the [one-shoulder dress](../fitted-dress/BRIEF.md)'s front. As drawn, it's sewn into the wearer's left side seam and
  the free edge starts at the right of the waist. Turn the piece over for the other way round.
- **Its pleats** take the width of a front dart as well as their own. The cuts slant so much that each removes less waist than its width,
  so they're widened until the folded waist fits the skirt beneath exactly.
- **All three layers** of that side seam are the same length.

## Changes and what isn't modelled

- **The skirt beneath is whole.** The source wraps a skirt; ours only looks wrapped.
- **No hanging cascade.** The source's falls in turning folds down one side. Ours is cut to, but draped it swept across instead (below).
- **The wrong side may show** along the free edge. Choose a cloth that looks good on both sides, or cut the draped front twice, the second time turned over, and line it with itself.
- **The straight grain** runs down the middle of the draped front, so at the hip it's nearly on the bias where it meets the side seam. It can stretch there: tack it to the skirt beneath before sewing.
- **How the folds fall** depends on the cloth, so make a muslin. The pleats are held at the waist and the side seam only.
- **Children's sizes** draft, but it's a grown-up skirt.

## Draped (2026-12-28)

3D drapes on a women's 36, in silk, standing. In the two that repeat each other the body stood in for the skirt beneath, because the third layer in the side seam couldn't be
simulated reliably.

- **The pleats work:** they fan across the front from the waist into the side seam and fall in soft swags.
- **The free edge sweeps across.** From where the drape stops at the waist it runs in one smooth curve down to the hem at the far side, and shows the skirt beneath. It
  doesn't hang down in a cascade, as it was first drawn: the pleats draw it over. The line drawing now shows this.
- **The front of the waistband sagged** under the drape's weight. The skirt beneath, which wasn't there, should carry it, but interface the band firmly.

## Pieces

Draped front (1, cut 1, right side up), front (2, on the fold), back (3, cut 2) and waistband (4).

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces.

1. Finish the free edge and hem of the draped front (1) at E, with a narrow or rolled hem from the waist round to the side seam.
2. Fold each P pleat: bring its solid line onto its dashed line, right sides out, so that the cloth underneath lies toward the free edge. Check that the waist edges lie level, and tack across them. Gather the end of the waist at G.
3. Sew the D darts in the front (2) and backs (3). Press them toward the centre.
4. Set the zip into the centre back above its notch, and sew the CB seam below it, to the top of the vent, or to the hem without one.
5. For a vent, sew across its slanted top at V. Turn one side in on the marked line, so that it laps over the other, and stitch the slanted edge through to hold it.
6. Turn up the H hem of the front and the backs, each to its side edge. Lay the draped front on the front, both right sides up, side edges level and the hip notches together, and tack it down that side.
7. Sew the S side seams, the draped front caught in one.
8. Interface the waistband (4) firmly: it carries the drape. Pull up the gathers to fit between the two notches on its side of the band, with the drape stopping at the inner one; leave the pair on the other side alone. Sew the band to the W waist, matching the side seams and centre front, with the underlap past the zip. Fold it over and finish it inside.
9. Work the BH buttonhole and sew on the button. Hang the skirt for a day, then press the pleats lightly at the waist only.

## Checks

`test/draped-wrap-skirt.test.mjs`, at every size and four settings: each pleat closes and opens as asked; the folded drape fits the waist beneath and the band's notches; the three layers of the side seam match; the finished waist and seat against the body; the gathers end before the other side seam; and the outline never crosses itself.
