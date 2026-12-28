# Kimono jacket

**Source:** Mitchell, *The New "Standard" Work on Designing Ladies' Tailor-Made Garments* (1921), corpus
`newstandardworko00mitc` (tracked). "Semi-Fitted Kimona Jacket", text p. 40, diagram p. 41 (PDF pp. 44-45); the kimono
box coat, pp. 20-21, for its sleeve width. US 1921, public domain. Inches below are Mitchell's.

**Block:** FreeSewing's Breanna, through the tailored jacket (`extends: ../tailored-jacket/spec.yaml`, `lib/jacket.mjs`):
its body, princess seams, lapel, collar, pockets. Added for this jacket: `jacketLayout`'s `kimono`.

**Status:** draft. Not sewn.

**Threadloop:** free kimono-sleeve patterns exist, for dresses and tees (see the kimono dress's brief); not searched for a
tailored jacket with princess seams.

## What the source shows
- **The foundation** (p. 40): the semi-fitted jacket's, up to point 21.
- **Seams:** the back's from the shoulder 3 in from the neck (29) to the waist; the side part from there; the front's from
  the shoulder 3 in from the neck (42), with the side front's top 1¼ in on (43), through a dart at the bust.
- **The sleeve** goes on the side back and side front: "a line from a point ¼ inch in front of 29 through 37, thus
  giving the sleeve line of the back part"; "a line from 43 through 46, thus giving the sleeve line of the front part".
- **Length** (p. 40): 29 in, from the neck point to 42 and on from 43 along the sleeve line. The same on the back.
- **The sleeve's end** is squared from the sleeve line, and its width connected with 36.
- **The underarm** (36): 3 in below the chest line on the side seam.

## How it maps onto the block
| Feature | Mitchell | Here (option default) |
|---|---|---|
| Sleeve line, back | 21½° below level, measured off p. 41 | `kimonoAngleBack` 21.5° |
| Sleeve line, front | 33° below level, measured off p. 41 | `kimonoAngle` 33° |
| Length | 29 in from the neck | `kimonoLength` 100% of shoulder to wrist plus a third of shoulder to shoulder (about the shoulder seam) |
| Underarm | 3 in below the chest line | `kimonoDepth` 7.9% of the chest (3 of 38) |
| Sleeve's end | About 6 in each part, measured off p. 41 | `kimonoHem` 100% of the upper arm, about 12 in round |
| Body, lapel, collar, flap pockets | The semi-fitted jacket's | The tailored jacket's options |

## Changes and what isn't modelled
- **The hem's split isn't half and half.** The two underarm seams must sew together, and the sides differ, so the sleeve's end is
  shared to make them equal. On most sizes that's near the middle; on children and stout figures one part can be far the wider
  (a stout 44 about 52 and 297 mm, a girl's size 8 about 149 and 57), so the seam moves round the arm. Whatever the split, it
  sews. Where steep angles on a stout figure leave no split that does, the side with the shorter seam is raised a little (2026-12-28).
- **Shoulder tip:** Mitchell draws no armhole here, and neither does this. The sleeve runs straight from the top of each princess
  seam, without his reshaping at the shoulder (42 to a point ⅜ in above 19).
- **The underarm corner is sharp**, as p. 41 draws it, not rounded as on the box coat (p. 21). Clip it when sewing, and stay it.
- **No lining:** the book gives none. No breast or ticket pocket: none drawn.
- **Arm movement:** a kimono sleeve set at these angles, without a gusset, limits how far the arm lifts. Not checked on a body. A gusset is an option (below).

## Pieces
Front, back (fold), side back and side front with their sleeves (cut 2 each), facing, back-neck facing, collar, pocket flap, jet and bag. With `gusset`, the underarm gusset (**7**, cut 2).

## Construction
1. Join the PF front and PB back princess seams.
2. If hip pockets are selected, make their welts and bags at P14 while the fronts are flat.
3. If a breast pocket is selected, make its welt and bag at P12.
4. If a ticket pocket is selected, make its welt and bag at P17.
5. Sew the A shoulder and overarm seams from the neck to each sleeve end.
6. Close the B side and underarm seams in one, clipping at the corner. For the gusset, sew them as two seams instead, each stopping at its notch short of the corner.
7. For the gusset, press a small square of thin fabric or interfacing over each slit's tip, then cut the slits to the tip. Set gusset **7** in along the G dotted lines, one side at a time: the two corners its grainline points to at the slits' tips, the other two at the side seam and the sleeve's seam. Start and stop at each corner; at a tip the slit's allowance narrows to a thread or two.
8. Attach the collar at D, then sew the E front facings and turn the lapels.
9. Finish the H cut-on sleeve and jacket hems; work the BH front buttonholes and attach buttons.

## Checks
`test/kimono-jacket.test.mjs`: every size, with peak and notched lapels, a short wide sleeve, and steeper angles, and the closer sleeves with their gusset at its default, largest and smallest. The jacket checks,
and in place of a sleeve cap the underarm seams (within 1 mm) and the neck to the wrist on both sides.

## Collar (2026-12-26)
The collar's curve and front end are the tailored jacket's: see [its brief](../tailored-jacket/BRIEF.md).

## Fitting the figure (2026-12-27)
`fitStance`, `fitBack` and `fitChest`, all 0 by default, are the tailored-jacket's: see [its brief](../tailored-jacket/BRIEF.md). Not draped or sewn.

## Underarm gusset and closer sleeves (2026-12-28)

`gusset`, off by default, sets a diamond under each arm, so a narrower, steeper sleeve still has cloth to lift with. The "Closer sleeves"
variant turns it on, with the sleeve line at 42° in front and 32° behind (33° and 21½° by default), the underarm at 4.5% of the chest below
the armhole's place, and the sleeve's end at 85% of the upper arm. Under the arm that takes the sleeve from about 1.8 times the upper arm
to about 1.35, before the gusset adds its width. It's kept to at least 1.2 times: where a full figure's would be closer, the sleeves are raised a few degrees.

- **The slits:** each side panel is slit from the underarm's corner up toward the shoulder. The seams stop a little short of the corner, so
  the slit has an allowance there, narrowing to nothing at its tip.
- **The diamond** has four equal sides, each as long as a slit's edge: `gussetSize`, 9% of the chest (about 9 cm on a 98 cm chest).
  `gussetOpening`, 120% of that, is how far it parts the side seam from the sleeve's; a longer one lets the arm lift further and is
  narrower from front to back. On a panel with no room for the slit both get shorter; none of our sizes needs that.
- **Cut it** from the jacket's cloth. A slit's tip is the weak point: reinforce it before cutting.
- **The cutting line** at the underarm's corner, gusset or not, no longer crosses itself.

Not draped or sewn: make a muslin and lift both arms in it. The slit and the diamond are also in Pivnick, *How to Design
Beautiful Clothes* (1949, public domain), pp. 183–191; see [the kimono dress](../kimono-dress/BRIEF.md). First inspired by
Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), in copyright: the idea only. Its place, sizes and
drafting are ours.
