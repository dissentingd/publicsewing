# Sack coat

**Source:** Simons, *Designing Sack Coats and Vests* (The Clothing Designer Co., New York, 1918),
corpus `designingsackcoa00simo` (tracked). Diagram A and the construction lines (p. 4), the back,
Diagrams I–II (p. 5), the conservative sack's forepart, Diagram III (text p. 6, plate p. 7), the
under collar, Diagram IV (p. 8), and the regular sleeve, Diagram V (p. 9); the men's proportions
(p. 47). PDF pages are the book's plus four (Diagram III's plate is PDF p. 11). US 1918, public
domain. Inches below are Simons', for his size 36 (breast 36, waist 32, seat 38, neck 15, height
5 ft 8 in).

**Block:** FreeSewing's Bent, through the suit jacket (`extends: ../suit-jacket/spec.yaml`,
`lib/body3.mjs`): its back with a CB seam, side panel, front, notched lapel, rounded front corner,
flap pockets, lining and two-piece sleeve. Drafted from the wearer's measurements, so it fits any
size, children included.

**Status:** draft. Not sewn.

**Threadloop (2026-11-10):** "sack coat" finds no garment among its free patterns (20 results,
all bags and sleep sacks). "men's suit jacket" finds 90, among them a "Men's Suit Style Jacket";
whether any is drafted from measurements wasn't checked.

## What the source shows
Simons asks the reader to memorise Diagrams I–III: the rest of the book's coats are drafted from
them.
- **Body:** a back with a CB seam and a forepart that runs round under the arm, with no side
  panel or dart. The forepart's side seam (27-28-29-30) crosses the back's (18-4-11-6) below the
  waist and lies 2¼ in over it at the seat line, so the coat hangs straight from the chest.
- **Widths:** the forepart's line 31 is half the breast (18 in) from the back's CB at the chest
  line (24); 32 is 2½ in beyond, and 33, the front edge, 1½ in beyond that.
- **Lengths:** the waist (D) 17½ in from the neck point (A), the seat line (E) 23 in, the full
  length (F) 30 in "in this case" (the proportions give 31 for size 36).
- **Lapel:** the gorge (23-35) and its notch (36) 2 in on; the front edge runs straight up to
  the lapel's point; the break (46) is 2 in below the chest line.
- **Front:** the waist ¾ in lower at the front edge (37-38); the hem sweeps down to 41, found by
  swinging the length 23-30 from 30; the corner (40-42) rounded.
- **Pocket:** a slanted mouth 44-45, 3¼ in each side of 43, which is ⅔ of the breast (12 in)
  below the chest line on the line squared down from 21.
- **Collar** (Diagram IV): an under collar drafted on the break line, about 1¼ in from the break
  line to the neck point (N-D) and a 2¼ in turnover (C-K), "in various widths".
- **Sleeve** (Diagram V): two-piece, with about 2 in fullness in the top sleeve's head and 1 in the
  under sleeve's.
- Not drawn: buttons, a breast pocket, a vent.

