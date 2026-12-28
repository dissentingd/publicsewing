# Princess dress

**Source:** none. Our own design on FreeSewing's Noble princess bodice. The proportions below are our choices and adjustable.

**Block:** Noble splits the darted Bella bodice into four panels per half body: centre and side panels at the front and back. `princessDress` continues each panel from its waist to the skirt hem; no horizontal waist seam remains.

**Status:** draft. Not sewn.

**Threadloop (2026-11-12):** [Mood Sewciety's free Aurora dress](https://threadloop.app/patterns/aurora-dress-mdf299-by-mood-sewciety) is another princess seam dress, with an off-the-shoulder neckline and a different closure. No third-party pattern pieces were used.

## The design

| Element | Default | Option | Why |
|---|---|---|---|
| Length below waist | 45% of waist to floor | `dressLength` | Near the knee on the preview figure |
| Flare at each princess seam | 5% of seat | `princessFlare` | Opens each panel toward the hem |
| Side flare | 8% of seat | `sideFlare` | Walking room and a balanced skirt |
| Centre back zip | from neck to 60% of waist to seat below waist | `zipLength` | Opens the fitted dress for dressing |

## Fitting the figure

`fitStance`, `fitBack` and `fitChest` (2026-12-27) are the fitted dress's settings for a rounded back, an upright stance, and a long
or short upper back or chest: see [its brief](../fitted-dress/BRIEF.md). All 0 by default. They're made on Bella's back and front before
Noble cuts them into panels (`blocks/noble.mjs`), so the princess seams, to the shoulder or the armhole, still match. The skirt doesn't
change. Not draped or sewn. The method is inspired by the same book as the sway back's: the idea only.

## Sway back

`fitSway` (2026-12-27, `lib/bodice.mjs`), 0 by default, is for a hollow lower back. A dress with no waist seam can't take up the
spare length there, so it folds across the back of the waist. The setting is a share of the back length to the waist:

- It takes a wedge out across the back at the waist, that deep at the centre back and nothing at the side. What is below turns up
  about the side waist to close it, so the centre back seam bends into the hollow. Below 0 it lets length in.
- The two back panels lose the same amount where they meet. The side seam, the front and the hem's width don't change.
- The zip bends with the seam: at more than about 3%, choose a lightweight one and ease it in.

Not draped or sewn: pin the fold out on a muslin and measure it. Inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's
Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy, in copyright: the idea of taking the excess out at the waist only. How ours
turns the panels, and its limits, are our own.

## Variants

- **Armhole princess:** Noble's princess lines begin at the armhole instead of the shoulder; the same skirt continues below.

## Changes and what isn't modelled

- Noble stops at the waist. Each piece now runs to the hem, with equal lower extensions on seams sewn together. The princess lines follow the original bodice then become straight, gently flared lower seams.
- The centre back is seamed for a zip, with its lower end notched. No separate zipper guard, facing, lining or pockets are drafted. Bind the neck and armholes, or make a separate lining.
- The side panels flare more at the outer edge than the princess edge. Check the skirt fall and zip length in a muslin.

## Pieces

1. Back centre panel, cut two, centre back seamed for the zip.
2. Back side panel, cut two.
3. Front centre panel, cut one on the fold.
4. Front side panel, cut two.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P: sew each front side panel (4) to the centre front (3), matching the princess seam and waist points; do the same for the back, the side panels (2) to the centre backs (1).
2. A, B, N and R: sew the shoulders and side seams, then finish the neck and armholes with binding or a lining.
3. Z: sew the centre back below the zip's notch and put in the zip above it.
4. H: hem the dress.
