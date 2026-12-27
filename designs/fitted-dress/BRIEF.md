# Fitted dress

**Source:** none for the dress (the bent sleeve and the figure settings are credited below). Our own design (2026-11-11) on the Bella block: a dress with a fitted,
darted bodice joined at the waist to a skirt, closed by a zip down centre back. The neckline, the
sleeves and the skirt are options, so the sundress, the sheath and the jumper dress are its
variants. The raised and dropped joining positions added in 2026-12-01 are our proportions and
remain options.

**Block:** FreeSewing's Bella (bodice block with a side bust dart and waist darts front and back),
through `blocks/bella.mjs`. The `bodiceNeck` operation (`lib/bodice.mjs`) reshapes its neckline
and rebuilds its outline; `dressWaist` moves or records the skirt join; the `dressSkirt` piece type cuts the
skirt to that seam. Drafted from the wearer's measurements, so it fits any size, children's
included.

**Status:** draft. Not sewn.

**Threadloop (2026-11-11):** 19 free patterns for "sheath dress" (Tiana's Closet's Staple and V-neck
sheaths, Shkatulka, Mood Sewciety's Ginger and others) and 29 for "sundress" (Modern Sewing
Patterns, The Sewing Birdie, Peppermint, Oliver + S and others): graded and copyrighted, none made
to measure or openly licensed. None was used.

## The design

