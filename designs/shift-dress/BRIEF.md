# Shift dress

**Source:** Esther Pivnick, *How to Design Beautiful Clothes* (Wm. H. Wise, New York, 1949),
corpus `pivnickdesignclothes1949` (not tracked). Chapter XXI, "One-Piece Dress Foundation
Pattern for Children's Sizes", pp. 269–273, Figures 1–8. US 1949, copyright not renewed
(HathiTrust-cleared): public domain. Inches are Pivnick's.

**Block:** FreeSewing's Brian, through the yoke template (`extends: ../templates/yoke.yaml`,
`lib/yoke.mjs`) with no yokes: added for this dress, `backYoke` off makes the back one piece
from neck to hem, as `frontYoke` off already did the front. Pivnick drafts it for children;
drafted from the wearer's measurements it fits any size, adults included.

**Status:** draft. Not sewn.

## What the source shows
"Used to make the majority of children's patterns": a back and a front, each in one piece from
the shoulder to the hem, no waist seam.
- **Back:** the CB line squared down, then a new CB from the neck through a point 4¼ in below
  the waist, so the back swings out a little; the hem squared from it; the side seam from the
  armhole (10) to the hem at ½ the hip plus 1¼ in (13), the hem corner rounded.
- **Front:** the same through the armhole; the side seam made as long as the back's, the hem at
  ½ the hip plus 1½ in.
- **Waist darts** only "if a fitted waistline is desired" (G–D–E, G–F); the foundation hangs
  straight from the bust.
- **Length** to measure ("dress length"); no ease or seams in the foundation: it's fitted in
  cloth. A sleeve "by following the regular instructions".

## How it maps onto the block
| Feature | Pivnick | Here (option default) |
|---|---|---|
| Body | One piece each, shoulder to hem | `frontYoke` and `backYoke` off |
| Flare | 1¼–1½ in past the half hip at the hem | `hemFlare` 4% of the seat at each side seam |
| Ease | Fitted in cloth | `chestEase` 12% |
| Length | To measure | `skirtLength` 45% of waist to floor below the waist (to the knee) |
| Opening | Not given | A placket down the CB from the neck, `placketDepth` 40%, `buttons` 2 |
| Neck | Not given | `neckFinish` binding (or a band, a flat or half collar, or a turn-down collar) |
| Sleeves | "The regular instructions" | The yoke sleeve, `sleeves` short (or long, cap, bell, or none) |

## Variant: `collar`
`neckFinish: flat` (2026-12-26): a flat collar traced from the neckline, so it lies on the shoulders; `flatCollarWidth` 21% of the
neck, its corners barely rounded. Before, this variant's strip collar was called flat but would have stood about half its
depth. The strip is still there as `neckFinish: collar`, a turn-down collar, and curves more (`fallCurve` 20 degrees). Not draped or sewn.
Inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in copyright: the method only.

## Variant: `half-collar`
`neckFinish: half` (2026-12-25): a flat collar on the front only, ours. Its neck edge is the front's own neckline and
its shoulder edge lies along the front's shoulder, caught in the seam; `halfCollarWidth` 18% of the neck wide, narrower at
the shoulder if little of it is left (a boat neck on a child). The two halves meet at CF with rounded ends. It works
on the round, V and square necks; on a square neck it goes round the corner at its full width.

The half collar is inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the idea only.

## Variants: `cap-sleeves` and `bell-sleeves`
Added 2026-12-25, ours, not Pivnick's; both start from the fitted sleeve and have no band (`lib/sleeve-shapes.mjs`).

