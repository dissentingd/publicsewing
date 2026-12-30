# Dress shirt

**Source:** W. D. F. Vincent, *The Cutter's Practical Guide to Cutting and Making Shirts,
Undergarments, Collars…* (London, 1890), corpus `vincentmakingshirts18xx` (tracked). "The
System" and "Yoked and Fronted Shirts", Diagrams 1–12, book pp. 4–7 (PDF pp. 8–11); the collar
and cuff, Diagrams 4–5, p. 5; "Various Styles of Collars and Cuffs", p. 23 (PDF p. 27). Public
domain (published 1890, Vincent died 1926). Inches below are Vincent's.

**Block:** FreeSewing's Brian, through the service shirt and the pyjama jacket (`extends:
../service-shirt/spec.yaml`, `lib/coat.mjs`): its button-through body, back yoke, facing and
fitted sleeve. Added for the shirt: a collar on a stand (two `collar` operations, the stand
stored as `coat.collarStand`), a cuffed sleeve with a slit (`sleeve` with `slit`), a `cuff`
piece and the sleeve placket strip (`sleevePlacket`, from `lib/yoke.mjs`).

**Status:** draft. Not sewn.

**Threadloop:** free classic shirts exist (FreeSewing's own Simon is one, drafted from
measurements); this one stays because it is Vincent's proportions on our coat library, and it
gives the catalog its plain everyday shirt.

## What the source shows
- **Yoked back** (Diagram 8): the yoke 3 in deep at CB (pointed there) and 2 in at the scye;
  the back's extra width gathered or pleated into it "just above the blades", 1½ in plain
  either side of the point. The side seam a quarter breast plus 1½–2½ in from CB, hollowed 1 in
  at the waist, 1 in of spring over the seat.
- **Forepart** (Diagram 9): a quarter breast less 1 in, plus 1½–2½ in at the side; 8½ to 33½
  "about 2 inches less" than the back's 9 to 36. Vincent's forepart is a pullover with an
  inserted front (a bib) opening part way down; the queue's classic shirt opens all the way.
- **Bottom:** the side seams left open 3–4 in, the top of each slit finished with a gusset;
  every seam felled.
- **Collar** (p. 5): half neck plus 1 in long; "1¼ deep at back and 1 inch deep at front". The
  p. 23 models: the stand-up styles (Diagrams 1, 3) and the stand-and-fall styles (4, 10–12),
  the fall about 2–2½ in deep at the back.
- **Cuff** (Diagram 4, p. 5): half the cuff desired plus 1 in long (each half), the depth
  desired plus 1 in; p. 23 shows 11 × 5 and 9½ × 4 barrel and link cuffs. "The slit of the
  sleeve should be faced so as to take buttons"; the sleeve's fullness at the hand pleated or
  gathered into the cuff.

## How it maps onto the block
| Feature | Vincent | Here (option default) |
|---|---|---|
| Ease | About 4 in over the chest | `chestEase` 11%, the service shirt's |
| Length | To the thigh; front 2 in shorter | `lengthBelowWaist` 130% of waist to seat, front and back level; `hemCurve` 100% of the stand (the corner rounded) |
| Front | Inserted front, ¾ in stand, 3 holes | Button-through: `buttonExtension` 2.6% of the chest (1 in at 38), `buttons` 7 |
| Back | Yoke 2 in at the scye, 3 in at CB (pointed) | The service shirt's straight yoke, `yokeDepth` 30% of CB neck to the chest line |
| Collar stand | 1¼ in at the back, 1 in at the front | `standHeight` 8.6% of the neck (1¼/14½), front edge to front edge, an even curve up to the front (`standCurve` 6°) so that it leans in to the neck (ours; Vincent gives only the depths). Buttoned, its top edge keeps over 1 cm of room round the neck; more curve would use that up |
| Collar (fall) | 2–2½ in at the back, points | `collarWidth` 15.5% of the neck (2¼/14½), sewn to the stand's top from CB to CF, `collarPoint` 6% of the neck past the stand's end. Curved the other way (`fallCurve` 18°, ours), so its outer edge is longer than its seam and lies over the stand. Curving the two apart is inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the idea only |
| Cuff | Half cuff + 1 in; depth + 1 in | `cuffFit` 30% over the wrist, `cuffDepth` 36% of the wrist (2½ in on 7), `cuffLap` 15% (1 in), one button |
| Sleeve | Slit faced to take buttons; fullness pleated in | `sleeveSlit` 90% of the wrist up from the hem, in the middle of the sleeve's back half, bound by a continuous placket; the hem (`cuffEase` 75% over the wrist) pleated into the cuff |
| Pocket | (the coat shirt's out-breast pocket) | One plain breast pocket, left front, `pocketShape` square |

## Variants
`grandad`: Grandad shirt (`neckFinish: band`, `standHeight` 7% of the neck, about 2.7 cm on 38). The collar
stand on its own, without the fall. It keeps the stand's curve in to the neck, and its front corner is
rounded, after the usual standing collar draft. The
shirt still opens all the way down; a pullover with a half placket would be another garment.

**Threadloop (2026-12-24):** "grandad collar shirt" finds no free pattern.

`front-band`: Front band (`shirtBand`; 2026-12-29). The separate band the shirt already offered as a setting, named as a variant.

## A looser shoulder
`looseArmhole` and `droppedShoulder`, both 0 by default (2026-12-29), are the [chore coat](../chore-coat/BRIEF.md)'s: a lower armhole with the
sides moved out in step, and the shoulder seam carried on over the arm, with a wider, flatter-capped sleeve that still ends where it did. They're
inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method and proportions only. The yoke keeps its
depth, unless a shallow one would end above the longer shoulder's tip: then it comes down to meet the armhole. The pocket stays where it was.
The `dropped-shoulder` variant uses 15% and 8%. Not draped or sewn: judge the amount on a muslin.

## Changes and what isn't modelled
- **Front band** (`shirtBand`, off; 2026-12-26): a separate strip down the buttonhole front in place of its facing, `shirtBandWidth` 3.6% of the
  chest wide (about 36 mm on a man's 38). CF runs down its middle, so the button stand becomes half its width. The width and the way it's sewn are ours; the idea of an
  applied strap set out from a fixed centre front is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only.
- **Button-through, not fronted.** Vincent's yoked shirt is a pullover with an inserted front;
  the classic shirt opens all the way down.
- **The yoke is straight**, not pointed at CB, and **the back isn't gathered into it**: the
  service shirt's back is cut at the yoke as it is. The gathers above the blades would need a
  fullness option on `lib/panels.mjs`.
- **No side slits or gussets**, and front and back hems are level.
- **The stand's depth is constant** (1¼ in), not 1 in at the front.
- **The pocket mark is on both fronts** (the front is cut 2); the pocket is cut once, for the
  left.

**Corrected 2026-12-27:** earlier versions made the sleeve too long, because the cuff's depth wasn't taken off it. The sleeve and cuff together are now about 3% longer than the arm. If you have an older pattern, draft it again or shorten the sleeve by the cuff's finished depth.

## Pieces
Front (cut 2), back yoke and back body (on the fold), facing (cut 2), collar stand and collar
(on the fold, cut 2 each, interfaced), sleeve (cut 2), cuff (cut 2, interfaced), sleeve
placket (cut 2), breast pocket (cut 1). With `shirtBand`: the facing cut 1, for the button side, and the front band (cut 1, interfaced).

## Construction
1. Attach the left breast pocket at P7.
2. Sew the Y back yoke seam; join the A shoulders. Finish the E front edge with its facings. With a front band, face only the button side; on the other front sew the band at E, its right side to the shirt's wrong side,
   turn it out over the front, press in its long edge and topstitch both sides.
3. Collar: make the fall, sew it between the two stand pieces, then attach the stand at D to the neckline. For a band collar, sew the two stand pieces together
   along the top and front ends, turn, and attach at D.
4. Sleeves: bind each slit with the placket strip; set the sleeves at C; close the F underarm and B side seams in
   one, felled.
5. Pleat each sleeve's hem into its cuff, the cuff lapping past the opening.
6. Finish the H shirt hem; work BH buttonholes on the wearer's left front (men's; right for women's), down the band if there is one, and the cuffs, buttons opposite.

## Checks
`test/dress-shirt.test.mjs`: the coat checks at every size, plus the stand against the neckline, the
fall against the stand's top edge, and the sleeve's hem against the cuff.
