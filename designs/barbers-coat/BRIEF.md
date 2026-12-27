# Barber's coat: brief

**Status: draft.** Not sewn. Muslin testing comes at the end of the Simons series.

## Source
Harry Simons, *Drafting Cotton Garments and Mackinaws* (1918), corpus `draftingcottonga00simo`:
- **Diagram X, Barbers' Coat**, PDF pp. 20–21 (book pp. 16–17). Breast 38, waist 35, length
  31". "A military standing collar which buttons to the neck."
- **Diagram XI, No Collar Barber's Coat**, PDF pp. 22–23 (book pp. 18–19). "Similar to the
  work coat with the exception that it does not button to the neck and has no lapel." "A
  narrow neck piece about two inches wide" finishes the back neck. The front facing is the
  same width at the shoulder.

The body and sleeve are the work coat's (the chore coat's rules).

## Pieces
| Source | Ours | Cut |
|---|---|---|
| Back, forepart | `back` (fold), `front` | 1, 2 |
| (facing) | `facing`; for the open neck it runs up to the shoulder (XI) | 2 |
| Fly strip, with `flyFront` (ours) | `fly` | 2 + interfacing |
| Back neck piece "about two inches wide" (XI) | `backNeckFacing`, on fold | 1 |
| Military standing collar (X, 20–25) | `collar` (`neckStyle: stand`) | 2 on fold + interfacing |
| Work-coat sleeve | `sleeve` | 2 |
| "Top patch 5½ inches wide and 6½ inches deep", "lower patch 6½ wide and 8½ deep" | `breastPocket`, `lowerPocket` | 1, 2 |

## Proportions → option defaults
| What | Source | Our rule |
|---|---|---|
| Ease | sack-coat ease | `chestEase` 18% |
| Neck | X: buttons to the neck under a standing collar; XI: open to the top button, 1½" above the breast line (4–11) | `neckStyle` stand / open; open neck ends 4% of chest above the chest line |
| Collar | 1¾" high, front end ½" higher than CB over 8¾" | `collarHeight` 11.5% of neck, spring 5.7%, square ends |
| Stand | "1¼ inches from the edge" to the buttons | `buttonExtension` 3.4% of chest |
| Buttons | 4 | `buttons` 4, neck (or top of the opening) to below the waist |
| Pockets | as quoted, rounded bottoms | breast 49% × 58%, lower 58% × 76% of the front chest width; `pocketShape` rounded |
| Front hem | drops ~1" at the front (13–14) | `frontDrop` 12% |
| Neck facing | "about two inches wide" | 14% of neck, front facing meeting it at the shoulder |

## Changes and open points
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **A line runs through X's buttons.** It may mark a fly (concealed buttons). By default the buttons show; `flyFront` (the `fly-front` variant, 2026-12-27) hides them, their holes in a strip `flyLap` 170% of the lap wide behind the front. The strip is ours, as on the raincoat; the idea of a separate one behind the facing, stitched down past centre front, is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only.
- **Two slanted lines on XI** may be welt pockets. Both versions get the patch pockets.
- **XI's rounded front corner** is available as `hemCurve`; the default is square.
- **Side seam at the side**, as on the chore coat. Back on the fold.

## Checks the tests run
`test/barbers-coat.test.mjs` runs both necks at every adult, stout and children's set:
- the shared coat checks;
- for the open neck, the front facing meets the back neck facing at the shoulder.

## Construction (our words)
The letters below identify matching seam lines in the pattern map. Numbers are printed on the pattern pieces. Stitch codes in the map and steps mean: **FF** flat-felled seam (join with a straight stitch, fold one allowance over the other, then topstitch it down); **SS** straight-stitch seam (finish the raw allowances as directed); **TS** visible topstitching close to a folded edge; **BH** machine buttonhole stitch. These are proposed sewing methods for this unsewn draft.

1. Interface the facings **5** and, for the stand collar, one collar layer **4**; for the open neck, the back-neck facing **6**.
2. Hem the top edges of breast pocket **7** and lower pockets **8**. Press their other allowances under and use **TS** to attach them at marks **P7** and **P8** on fronts **1**.
3. Join front **1** to back **2** at shoulders **A** with **FF**. Leave side seams **B** open for setting the sleeves flat.
4. Stand collar: join the collar layers **4** along outer edge **G** with **SS**, turn and press, and attach it to neckline **D** of fronts **1** and back **2**. Open neck: join the back-neck facing **6** to the facings at the shoulders, to be sewn to neckline **D** with them.
5. Join facings **5** to front edges **E** of fronts **1** with **SS**, and along the neck for the open style. Trim, turn and press, and finish the facings' inner edges. With a fly front, stitch its strip **9** at **FL** as below.
6. Set sleeves **3** into armholes **C** of fronts **1** and back **2** with **SS** while the underarm is open. Close sleeve underarm **F** and side seam **B** in one run with **FF**.
7. Turn up the hems of fronts **1**, back **2** and sleeves **3** and use **TS** along hem edges **H**.
8. Work the four **BH** at the marked positions on the wearer's left front **1** (men's; right for women's) and sew buttons at the marked centres. With a fly front, leave the buttonholes out here.

**With a fly front**, before step 5: sew the two fly strips together round the front and ends, turn them, and work the buttonholes in them. After the facings are on, lay the strip inside the front that laps over (the wearer's left for men, right for women), its front edge a little back from the coat's between the edge notches, and stitch the strip **9** at **FL** through the front and facing.
