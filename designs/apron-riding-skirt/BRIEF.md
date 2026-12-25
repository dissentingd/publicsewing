# Apron riding skirt

**Source:** Mitchell, *Ladies' Tailor-Made Garments* (1921), "Ladies Apron Riding Skirt," Parts I and II, book pp. 118–121 (PDF pp. 122–125), corpus `newstandardworko00mitc`. US public domain.

**Block:** FreeSewing's Sarah supplies body measurements. The two aprons are drawn from Mitchell's point coordinates rather than Sarah's skirt outlines; `lib/apron-skirt.mjs` lets their waist out to the wearer's. Part I is the wide asymmetric front drape; Part II is the narrower back drape with a curved cutaway. The two straps are separate flat pieces.

**Threadloop:** no free riding skirt ("riding skirt" finds hoods and corsets). The nearest, "culottes", has 18 free patterns, all divided skirts rather than an apron over breeches; nothing listed says it's drafted from measurements.

**Status:** draft. Not sewn.

## What Mitchell states and what the plates show

The draft is for a 26½-inch waist, 40-inch hip, 37-inch front length and 38-inch back length. Part I's construction runs from centre front A down 39 inches to its curved hem; it extends 30¼ inches to one side of the lower front and 22 inches to the other. Its upper side has a deep shaped cutaway reaching point 17, where the long leg strap attaches. The short button tab attaches above point 15.

Part II is separately drafted from the centre back. Its left hem extends 14¼ inches from point 28 and its lower right reaches 5½ inches beyond point 29. The plate has two back darts, 1⅜ inches wide, and a curved cutaway from point 32 toward the line through 36 and 37. Mitchell puts a seam opening about 10–11 inches below point 38. A long 1½-inch-wide strap goes around the leg above the knee; it buttons to the short tab and the short tab buttons to Part II just above point 36. The second button's exact location is to be fitted off the horse.

## How the source maps to the draft

| Feature | Source | Here |
|---|---|---|
| Two asymmetric shapes | Part I and Part II on separate plates | Two single-cut polygon pieces, with source point coordinates scaled from the 40-inch hip |
| Waist | 26½ in: 8 to 11 and 20 to 21 on Part I, 38 to 30 on Part II less its two darts, about 25½ in along straight lines | The wearer's own with `waistEase` 3% (ours). Every dart and side-seam top gives up the same share of its shaping; the darts go when under 5 mm is left |
| Side seams | Shaped from 8, 30 and 38 into straight lines 6 to 7 in below the waist | The same points and lines, in two straight steps |
| Length | Point A to 7 and 24 to 29: 39 in | `apronLength` 92% of the adult model's waist-to-floor measurement, about 39 in |
| Sweep | Part I point 23: 30¼ in from 6; point 10: 22 in from 5 | The hem's coordinates scaled from the hip, times `apronSweep`; the hips and waist keep their width |
| Back opening | 10–11 in below point 38 | `openingLength` 27% of length, marked by a notch |
| Long leg strap | About 1½ in wide, long enough around the leg above knee | `legStrapWidth` about 1½ in; `legStrapLength` 125% of knee circumference, to trim at fitting |
| Short tab | 1½ in long | Same default length as strap width, one third as wide |

The source's long curved edges are represented by short straight sections between measured points. Any back darts are marked for sewing. Mitchell's waist is about two thirds of his hip and most people's is nearer four fifths, so on most figures they are much narrower than his, or gone. The source does not specify an exact side-seam assembly or a waist finish, so the brief's order below is a proposed construction sequence. The original 37/38-inch worn front and back lengths are not reproduced directly: the point drafts reach 39 inches from their construction origins, which is the length used here. The front and back side lengths may need easing and levelling in muslin. The button's final position is deliberately a fitting decision, as Mitchell directs.

## Pieces

Cut one Part I, one Part II, one long leg strap and one short tab.

## Construction

Proposed making-up order for this unsewn draft:

1. On the front apron (1), close the K knee dart: bring the side piece's inner edge to the slanted edge beside the front waist. The inner edge is the longer, so ease it over the knee. Sew any D darts in the back apron (2).
2. Join the aprons at the S short side seam and the L long side seam, leaving L open above its notch. Lengths may differ a little; match them at the waist and level the hem.
3. Bind or face the W waist and the opening's edges, and close the opening with hooks or buttons at the waist.
4. Finish the cutaway and hem edges. Level the long hem in a muslin before cutting final cloth.
5. Attach the long strap (3) at Part I's point 17 and the short tab (4) above point 15.
6. Fit the long strap around the leg just above the knee, button it to the short tab, then fit the tab's button on Part II above point 36 while the wearer stands off the horse.
