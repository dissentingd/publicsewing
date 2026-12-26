# Windbreaker

**Source:** inspired by ЕМКО СЭВ, vol. 3, *Base constructions of men's clothing* (Moscow, 1988):
its men's summer jacket. A private copy, not in the repository. In copyright: only its methods and
proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, with the coat body from `lib/coat.mjs`, the back cut by
`backYokeCut` (`lib/panels.mjs`), the front cut by `frontYokeCut`, and the hood from
`lib/hood.mjs`.

**Status:** draft. Not sewn.

## What we took
A straight, hip-length summer jacket with a back and a front yoke, a zip to the neck, a two-piece hood,
slanted welt pockets, and elastic at the hem and cuffs. Our defaults are guided by its proportions; the
draft is ours.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Ease | `chestEase` 22%, `seatEase` 10%; side seams straight |
| Length | `lengthBelowWaist` 110% of waist-to-seat |
| Back yoke | `yokeDepth` 58% of CB neck to the chest line |
| Front yoke | `frontYokeDepth` 78% and `frontYokeArm` 85% of CF neck to the chest line; kept inside the armhole |
| Zip | The fronts meet at CF, each covering half the teeth (`zipExtension` 0; until 2026-12-26 each ran 0.6% of the chest past CF, which made the jacket that much wider); the zip marked from the neckline to the hem |
| Hood | `hoodHeight` 75% of the head, `hoodLean` 10°, `hoodDepth` 44.5% of the head, `hoodCorner` 50% of the depth, `hoodNeckDrop` 35% of the neck edge; the neck edge fitted to the neckline, CB to the front edge |
| Drawstring | `hoodDrawstring` on: a casing 4% of the head turned back on the face edge |
| Collar | Without the hood: a stand collar `collarWidth` 18% of neck, front edge to front edge |
| Pockets | `handPockets` on: top `handPocketTop` 10% of waist-to-seat above the waist (kept below the yoke), `handPocketAt` 50% of the front's chest width behind CF, `handPocketLength` 55% of it long, leaning `handPocketLean` 30% toward the side per unit down, the welt `handPocketWelt` 12% of the mouth |
| Sleeve | FreeSewing's one-piece sleeve fitted to the armhole; `cuffEase` 110% of the wrist, drawn in by elastic |
| Facing | `facingWidth` 5% of chest, behind the zip |
| Zip guard | `zipGuard` off (2026-12-26); a strip the front's length, folded to `zipGuardWidth` 4% of the chest (about 4 cm on a man's 38), behind the zip on one front. The width is ours; the idea is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only |

## Construction order
Letters are the seam and placement codes on the pattern map; numbers are printed on the pieces. **SS** straight seam, **TS** topstitch, **CS** a casing turned up for elastic or a drawstring.

1. Welt pockets in the lower fronts **1**: interface the welts **9**, fold each lengthwise, lay it on the mouth line **P** with a bag piece **10** over it, stitch, cut the mouth, turn the bag through, press the welt over the mouth and sew its ends down; then the second bag piece, and the bags together.
2. Sew the front yokes **2** to the lower fronts **1** at **Y**, and the back yoke **4** to the back **5** at **X**. Topstitch the yoke seams with **TS**.
3. Sew the shoulders **A** of the front and back yokes **2**, **4**, then the side seams **B** of the fronts **1** and back **5**.
4. Hood **7**: sew the crown seam **R**; with a drawstring, work two eyelets near the front ends of the face edge, then fold the casing back along **K** and stitch it with **CS**. Sew the hood to the neckline **D** of the yokes **2** and **4**, its notch to the shoulder seam.
5. Sew the zip between the fronts **1** and **2** and the facings **6** along **Z** and the front edges **E**, the facings turned to the inside, catching the hood's **7** front ends. With a zip guard **11**, fold it lengthwise, right side in, sew its ends, turn it, and catch its raw edges in the seam between the zip and the facing on one front only, so that it lies behind the zip.
6. Sleeves **3**: sew the underarm seam **F**, then set each into the armhole **C** of the yokes **2**, **4**, front **1** and back **5**.
7. Turn up the hem of the fronts **1** and back **5** and the sleeve cuffs **3** as casings **H** (**CS**), with elastic in the cuffs and the sides of the hem.

## Changes and what isn't modelled
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Geometry from Brian, not ЕМКО's tables.** ЕМКО drafts its own base construction from its
  own measurements; here only its proportions are kept, on Brian's back and front, so the
  jacket drafts at any size.
- **No belly dart.** ЕМКО's dart from the waist to the hem shapes the front over the stomach;
  Brian's front is straight, and stout figures get the front share of the waist instead
  (`lib/coat.mjs`).
- **No yoke ease.** ЕМКО eases the lower front onto the front yoke; here the two edges are the
  same length.
- **The back shoulder dart** isn't drafted: Brian's back has no dart to close into the yoke
  seam.
- **The sleeve** is FreeSewing's one-piece sleeve with its seam under the arm, not ЕМКО's inner
  seam and elbow dart.
- **The hood** is drafted from the head and the neckline, not from ЕМКО's tables: its height,
  depth and corner are shares of the head; the drawstring is from the book's insulated jacket.
- **Elastic** isn't drafted: the hem and cuffs are plain turned casings.