| Element | Default | Option | Why |
|---|---|---|---|
| Neck shape | round | `neckShape` (`round`, `square`, `v`) | |
| Neck width | moved out 5% of the neck along each shoulder, back and front alike | `neckWiden` | A little wider than the block's jewel neck; the same on both so the shoulders still match |
| Front neck depth | 25% of the neck point to the front waist (about 11 cm on a 36 in figure) | `neckDepth` | Below the block's jewel neck; at most 60%, so always above the waist |
| Back neck depth | 5% of the neck point to the back waist | `backNeckDepth` | |
| Sleeves | none | `sleeves` (Bella's long fitted sleeve) | |
| Sleeve shape | straight | `sleeveShape` (`straight`, `elbow`), `elbowBend` 6 degrees, `elbowDart` 34% of the sleeve's width | Bent, the sleeve follows the arm: see "The bent sleeve" |
| Skirt | A-line | `skirtStyle` (`gathered`, `straight`, `aline`) | |
| Skirt length | 45% of waist to floor (to the knee) | `skirtLength` | |
| Skirt join | Natural waist | `dressJoinShift` (-12% to +70% of waist to seat) | Negative raises the join below the bust; positive extends the bodice toward the seat |
| Straight and A-line skirts | the seat's quarter plus 4% at the hip line; the waist taken in to the bodice's by a dart under the bodice's dart and up to 2 cm at the side | `seatEase` | |
| A-line flare | 6% of the seat more at each side of the hem | `hemFlare` | |
| Gathered skirt | 1.8 times the waist, never narrower than the seat plus 10% | `gathers` | |
| Zip | from the neck to 60% of waist to seat below the natural waist | `zipLength` | A dropped join keeps at least 20% of waist to seat on the skirt |
| Bodice fit | Bella's | Bella's | Bella's chest and waist ease |

## Fitting the figure

Three settings for figures the measurements don't describe, ours (2026-12-26, `blocks/fit.mjs`), all 0 by default. Each is a
share of the back length to the waist and changes the pattern only above the middle of the armhole:

- `fitStance`: up for a stoop or a rounded upper back, which opens the back at the centre, tapering to nothing at the armhole;
  down for a very upright stance, which opens the front the same way.
- `fitBack`, `fitChest`: the back or the front longer or shorter, level across, where the measurements don't settle it. A hollow
  chest wants a shorter front.

The block already takes the wearer's front and back lengths, bust and shoulder slope: measure those first. The darts, side
seams and waist don't move, the shoulders keep their length, and the sleeve is fitted to the new armhole. Not draped or sewn:
judge them on a muslin. A sway back isn't covered.

The method is inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in copyright: the
idea only. How ours moves the pattern, and its limits, are our own.

## The bent sleeve

Added 2026-12-26 (`elbowSleeve`, `lib/bodice.mjs`). A close straight sleeve drags across a hanging arm, which bends a
little forward at the elbow. With `sleeveShape: elbow` the forearm turns `elbowBend` degrees toward the front, about the
front edge at the elbow. That opens a wedge at the back edge, which is sewn as a dart pointing at the elbow, so there is
more length down the back of the arm than the front.

- The elbow is at the wearer's shoulder to elbow, if it's measured; otherwise 57% of the way down the sleeve.
- The cap and the wrist's width are the straight sleeve's, and the two underarm edges are the same length once the dart is
  sewn. A notch on the front edge meets the dart.
- The hem runs square to the forearm and has two and a half times the seam allowance, to turn up. The straight sleeve's has one.
- Not draped or sewn: check on a muslin that the dart points at the elbow with the arm hanging. Straight stays the default.

Inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy, not in
the repository; in copyright. From it comes the idea of swinging the forearm forward and taking the fullness at the back
edge into an elbow dart. The way ours turns, where the elbow falls and every number are our own.

## Variants

- **Sundress:** a wide square neck front and back, no sleeves, a gathered skirt below the knee.
- **Sheath:** a high round neck and a straight, darted skirt to just above the knee. A true sheath
  has no waist seam; ours keeps it.
- **Jumper dress:** a deep square neck to wear over a blouse, and a flared A-line skirt (a jumper is
  often gored; ours isn't).
- **Long sleeves** (`long-sleeves`, 2026-12-26): close sleeves to the wrist, bent at the elbow (see "The bent sleeve").
- **Empire-waist dress:** the gathered skirt joins the short bodice directly below the bust;
  `dressJoinShift` is -12% of waist to seat. There is no separate midriff.
- **Drop-waist dress:** the darted bodice extends to a join 65% of waist to seat below the natural
  waist, with a gathered skirt below.

## Changes and what isn't modelled

- Bella eases its back shoulder onto the front by about 4.6 mm at every size; widening the neck
  keeps that, so on a narrow shoulder it's more than 5%.
- The skirt's darts take what its waist exceeds the bodice's, under the bodice's darts, so they
  line up at the waist seam; their width differs from the bodice's.
- The skirt's waist edge is straight; the bodice's front waist drops toward the side. Pin them at
  the darts and side seams.
- The raised join trims Bella's waist darts below the bust dart. It is lower and simpler than a
  contoured classic empire line. The dropped join carries the waist dart as an internal diamond.
- Skirt depth and its hip line move with the join; the hem remains at its chosen distance below
  the natural waist. The back zip notch stays on the skirt in both variations.
- No facings or lining are drafted: finish the neck and armholes with bias binding, or line the
  bodice by cutting it twice.
- No pockets. The wrap dress and the shell top are other constructions (BUILD_QUEUE K4).

## Pieces

1. Front bodice, on the fold.
2. Back bodice, cut 2 (centre back seamed for the zip).
3. Skirt front, on the fold.
4. Skirt back, cut 2, the zip's end notched on centre back.
5. Sleeve, cut 2 (with `sleeves`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. D: sew the bodice darts, the waist darts on the front (1) and back (2) and the bust dart at the side; sew the skirt's waist darts.
2. A and N: sew the shoulder seams, then finish the neck with bias binding or a lining.
3. B: sew the bodice side seams and the side seams of the skirt front (3) and back (4). Gather a gathered skirt's waist to the bodice's.
4. W: sew the skirt to the bodice at the selected join, matching side seams and darts where present.
5. Z: sew the centre back seam below the zip's notch, and put in the zip from the neck to the notch.
6. C, F and H: bind the armholes of a sleeveless dress, or make the sleeves (5) and set them in: on a bent sleeve sew the elbow dart (D) first and press it toward the hem, then close the underarm F with the front edge's notch at the dart. Then hem.
