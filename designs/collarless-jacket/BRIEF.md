# Collarless jacket

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Breanna, with its bust dart split between the shoulder and the waist, as in our tailored jacket. New for it: `lib/side-panel.mjs` (`sidePanelLayout`, `peplum`, and `setInSleeve`, a one-piece woven sleeve fitted to Breanna's armhole).

**Status:** draft. Not sewn.

**Threadloop (2026-12-24):** "collarless jacket" finds two free patterns (Jess Dang's Double Faced and Reversible jackets). "peplum" finds 48, mostly tops, with the Emilie Peplum Jacket (SHOWstudio) and a blazer with an asymmetric peplum (Sewing Lab Milano). Whether any is drafted from measurements wasn't checked.

## What we took

A round-necked jacket buttoned to the top, with one side panel between curved armhole seams in place of a side seam. For the variant, a waist seam with a flared peplum.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Room | 12% over the chest, 14% at the waist, 9% at the hips, 22% round the upper arm (ours) | `chestEase`, `waistEase`, `seatEase`, `bicepsEase` |
| Length | 21% of the way from waist to floor, below the waist (ours) | `lengthBelowWaist` |
| Neckline | widened 3% and lowered 4% of the neck, so nothing presses on the throat (ours) | `neckWiden`, `neckDrop` |
| Front seam | from 42% of the way up the armhole, over the bust, to the hem | `frontSeamAt` |
| Back seam | from 38% of the way up the armhole | `backSeamAt` |
| Centre back | a seam, in by 1% of the chest at the waist | `cbShape` |
| Front | five buttons on the centre line; the lower corner rounded by 7% of the chest (ours) | `buttons`, `buttonExtension`, `hemCurve` |
| Pockets | slanted welts on the side panel, 72% of its width but no wider than a hand needs, rising 9 degrees to the front (ours) | `pockets`, `pocketBelow`, `pocketWidth`, `pocketAngle`, `weltHeight` |
| Sleeve | one piece, to the wrist, 58% wider than it at the hem; the cap 3% longer than the armhole (ours) | `sleeveLength`, `wristEase`, `capEase` |
| Peplum | 62% of waist to seat deep, its hem 60% longer than its waist, or more where the hips need it (ours) | `peplum`, `peplumDepth`, `peplumFlare` |

Values not marked as ours were set with the source as a guide.

## Variants

| Variant | Options |
|---|---|
| `peplum`: a waist seam and a flared, lined peplum, six buttons, no pockets | `peplum` on, `buttons` 6 |

## Changes and what isn't modelled

- **The bust dart goes into the front seam.** Breanna's shoulder dart is closed, which opens it at the armhole where the seam starts. There's no separate dart on the side panel.
- **Four seam edges carry the flare.** Without a side seam, the room the hips need over the waist is shared between the front and back seams.
- **Very full figures.** Breanna's waist comes out smaller than the body there. The seams are let out until the waist has its ease.
- **A plain front edge** and a straight back hem. The source's peplum jacket has a scalloped edge.
- **The peplum is cut in two shapes,** front and back, joined at the side. The front laps with the rest of the jacket and its lower corner is rounded.
- **Hems** have the ordinary seam allowance, to be faced by the lining; the sleeve's is deeper, to turn up. Sleeve vents aren't included; room for shoulder pads is an option (below).
- **Children's and men's sizes** draft, but the shaping is a woman's; on a flat chest the front seam is nearly plain.

## Pieces

Front (cut 2), back (cut 2, centre-back seam), side panel (cut 2, and 2 in lining), sleeve (cut 2, and 2 in lining), front facing (cut 2), back-neck facing (on the fold), front lining (cut 2) and back lining (on the fold); pocket welts and bags. With a peplum: front peplum (cut 2, and 2 in lining) and back peplum (on the fold, and in lining), and no pockets.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces.

1. Interface the fronts, facings and welts. With pockets, make the welts (9) and bags (10) at the P9 mouths while the side panels (3) are flat.
2. Sew the M centre-back seam. Join the side panels (3) to the back (2) at PB and to the fronts (1) at PF, easing over the bust. Clip the curves and press the seams open.
3. Sew the A shoulder seams.
4. For a peplum, join its fronts (11) and back (12) at the S side seams, in fabric and again in lining. Sew the two layers together round the hem and front edges, and turn them out. Sew the peplum to the jacket at W.
5. Sew the F seams of the sleeves (4). Ease the caps between the notches and set the sleeves at C: the plain notch meets the front seam, the one drawn as a crossed circle the back seam, and the top notch the shoulder.
6. Make up the lining (7, 8 and the lining side panels and sleeves; cut the side panels and sleeves again by the green dashed line), with the pleat at its centre back. Join it to the facings (5) and the back-neck facing (6).
7. Sew the facings to the jacket at E, round the neck, down the fronts and round the lower corners. Trim, clip and turn.
8. Finish the H hems with the lining over them. On a peplum jacket, turn in the lining at the waist and stitch it over the W seam. Work the BH buttonholes on the right front and sew on the buttons.

## Checks

`test/collarless-jacket.test.mjs`: the shared jacket checks at every size, plus the finished waist and hips against the body, the armhole level at the underarm, the sleeve cap against the armhole and the sleeve against the arm, the pocket and its bag inside the side panel, and the peplum's waist, side seams and hem.

## Fitting the figure (2026-12-27)
Three settings for figures the measurements don't describe, ours (`blocks/fit.mjs`), all 0 by default. Each is a share of the
back length to the waist and changes the pattern only above the middle of the armhole:
- `fitStance`: up for a stoop or a rounded upper back, which opens the back at the centre, tapering to nothing at the armhole;
  down for a very upright stance, which opens the front the same way.
- `fitBack`, `fitChest`: the back or the front longer or shorter, level across. A hollow chest wants a shorter front.

The block already takes the wearer's front and back lengths, bust and shoulder slope: measure those first. The bust, waist, side
seams and lower armhole don't move, the shoulders keep their length, and the collar and sleeve follow. Not draped or sewn: judge
them on a muslin. A sway back isn't covered. The method is inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's
Wear*, 6th ed. (Wiley, 2015), in copyright, the maintainer's own copy: the idea only.

## Shoulder pads (2026-12-28)

`shoulderPad`, 0 by default, makes room for a pad, as on the [tailored jacket](../tailored-jacket/BRIEF.md): the shoulder and the upper armhole
rise, and the sleeve follows. Not draped or sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*, 2015, in copyright); the
drafting is ours.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
