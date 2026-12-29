# Box overcoat

**Source:** Simons, *Designing Overcoat Patterns for Men and Young Men* (1916), corpus
`designingovercoa00simo` (tracked). Medium Box Overcoat, pp. 14–15; the Extreme Box Overcoat,
pp. 12–13, for comparison. US 1916, public domain. Inches below are Simons', for a 38 breast.

**Block:** FreeSewing's Brian, through the overcoat (`designs/overcoat`): its single-breasted
front, notched lapel and collar, vent, pockets and lining, cut looser and flared to a full sweep.

**Status:** draft. Not sewn.

## What the source shows
- **Medium box:** "finishing up about 66 inches sweep", 44 in long; the breast drafted three
  sizes up; the shoulders narrower than the regular overcoat's and the back neck ⅜ in wider; the
  CB a straight line slanting 1¼ in out to the hem (B–H); the side seam a straight line from
  the armhole flaring to the hem; no waist shaping.
- **Extreme box:** four sizes up, 42 in long, the front 5 in past the half breast (Y–Z).

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Ease | Three sizes up | `chestEase` 27% (the overcoat's 24%, one size more) |
| Length | 44 in | `lengthBelowWaist` 250% of waist to seat, as the overcoat |
| Sweep | About 66 in at the hem | `hemFlare` 10% of the seat at each side seam: 66 in at FreeSewing's 38 |
| Everything else | — | As the overcoat |

## Changes and what isn't modelled
- **Raglan sleeves** (the `raglan` variant; 2026-12-29): the overcoat's raglan sleeves and military collar on this looser body, ours. Unlined.
- **Fly front** (`flyFront`, off; the `fly-front` variant; 2026-12-27): the buttons hidden behind the front that laps over, their holes in a strip `flyLap` 170% of the lap wide, as on the raincoat. Ours; the idea of a separate strip behind the facing, stitched down past centre front, is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only. The overcoat's, with its lowered top button.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **The flare starts at the seat line**, as the coat body lets out a side seam, not on a
  straight line from the armhole; the CB stays straight (with the vent) rather than slanting out.
- **Shoulder and neck:** Simons' narrower shoulder and wider back neck aren't modelled.
- **The extreme box** is this design with more ease (`chestEase` about 30%), shorter
  (`lengthBelowWaist` about 230%); not a separate design.

## Construction

1. Make the slanted hand welt pockets and their bags before closing the coat body. Interface the facings, collar pieces, and pocket welts as needed.
2. If breast pockets are selected, prepare them and stitch them at P6 with their flaps.
3. If lower patch pockets are selected, prepare them and stitch them at P8 with their flaps.
4. Sew the centre-back seam and vent, then the A shoulder and B side seams. The box shape comes from the side flare; do not add waist shaping.
5. Sew the G collar outer edge, turn it, and attach it at D to the neckline. Attach the E front facings to the lapel and front edge. With a fly front, stitch its strip at FL as below.
6. Close the F sleeve underarm seams and set the sleeves at C, easing their caps. Make the lining (cut the sleeves again by the green dashed line) and attach it to the facings.
7. If a belt is selected, prepare it and attach it at BT before finishing the coat hem.
8. Finish the vent and H coat and sleeve hems with room for the lining to move. Work the BH front buttonholes and sew on the buttons. This follows the overcoat and peacoat construction in this collection.

**With a fly front**, before step 5: sew the two fly strips together round the front and ends, turn them, and work the buttonholes in them. After the facings are on, lay the strip inside the front that laps over (the wearer's left for men, right for women), its front edge a little back from the coat's between the edge notches, and stitch it at FL through the front and facing. Leave out the front buttonholes in step 8.

**With raglan sleeves**, there are no shoulder seams: leave the B sides open in step 4. Join each sleeve's front and back halves over the arm at A, sew them to the raglan lines of the front and back at C, then close the F underarm and B side in one,
from cuff to hem. That takes the place of setting the sleeves. The collar goes on after the sleeves. There is no lining: bind or fell the seams.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). The front and back linings are drafted with it, and the sleeve carries a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
