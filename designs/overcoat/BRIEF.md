# Overcoat

**Source:** Simons, *Designing Overcoat Patterns for Men and Young Men* (The Clothing Designer
Co., New York, 1916), corpus `designingovercoa00simo` (tracked). Men's Regular Overcoat, pp. 6–7,
after the construction lines (p. 5) and the sizing note ("Designing Overcoats"). US 1916, public
domain. Inches below are Simons', for a 38 breast.

**Block:** FreeSewing's Brian, through the peacoat and the mackinaw (`lib/coat.mjs`): the
peacoat's notched lapel and collar, slanted pockets, vent and lining, with a single-breasted
front (one row of buttons on CF) and the side seams let out at the hem.

**Status:** draft. Not sewn.

## What the source shows
"A conservative overcoat, with no under arm Vee", single-breasted:
- **Size:** "a size 38 breast is drafted on a basis of 40": two sizes up, for a regular overcoat
  (three for a box coat, four for an ulster or extreme box).
- **Length:** 44 in from the nape (B–G); the waist 17½ in down (B–E).
- **CB seam** A–I–H, in ¾ in at the waist and at the hem.
- **Side seam** let out ½ in at the hem (L–20).
- **Front:** a gorge and notched lapel (5–12–10–9–13), single-breasted.
- The draft gives no pockets, buttons or lining.

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Ease | Two sizes up | `chestEase` 24% (the peacoat's 22% is a hip-length coat) |
| Length | 44 in from the nape | `lengthBelowWaist` 250% of waist to seat: 26½ in below the waist at FreeSewing's 38 |
| Side seam | ½ in out at the hem | `hemFlare` 1.3% of the seat at each side seam |
| Front | Single-breasted, notched lapel | `buttonExtension` 3.3% of the chest (a 1¼ in lap); `buttons` 4 on CF, the top `buttonTop` 160% of the lap below the chest line (2 in; the lapel breaks there), the last `buttonBottom` 57% of waist to seat below the waist |
| Collar | Notched lapel and collar | The peacoat's notched lapel and collar (`collarStyle` ulster), smaller: `collarWidth` 24% of the neck, `lapelWidth` 22% |
| CB | A seam | The peacoat's CB seam and vent (`vent`) |
| Pockets, lining | Not drafted | As the peacoat: slanted welt pockets, a lining |

## Construction
Proposed making-up order for this unsewn draft; the source does not draft pockets or lining:

1. Make the slanted hand welt pockets on the fronts: interface and fold each welt, stitch it and a bag piece at the marked mouth, cut and turn the opening, then close the bag and secure the welt ends.
2. If breast pockets are selected, prepare them and stitch them at P6 with their flaps.
3. If lower patch pockets are selected, prepare them and stitch them at P8 with their flaps.
4. Sew the centre-back seam, leaving the vent open. Fold and finish its lap, then join the A shoulders and B side seams.
5. Sew the G collar outer edge, turn it, attach it at D to the neckline, and sew the E front facings to the front edges and lapels. Join the back-neck facing to the front facings and finish the gorge. With a fly front, stitch its strip at FL as below.
6. Sew each F sleeve underarm seam and set the sleeves at C into the armholes, easing the caps.
7. Assemble the body and sleeve linings (cut the sleeves again by the green dashed line) with a centre-back ease pleat. Finish the lining around the vent and attach it to the facings.
8. If a belt is selected, prepare it and attach it at BT before finishing the coat hem.
9. Finish the H coat and sleeve hems, allowing an ease fold in the lining. Work the BH buttonholes in one row on the overlapping front and sew the corresponding buttons to the underlap.

**With a fly front**, before step 5: sew the two fly strips together round the front and ends, turn them, and work the buttonholes in them. After the facings are on, lay the strip inside the front that laps over (the wearer's left for men, right for women), its front edge a little back from the coat's between the edge notches, and stitch it at FL through the front and facing. Leave out the buttonholes in step 9.

**With raglan sleeves**, there are no shoulder seams: leave the B sides open in step 4. Join each sleeve's front and back halves over the arm at A, sew them to the raglan lines of the front and back at C, then close the F underarm and B side in one,
from cuff to hem. That takes the place of setting the sleeves. The collar goes on after the sleeves. There is no lining: bind or fell the seams.

**With a shawl collar**, there is no collar piece: join the ends of the roll at the centre back, sew its neck edge to the back neck at D, then sew the facings round the fronts and roll.

## Changes and what isn't modelled
- **Shawl collar** (the `shawl` variant; 2026-12-29): the mackinaw's roll collar, cut in one with the front, on a single-breasted lap. Ours.
- **Fly front** (`flyFront`, off; the `fly-front` variant; 2026-12-27): the buttons hidden behind the front that laps over, their holes in a strip `flyLap` 170% of the lap wide, as on the raincoat. Ours; the idea of a separate strip behind the facing, stitched down past centre front, is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only. Under the lapel, the top button goes down to 60% of the lap below the fold, so that the strip starts below it.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **No CB shaping:** Simons' CB comes in ¾ in at the waist and the hem; here it's straight, as
  on the peacoat, its vent below.
- **Pockets and lining** are the peacoat's: Simons' regular draft has none.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). The front and back linings are drafted with it, and the sleeve carries a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
