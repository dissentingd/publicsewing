# Khaki knickerbockers

**Source:** "Officers' Knickerbockers", in "Bedford Cord Breeches and Khaki Knickerbockers", *The Gentleman's Tailor* (London), October 1914, pp. 242–243, in W. D. F. Vincent, *Cutting and Making British Military Uniforms* (1914), corpus `militaryuniformsbritish-images`, text PDF p. 9, plate p. 10, Diagrams 1 and 2 (not tracked). Published in 1914; Vincent died in 1926. Public domain. This text and the pattern are our own.

**Block:** FreeSewing's Titan, through the [boys' knickers](../boys-knickers/BRIEF.md), and so the suit trousers' fly, pockets, darts and waistband. New in `lib/knee-band.mjs`: the shaped band. The breeches' moved side seam (`lib/trousers.mjs`) can now move less at the knee than at the bottom.

**Status:** draft. Not sewn.

**Threadloop (2026-12-28):** "knickerbockers" finds no free pattern. "breeches" finds two: Corsetra Designs' Women's Land Army Breeches, and FreeSewing's Cornelius cycling breeches, which are drafted from measurements.

## What the source shows
Officers of dismounted units wore these in khaki serge with puttees. The page describes a pair made by Burberrys.

- "These are cut rather fuller than trousers at the knees and thighs, and the thinly lapped sideseam is carried well forward for the buttons to come in line to the front or just off shin-bone."
- "The bottoms are eased into bands", with "ample length from fork to knee". Side pockets, a fly front.
- **Measures:** waist 31 in, seat 37, leg 32 as for trousers, knee "easy, 19", small "tightly, 12½", calf 13½.
- **Length:** the leg runs on so that "the surplus length over the leg from fork to small is about 3 inches".
- **Side seam:** K and L are where it would be at the side; "to meet the need of this style we take off 1 inch at K and 2 inches at L", added to the back.
- **Seat:** "add from 3 to 5 inches for ease and bagginess".
- **Band (Diagram 2):** the top ½ in more than the small, which a ½ in vee at the centre of the back takes out again; 4 in deep; ½ in added past the buttonholes; the calf measure along the bottom to the button line, and 1 in more for a button stand; the button end raised ½ in and the edge drawn hollow. Two buttons only, "there being no buttons on lower part, on account of the puttee tapes being fastened at this part."

## Proportions
The nearest of our size sets, `cisMaleAdult34`, has a 37.6 in seat, a 15 in knee and 20.2 in from knee to floor.

| Feature | Source | Here (option default) |
|---|---|---|
| Seat | 3–5 in over 37 | `seatEase` 11% (4 in) |
| Knee | 19 in | `kneeEase` 27% over a 15 in knee |
| Bottom, before easing | about 16 in: 8 in for the front as drawn, and as much behind | `knickerFullness` 107% of the knee |
| Length below the knee | 3 in to the small and 3 in of surplus | `knickerDrop` 30% of knee to floor |
| Side seam forward | 1 in at the knee, 2 in at the bottom | `seamForward` 13.3% of the knee at the bottom, half that at the knee |
| Side opening | a stand about 3½ in long, as drawn | `openingLength` 22% of the knee |
| Band, top and calf | 12½ in and 13½ in | `bandTop` 84% and `bandCalf` 90% of the knee |
| Past the buttonholes | ½ in | 12 mm at every size |
| Band depth, stand, vee | 4 in, 1 in, ½ in | `bandDepth` 20% of knee to floor; `bandStand` 6.7% and `bandVee` 3.3% of the knee |
| Thigh | "rather fuller than trousers" | `thighFlare` 1.5% of the seat (ours) |

**Measure the leg for the band.** Legs differ more below the knee than any rule can tell. Measure just under the knee, where the leg is narrowest, and round the calf, and set `bandTop` and `bandCalf` to match.

## Variants

| Variant | Options |
|---|---|
| `side-seam`: buttoned at the side | `seamForward` 0 |
| `narrow-band`: a plainer band, one button | `bandDepth` 11%, `bandButtons` 1, `bandCalf` 87%, `knickerDrop` 24% |

## Changes and what isn't modelled
- **The waist** is our trousers': a waistband and zip fly. The source has a high, notched back for braces, a buttoned fly and a waist lining.
- **The back pocket** is off, since the source names only side pockets.
- **The bottom edge** is cut straight. He hollows the back's by ½ in.
- **The band's two long edges** are both square to its ends, so that it sits level when buttoned. He draws only the button end hollow.

## Pieces
1. Front, cut 2. 2. Back, cut 2.
3. Waistband; 4 and 5. Fly shield and facing; 6. Belt loops; 7. Side pocket bags; 8 and 9. Back pocket welt and bag (with `backPocket`).
10. Knee band, cut 4, and 2 in interfacing.
11. Button stand, cut 2; 12. Opening facing, cut 2.

## Construction
1. M and SP: sew the waist darts. Make the side pockets.
2. BP: with a back pocket, make its welt and bag on the back.
3. N: fold each button stand (11) lengthwise and sew it to the back's edge at the side opening, standing out past it. Sew each facing (12) to the front's edge, turn it in and stitch it down.
4. O and I: sew the side seams down to the openings, lapping the front thinly over the back, and stitch the lap. Sew the inseams.
5. Z and X: set the fly, and sew the crotch seam from the fly round to the centre back.
6. W: sew on the waistband (3).
7. V: sew the vee in each band (10), both layers. Interface one layer of each. Right sides together, sew the layers along the lower edge and both ends. Trim, turn and press. Make a left and a right, so that each laps from the front backwards.
8. H: ease each leg into its band, along the marked line, with most of the fullness at the back. The buttonhole end meets the front's edge at the opening, and the button line meets the back's, with the stand running on past it. Turn in the inner layer and stitch it down.
9. K: work the buttonholes and sew on the buttons, in the band's upper half.

## Checks
`test/khaki-knickerbockers.test.mjs`, at every size: the leg seams and openings, the seam's move at the knee and the bottom, the fullness eased into the band, the band's edges, vee, stand and buttons as drawn, and Vincent's own measures at the nearest size.
