# Trench coat

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own. The double-breasted front, lapel, slanted pockets and lining are our peacoat's, after Simons' public-domain overcoats (1916).

**Block:** FreeSewing's Brian, through the peacoat (`extends: ../peacoat/spec.yaml`). Added for it: storm flaps (`lib/storm-flap.mjs`), a square-topped back pleat (`backVent` with `pleat`), and a strap's place on a sleeve (`sleeve` with `strap`).

**Status:** draft. Not sewn.

**Threadloop (2026-12-24):** "trench coat" finds eleven free patterns, among them four trenches from Mood (Lita, Tansy for children and adults, Ivy, Caladium) and La Maison Victor's Hara. Whether any is drafted from measurements wasn't checked.

## What we took

Loose storm flaps cut from the coat's own shoulder and armhole, and an inverted back pleat with a separate facing. A two-part collar with a tab, and straps at the shoulders and sleeves.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Room | 24% over the chest, to go over a jacket (ours) | `chestEase`, `bicepsEase` |
| Length | 260% of waist to seat below the waist, below the knee (ours) | `lengthBelowWaist` |
| Flare | 3% of the seat at each side seam | `hemFlare` |
| Front storm flap | 80% of the way from shoulder to chest line | `stormFlaps`, `frontFlapDepth` |
| Back storm flap | 72% of the way | `backFlapDepth` |
| Back pleat | from 35% of waist to seat below the waist to the hem; each side 5% of the seat deep | `backPleat`, `backPleatTop`, `backPleatWidth` |
| Buttons | four pairs; the lapel turns at the top one, at the chest line (ours) | `buttons`, `buttonTop`, `buttonRow`, `buttonExtension` |
| Collar | a stand 9% of the neck high, curved in to it, and a fall 19% wide (ours) | `standHeight`, `collarWidth`, `collarPoint`, `throatTab` |
| Straps | 21% of the wrist wide | `shoulderStraps`, `sleeveStraps`, `strapSize` |
| Belt | 5% of the chest wide (ours) | `belt`, `beltWidth` |
| Pockets | slanted welts below the belt (ours) | `handPockets`, `lowerPockets` |

Values not marked as ours were set with the source as a guide.

The button pairs are spaced from the waist, so that the belt always lies midway between the second pair and the third.

## Variants

| Variant | Options |
|---|---|
| `patch-pockets`: square patch pockets with flaps at the hips | `handPockets` off, `lowerPockets` on |
| `short`: to the thigh, three pairs of buttons | `lengthBelowWaist` 170%, `buttons` 3 |

## Changes and what isn't modelled

- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **One-piece sleeves.** The source's have a second seam at the back. Raglan sleeves, usual on many trench coats, aren't offered: our raglan doesn't go with a lapel.
- **One front flap,** cut for the side that laps over. Cut a second pair for a flap on each side.
- **The collar's fall** is a plain strip collar and may need more curve at its outer edge to sit over a thick stand in heavy cloth.
- **Children's sizes** draft, but a buckled belt and a throat tab need care on small children's clothes.
- Waterproofing, a storm-proof hem and a removable warm lining aren't covered.
- **The lining** hangs straight at the back behind the pleat, with its own ease pleat at the neck.

## Pieces

Back (cut 2, centre-back seam), front (cut 2), facing, sleeve, collar stand and fall, back-neck facing, front and back linings; front storm flap (once, and in lining), back storm flap (on the fold, and in lining), pleat facing, belt halves (2) and a strip for loops, shoulder straps and sleeve straps (4 each: two pairs), throat tab (2); welts and bags, or patch pockets and flaps.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces.

1. Make the slanted welt pockets with their welts (14) and bags (15) at the marked mouths, while the fronts are flat.
2. For patch pockets, make them and topstitch them at P8 with their flaps.
3. Line the storm flaps (22, 23), leaving the shoulder and armhole edges open. Make the shoulder straps (25), sleeve straps (26) and throat tab (27), each from a pair of pieces. Join the belt halves (10) and make up the belt.
4. Sew the centre-back seam down to the pleat. Sew the V pleat edges to the pleat facing (24), fold the pleat in on the marked lines, and stitch across its top.
5. Lay the storm flaps on the fronts and back, right sides up, and baste them at S. Join the A shoulders and B side seams, catching the flaps in the shoulders.
6. Sew the G edges of the collar fall (21), set it between the two stand pieces (4), and attach the stand at D from gorge to gorge. Sew the E facings to the fronts and lapels.
7. Lay each sleeve strap at T with its square end in the F underarm seam, and sew the seam. Set the sleeves at C, catching in the flaps and the square ends of the shoulder straps.
8. Make up the lining (cut the sleeves again by the green dashed line) and attach it to the facings and the back-neck facing.
9. Cut the loops (11) and sew them at BT on the side seams and back. Finish the H hems. Work the BH buttonholes on the outer row and on the flap and straps, and sew on the buttons.

## Checks

`test/trench-coat.test.mjs`: the coat checks at every size, plus the stand and fall, the storm flaps against the coat's shoulders and armholes, the pleat and its facing, the belt clear of every button, the straps, the pockets below the belt, and the lining's shoulders.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). The front and back linings are drafted with it, and the sleeve carries a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