## How it maps onto the block
Simons' widths include his seams' make-up. We take ½ in a half off each (¼ in at the CB and side
seams; our reading, since he doesn't say), and divide by his own body measure for size 36.

| Feature | Simons (size 36) | Here (option default) |
|---|---|---|
| Chest | 2½ in past half the breast to 32, plus ¾ in (half the stand) to CF: 3¼ in on 18 | `chestEase` 15%: (3¼ − ½) / 18 |
| Waist | Back H to 4 6½ in, forepart 28 to CF 13⅜ in: 19⅞ in on a half waist of 16 | `waistEase` 21% |
| Seat | Back to 11 6⅞ in, forepart 29 to CF 16¼ in: 23⅛ in on a half seat of 19 | `seatEase` 19% |
| Length | 12½ in below the waist (30 − 17½) | `lengthBelowWaist` 122% of waist to seat (the 36 set's is 10.3 in; Simons' seat line is only 5½ in down, so his own isn't used) |
| Front hem | 41 about 1¾ in below the back's hem line at the edge, ¾ in of it the waist's drop (38) | `frontDrop` 10% of waist to seat: the 1 in left |
| Corner | 40-42 rounded about 2 in | `hemCurve` 55% (× 10% of the chest) |
| Stand | 33 is 1½ in past 32; CF taken as its middle, as on the boys' jacket (Simons 1922) | `buttonExtension` 2.1% of the chest: ¾ in |
| Break | 46, 2 in below the chest line, of 8 in to the waist | `breakAt` 25% |
| Buttons | Not drawn | `buttons` 3, from the break to the pockets' level: `buttonBottom` 35% of waist to seat (3⅝ in below the waist at 43) |
| Lapel | About 3 in from the crease at its widest, read from the plate | `lapelWidth` 20% of the neck (his 15 in) |
| Collar | 1¼ in stand and 2¼ in turnover | `collarWidth` 23% of the neck: 3½ in on 15 |
| Pocket height | 44, the mouth's front end, 4¼ in below the waist | `lowerPocketBelow` 41% of waist to seat (10.3 in) |
| Pocket width | 6½ in (44-45) | `lowerPocketWidth` 18% of the chest |
| Pocket place | 44 about 4⅞ in behind CF, read from the plate | `pocketFromCF` 13.5% of the chest |
| Pocket slant | 45 about ⅞ in higher than 44, read from the plate | `pocketSlant` 13% of the mouth's length |
| Cuff | 12½ in round (proportions, size 36) | `cuffEase` 87% over the 36 set's 6.7 in wrist |
| Breast pocket, vent, sleeve vent | None drawn | `breastPockets`, `vent`, `sleeveVent` off |

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **A side panel** (the suit jacket's three-piece body on Bent) takes the place of Simons'
  two-piece body with its forepart running under the arm. The seams are in different places, but
  the widths at the chest, waist and seat are his.
- **The front edge below the waist** runs in toward the corner on the plate (about 1¼ in at the
  hem, 38 to 42); here it runs straight down to the rounded corner.
- **The armhole, shoulder and neck** are Bent's, drafted from the wearer's measurements, not
  Simons' points 15–27. His collar is the suit jacket's turn-down collar at his width, not
  Diagram IV point by point, and his sleeve is FreeSewing's two-part sleeve.
- **Buttons** aren't drawn: three is ours, the conservative style of the time.
- The double-breasted and two-button English coats (Diagrams VI and VIII) are variants (below).
  The dinner jacket, frock coat and dress coat are queued separately (BUILD_QUEUE.md, items 40–42).
- The vent, sleeve vent and breast welt can be turned on (`vent`, `sleeveVent`, `breastPockets`).

## Variants
Both are drafted "based on the explanation in the conservative sack coat", so each is this
design with other options.

| Variant | Simons | Options |
|---|---|---|
| `double`: Double-breasted | Diagram VI, pp. 9–11 (PDF 13–15). "21 to Z is ½ of button stand, 2½ inches": a 2½ in lap; peaked lapels rolling to 10, at the waist; two rows of two buttons, the second about 4¾ in below the waist; a breast welt; the corner 11-12 square | `doubleBreasted`, `doubleExtension` 6.9% of the chest, `lapelStyle: peak`, `buttons` 2, `breakAt` 95%, `buttonBottom` 47%, `hemCurve` 0, `breastPockets` |
| `english`: Two-button English | Diagram VIII, pp. 13–15 (PDF 17–19). The lapel 5 in long from the chest line to 9 (of 7 in to the waist); two buttons, the second about 3½ in below the waist; 3¾ in past half the breast, ¼ in less than Diagram III; the waist taken in ⅞ in a half by the Vees at 13 and 14; a breast welt; the flap's back end about 1½ in lower than its front | `buttons` 2, `breakAt` 70%, `buttonBottom` 33%, `chestEase` 14%, `waistEase` 16%, `breastPockets`, `pocketSlant` −20% |
| `blazer`: Blazer | Not Simons: three patch pockets on his three-button coat. Pocket sizes inspired by Winifred Aldrich, *Metric Pattern Cutting for Children's Wear and Babywear*, 4th ed. (Wiley-Blackwell, 2009), the maintainer's own copy; in copyright, only the proportions are used | `patchPockets`, `breastPockets`, `patchDepth` 20.5%, `breastPatch` 12% of the chest, `lowerPocketBelow` 37%, `pocketFromCF` 8% |

**The school blazer is this variant at a child's size**, not a design of its own: three buttons, a notched
lapel, three patch pockets with rounded corners and two-piece sleeves, for boys and girls. The girls' extra
front dart isn't modelled; the side panel does its shaping. The lower patches stay inside the front, clear
of the side panel's seam, so they come out 13–16% of the chest wide; their
depth is held to 1.3 times their width. `pocketFromCF` is ours. The breast patch is marked on both fronts
(the front is cut 2); cut and sew it on the left only.

**Threadloop (2026-12-24):** "blazer" finds 18 free patterns or more, mostly women's (Mood, La Maison Victor);
whether any is drafted from measurements wasn't checked.

Not carried over: Diagram VI's front darts (13, 14) and Diagram VIII's Vees, whose suppression the side
panel takes; VIII's very narrow shoulder, its high waist (16¾ in waist length) and its sleeve head
½ in higher; VI's front edge slanting in to the hem. Simons' button row spacing on VI isn't settled by
the plate: `buttonRow` 60% of the lap either side of CF is ours.

## Pieces
As the suit jacket: back (CB seam), side panel, front, facing, collar, top and under sleeves, the
lower pockets' flaps and bags, and the lining (back-neck facing, front and back linings, inside
pocket; `lining` and `insidePockets`, on by default).

With `patchPockets`: two lower patches and one breast patch in place of the flaps, welts and bags.

## Construction
Proposed making-up order; Simons gives no making-up sequence:

1. If lower pockets are selected, make their welts, flaps and bags at the P mouths while the fronts are flat. For a blazer, hem the patch pockets' tops, turn their edges and topstitch them at PP instead.
2. If a breast welt pocket is selected, make its welt and bag at P8 before closing the coat body.
3. Sew the centre back and C back-body seams, then join the B front-body seams and A shoulders. Keep the back hem continuous, without a vent.
4. Sew the collar at E to the neckline and gorge. Attach the F facings, turn the lapels and front edges, and press.
5. Join each top and under sleeve along the G front and H back seams without a sleeve vent, then set the sleeves at D into the armholes.
6. Assemble the body and sleeve linings (cut the side body and sleeves again by the green dashed line), with the inside pocket if selected. Attach the lining to the facings and finish the J body and sleeve hems.
7. Work the BH front buttonholes and sew on the buttons for the chosen single- or double-breasted variant.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.

## Collar curve (2026-12-29)

The collar is now the suit jacket's: its neck edge turns `fallCurve` 20 degrees from CB to the gorge, so the outer edge is longer than the seam and lies down, and its front end is `collarEnd` 120% of the lapel's notch edge. Until now it kept the first draft's slight curve and an end two to three times the notch. Checked by its lengths only: not draped or sewn. For its source see [the suit jacket](../suit-jacket/BRIEF.md).
