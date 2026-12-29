# Shirtwaist dress

**Source:** Woman's Institute of Domestic Arts and Sciences (Mary Brooks Picken), *Pattern
Drafting*, §2 (corpus `patterdraftingpicken`). The scan's lesson is printed "Copyright, 1915";
the manifest dates the item 1920. Either way it is a US publication before 1931, so public
domain. Inches below are the source's.

**Status:** draft. Not sewn.

## What the source gives
The lesson is one section, not a whole book: a loose foundation waist, a plain and a
shirtwaist sleeve, and a collar and cuff (pp. 24–42). It has no skirt and no dress. The
dress is ours: the shirtwaist on top, joined at the waist to a gathered skirt, as a practical
work dress (WARDROBE_GAPS.md, "Shirtwaist / work dress").

| Source | Pages | Read for |
|---|---|---|
| Foundation waist, Figs. 31–44, Plate I | 24–37 | pieces, ease, waist line |
| One-piece foundation sleeve, Fig. 45 | 37–38 | cap height, sleeve fullness |
| Collar, Fig. 46 | 39 | collar depth and spring |
| Cuff, Fig. 47 | 39–40 | cuff depth and length |
| Shirtwaist sleeve, Fig. 48 | 40–41 | fullness at the hand, cuff, opening |
| Regulating the fullness of sleeves | 41–42 | cap ease |

**Corrected 2026-12-27:** earlier versions made the sleeve too long, because the cuff's depth wasn't taken off it. The sleeve and cuff together are now about 3% longer than the arm. If you have an older pattern, draft it again or shorten the sleeve by the cuff's finished depth.

## Pieces
- **Bodice** back (on the fold) and two fronts, opening down CF with buttons: to the waist.
- **Skirt** back and front, each on the fold, gathered into the bodice at the waist.
- **Sleeve** (one-piece), long, its hem gathered into a **cuff** that buttons over a bound
  opening; a **sleeve placket** strip for each opening.
- **Collar**, turn-down, cut on the fold at CB.
- Placket strip only if the opening runs past the waist (not by default).

## Proportions, ease and style lines
| Feature | Source | Option default |
|---|---|---|
| Body ease | The waist "should set easy": 4" over the bust (40" drafted for a 36" bust), 1" over chest width, ½" over back width (p. 28) | `chestEase` 11% (4/36) |
| Front length | 1" added to the front length, so the waist blouses over the belt (p. 28) | `blouse` 2.8% of the chest (1/36) added at CF, tapering to nothing at the side seam |
| Under-arm line | In 1" at the waist each side (pp. 34–35) | `waistShaping` 2.8% of the chest, front and back |
| Least room at the waist | Not given: the source shapes the waist from the bust alone | `waistRoom` 5% of the wearer's waist (ours), for a waist as big as the bust |
| Waist line | The waist runs 4" below the waist line to tuck into a skirt (pp. 35–36) | the dress joins bodice and skirt at the waist instead: `yokeAt` waist |
| Sleeve fullness at the hand | Shirtwaist sleeve: half the hand measure + 1½" at the hand, where the plain sleeve has half the hand + ½" (pp. 38, 40) | `cuffEase` 80% of wrist (the template's), gathered into the cuff |
| Cuff | 2½" deep, length the hand measure + 1" (pp. 39–40) | `sleeveBand` 40% of wrist (2½" on a 6–6½" wrist), `sleeveBandEase` 45% round the hand, plus `cuffLap` 15% of the wrist (1") past the opening, buttoned |
| Sleeve opening | A slit I–J, half the hand + ½" long, at the cuff (p. 41) | `sleeveSlit` 70% of the wrist (about 4½"), in the middle of the sleeve's back half, bound by a continuous placket twice its length |
| Cap | Sleeve "a trifle full", 2½–2¾" more than the armhole (pp. 41–42) | FreeSewing's fitted sleeve (`libraryFitSleeve`), eased to the armhole |
| Collar | On the fold at CB; 3½" deep at CB; its neck edge 1" higher at the front end over half the neck (6½"); square ends (p. 39) | `collarWidth` 27% of neck (3½/13), the source's spring (1/6½) replaced by `fallCurve` 20 degrees (see "Collar curve") |
| Skirt | (none in the source) | `skirtLength` 70% of waist-to-floor (below the knee), `gathers` 150%, `hemFlare` 6% |
| Closure | (a foundation draft has none) | front opening, `buttons` 6, stand `openingExt` 2.5% of chest |

## Construction order
1. Join the A shoulder and B side seams of the bodice; finish the Z front opening and attach the collar at D to the neckline, faced by the front stand.
2. Sew the skirt side seams; gather its top and attach it at Y to the bodice waist.
3. Bind the sleeve openings with placket strips, close the F underarm seams, gather each W sleeve hem into its cuff, then set the sleeves at C, easing their caps. Without sleeves, bind the C armholes instead.
4. Finish the H skirt hem; work buttons and buttonholes down the front and on the cuffs.

## Source discrepancies and changes
- **Sleeveless** (the `sleeveless` variant; 2026-12-29): no sleeves, cuffs or plackets, the armholes bound. Ours.
- **Date:** the lesson says 1915, the manifest 1920 (above).
- **Changed:** the waist's 4" below the waist line (a shirtwaist tucked into a separate skirt)
  becomes a waist seam to a gathered skirt.
- **Not modelled:** the cuff's shaped edge (½" dip, Fig. 47); the cuff is straight. The
  blousing, under-arm shaping and sleeve opening were added 2026-11-01 (`lib/yoke.mjs`: the
  options `blouse`, `waistShaping` and `sleeveSlit`, used by this design only).
- **WARDROBE_GAPS.md expected this source to cover a tailored jacket and a shift dress.** It
  doesn't: the held scan is this one lesson.

## Collar curve (2026-12-26)
Ours. The collar's outer edge was no longer than its neck edge, so it stood up instead of falling over its seam. It now
turns `fallCurve` 20 degrees from CB to the front; 0 gives the source's slight curve. Checked by its lengths only: not
draped or sewn. Inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in
copyright, the maintainer's own copy: the method only.
