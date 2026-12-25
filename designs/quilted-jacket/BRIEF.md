# Quilted jacket

**Source:** inspired by ЕМКО СЭВ, vol. 3, *Base constructions of men's clothing* (Moscow, 1988):
its men's insulated jacket. A private copy, not in the repository. In copyright: only its methods and
proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, through the windbreaker (`designs/windbreaker`), whose
yoked body, hood, welt pockets and sleeve it shares. The quilted jacket is the windbreaker's spec
with these changes.

**Status:** draft. Not sewn.

## What we took
The summer jacket's winter sibling: a front yoke seam sloping up to the armhole, buttons to the throat, a
hood with a drawstring, and quilted insulation. Our defaults are guided by its proportions; the draft is ours.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Ease | `chestEase` 27%, `bicepsEase` 34% |
| Back yoke | `yokeDepth` 55% |
| Front yoke | `frontYokeDepth` 72% and `frontYokeArm` 36% of CF neck to the chest line |
| Closure | `buttonExtension` 2.6% of chest each side of CF (half the placket); `buttons` 7 on CF, from just below the neck to above the hem |
| Hood | As the windbreaker, `hoodDrawstring` on |
| Quilting | `quilted` on: the yokes, body pieces, sleeves and hood cut again in quilted lining |
| Facing | `facingWidth` 8% of chest |

## Construction order
The joining order below is a proposed method for this unsewn draft.
1. Quilt the lining and wadding if they are not ready-quilted.
2. P: with hand pockets on, make each welt and bag through the outer lower front before joining the shell.
3. X and Y: sew and topstitch the back and front yokes to the lower panels; close the A shoulders and B sides.
4. F and C: close each sleeve seam, then set the sleeves into the armholes.
5. R and K: with the hood on, sew its crown seam, make its casing, and leave the lower edge ready for the neckline.
6. D and E: attach the hood, or the stand collar when the hood is off, at the neck; sew the facings to the front edges.
7. Make the quilted lining without pockets and join it to the facings and hood or collar; turn and secure the opening.
8. H and BH: turn the hem and cuffs into casings, insert the specified elastic, then work front buttonholes and attach buttons.

## Changes and what isn't modelled
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **The placket is cut in one with the front** (`buttonExtension`), not sewn on as ЕМКО's is.
- **The sleeve** is FreeSewing's one-piece sleeve, not ЕМКО's two-piece sleeve.
- **No chest or belly dart.** ЕМКО turns the chest dart into the sloping yoke seam; Brian's front
  has no dart to move.
- **Quilting** is a lining cut list, not a quilting pattern: quilt lines aren't drafted.
- Everything else (hood, pockets, elastic) as the windbreaker's brief says.
