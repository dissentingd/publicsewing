# Three-piece long coat

**Source:** Merz, *Practical Cutting System for Ladies' Jackets and Cloaks* (1911), Diagram XVII,
"Three-Piece Long Coat, Semi-Fitted Front and Back", printed pp. 44–45 (text PDF p. 46, plate PDF p. 47),
`merzspracticalcu00merz`. US 1911, public domain.

**Block:** extends `tailored-jacket` (Breanna, `lib/jacket.mjs`): continuous princess panels from shoulder
or armhole to hem, two-piece sleeve, facings and lining, with its `storm` front closed to the neck.

**Threadloop:** no free three-piece or semi-fitted long coat by those names. "Princess coat" finds a few
coats (Carlita Coat, Cappotto Parigi) among dresses and costumes; nothing says it's drafted from
measurements.

**Status:** draft. Not sewn.

## What the source shows
- **Back:** part of the waist taken out at two positions, the balance of the back's waist surplus
  shared between them, and the back enlarged at the hip line (S).
- **Side:** the hip addition divided into four and added around the side back (S to T, T to 3, either
  side of U).
- **Front:** semi-fitting, the suppression placed by small steps from points 10 and 11, then the front's
  waist surplus and the hip and waist difference.
- **Length:** swept from the collar point for the front and from the back's collar point for the back,
  with the same length carried to each seam.
- "For clients with full side hip" the addition goes in three parts, not four.
- **Plate (p. 47):** long shaped divisions through the waist to the hem, a narrow back, a side section
  and a front. The diagonal and transfer lines are construction lines, not seams.
- **Not given:** finished length, ease, buttons, pockets, collar, lapel or sleeve.

The scan's fractions are poorly printed in this section: the numbers above are only those legible on the
page image.

## How it maps onto the block
Reference size `cisFemaleAdult36`.

| Feature | Merz | Here (option default) |
|---|---|---|
| Length | Not given; the plate's waist to hem is about 1.15 × neck to waist | `lengthBelowWaist` 70% of waist to floor, read from the plate |
| Ease | Local drafting offsets only | `chestEase` 14%, `waistEase` 14%, `seatEase` 8%: ours |
| Front | Closed high, from the plate | `lapelStyle` storm (notch and peak on the menu) |
| Lap | Not given | `buttonExtension` 4.5% of the chest, about 1⅝ in |
| Buttons | Not given | `buttons` 3: ours |
| Front seam | — | `frontSeamClear` 2.8% of the chest, keeping the buttons on the front panel on small waists: ours |
| Pockets | None drawn | Off |

**Variant:** `fuller` (Fuller coat): `seatEase` 12%. Ours.

## Changes and what isn't modelled
- **Sleeve angle** (`sleeveAngle`, 5 forward by default; 2026-12-28): the sleeve set in turned for arms that hang forward or back; only its cap
  marks move. As on the suit jacket, whose brief explains and credits it.
- **The parent's princess panels stand in for Merz's divisions.** Front, side front, side back and back
  approximate his front, side and back; his points can't all be placed on that geometry.
- **The hip additions aren't distributed his way** (in quarters round the side back), and the "full side
  hip" alternative isn't an option.
- **Collar, lap, buttons, lining, facings and sleeve** are ours or the parent's: Diagram XVII gives none.

## Pieces
Front, side front, side back and back (each cut 2), facing, back neck facing, collar, top and under
sleeves, front and back lining.

## Construction
1. If hip pockets are selected as a variant, make their P14 welts and bags before joining the panels.
2. If a breast pocket is selected, make its P12 welt and bag while the front is flat.
3. If a ticket pocket is selected, make its P17 welt and bag before closing the front.
4. Sew the long PF front and PB back panel seams from shoulder or armhole to hem, matching waist notches, then close the B sides.
5. Join the A shoulders; attach the collar at D and the E front facings.
6. Sew each two-piece sleeve's F front and G back seams, set it at C into the armhole, then line the coat (cut the side panels and sleeves again by the green dashed line).
7. Finish the H coat and sleeve hems; work the BH buttonholes and attach buttons. Check the long seams and hem balance in a muslin first.

## Collar and sleeve (2026-12-26)
With lapels, the collar takes the tailored jacket's curve and front end; closed to the neck it's drafted as before. The
tailored sleeve (`sleeveCut`) is optional: see [the tailored jacket's brief](../tailored-jacket/BRIEF.md).

## Fitting the figure (2026-12-27)
`fitStance`, `fitBack` and `fitChest`, all 0 by default, are the tailored-jacket's: see [its brief](../tailored-jacket/BRIEF.md). Not draped or sewn.

## Lining ease (2026-12-28)

`liningEase`, 1% of the chest by default (about 1 cm on an adult), cuts the lining higher under the arm, on the body and the sleeve alike, and a
little wider at the sides, so that it doesn't pull: see [the tailored jacket](../tailored-jacket/BRIEF.md). Pieces cut from both cloth and lining carry a green
dashed line to cut the lining by. The outer cloth doesn't change. Not sewn. The idea is Aldrich's (*Metric Pattern Cutting for Women's Wear*,
2015, in copyright); the drafting is ours.