| Sleeve | Default | Option |
|---|---|---|
| Cap: length at the shoulder | 14% of shoulder to wrist (about 8 cm on a women's 36) | `capSleeveLength` (9 to 24%) |
| Cap: where it starts | 35% of the shorter armhole half, up from the underarm, notched on front and back | `capSleeveStart` (20 to 50%) |
| Bell: length | 62% of shoulder to wrist, to about the elbow | `bellLength` (30 to 105%) |
| Bell: flare | the hem 80% wider than the sleeve at the underarm | `bellFlare` (20 to 160%) |

- **Cap:** the top of the fitted cap, tapering to a point at each end. It's cut double and seamed along its curved hem. The armhole
  below it is bound.
- **Bell:** the sleeve fans out evenly from the cap, so its folds fall all round the arm and not only at the underarm seam. The
  cap keeps its length, so it goes into the same armhole. A very short, very full bell is held to 75 degrees of flare a side.

### What we took
Both sleeves are inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the
maintainer's own copy, in copyright: the ideas of spreading a sleeve from its cap and of a cap sleeve cut from the
top of a fitted one. The proportions, the cap sleeve's start and double layer, and the drafting are ours. Neither has been sewn.

### Draped (2026-12-25)
One 3D drape of each on a women's 36, in linen. Both sleeves sew into the armhole and hang without pulling. The cap covers the
point of the shoulder and leaves the underarm bare; its edge stands a little away from the arm. The bell flares smoothly
from the shoulder and, in linen, stands out more than it folds: use a softer cloth, or less `bellFlare`, for a quieter
sleeve. With the arms lowered both press at the underarm, as this dress does with its plain sleeves.

## Variant: `darted`
`bustDart` (2026-12-28, `lib/yoke.mjs`), ours, off by default. A front with no dart is lifted by a full bust: the hem rises at the centre and
the sides swing forward. Here everything below the bust is moved down, so the front has the length to go over it, and a dart from the
side seam takes the same length out again.

- `bustDartSize`: the dart is 60% of the difference between the chest and the high bust, about 4 cm on a women's 36 (30 to 100%), and
  at most 30% of its own length, so that it can be sewn. That's a moderate dart, for an easy dress. With no high bust measurement the difference is taken as 6.5% of the chest.
- It starts a little below the armhole and points level at the bust (`hpsToBust`), ending about 2 cm short of it. How far apart the two
  points are isn't asked for: it's taken as 17% of the chest. Move the dart's point if yours is well off.
- The side seam, dart sewn, is exactly the back's; the hem at centre front is longer by about the dart's width, and hangs level over the
  bust. The neck, shoulders, armholes and sleeves don't change, so every collar, neckline and sleeve still goes with it.
- Under a centimetre no dart is drafted: most children's and men's sizes come out plain. It isn't used with the tent's flare.

Not draped or sewn. The idea that a shift keeps a bust dart, and a smaller one when it's easy, is inspired by Winifred Aldrich, *Metric
Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in copyright: the idea only. How ours is drafted, and its numbers, are our own.

## Variant: `frill`
`neckFinish: frill` (2026-12-28), ours: a soft frill round the neck, cut in a curve. It's smooth at the seam and ripples at its edge, with
no gathers and no bulk in the neck seam.

- A flat collar's outer edge is as long as it needs to be to lie on the shoulders. The frill's is `frillRipple` 40% longer than that
  (10 to 100%), so the extra falls in waves. It's worked out from this dress's own neck, round, square, boat or V.
- `frillWidth` 17% of the neck, about 6 cm on a women's 36 (10 to 28%).
- It's cut as slices of a ring, one to each half of the neck; a fuller or narrower frill needs two or three to a half. The pattern
  gives the number to cut. One layer, narrowly hemmed.

Not draped or sewn. A light cloth that falls well suits it. The idea of a frill cut in a curve is inspired by Winifred Aldrich, *Metric
Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in copyright: the idea only; the drafting and numbers are ours.

## Variant: `turn-back-cuffs`
`turnBackCuffs` (2026-12-28), ours, off by default: a cuff on the short, long or bell sleeve that turns up over it, in place of the
band (`turnBackCuff`, `lib/sleeve-shapes.mjs`). Not on a cap sleeve, which has no underarm seam.

- **Its shape is the sleeve's.** Turned up, the cuff lies on the bottom of the sleeve, so it's cut to that band of it: longer at its
  free edge on a sleeve that tapers, shorter on one that flares. It's a slice of a ring, square at its ends, so it runs smoothly round
  the arm. The sewn edge is exactly the sleeve's hem.
- `turnBackDepth` 8% of shoulder to wrist, about 5 cm on a women's 36 (5 to 13%).
- `turnBackStand` 3%: how much looser the free edge is than the sleeve there, to lie over the cloth (0 to 10%).
- **The sleeve** isn't gathered. A short one is lengthened if need be, so the turned-up cuff stays below the underarm.

Not draped or sewn. The two layers are cut alike: for a thick cloth, trim the facing a little at the free edge so its seam rolls under.
The idea of shaping the cuff to the sleeve is inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley,
2015), in copyright: the idea only. How ours is drawn, and its numbers, are our own.

## Variant: `tent`
Added 2026-12-28. Sleeveless, close at the shoulders and widening all the way down. `hemFlare` alone could give the shift as wide a
hem, but only at the side seams: it would stand out at the sides and hang flat in front.

| Feature | Here (option default) |
|---|---|
| Flare from the shoulder | `tentFlare` 10 degrees (0 to 14): the armhole and side swing out together about the point of the shoulder, front and back alike |
| Extra at the sides | `hemFlare` 6% of the seat |
| Ease | `chestEase` 6%, half the shift's, because the swing itself loosens the bust |
| Sleeves | none; any of the shift's sleeves still fits |

