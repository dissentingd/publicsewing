# Suit trousers

**Source:** inspired by ЕМКО СЭВ, vol. 3, *Base constructions of men's clothing* (Moscow, 1988):
its men's semi-fitted trousers. A private copy, not in the repository. In copyright: only its methods and
proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Titan, fitted at the knee, with the leg from `trouserLeg`
(`lib/trousers.mjs`).

**Status:** draft. Not sewn.

## What we took
Straight, semi-fitted trousers whose waist is shaped by one dart in each back and front, with legs narrowing a
little from the knee to a hem curved at the creases. Our defaults are guided by its proportions; the draft is ours.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Seat ease | `seatEase` 5% of the seat |
| Waist ease | `waistEase` 7% of the waist |
| Knee | `fitKnee` on (fixed: the leg is only drawn this way), `kneeEase` 25%, `legBalance` 55% |
| Hem width | `hemWidth` 93% of the knee's width |
| Hem shape | `hemShaping` 1% of waist to floor |
| Length | `lengthBonus` -4% of waist to floor |
| Back dart | `backDart` 40% of the half seat-waist difference (with ease), at 40% of the back waist, `backDartLength` 56% of waist to seat; taken out of Titan's CB shaping |
| Front dart | `frontDart` 20%, at 55% of the front waist from CF (about the crease), `frontDartLength` 68% of waist to seat; let out at the side seam |
| Waistband | The leg's top edge starts below the waist by the band's own height, `waistbandHeight` 3.75% of waist to floor (about 4 cm), so the band's top is at the waist |
| Crotch | Titan's crotch seam, fitted to the wearer's cross-seam measurement |

## Added here
- **Fly:** a zip fly on the left front, its stitching line `flyWidth` 3.5% of the waist in from
  CF, 1.05 × waist to seat long (stopping short of the fork); a fly facing and a folded fly
  shield cut to its length.
- **Side pockets** (`sidePockets`): in the side seams, from 18% of waist to seat below the waist,
  85% of it long; one bag piece pair per side.
- **Back pocket** (`backPocket`): one jetted pocket per back, 13% of the seat long, centred under
  the dart 40% of waist to seat below the waist.
- **Waistband** in two halves joined at CB (so it can be let out), the left half running past CF
  over the fly shield; **belt loops** (`beltLoops`, 7) cut from one strip.

## Fitting the figure
- **Large thighs** (`fitThigh`, off; 2026-12-27; ours): Titan drafts the leg from the seat and never asks for the thigh. On a man's 38 that leaves 9 cm of room, but only 3 cm if the thigh
  is a tenth larger. With `fitThigh` on, a leg with less than `thighEase` (10% of the thigh) to spare gets what's missing, up to a tenth of the thigh: a quarter at each crotch point
  (no more than 3% of the thigh, since the seat seam grows by about as much), the rest at the side seams, which swell between the seat and the knee and let the seat out by half as much.
  The waist and knee don't move, and the inseams grow alike. The other trousers with a tailored leg have it too, but for the breeches, golf pants, jodhpurs and cycling breeches, flared at the thigh by their own rule, and those whose outseam is one straight line. Off, or if that isn't enough, the pattern tool shows a note when the room is under 5%. The thigh measurement is optional.
**Leg stance** (`legStance`, 0 by default; 2026-12-25), for a wearer who stands with the feet apart or close together, so the leg doesn't
hang on its crease. The hem moves out or in on both pieces, and everything below the crotch slants evenly with it, crease and grain
included. The knee keeps its width and the seams their lengths, so the hem tilts a little, and nothing above the crotch changes.
Sew a muslin to judge it. The amounts are ours; the adjustment is inspired by
Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only. The other
long trousers have it too, but for the overall and sailor pants, whose outseam is one straight line.

## Construction order
Letters are the seam and placement codes on the pattern map; numbers are printed on the pieces. **SS** straight seam pressed open, **TS** topstitch, **HS** hem stitch.

1. Sew the darts **M** in the backs **2** and fronts **1**; press the back darts toward CB, the front darts toward CF.
2. Back pockets at the mouth **BP** on the backs **2**: welt **8** and bags **9**, made as a welt pocket with two jets.
3. Side pockets: sew the bag pieces **7** to the front **1** and back **2** side seams at the mouth **SP**; sew the side seams **O** above and below the mouth, then round the bags. Without side pockets, sew **O** straight through.
4. Sew the inseams **I** of the fronts **1** and backs **2**.
5. Fly: the facing **5** to the left front **1**, the shield **4** to the right; the zip between them; topstitch the fly line **Z** with **TS**; then sew the crotch seam **X** from the fly's end to CB through the fronts **1** and backs **2**.
6. Sew the belt loops **6**; the waistband **3** halves to the waist **W** of the fronts **1** and backs **2**, the CB seam through the band; fold, and finish the ends over the fly.
7. Turn up the hems **H** of the fronts **1** and backs **2** on the curved line with **HS**.

## Changes and what isn't modelled
- **Room for the waistband** (2026-12-27): Titan left its own 3% of waist to floor, rounded to 20, 30 or 40 mm, whatever the band's height. The band stood about 4 to 13 mm
  above the waist, and the rise jumped 10 mm between sizes. The leg now leaves the band's height exactly (`bandRoom`). The fly and dart points end where they did on the body;
  pockets are measured from the band's seam, so they move with it.
- **Turn-ups** (off; `turnUps`, and the variant): Simons, *Drafting Pants and Overalls* (1916), `draftingpantsove00simo`,
  Diagrams F and G, page 26. Below the hem line 2 in for the cuff, 2 in folded under and 1 in of hem, 5 in in all, the sides
  going out ¼ in at the cuff's fold and at the raw edge. `turnUpDepth` 5% of waist to floor, 2 in on about 41 in (our
  reckoning for his 34 waist); the ¼ in is an eighth of the depth, whatever the depth. The hem is straight with them, as his.
- **Geometry from Titan, not ЕМКО's tables.** ЕМКО drafts its own base from its own
  measurements; here its proportions sit on Titan's back and front, so the trousers draft at
  any size, children included.
- **Waist shaping split differently.** Titan takes all of its waist shaping at CB and CF. Here
  the back dart comes out of Titan's CB shaping (straightening the crotch seam above the seat),
  and the front dart is let out at the side seam (the CF stays straight for the fly). ЕМКО's
  shaping at the side seams isn't separately modelled. When the waist is as large as the seat
  (stout figures) the darts come out at 0 width.
- **Outseams trued.** Titan's back and front outseams can differ by a few millimetres; the back's
  waist corner moves up or down to match the front.
- ЕМКО's grading by figure type isn't used; the eases above apply at every size.
