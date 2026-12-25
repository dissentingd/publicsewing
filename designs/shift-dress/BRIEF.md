# Shift dress

**Source:** Esther Pivnick, *How to Design Beautiful Clothes* (Wm. H. Wise, New York, 1949),
corpus `pivnickdesignclothes1949` (laptop, Cloudbox). Chapter XXI, "One-Piece Dress Foundation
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
| Neck | Not given | `neckFinish` binding (or a band, or a flat collar) |
| Sleeves | "The regular instructions" | The yoke sleeve, `sleeves` short (or long, or none) |

## Variant: `half-collar`
`neckFinish: half` (2026-12-25): a flat collar on the front only, ours. Its neck edge is the front's own neckline and
its shoulder edge lies along the front's shoulder, caught in the seam; `halfCollarWidth` 18% of the neck wide, narrower at
the shoulder if little of it is left (a boat neck on a child). The two halves meet at CF with rounded ends. It works
on the round, V and square necks; on a square neck it goes round the corner at its full width.

The half collar is inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the idea only.

## Changes and what isn't modelled
- **No waist darts**: the shift is the foundation without its optional darts.
- **The CB is straight**, on the fold, not swung out below the waist; the flare is at the sides.
- **Brian has no bust dart**, so the front isn't shaped over the bust; with the ease and flare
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
neck binding (or band or collar; or a half collar, two halves, each with its under collar).

## Construction
1. Finish the Z placket at the CB slit and join the A shoulder seams.
2. Bind the D neckline or attach the selected band or collar. A half collar goes on before step 1's shoulder seams: sew each half to its under collar round the outer edge, turn and press, tack it to the front at the neck and shoulder with the ends meeting at CF, then sew the shoulders and bind the whole neckline over it.
3. Set sleeves at C, attach the W sleeve bands, then close the F underarm and B body side seams in one.
4. Finish the H hem; work the placket buttonholes and attach buttons opposite.
