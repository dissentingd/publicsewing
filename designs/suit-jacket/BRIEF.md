# Suit jacket

**Source:** ЕМКО СЭВ, vol. 3, *Base constructions of men's clothing* (Moscow, 1988), corpus
`emko` (a private copy, not in the repository). §1, the men's semi-fitted jacket: the model and
its description on p. 5 (Fig. 1), base construction Table 1.2 (pp. 6–12) with Figs. 2–3, model
construction Table 1.3 with Figs. 4–5. Still in copyright: only its proportions and construction
are used here, as design references, in our own words; no text or figure is reproduced. Lengths
below are the book's centimetres, for its 176-100-88 figure. The archived pipeline's reading is
`archive/recipes/emko/jacket.yaml`, `jacket_imk.yaml` and
`archive/data/emko/jacket_176-100-88.yaml`.

**Block:** FreeSewing's Bent, with the three-piece body from `lib/body3.mjs` (as the topcoat,
which this design extends), the notched lapel from `lib/coat.mjs` and a two-piece sleeve
from `lib/two-part-sleeve.mjs`: a tailored cut of our own, or Bent's.

**Status:** draft. Not sewn.

## What the source shows
- **Model (p. 5):** single-breasted, semi-fitted, lined, two buttons; a notched lapel with a
  turn-down collar on a separate stand; straight flap pockets and a breast welt; a CB seam with a
  vent; two-piece sleeves with two buttons on a closed sleeve vent; inside breast pockets.
- **Ease:** half the chest is 60.15 across, about 15% over the chest.
- **Waist shaping:** 8.65 per half, between CB (0.4), the back–side-panel seam, the
  side-panel–front seam, and a dart in the front.
- **Darts:** a chest dart running down into the flap pocket, and a belly dart from the side seam
  along the pocket's mouth (the pocket cut 87° to the vertical: almost level).
- **Length:** 77.35 from the nape, 29.55 below the waist.
- **Sleeve:** two pieces, the vent 8.0 long.

## How it maps onto the block
| Feature | ЕМКО (176-100-88) | Here (option default) |
|---|---|---|
| Chest ease | about 15% | `chestEase` 15% |
| Waist | 8.65 per half | `waistEase` 17%, taken in at the two body seams (`backShare` 55% at the back seam) |
| Length | 29.55 below the waist | `lengthBelowWaist` 154% of waist to seat |
| Buttons | Two | `buttons` 2, from the waist down 45% of waist to seat; `buttonExtension` 2% of chest |
| Lapel | Notched, turning at the top button | `lapelWidth` 22% of neck from the crease, the gorge `gorgeAt` 55% along the front neck |
| Collar | Turn-down, on a separate stand | A turn-down collar, `collarWidth` 19% of neck, cut in one |
| Front corners | Rounded | `hemCurve` 70%: a radius of 7% of chest |
| Lower pockets | Straight, with flaps | Level welts 58% of the front's chest width, 45% of waist to seat below the waist; `pocketFlaps` on, the flap 32% of the mouth deep |
| Breast pocket | A welt | `breastPockets` on |
| Vent | At CB | `vent` on, `ventLength` 110% of waist to seat |
| Sleeve | Two pieces, a closed vent 8.0 long with two buttons | `sleeveCut` tailored (ours, below) or simple (Bent's); `sleeveVent` on: the back seam's last `sleeveVentLength` 47% of the wrist (8.0 on a wrist of about 17) extended `sleeveVentWidth` 18% of the wrist on both sleeves, its top cut at 45°; `sleeveButtons` 2 on the top sleeve |
| Sleeve length | Not read | `sleeveLengthBonus` 0: the middle of the tailored hem at the wrist (ours; 3% past it until 2026-12-24) |
| Lining | Lined, inside breast pockets | The topcoat's: `lining` on (back-neck facing, front, side panel, back and sleeve linings), `insidePockets` on |

## Construction order
1. If lower pockets are selected, make their P flaps, jets and bags while the fronts are flat.
2. If a breast pocket is selected, make its P8 welt and bag before closing the coat body.
3. Close CB and finish the vent, then join the C back-body and B front-body seams.
4. Sew the A shoulder seams.
5. Attach the collar at E to the gorges and back neck; sew the F facings and under collar, then turn the lapels and front edges.
6. Sew the G front and H back sleeve seams and vents, then set the sleeves at D into the armholes, matching the crown to the shoulder seam and the single, double and underarm marks; ease or shrink the fullness between the single and double marks.
7. Make and attach the lining cut from the body pieces; finish the J body and sleeve hems.
8. Work the BH front buttonholes and attach buttons, including the sleeve buttons on the vents.

## Changes and what isn't modelled
- **Geometry from Bent, not ЕМКО's tables**, so the jacket drafts at any size.
- **No chest or belly dart.** The three-piece body's two seams take the waist shaping; ЕМКО's
  darts into the pocket mouth aren't modelled (as on the topcoat).
- **The collar is cut in one**, not on a separate stand.
- **The lining pieces are ours**, as the topcoat's (2026-11-01): a back-neck facing, front, side
  panel, back and sleeve linings, and an inside breast welt (`insidePockets`) in the front
  lining at the chest line. ЕМКО's inside pockets aren't dimensioned; the opening is half the
  front's width at the chest.
- **The tailored sleeve isn't ЕМКО's** (2026-12-24); see "What we took" below. The under sleeve's cap is
  the armhole's own lower part, widened if the arm needs it. `tailoredCapEase` 6% of the armhole is
  shrunk in over the crown between the two cap marks; below them the cap and armhole are the same
  length. It suits wool, which shrinks; choose simple for cotton or linen. Draped with the arms held
  out only, not with them hanging.
- **The sleeve vent's lap is ours** (2026-11-01): ЕМКО gives the vent's length, not its lap;
  `sleeveVentWidth` 18% of the wrist (about 3 cm).

## What we took
The tailored sleeve is inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 4th ed.
(Blackwell, 2006), the maintainer's own copy; in copyright and not in the repository. From it come the idea
of an under sleeve that follows the armhole with the ease kept over the crown, and roughly how far the
inner seam sits from the fold and how much it hollows at the elbow. The curves, the way each length is
solved and the other proportions are our own.
