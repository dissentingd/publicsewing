# Fleece jacket

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** the [track jacket](../track-jacket/BRIEF.md) on FreeSewing's Bibi: its zip, facing, pockets and rib. New in `lib/knit-raglan.mjs`: `knitRaglan`, which cuts a Bibi back or front for a raglan sleeve, and `knitRaglanSleeve`, which makes Bibi's sleeve to match. Any Bibi top can use them.

**Status:** draft. Not sewn.

**Threadloop (2026-12-27):** "raglan jacket" finds 75 free patterns, among them Fashion Freaks' women's and men's raglan jackets and Brindille & Twig's raglan hoodies. None was used, and whether any is drafted from measurements wasn't checked.

## What we took

A one-piece raglan sleeve for a knit, with length added at the underarm so that the arm lifts. A zipped front, faced, under a straight rib collar cut shorter than the neckline.

## Options and proportions

The track jacket's options all work here. These are new, or have another default:

| Feature | Our default | Option |
|---|---|---|
| Body | 22%, 18% and 14% ease at the chest, hips and seat (ours) | `chestEase`, `hipsEase`, `seatEase` |
| Sleeve | 30% ease over the upper arm, before the arm lift (ours) | `bicepsEase` |
| Raglan at the neck | the seam leaves the neckline 32% of the way from the side of the neck to the centre (ours) | `raglanNeck` |
| Raglan depth | it joins the armhole's curve 34% of the way up from the underarm | `raglanDepth` |
| Arm lift | 8% of the upper arm added to the underarm seam | `armLift` |
| Collar | a folded rib 18% of the neck high (ours) | `collarHeight` |
| Pockets | nearly upright, with a welt (ours) | `pockets`, `pocketSlant` |

Values not marked as ours were set with the source as a guide.

**The zip.** Buy a separating zip as long as the front edge, plus the hem band's finished height, plus the collar's. Set `zipWidth` to what shows of your zip between the fronts.

## Variants

| Variant | Options |
|---|---|
| `midlayer`: closer, with a lower collar, to go under a coat | `chestEase` 14%, `hipsEase` 10%, `seatEase` 8%, `bicepsEase` 18%, `collarHeight` 12% |

## How the raglan works

- The seam runs from the neckline to a point low on the armhole, on the back and the front. The body keeps the armhole's curve below that point.
- What comes off the shoulders goes to the sleeve, which has no shoulder seam and no dart. A knit takes the shape of the shoulder; a woven cloth wouldn't.
- The sleeve's seams are as long as the body's, and its neck edge is as long as the neckline it replaces.
- The underarm points swing up and out, which lengthens the sleeve below the arm without changing those seams.

## Changes and what isn't modelled

- **Welt pockets** in place of the source's zipped ones.
- **No shoulder shaping.** On square shoulders the sleeve may lie flat, and on sloping ones it may fold at the neck. Check it on a trial in a cheap fleece.
- **The sleeve is a little short of the shoulder and arm measured together,** by about 2% at most sizes. The knit and the rib cuff should make up for it; `sleeveLength` adds more.
- **The hem band** is drafted as a ring. Here its ends stop at the zip, so don't join them, and trim it to fit.
- **No hood.**

## Pieces

1. Front, cut 2.
2. Back, on the fold.
3. Sleeve, cut 2. The notch drawn as a crossed circle marks the back seam, the plain dot the front.
4. Collar, a rib strip folded along its length.
5. Cuff, cut 2 (with `useCuffRibbing`).
6. Hem band (with `useWaistRibbing`).
7. Zip facing, cut 2.
8. Pocket welt, cut 2, and 9. pocket bag, cut 4 (with `pockets`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P: interface the pocket mouths. Fold the welts (8) and sew them and the bags (9) at the marked lines; cut the mouths, turn the bags in and sew them closed.
2. A and C: sew each sleeve (3) to a front (1) and to the back (2) in one seam from the neck to the underarm, matching the notches. Finger-press the seams toward the body and topstitch them if you like.
3. B: sew each side and sleeve seam in one, from the hem to the wrist.
4. R and H: fold the hem band (6) in half lengthwise and sew it to the hem, its ends at the front edges; sew on the cuffs (5) as rings. Without the rib, turn and stitch the hems instead.
5. N: sew one long edge of the collar (4) to the neckline, across the tops of the sleeves too, stretching it evenly between its notches, its ends at the front edges.
6. Z: interface the fronts' edges and the facings (7) with a low-heat interfacing. Baste the zip face down along each front, from the foot of the hem band to the collar's fold line, and sew the facings over it. Turn them in.
7. Fold the collar down over the top of the zip, turn in its ends, and stitch its inner edge over the neck seam. Topstitch beside the zip, and catch the facings to the raglan seams.

## Checks

`test/fleece-jacket.test.mjs`, at every size: the raglan seams, underarm curves, underarm seam and neckline as drawn on the pieces they join, the sleeve against the wearer's shoulder and arm, the collar, the facing and the pockets.
