# Eton jacket

**Source:** Simons, *Designing Boys' and Juveniles' Clothing* (The Clothing Designer Co., New York, 1922), corpus
`designingboysjuv00simo`. Diagram 13, "English Eton Coat", pp. 46-49 (PDF pp. 52-55). US 1922, public domain. Inches are Simons', for
age 6: breast 24, waist 24, waist length 10¼.

**Block:** FreeSewing's Bent, through the boys' suit jacket (`extends`, `lib/body3.mjs`). No library changes: its body cut off above
the seat line, lapel, collar, facing and two-piece sleeve do all of it. Drafted from the wearer's measurements, so it fits any size.

**Status:** draft. Not sewn.

**Threadloop:** 2 free results for "eton jacket" (2026-11-03), a sweatshirt and a bodysuit; no free equivalent by name.

## What the source shows
"A boy's English Eton coat ... on the same system as explained in the previous diagrams."
- **Length:** E is 3 in below the waist (D), so the jacket ends just below it.
- **Body:** a back with a centre seam (F, ¾ in in at the waist, on through E), a side body (K, S, P, R), and a forepart (T, U, V): three
  pieces, as the boys' suit jacket.
- **Front:** a lap of 1¼ in past CF (4 to 5), squared down to the hem at 11, 12 and 13.
- **Lapel:** wide, its crease reaching the front edge at 10, on the waist line. The heavy line rising from 10 is the lapel's edge folded
  back over the forepart; the flat pattern's edge is the line from 7 down to 10.
- **Hem:** a shallow curve, lowest at the front corner (12) and at the back (E); the front corner drawn square.
- **Not drawn:** pockets, a vent or buttons. The text ends "shape the neck, lapel and front". No separate sleeve or collar: "the same system".

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Length | 3 in below the waist | `lengthBelowWaist` 48% of waist to seat (3 of the USDA boy C6's 6¼) |
| Lap | 1¼ in on a 24 in breast | `buttonExtension` 5.2% of the chest |
| Break | At 10, on the waist | `breakAt` 100%, chest line to waist |
| Lapel | About 2¼ in at its point (read from the diagram) | `lapelWidth` 20% of the neck, on an 11 in neck |
| Front corner | Square, a little below the hem line | `hemCurve` 0%; `frontDrop` 4% of waist to seat, about ¼ in |
| Pockets | None drawn | `lowerPockets` off; the parent's breast welt is off too |
| Vent | None drawn | Off, as the parent |
| Buttons | None drawn | `buttons` 1, at the break: ours, so it can close. 0 is allowed |
| Ease, sleeve, collar, lining | "The same system" | Inherited from the boys' suit jacket |

## Pieces
Front, back, side body, facing, collar, top and under sleeves; back-neck facing, front and back lining, the inside pocket's welt and bag,
as the boys' suit jacket.

## Construction
Proposed making-up order for this unsewn draft:

1. If lower pockets are selected as a variant, make their P welts and bags; the source draft has no outer pockets.
2. Join the B front-body and C back-body seams, then sew and press the A shoulders.
3. Sew the collar at E to the neckline and join the back-neck facing to the front facings. Sew the F facings to the front and lapel edges, turn and press the lapel crease down to the waist while preserving its roll.
4. Join each top sleeve to its under sleeve at the G front and H back seams and set it at D into the armhole.
5. Make the body and sleeve linings (cut the side body and sleeves again by the green dashed line), including the inside pocket if selected, and attach them to the facings. Finish the J jacket and sleeve hems.
6. If the button option is used, work the BH front buttonhole and sew on its button; the draft also allows no button.

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **The back is cut on the fold,** not with Simons' centre seam, as on the boys' suit jacket with no vent: `lib/body3.mjs` keeps the CB straight
  and takes the waist in at its other seams. The ¾ in at the waist goes there.
- **The hem is nearly level,** without Simons' shallow curve down to the front and back. The front only drops `frontDrop`.
- **The lapel is the family's notched lapel:** Simons' top edge is close to it, and "shape the neck, lapel and front" gives no more.
- **The side body is narrower** than Simons' below the armhole, as on the rest of this family.
- **An inside pocket** comes with the parent's lining. On something this short it's a tight fit, and the source doesn't ask for it.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.

## Collar curve (2026-12-29)

The collar is now the suit jacket's: its neck edge turns `fallCurve` 20 degrees from CB to the gorge, so the outer edge is longer than the seam and lies down, and its front end is `collarEnd` 120% of the lapel's notch edge. Until now it kept the first draft's slight curve and an end two to three times the notch. Checked by its lengths only: not draped or sewn. For its source see [the suit jacket](../suit-jacket/BRIEF.md).
