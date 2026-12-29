# Corset coat

**Source:** N. S. Sheifer, *System of Designing and Grading Ladies', Misses' & Children's Garments* (New York, 1908), corpus `nssheiferssystem00shei`, "Drafting a 17-Piece Corset Coat", text PDF p. 48, plate p. 49; its back is drafted "same as double French-seam coat", text p. 44, plate p. 45. The variant is "Drafting a 22-Piece Corset Coat", text p. 52, plate p. 53. US 1908, public domain.

**Block:** FreeSewing's Breanna, through the [double-dart jacket](../double-dart-jacket/BRIEF.md), which already has six of these pieces a side, a shawl collar, facings, lining and two-piece sleeves. New in `lib/gores.mjs`: three more seams a side. `lib/jacket.mjs` can now take the waist to a set size (`fitWaist`).

**Status:** draft. Not sewn or draped.

**Threadloop (2026-12-28, free patterns):** nothing like it among the first results. "Corset coat" finds corsets and corset tops, and "Edwardian jacket" finds corsets, belts and an apron. The nearest are ordinary princess-seamed ones: [FreeSewing's Carlita](https://threadloop.app/patterns/carlita-coat-by-freesewing), and [Lekala 8003](https://threadloop.app/patterns/8003-jacket-with-pockets-in-princess-seams-by-lekala), a jacket.

## What the source shows
- **Seventeen pieces:** eight a side and a centre back without a seam. Sleeves, collar, facings and lining aren't counted.
- **Three front seams.** E and F run from the shoulder over the bust, "same as double French-seam coat". G leaves the front armhole, passes the bust, and meets H, "in centre, between A and dart".
- **Three side seams**, A, C and D, at a third of the way each from the front of the armhole to the back. A and C take out ¼ in on each side at the waist; D ¼ in toward the front and ½ in toward the back, "so as to make the side gores equal width".
- **Two back seams** from the shoulder. The first starts "about 1½ inches" from the neck. The centre back finishes 1½ in wide at the waist "which is a matter of taste".
- **Below the waist** every seam gives width back: ¾ in on each side of A, B, C and D at the hip line.
- "All these points are subject to measurements of waist and hip. Tape measure should be applied on draft to prove if measurements are correct."
- **Eighteen pieces:** "having a seam in centre of back".
- **Twenty-two pieces:** three seams from each shoulder in place of two, front and back, and a centre back seam. In the back they are about 1 in from the neck, 1¾ in further, and the same again, ¼ in apart at the waist. The front is divided "in 5 parts at the bust line". Of 3 in to take out at the front waist, ¾ goes in the first dart, 1 in the second, ¾ in the third and ½ in the seam from the armhole. "Divide gores same as 17- or 18-piece coat."
- The plate draws the front to a little below the hip, with a lap and a small rounded corner. It draws no collar, sleeve, pocket or button.

## How it maps onto the block

| Feature | Sheifer | Here (option default) |
|---|---|---|
| Waist | Taken in at every seam, then proved with the tape | `waistFit` 12% over the waist (ours). Breanna's waist is drafted loose, and the seams take it in to that on every body |
| E, the first front seam | Shoulder, bust, waist dart | Breanna's bust dart, as a princess seam |
| F, the second | The same | `secondAt`, `secondWaist` 36% of the way to the under-arm seam; `secondSuppression` 25 shares |
| G and H | From the front armhole, past the bust | `goreFrontAt` 22% up the armhole, as drawn; `goreFrontSuppression` 18 shares |
| A, C, D | ½, ½ and ¾ in at the waist | `frontSideSuppression` 10, `goreSideSuppression` 10, `underarmSuppression` 15 shares |
| B, the outer back seam | From two thirds along the shoulder, as drawn | `backSeamAt` 66%, on Breanna's back dart; `backWaistWidth` 15% of the waist |
| The inner back seam | ¼ in from C to E | `goreBackAt` 30%, `goreBackWaist` 36%; `goreBackSuppression` 10 shares |
| Hip | ¾ in out on each edge | Each edge flares by an equal part of what the seat needs |
| Length | To a little below the hip, as drawn | `lengthBelowWaist` 30% |

The shares are parts of whatever the waist needs taken in, so changing one moves shaping from seam to seam. `waistFit` alone sets how closely the coat fits.

## Variants

| Variant | Options |
|---|---|
| `eighteen-piece`: Sheifer's, with a centre back seam | `cbSeam` on, `cbSuppression` 12 shares |
| `twenty-two-piece`: Sheifer's other coat | `moreGores` and `cbSeam` on |
| `long`: to below the knee (ours) | `lengthBelowWaist` 66%, `buttons` 4 |

## Changes and what isn't modelled
- **The gores aren't all one width.** Sheifer evens out the three side gores. Here the two under-arm gores are equal, as are the two beside the front armhole, but the back two follow Breanna's dart and are wider.
- **The centre back is wider** than his 1½ in: about 3 in at the waist on a 31 in waist. `goreBackWaist` narrows it.
- **The collar, sleeves, facings and lining** are the double-dart jacket's. He draws none here.
- **The front corner** is square, not rounded.
- **The third seams of the 22-piece coat** split the middle front and the back gore down the middle; `secondWaist` is moved out, and the back seams in, to give them room. Between the second seam and the armhole, a narrow chest leaves no room for two gores. The front one takes in 60% of the second seam's share (his is ¾ in to 1 in; less here, to keep both gores wide enough on a slim figure), the back one as much as the inner back seam.
- **On small sizes its gores are very narrow**, about 1 cm finished at the shoulder on the slimmest.

## Pieces
Cut 2 of each unless it says otherwise.
- **Front:** 1. Front; 21. Middle front; 4. Side front; 22. Armhole gore.
- **Side:** 20. Front under-arm gore; 23. Back under-arm gore.
- **Back:** 3. Side back; 24. Back gore; 2. Back, cut 1 on the fold (or 2 with `cbSeam`).
- **With `moreGores`:** 26. Outer middle front; 27. Outer back gore; 28. Outer back gore lining.
- **The rest:** 5. Front facing; 7. Top sleeve; 8. Under sleeve; 9. Back-neck facing, cut 1 on the fold.
- **Lining:** 10. Front lining; 11. Back lining, on the fold; 25. Back gore lining; and 21, 4, 22, 20, 23, 3, 7 and 8 again (and 26).

## Lining, sleeve and shoulder settings
These are the fitted jacket's; [its brief](../fitted-jacket/BRIEF.md) explains them.
- `liningEase`, 1% of the chest by default, cuts the lining higher under the arm and a little wider at the sides. The dashed line is carried along the armhole seam and the side seam, so the gores' linings still match each other and the sleeve's.
- `shoulderPad`, 0 by default, makes room for a shoulder pad. `sleeveAngle`, 5° forward by default, moves only the sleeve's marks.

## Construction
Mark every gore with its number and its top as you cut: they look alike.

1. TF and TB: with `moreGores`, first sew the outer middle front (26) to the middle front (21), and the outer back gore (27) to the back gore (24). From here each pair is handled as one piece.
2. PF, SD and GF: for each front, join the front (1), middle front (21), side front (4) and armhole gore (22) in that order. Match the waists first, then ease the curves over the bust. Clip the curves and press each seam open over a ham.
3. GB and PB: join the back (2), back gore (24) and side back (3) on each side.
4. CB: with a centre back seam, sew it.
5. SF, GS and SB: sew the front under-arm gore (20) to the armhole gore, the back under-arm gore (23) to the side back, and the two under-arm gores together at the side. Try the coat on here, before the sleeves, and take any change evenly from several seams.
6. A and D: sew the shoulder seams, matching the seams that meet there as nearly as they fall. Join the shawl collar at the centre back, and sew its neck edge to the back neck. Join the back-neck facing (9) to the front facings at the shoulders.
7. E: sew the facings (5) to the front edges and the collar's outer edge. Trim, turn and press.
8. F, G and C: sew each top sleeve (7) to its under sleeve (8), and set the sleeves in.
9. H and BH: join the lining's pieces (10, 11 and 25, 28 with more gores, and the gores cut again in lining, those under the arm by the green dashed line) as you did the coat's, and sew it to the facings. Hem the coat, sleeves and lining. Work the buttonholes and sew on the buttons.

## Checks
`test/corset-coat.test.mjs`, at every size: every pair of seam edges, the waist as finished against `waistFit`, each gore's width from the bust to the hem, the seams of the lining, each gore's narrowest point above the waist, and the number of pieces: seventeen, eighteen or twenty-two.
