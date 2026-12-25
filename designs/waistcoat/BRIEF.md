# Waistcoat

**Source:** inspired by ЕМКО СЭВ, vol. 3, *Base constructions of men's clothing* (Moscow, 1988):
its men's semi-fitted waistcoat. A private copy, not in the repository. In copyright: only its methods and
proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, with the coat body from `lib/coat.mjs` (`coatBack` and
`coatFront` with a sleeveless armhole, a waist dart and a cutaway point), as the bar vest uses it.

**Status:** draft. Not sewn.

## What we took
A semi-fitted waistcoat with a V neck, cutaway points, a fish dart in the back and a dart in the front, a
cut-in armhole and welts at the chest and waist. Our defaults are guided by its proportions; the draft is ours.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Chest ease | `chestEase` 8% |
| Waist | `waistShaping` on, `waistEase` 13% |
| Back dart | `backDart` 3.2% of chest, at 70% of the back's width at the armhole, chest line to waist + waist to seat |
| Front dart | `frontDart` 1.6% of chest, at 45% of the front's width from CF |
| Length | `lengthBelowWaist` 50% of waist to seat |
| Point | `frontDrop` 26% of waist to seat, `cutaway` 4% of chest |
| V neck | `neckDepth` 16% of chest |
| Button stand | `buttonExtension` 2.5% of chest; `buttons` 5 |
| Shoulder | `shoulderLength` 63% of Brian's shoulder |
| Armhole | `armholeDrop` 3% of chest below Brian's, curving up to the shortened shoulder |
| Welts | `breastPocket`, `lowerPockets`: welts 31% and 45% of the front's chest width long |
| Facing, lining | `facingWidth` 6% of chest, up the V to the shoulder; front lining; `liningBack` cuts the back twice from lining |

## Construction order
Letters are the seam and placement codes on the pattern map; numbers are printed on the pieces. **SS** straight seam pressed open, **BH** keyhole or machine buttonhole.

1. Sew the darts **M** in the fronts **1** and backs **2**, to the hem.
2. Make the welt pockets in the fronts **1** at **P5** and **P7**: welts **5**, **7** and bags **6**, **8**; the lower welt is sewn over the closed dart.
3. Sew the facings **3** to the front linings **4**; join the back **2** to the back lining at the shoulders.
4. Join the fronts **1** to the backs **2** at the shoulders **A**, and the linings **4** likewise.
5. Lay the outer shell and lining right sides together and sew round the front edges **E**, the V neck and back neck **D** and the armholes **C**, through fronts **1**, backs **2**, facings **3** and linings **4**; turn through the side seams.
6. Sew the side seams **B** of the shell (fronts **1**, backs **2**) and the lining **4**, closing the last opening by hand.
7. Work the buttonholes **BH** on the front **1** and sew on the buttons.

## Changes and what isn't modelled
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Geometry from Brian, not ЕМКО's tables**, so the waistcoat drafts at any size.
- **Darts let out at the side seam.** Brian's coat body shapes the waist at the side seams only;
  here the side seams are let out by half the two darts' total (no more than they were taken in,
  so they never bow out), so the darts take that shaping instead. On figures with no waist
  shaping to give, the darts shrink to nothing.
- **No CB seam.** ЕМКО's slight shaping at the centre back is left out: the back is cut on the fold.
- **The armhole** isn't traced from the book; it is lowered by `armholeDrop` and drawn as one curve
  to the shortened shoulder.
- **No back belt.** ЕМКО shows none; a buckled half-belt is a common addition.
