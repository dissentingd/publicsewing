# Fitted dress

**Source:** none for the dress (the bent sleeve, the blouson, the one shoulder and the figure settings are credited below). Our own design (2026-11-11) on the Bella block: a dress with a fitted,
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
to measure or openly licensed. None was used. "Blouson dress" (2026-12-28) finds 16, mostly
jackets, with Mood's Baratti Blouson Dress the nearest; whether any is made to measure wasn't checked.
"One shoulder dress" (2026-12-28) finds BurdaStyle's one-shoulder knit dress, Mood's Alghero, Unfettered's UP1054 and Umi Mode's
U127 among the free ones; whether any is made to measure wasn't checked. None was used.

## The design

| Element | Default | Option | Why |
|---|---|---|---|
| Neck shape | round | `neckShape` (`round`, `square`, `v`) | |
| Neck width | moved out 5% of the neck along each shoulder, back and front alike | `neckWiden` | A little wider than the block's jewel neck; the same on both so the shoulders still match |
| Front neck depth | 25% of the neck point to the front waist (about 11 cm on a 36 in figure) | `neckDepth` | Below the block's jewel neck; at most 60%, so always above the waist |
| Back neck depth | 5% of the neck point to the back waist | `backNeckDepth` | |
| Shoulders | both | `shoulders` (`both`, `one`) | One, the other arm and shoulder are bare: see "One shoulder" |
| Sleeves | none | `sleeves` (Bella's long fitted sleeve) | |
| Sleeve shape | straight | `sleeveShape` (`straight`, `elbow`), `elbowBend` 6 degrees, `elbowDart` 34% of the sleeve's width | Bent, the sleeve follows the arm: see "The bent sleeve" |
| Skirt | A-line | `skirtStyle` (`gathered`, `straight`, `aline`) | |
| Skirt length | 45% of waist to floor (to the knee) | `skirtLength` | |
| Skirt join | Natural waist | `dressJoinShift` (-12% to +70% of waist to seat) | Negative raises the join below the bust; positive extends the bodice toward the seat |
| Waist | fitted | `waistStyle` (`fitted`, `blouson`) | Loose, it blouses over the waist: see "The blouson" |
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

## The blouson

Added 2026-12-28 (`dressWaist` with `blouson`, `lib/bodice.mjs`). With `waistStyle: blouson` the bodice hangs softly over the waist:

- **Loose:** the waist darts aren't sewn. The bust dart is. Each side runs straight from the underarm to the lower edge, out by
  `blousonWidth`, 2% of the chest, or as much more as the hips need, so that the edge goes over them.
- **Longer** by twice the overhang, since the cloth goes down and comes back up. `blousonDrop`, the overhang, is 6% of the back length to the
  waist, about 2.5 cm on a women's 36.
- **On a gathered skirt,** the bodice and skirt are sewn together at their full width, and an elastic in a casing on the inside of the seam draws both in to the
  waist: `waistElastic`, 94% of it. Where `gathers` makes the skirt wider than the bodice, gather it to the bodice first.
- **On a straight or A-line skirt,** which keeps its fitted waist, gather the bodice to the skirt. There is no elastic.
- The join stays at the natural waist: `dressJoinShift` does nothing here.
- The back zip stays, because the neck may not pass over the head. The elastic is caught in the seam at each side of it.
- Not draped or sewn. A soft cloth blouses; a stiff one stands out at the waist.

Inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy, not in the
repository; in copyright. From it come leaving the waist dart unsewn, squaring the sides, adding twice the overhang, and the elastic casing. The
numbers, and how ours keeps the side seams equal and clears the hips, are our own.

## The darted sleeve head
`sleeveHead: darted` (2026-12-28, `sleeveHead`, `lib/bodice.mjs`), off by default: a sleeve that stands up at the shoulder with a
tailored, structured look, unlike a gathered puff. It works on the straight and the bent sleeve.

- The cap is raised between its two notches until it's `headFullness` longer, 9% of the cap. Below the notches nothing moves.
- `headDarts`, 5, take exactly that length out again over the crown, so the sewn cap fits the same armhole. The middle one is at
  the top of the sleeve.
- They're `headDartLength` long at most, 8% of shoulder to wrist (about 5 cm), and shorter where their points would crowd together on a
  round crown.
- On a small child's sleeve five darts are only about 4 mm wide each: choose three.

Not draped or sewn. The head holds its shape best in a firm cloth, or with a strip of wadding or stiff net inside it, and the shoulder
seam may want setting in a centimetre: neither is drafted. The idea of a raised, darted head is inspired by Winifred Aldrich, *Metric
Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in copyright: the idea only. How ours is raised, and its numbers, are our own.

## One shoulder

Added 2026-12-28 (`oneShoulder`, `lib/bodice.mjs`). With `shoulders: one` a single edge takes the place of the neck. It runs from the
wearer's right shoulder, over the front and over the back, down to the side seam under the left arm.

| Feature | Option (default) |
|---|---|
| Width at the shoulder | `oneShoulderWidth`, 50% of the shoulder's length, its outer half |
| Where the edge ends | `edgeDrop`, 2% of the chest below the armhole, or below the wearer's own armpit where that's higher, as on sloping shoulders |
| Held in at the bare side | `edgeSnug`, 1% of the chest at the top of that side seam, front and back alike |
| Shape of the edge | `edgeCurve`, 22%: how much it's hollowed |

- **The front is one whole piece,** our first that differs from side to side. It has all four darts, and it's drawn as the right side
  of the cloth shows it.
- **The back stays in two halves,** so that the zip can stay between them, but they aren't a pair: one reaches the shoulder, the
  other stops at the edge. Each is cut once, right side up, like the front. Turn all three over for a left shoulder instead.
- **The edge** leaves the shoulder square and nears the side seam almost level, so front and back run on into each other. On a women's 36 it passes
  about 13 cm above the bust point.
- **Seams:** the bare side's front and back are the same length with the bust dart sewn. The back waist dart on that side is shortened to end below the edge.
- `neckShape`, `neckWiden`, `neckDepth`, `backNeckDepth` and `sleeves` do nothing here. The skirts, the raised and dropped joins and the blouson all work with it.
- **The stay (9) isn't optional.** The edge crosses the cloth on the slant, so it stretches. The strip is on the straight grain and exactly as
  long as the edge, from the zip round to the zip.
- **Draped in 3D (2026-12-28),** in cotton on a women's 36 with sloping shoulders (27 degrees). At first the dress slid down: on sloping
  shoulders the block's armhole is about 5 cm lower, and the edge, measured from it, ended level with the bust. It's now measured from the armpit too, and since 2026-12-29 the block itself keeps the armhole up there. After
  that the shoulder held, but as its own weight came on, the edge stretched and slid under the bust on the bare side. With the edge
  held to its length by a strip it stayed up, covered the bust and lay flat, arms out and down. A strip 5% shorter was no better.
- **Not sewn.** Fit it on a muslin with the stay in. If the edge stands away, pinch it out and move that into the bust dart; ours has no step for it.

Inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy, not in the
repository; in copyright. From it come one edge from a shoulder to the other side seam, front and back cut whole and marked right side up,
and a close side under the bare arm. The book also gathers the shoulder and closes in the edge above the bust, which ours doesn't. The edge's curve, the divided
back and every number are our own.

## Variants

- **Sundress:** a wide square neck front and back, no sleeves, a gathered skirt below the knee.
- **Sheath:** a high round neck and a straight, darted skirt to just above the knee. A true sheath
  has no waist seam; ours keeps it.
- **Jumper dress:** a deep square neck to wear over a blouse, and a flared A-line skirt (a jumper is
  often gored; ours isn't).
- **Darted sleeve heads** (`darted-sleeve-head`, 2026-12-28): the bent long sleeve with a raised, darted head (see above).
- **Long sleeves** (`long-sleeves`, 2026-12-26): close sleeves to the wrist, bent at the elbow (see "The bent sleeve").
- **Empire-waist dress:** the gathered skirt joins the short bodice directly below the bust;
  `dressJoinShift` is -12% of waist to seat. There is no separate midriff.
- **Drop-waist dress:** the darted bodice extends to a join 65% of waist to seat below the natural
  waist, with a gathered skirt below.
- **Blouson dress** (`blouson`, 2026-12-28): the loose bodice over an elasticated waist and a gathered skirt.
- **One-shoulder dress** (`one-shoulder`, 2026-12-28): one edge from the right shoulder to under the left arm, on a gathered skirt.
- **V neck** (`v-neck`, 2026-12-29): a V 40% of the way from the neck point to the front waist, on the same skirt.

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
6. Waist casing, cut 1 (blouson on a gathered skirt).
7. Waist elastic, cut 1 (the same).
8. Left back bodice, cut 1 (one shoulder). The front (1) and right back (2) are then cut once too, whole, all three right side up.
9. Edge stay, cut 1 (one shoulder), on the straight grain, or the same length of twill tape.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. D: sew the bodice darts, the waist darts on the front (1) and back (2) and the bust dart at the side; sew the skirt's waist darts.
2. A and N: sew the shoulder seams, then finish the neck with bias binding or a lining. For one shoulder, sew only the right shoulder; the slanting edge waits for step 3.
3. B: sew the bodice side seams (on one shoulder, the left back (8) to the front's bare side; then sew the stay (9) flat along the inside of the whole slanting edge, its notches at the shoulder and side seams, easing the edge to it if it has stretched, and bind them together) and the side seams of the skirt front (3) and back (4). Gather a gathered skirt's waist to the bodice's.
4. W: sew the skirt to the bodice at the selected join, matching side seams and darts where present. For a blouson on a gathered skirt, sew them together at their full width.
5. Z: sew the centre back seam below the zip's notch, and put in the zip from the neck, or a one-shoulder dress's edge, to the notch.
6. E: for the blouson, turn in the casing's (6) long edges and stitch it over the inside of the waist seam, leaving the ends open at the zip. Thread the elastic (7) through, and stitch its ends down at each side of the zip.
7. C, F and H: bind the armholes of a sleeveless dress, or make the sleeves (5) and set them in: on a darted sleeve head sew its darts (D) first, from the edge to the point, and press them toward the front and back away from the middle one; on a bent sleeve sew the elbow dart (D) and press it toward the hem, then close the underarm F with the front edge's notch at the dart. Then hem.
