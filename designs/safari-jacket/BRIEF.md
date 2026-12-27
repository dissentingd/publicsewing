# Safari jacket

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 4th ed. (Blackwell, 2006), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, with our shared coat parts: the shaped side seams, patch pockets and flaps, back vent, and the [winter coat](../winter-coat/BRIEF.md)'s collar on a hidden stand. No new code.

**Status:** draft. Not sewn.

**Threadloop (2026-12-27):** "safari jacket" finds six free patterns, one of them a jacket: Modern Sewing Patterns' 5304. It wasn't used, and whether it's drafted from measurements wasn't checked.

## What we took

A semi-fitted casual jacket with flapped patch pockets, shoulder straps and a collar cut in two under its fold. Its half belt lies across the back only; that's our `back-belt` variant.

It differs from our [hunting coat](../hunting-coat/BRIEF.md), which is a longer field coat with a pleated, yoked back and a belt sewn on all round.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Ease | 16% over the chest, 22% over the waist, 10% over the seat (ours) | `chestEase`, `waistShaping`, `waistEase`, `seatEase` |
| Length | past the seat by 40% of waist to seat (ours) | `lengthBelowWaist`, `hemFlare` |
| Buttons | five, evenly spaced, the belt midway between the third and fourth | `buttons`, `buttonExtension` |
| Collar | 22% of the neck deep, over a hidden stand (ours) | `collarWidth`, `collarPoint`, `hiddenStandHeight`, `standCurve`, `fallCurve` |
| Belt | full, buckled, in loops (ours) | `beltStyle`, `beltWidth`, `backBeltPull` |
| Pockets | four, rounded and flapped, each with a box pleat (the pleat is ours) | `breastPockets`, `lowerPockets`, `pocketShape`, `pocketPleat` |
| Straps | one on each shoulder | `shoulderStraps`, `strapSize` |
| Vent | up 55% of the back below the waist (ours) | `vent`, `ventLength`, `ventWidth` |

Values not marked as ours were set with the source as a guide.

`fitStance`, `fitBack` and `fitChest` fit a rounded back, an upright stance, and a long or short upper back or chest, as on the other jackets. All 0 by default.

## Variants

| Variant | Options |
|---|---|
| `short-sleeves`: to above the elbow | `sleeveLengthBonus` −60% |
| `back-belt`: a half belt across the back only | `beltStyle` back |

## Changes and what isn't modelled

- **One-piece sleeves.** The source cuts them in two.
- **The shape is all in the side seams,** which stay straight between the chest, waist and seat. The source also shapes the back at a panel line.
- **The pockets are flat** but for the pleat: they have no gusset at the sides.
- **No lining.** Bind or fell the seams, which show inside.
- **On a very full figure** the front edge curves out over the stomach. Mark the belt's line there on the jacket itself.

## Pieces

1. Front, cut 2.
2. Back, cut 2 (on the fold without the `vent`).
3. Sleeve, cut 2.
4. Facing, cut 2.
5. Collar, and 6. its hidden stand: cut 2 of each on the fold, and interface them.
7. Breast pocket, cut 2, and 8. its flap, cut 2 and 2 linings (with `breastPockets`).
9. Lower pocket, cut 2, and 10. its flap, cut 2 and 2 linings (with `lowerPockets`).
11. Shoulder strap, cut 4 (with `shoulderStraps`).
12. Belt half, cut 2, and 13. a strip for its loops (with the full belt).
14. Half belt, cut 1 (with the back belt).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P7 and P9: fold and press the pleats of the pockets (7 and 9), turn down and stitch their tops, and press in their other edges. Topstitch them to the fronts (1). Line the flaps (8 and 10), turn and topstitch them, work their buttonholes, and sew each above its pocket along the marked line.
2. CB: sew the backs (2) together from the neck to the top of the vent. Finish the vent's edges, lap one side over the other, and stitch across its top.
3. A: join the shoulders.
4. G, D and E: sew each collar (5) to a hidden stand (6). Sew the two layers together round the outer edge, turn and topstitch. Interface the facings (4). Sew the collar to the neckline, then the facings to the front edges with the collar's ends between; turn them in, and close the back neck inside.
5. C: make up the shoulder straps (11) and baste one to each shoulder, its raw end at the armhole. Set the sleeves (3) in flat, over the straps' ends.
6. BT, F and B: make the loops from their strip (13), and put one on each side seam at the belt's marks; or, for the back belt, make up the half belt (14) and pin its ends there. Sew each sleeve and side seam in one, catching them in.
7. H: turn up and topstitch the hems.
8. BH: work the buttonholes and sew on the buttons, on the front, the flaps and the shoulders. Sew the belt halves (12) together at the back, fold, stitch and turn the belt, and sew a buckle to one end. Add a loop at the centre back.

## Checks

`test/safari-jacket.test.mjs`, at every size: the shared coat checks, plus the buttons' spacing round the belt, the pockets between the belt, hem and armhole, the collar and its stand, the belt round the jacket, the straps on the shoulder, and the vent.
