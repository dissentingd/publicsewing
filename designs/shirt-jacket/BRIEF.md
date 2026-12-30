# Shirt jacket

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 4th ed. (Blackwell, 2006), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, with our own shared parts: the windbreaker's yokes, the [dress shirt](../dress-shirt/BRIEF.md)'s collar on a stand and buttoned cuffs, and patch pockets. New in `lib/coat.mjs`: `lift` on the `sleeve` piece, which lengthens a sleeve's underarm seam.

**Status:** draft. Not sewn.

**Threadloop (2026-12-27):** "shacket" finds four free patterns: Hemmers Itex's Franzi, Mood Sewciety's Savannah, La Maison Victor's Vicky and Unfettered's oversized flannel shacket. None was used, and whether any is drafted from measurements wasn't checked.

## Why it's its own design

It could have been a variant of the [chore coat](../chore-coat/BRIEF.md), which is also a boxy unlined jacket on Brian. That one is a long work coat with a plain back, a one-piece collar and open sleeve hems. This one is a shirt in its yokes, collar, cuffs and length, made roomy enough to go over other clothes.

## What we took

A roomy jacket with yokes front and back and patch pockets. Its sleeve is given extra length under the arm.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Ease | 21% over the chest, 27% over the upper arm and 13% over the seat (ours) | `chestEase`, `bicepsEase`, `seatEase` |
| Arm lift | 6% of the upper arm added to the underarm seam | `armLift` |
| Yokes | 42% of the way from the neck to the chest line behind, 46% in front | `yokeDepth`, `frontYokeDepth` |
| Length | a little past the seat, with a level hem (ours) | `lengthBelowWaist` |
| Sleeve | with its cuff, about 4% longer than the arm, so that it blouses (ours) | `sleeveLengthBonus`, `cuffDepth` |
| Collar | the dress shirt's, a little bigger (ours) | `standHeight`, `collarWidth`, `collarPoint`, `standCurve`, `fallCurve` |
| Cuffs | 42% room over the wrist, buttoned (ours) | `cuffFit`, `cuffLap`, `cuffEase`, `sleeveSlit` |
| Pockets | a flapped pocket on each side of the chest (ours) | `chestPockets`, `hipPockets`, `pocketShape` |

Values not marked as ours were set with the source as a guide.

`fitStance`, `fitBack` and `fitChest` fit a rounded back, an upright stance, and a long or short upper back or chest, as on the other jackets. All 0 by default.

## Variants

| Variant | Options |
|---|---|
| `hip-pockets`: a large pocket at each hip, none on the chest | `chestPockets` off, `hipPockets` on |
| `dropped-shoulder`: a looser, squarer cut | `looseArmhole` 15%, `droppedShoulder` 8% |

## A looser shoulder
`looseArmhole` and `droppedShoulder`, both 0 by default (2026-12-29), are the [chore coat](../chore-coat/BRIEF.md)'s: a lower armhole with the
sides moved out in step, and the shoulder seam carried on over the arm, with a wider, flatter-capped sleeve that still ends where it did. They're
inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method and proportions only. The yokes keep their
depth and end on the new armhole, so the chest pockets' flaps hang where they did. The arm lift is added to the new sleeve.
The `dropped-shoulder` variant uses 15% and 8%. Not draped or sewn: judge the amount on a muslin.

## Changes and what isn't modelled

- **The shoulder seam stays on top of the shoulder.** The source moves it forward.
- **One-piece sleeves.** The source divides the sleeve down the back.
- **Collar, cuffs and flaps** are ours. The source has a one-piece collar, plain sleeve hems and hip pockets only.
- **The chest flaps** are caught in the yoke seam, so sew them on before the yokes.
- **No lining.** Bind or fell the seams, which show inside.

## Pieces

1. Front, cut 2.
2. Front yoke, cut 2.
3. Sleeve, cut 2.
4. Back yoke, on the fold.
5. Back, on the fold.
6. Facing, cut 2.
7. Collar stand, and 8. collar: cut 2 of each on the fold, and interface them.
9. Cuff, cut 2.
10. Sleeve placket, cut 2.
11. Breast pocket, cut 2, and 12. its flap, cut 2 and 2 linings (with `chestPockets`).
13. Hip pocket, cut 2 (with `hipPockets`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P and Q: turn down and stitch the pockets' tops, press in their other edges and topstitch them to the fronts (1): the breast pockets (11) at P, the hip pockets (13) at Q. Line the flaps (12), turn and topstitch them, and work their buttonholes. Baste each flap over its pocket, its raw top edge level with the front's.
2. X and Y: sew the back yoke (4) to the back (5) and the front yokes (2) to the fronts (1), catching the flaps. Fell the seams toward the yokes.
3. A: join the shoulders.
4. E: interface the facings (6), sew them to the front edges, turn them in and press.
5. G and D: sew the two layers of the collar (8) round its outer edge, turn and topstitch it. Sew it between the two stands (7), then sew the stand to the neckline and close it inside.
6. C, F and B: cut the slit in each sleeve (3) and bind it with a placket (10). Set the sleeves in flat, then sew each sleeve and side seam in one.
7. K: pleat each sleeve's end to fit its cuff (9) and sew the cuff on, lapping past the opening.
8. H: turn up and stitch the hem. Work the buttonholes and sew on the buttons, down the front, on the stand and cuffs and under the flaps.

## Checks

`test/shirt-jacket.test.mjs`, at every size: the shared coat checks, plus the yoke seams, the sleeve's cap and underarm seam, the arm's length with its cuff, the collar against its stand, and the pockets against the yoke seam, the armhole, the hem and each other.