- **What stays put:** the neck, the shoulder seam and the armhole's length (within 1 mm on a women's 36). The armhole still leaves the
  shoulder square, so front and back meet there without a point.
- **Hem:** the side seam keeps the length it would have had hanging straight, and the hem curves up to meet it square, so it should
  hang level.
- **On a women's 36** the bust has about 21% ease and the hem is 1.8 times the hips.
- `hemCorner` isn't used with a tent flare.

### What we took from Joseph-Armstrong
Inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the maintainer's own copy, in
copyright: the idea that a tent's sweep comes from opening the dress from the hem up, with more added at the side seams. The book
closes the bust and shoulder darts to open it. Brian has neither dart, so ours turns about the shoulder instead, which leaves the
bust looser than the book's would be. The angle, the proportions and the hem are ours. Not draped or sewn.

Threadloop's free patterns (searched 2026-12-28) show one tent dress, Sew Guide's; whether it's made to measure wasn't checked.

## Changes and what isn't modelled
- **Long sleeves** (the `long-sleeves` variant; 2026-12-29): the template's long sleeve and band. Ours; Pivnick's are short.
- **No waist darts**: the shift is the foundation without its optional darts.
- **The CB is straight**, on the fold, not swung out below the waist; the flare is at the sides.
- **Brian has no bust dart**, so by default the front isn't shaped over the bust (the `darted` variant is); with the ease and flare
  the dress hangs straight from the shoulders, as a shift does.
- **Underarm ease** (2026-12-17): the armhole is Brian's, unchanged. At `cisFemaleAdult36` its
  base sits 26 mm below the armpit and each quarter is 29 mm wider than a quarter chest (12% ease),
  the same as the frock and the shirtwaist dress. With no bust dart, the front's share of that ease
  is what the bust takes, so the front underarm is the snug place on a full-busted figure. A 3D
  drape (publicsewing#47) found pressure there with the arms raised, within the range our coats
  show with the arms down. Not changed; if a muslin is tight at the front underarm, raise
  `chestEase` first, or Brian's `frontArmholeDeeper` (up to 0.5% of the chest).
- **The neckline variants are ours** (2026-11-09): scoop, square, boat and V. Pivnick keeps the
  foundation's neck here. `neckline` picks the shape; `neckWiden` (x the neck) moves both neck points
  out along the shoulder, so the shoulders still match, and `neckDrop` (x the neck point to the chest
  line) deepens the front. A scoop is the round neck widened and deepened. The binding follows the new
  neck's length. Pivnick's chapter XVI (pp. 210–236) has collars and raised and cowl necklines, for later.
- **Opening (2026-12-23).** At the smallest children's sizes the back opening is made longer than
  `placketDepth` so the neck passes the head with 5% to spare. Larger sizes are unchanged.

## Pieces
Front (on the fold), back (on the fold, with the placket slit), sleeves and sleeve bands, placket,
neck binding (or band or collar; or a half collar, two halves, each with its under collar; or a frill, two or more slices). Cap sleeves
(two, each double) or bell sleeves have no bands. Turn-back cuffs (cut four: two outer, two facing; two
in interfacing) take the bands' place.

## Construction
1. With bust darts, sew them (BD) first and press them down. Finish the Z placket at the CB slit and join the A shoulder seams.
2. Bind the D neckline or attach the selected band or collar. A half collar goes on before step 1's shoulder seams: sew each half to its under collar round the outer edge, turn and press, tack it to the front at the neck and shoulder with the ends meeting at CF, then sew the shoulders and bind the whole neckline over it. For a frill, join the slices end to end, leaving the ends at the opening free; hem the ends and the outer edge narrowly, clip the neck edge, tack it to the neck right side up, and bind over it.
3. Set sleeves at C, attach the W sleeve bands (long sleeves have the same band at the wrist), then close the F underarm and B body side seams in one. Bell sleeves have no band: hem them narrowly at W last. For turn-back cuffs, close F and B first. Join each cuff's ends into a ring, and its facing's; sew the two together round the free edge, right sides together, turn and press. Slip the cuff inside the sleeve, its outer side to the sleeve's wrong side and its seam at the underarm, sew all layers at W, finish the edge, and turn the cuff out and up over the sleeve. For cap sleeves, sew each pair of layers together along the W hem, turn and press; close the B side seams first, then sew each sleeve into its armhole at C between the front and back notches and bind the whole armhole, over the sleeve's edge and round the bare underarm.
4. Finish the H hem (a tent's is curved: turn it narrowly, or ease the extra in with a gathering thread); work the placket buttonholes and attach buttons opposite.
