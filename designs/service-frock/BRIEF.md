# Service frock

**Source:** "Hints on Making Officers' Service Frock", *The Gentleman's Tailor* (London), October 1914, pp. 244–245, in W. D. F. Vincent, *Cutting and Making British Military Uniforms* (1914), corpus `militaryuniformsbritish-images`, text PDF p. 11, plate p. 12 (not tracked). Published in 1914; Vincent died in 1926. Public domain. This text and the pattern are our own.

**Block:** FreeSewing's Bent, through the [suit jacket](../suit-jacket/BRIEF.md): its back with a vent, side body, lapel, collar, two-piece sleeves and lining. New in `lib/service-front.mjs`: a front cut through at the waist, its lining cut to match, a bellows pocket and a three-pointed flap.

**Status:** draft. Not sewn.

**Threadloop (2026-12-28):** "military jacket" finds 7 free patterns, among them DRCOS's Military jacket and sisterMAG's Brown Military Blouse; "service dress tunic" finds nothing like it. Whether any is drafted from measurements wasn't checked.

## What the source shows
The article is about making the jacket up, not drafting it, so it gives sizes for the details and none for the body.

- **Forepart (Diagram 1):** cut across at the waist, "with two waist cuts (A) sewn up; the waist-seam of skirt is cut hollow, and this gives considerable spring to skirt at side and bottom." The cuts give "breast room under the top patches".
- **Breast patch (Diagrams 2, 5):** 6½ in broad and 7¼ in deep, "a 2¼in. box-pleat through its centre", under "a three-pointed flap, the centre point coming in the centre of the box-pleat".
- **Skirt patch (Diagrams 3, 5):** "about 9¼ inches wide at top, 1¼in. wider at bottom, and about 10½ inches deep", with "about 2½ inches" more round it to make the bellows. A bold square flap buttons to it.
- **Front (Diagram 5):** a turned-back lapel; "the coats are rather high buttoning". The number of buttons isn't given.
- **Back (Diagram 7):** "just an ordinary Lounge back", with plenty of width under the vent.
- **Sleeve (Diagram 8):** a pointed "slash", 6½ in long, 2½ in wide at the bottom and 3 in at the top, sewn in with the forearm seam and buttoned.
- **Shoulder straps (Diagram 9):** made up separately, pointed, and "held with a button" at the collar end.
- **Lining (Diagram 6):** cut at the waist like the outside.

## Proportions
Our inches are taken against a 38 in chest, which the article doesn't state.

| Feature | Source | Here (option default) |
|---|---|---|
| Fit | none given | `chestEase` 17%, `waistEase` 16%, `seatEase` 13% (ours) |
| Length | none given; the skirt a little longer than the body from armhole to waist in Diagram 5 | `lengthBelowWaist` 160% of waist to seat (ours) |
| Waist darts | two, their size not given | `waistDart` 3.4% of the chest for both, `dartHeight` 42% of waist to chest line (ours) |
| Skirt's spring | "considerable" | `skirtSpring` 6° (ours) |
| Buttons | "rather high buttoning" | `buttons` 4, `breakAt` 24% above the chest line (ours) |
| Breast patch | 6½ × 7¼ in, pleat 2¼ in | `patchWidth` 17% and `patchDepth` 19% of the chest, `patchPleat` 34% |
| Skirt patch | 9¼ × 10½ in, 1¼ in wider below | `hipWidth` 24% and `hipDepth` 27% of the chest |
| Bellows | 2½ in | `bellows` 6.5% of the chest |
| Cuff flap | 6½ in long, 2½ and 3 in wide | 92%, 35% and 43% of the wrist (`cuffFlaps`) |

**The cut front.** The front is drafted whole, as the suit jacket's. Above the waist it is turned about a point on the armhole until there is cloth for the darts. Below, the part of the skirt nearer the side is turned about the waist, which hollows its top edge and opens its hem. Neither turn changes the length of the body seam or the armhole. The darts take exactly what is left over once the skirt is sewn on, so the finished waist is the suit jacket's at this ease.

**The pockets** are made narrower where the front is. On most figures the skirt pocket comes out narrower than the source's, since ours stops at the front body seam, and the source's front runs right round to the side.

## Variants

| Variant | Options |
|---|---|
| `plain-cuffs` | `cuffFlaps` and `shoulderStraps` off |
| `long`: a longer, wider skirt | `lengthBelowWaist` 210%, `skirtSpring` 9°, `ventLength` 160% |

## Changes and what isn't modelled
- **A side body.** The source has a two-piece body, with a seam only at the side. Ours has the suit jacket's side panel, and the waist seam stops at it.
- **No badges or braid.** It's a jacket shape, not a uniform to be passed off as one.
- **No pleat in the skirt lining,** which the source suggests. Ours springs as the skirt does.
- **Figure settings, sleeve angle, shoulder pads and lining ease** are the suit jacket's, whose brief explains them.

## Pieces
1. Front body, cut 2.
2. Back, cut 2, and 3. Side body, cut 2, and again in lining.
4. Top sleeve and 5. Under sleeve, cut 2 each, and again in lining.
6. Collar; 7. Facing, cut 2; 13. Back neck facing (with `lining`).
14. Front body lining and 21. Front skirt lining, cut 2 each; 15. Back lining; 16, 17. Inside pocket welt and bag.
20. Front skirt, cut 2.
22. Breast pocket, cut 2; 23. Breast flap, cut 2, and 2 in lining.
24. Skirt pocket, cut 2; 25. Skirt flap, cut 2, and 2 in lining.
26. Cuff flap, cut 4. 27. Shoulder strap, cut 4.

## Construction
1. V: sew the two darts above each front body's (1) waist seam, and press them toward the front.
2. Q: on each breast pocket (22), bring the two outer pleat lines together behind, stitch for a short way at the top and bottom, and press the pleat flat over the seam. Hem the top, turn in the edges and stitch the pocket at Q, over the points of the darts. Make the flap (23) and sew it on above.
3. R: on each skirt pocket (24), close the cut-out corners. Fold the extra cloth under along the marked lines, so that the finished pocket lies on top, and stitch the folded cloth's outer edge to the front skirt (20) at R. Catch the corners at the mouth. Make the flap (25) and sew it on above. Button both flaps to their pockets.
4. W: sew each front skirt to its front body along the waist, stretching the hollowed edge to fit, and matching the ends.
5. C and B: close the centre back and finish the vent. Sew the back (2) to the side bodies (3), and the side bodies to the fronts, waist seam and all.
6. A: sew the shoulders. Make the shoulder straps (27), lay them on the shoulders with their square ends at the armholes, and baste them there.
7. E and F: sew the collar (6) to the gorges and back neck, with the back neck facing (13) inside. Sew the facings (7) down the front edges, over the waist seam. Turn the lapels and the edges.
8. K, G, H and D: make the cuff flaps (26). Lay one on each top sleeve (4), its straight edge in the front seam at the hem. Sew the top sleeves to the under sleeves (5), and set the sleeves in.
9. W and J: sew the skirt linings (21) to the front body linings (14) at the waist, with the inside pocket (16, 17) made first. Join the rest of the lining (15, and the side bodies and sleeves cut by the green dashed line), put it in, and hem the jacket and sleeves.
10. BH: work the buttonholes down the front. Sew on the buttons: the front, the four pockets, the straps by the collar and three on each cuff flap, through the sleeve.
