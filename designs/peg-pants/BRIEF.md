# Peg-top pants

**Source:** Simons, *Drafting Pants and Overalls* (The Clothing Designer Co., New York, 1916),
corpus `draftingpantsove00simo` (tracked). "Full Peg Pants", Diagram VIII, pp. 14–15 (PDF pp.
18–19). US 1916, public domain. Inches below are Simons', for a 34 waist, 40 seat, 22 knee, 16
bottom, 9 rise.

**Block:** FreeSewing's Titan, through ЕМКО's trousers (`extends: ../suit-trousers/spec.yaml`,
`lib/trousers.mjs`): their legs, back dart, zip fly, side and back pockets, waistband and loops.
Added for these: front pleats on `trouserLeg` (`pleats`, `pleatSpacing`).

**Status:** draft. Not sewn.

## What the source shows
"For full peg trousers… the inseam construction line is squared straight down from point J on
the seat line. This gives you the extra length on the outside seam that is required."
- **Waist:** the forepart's waist ½ the waist (L–N), but the back's and forepart's together are
  ½ the seat plus 2¼ in (22¼ for a 34 waist), so 5¼ in more than the half waist goes into the
  front as fullness (pleats) over the hips.
- **Leg:** the knee 22 (C to V, ½ each side), the bottom 16 (P to U); the outseam N–R–V–U swept
  out over the hip and in to the bottom; the inseam straight down from the seat.
- **Back:** the seat 3–S–9 as the regular pants; ⅜ in added at the knee and bottom.
- Simons' regular peg pants (Diagram VII, young men's) are the same idea, less full: knee 19,
  bottom 15.

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Hip fullness | 5¼ in over the half waist, in the front | `frontDart` 100% of half the seat less half the waist, laid as `pleats` 2, `pleatSpacing` 3% of the seat apart; the outseam curves out above the seat to take it |
| Knee | 22 | `kneeEase` 37.5% (the trousers' 25%) |
| Bottom | 16 on a 22 knee | `hemWidth` 73% of the knee |
| Seat | As the regular pants | `seatEase` 8% |
| Back | Regular | The trousers' back dart |

## Changes and what isn't modelled
- **Large thighs** (`fitThigh`, off; 2026-12-27): room at the top of the leg for a thigh large beside the seat, only as much as is missing, with a note in the pattern tool when the leg looks tight. As on the suit
  trousers, whose brief explains it.
- **Leg stance** (`legStance`, 0 by default; 2026-12-25): the hem moved out or in for feet set apart or close together, the leg slanted
  from the crotch with it. As on the suit trousers, whose brief explains and credits it.
- **Turn-ups** (off; `turnUps`, and the variant): Simons, *Drafting Pants and Overalls* (1916), `draftingpantsove00simo`,
  Diagrams F and G, p. 26. Below the hem line 2 in for the cuff, 2 in folded under and 1 in of hem, 5 in in all, the sides
  going out ¼ in at the cuff's fold and at the raw edge. `turnUpDepth` 5% of waist to floor, 2 in on about 41 in (our
  reckoning for his 34 waist); the ¼ in is an eighth of the depth, whatever the depth. The hem is straight with them, as his.
- **The fullness is laid in pleats**, two each side, folded toward the side seam; Simons leaves the
  finish (pleats or gathers) to the maker.
- **The inseam isn't squared straight down from the seat**; it's Titan's.
- **No turn-ups**; Simons' cuff bottoms (Diagrams F, G) aren't built.

## Pieces
As the trousers: front, back, waistband, fly shield and facing, belt loops, pocket pieces.

## Construction
Proposed making-up order for this unsewn draft:

1. Fold and baste the front pleats at the waist; sew the M back darts. Make any BP back welt and SP side pockets, closing their bags.
2. Sew the O outseams and I inseams. Attach the fly facing and shield at Z, fit the closure, then sew the X crotch seam from the fly to centre back.
3. Make the belt loops and attach the W waistband over the basted pleats. Finish its ends over the fly.
4. Turn up and secure the H leg hems.
