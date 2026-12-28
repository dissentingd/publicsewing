# Kimono dress

**Source:** Esther Pivnick, *How to Design Beautiful Clothes* (Wm. H. Wise, New York, 1949),
corpus `pivnickdesignclothes1949` (untracked). Pattern 101, "A Kimono Sleeve Dress", book
pp. 290–295, Figures 15–28 (PDF pp. 298–303); the kimono sleeves, Chapter XIV, from p. 183 (PDF
p. 191). US 1949, copyright not renewed (HathiTrust-cleared; see the shift dress's brief).
Inches are Pivnick's.

**Block:** FreeSewing's Brian, through the yoke template (`extends: ../templates/yoke.yaml`,
`lib/yoke.mjs`) with `yokeAt` waist, as the shirtwaist dress: a bodice to the waist and a
gathered skirt. Added for this dress: a kimono sleeve cut in one with the bodice (`kimonoLength`,
`kimonoAngle`, `kimonoDepth`, design options read by `kimonoSleeve` in `lib/yoke.mjs`).

**Status:** draft. Not sewn.

**Threadloop:** free kimono-sleeve dresses and tees exist, mostly graded rather than drafted from
measurements; this one drafts from the wearer's.

## What the source shows
- **The method:** the sleeve is laid on the bodice at the shoulder and the two traced as one
  piece. How far the bodice is swung away from the sleeve sets the fit: close (Figures 32–33)
  needs an underarm gusset for the arm to lift; swung well out (Figure 2's end of the range), no
  gusset is needed. The overarm is a smooth curve from the middle of the shoulder to the sleeve.
- **Pattern 101** is the loose kind: no gusset. The bodice front and back each take the sleeve in
  one piece, the underarm curving out from the side seam (Figures 16, 18).
- **The sleeve** "is not full length", worn pushed up on the arm.
- **Neck:** a slit at CF with facings and a collar (Figures 17, 18, 20, 21).
- **Waist:** a waist seam to a skirt, slight gathers at the front waist, waist pleats slashed into
  the back (Figures 15–16, 23).
- **Pockets:** a patch on the skirt, its opening a buttonhole in the patch (Figures 26–27).

## How it maps onto the block
| Feature | Pivnick | Here (option default) |
|---|---|---|
| Sleeve | In one with the bodice, no gusset | `kimonoLength` 35% of shoulder to wrist past the shoulder point; `kimonoAngle` 25° below level, about the shoulder's own slope (Figures 16, 18); the hem half the biceps with `bicepsEase` 45% on each of front and back |
| Overarm | A smooth curve from mid-shoulder | The same: a curve from the middle of the shoulder onto the sleeve's line |
| Underarm | Curved out from the side seam | A rounded corner from `kimonoDepth` 9% of the chest below the armhole |
| Ease | Fitted in cloth | `chestEase` 14%; `waistShaping` 2% of the chest at each side; `waistRoom` at least 5% of the wearer's waist (ours), for a waist as big as the chest |
| Neck | CF slit, facings, collar | A front opening buttoned to the waist seam, `buttons` 5; `neckFinish` collar, `collarWidth` 22% of the neck |
| Skirt | Slight gathers | `gathers` 125%, `hemFlare` 8% of the seat, `skirtLength` 62% of waist to floor |

## Changes and what isn't modelled
- **Buttoned down the front bodice**, not a CF neck slit with facings: the template's front
  opening, so the dress goes on without pulling over the head.
- **No gusset by default:** `kimonoDepth` and `bicepsEase` give the arm its room. Pivnick's fitted, gusseted
  kimono (pp. 183–192) is the "Close sleeves" variant (below).
- **The back's waist pleats and the front's gathers** are one thing here: the skirt is gathered
  into a plain bodice.
- **The patch pockets** aren't drafted.
- **The sleeve lengthens if it must.** On any figure or setting where a short, steep sleeve's under
  corner wouldn't clear the side seam, the overarm is carried on until it does. Front and back
  keep the same overarm length; the front's hem width is trued so the underarm seams match.

## Pieces
Front bodice with sleeve (cut 2), back bodice with sleeve (on the fold), front and back skirt (on
the fold), collar. With `gusset`, the underarm gusset (**9**, cut 2).

## Construction
1. Sew the A shoulder and overarm seams in one, then the B underarm and bodice side seams in one, clipping the rounded corner. For the gusset, sew the underarm and the side as two seams instead, each stopping at its notch short of the corner.
2. For the gusset, press a small square of thin fabric or interfacing over each slit's tip, then cut the slits to the tip. Set gusset **9** in along the G dotted lines, one side at a time: its two sharper corners at the slits' tips, the other two at the side seam and the sleeve's seam. Start and stop at each corner; at a tip the slit's allowance narrows to a thread or two.
3. Attach the collar at D to the neckline and face the Z front opening with its stand.
4. Join the skirt side seams, gather its top and sew it at Y to the bodice waist.
5. Finish the cut-on sleeve hems and the H skirt hem; work buttons and buttonholes down the front.

## Checks
`test/kimono-dress.test.mjs`: the yoke checks at every size (shoulder, side and underarm seams,
collar against neckline), plus the overarm seam, a hem that goes round the arm, and the hem's
under corner clear of the side seam, on default, long and short back-opening variants, and the close sleeves with their gusset at
its default, largest and smallest.

## Collar curve (2026-12-26)
Ours. The collar's outer edge was no longer than its neck edge, so it stood up instead of falling over its seam. It now
turns `fallCurve` 20 degrees from CB to the front; 0 gives the source's slight curve. Checked by its lengths only: not
draped or sewn. Inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in
copyright, the maintainer's own copy: the method only.

## Close sleeves with a gusset (2026-12-28)

`gusset`, off by default, is Pivnick's fitted kimono sleeve (Chapter XIV, pp. 183–191, Figures 31–43). The "Close sleeves" variant turns it
on, with sleeves 72% of the way from shoulder to wrist, at 42° below level, their underarm 4% of the chest below the armhole.

- **What Pivnick gives:** a line slashed from the bodice's underarm point, its two edges running to the side seam and the sleeve's seam at
  least half an inch apart there for the allowances; a diamond whose sides match them, front and back alike if possible, cut on the bias.
  A wider diamond doesn't cut under the arm; a longer one lets the arm lift. Too large looks like a patch, too small is uncomfortable.
- **Ours:** all four sides are equal, `gussetSize` 9% of the chest each. `gussetOpening`, 120% of that, is its length under the arm; more
  makes it narrower. The slit points up toward the shoulder. `lib/gusset.mjs`, shared with the kimono jacket.
- **The sleeve** tapers straight from the underarm to its end, `kimonoHem` 105% of the upper arm round, about right for a bent elbow. Under the
  arm it's at least 115% of the upper arm before the gusset: where a full figure's would be closer, it hangs less steeply (our sizes, 35° at least).
- **No elbow dart:** Pivnick keeps some fullness there on a long sleeve. Ours stops short of the wrist, and has none.
- **Shortening it** (Figure 43): lower `kimonoLength`; the gusset stays the same.

Not draped or sewn. Pivnick says to pin the gusset into a muslin and fit it there: wider if it cuts under the arm, longer for more lift.
