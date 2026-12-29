# Bathrobe

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 4th ed. (Blackwell, 2006), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. Drafted from the measurements in `lib/robe.mjs`. Our coat code draws an armhole and a separate sleeve, and the kimono dress's sleeve belongs to a bodice cut off at the waist.

**Status:** draft. Not sewn.

**Threadloop (2026-12-25):** "bathrobe" finds two free patterns, Dress Developer's Bergamot and Fabrics-Store.com's Relaxed Linen Bathrobe. Whether either is drafted from measurements wasn't checked.

## What we took

A robe whose sleeves are cut in one with the body, with a curved underarm and a seam down the centre back. A roll collar in one with the front, square patch pockets and a long belt.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Room | 24% over the chest, at least 12% over the waist and seat (ours) | `chestEase` |
| Sleeve | 45% over the upper arm (ours), sloping down 24 degrees, its end 84% as wide as its top | `bicepsEase`, `sleeveAngle`, `sleeveWidth` |
| Underarm | 6% of the chest below the armpit, or lower if the arm needs it (ours) | `underarmDrop` |
| Sleeve length | 94% of shoulder to wrist (ours) | `sleeveLength` |
| Length | 58% of the way from waist to floor, below the knee (ours) | `robeLength` |
| Wrap | each front 9% of the chest past the centre (ours) | `overlap` |
| Collar | 26% of the neck wide behind; it starts to roll 24% of the way up from the waist | `collarWidth`, `lapelWidth`, `collarStart`, `collarLean` |
| Gusset | none; with `gusset`, a diamond 9% of the chest a side (ours) | `gusset`, `gussetSize`, `gussetOpening` |
| Hem | out by 2.5% of the seat at each side | `hemFlare` |
| Pockets | just over half a front wide, below the belt (ours) | `pockets` |
| Belt | about twice the waist long (ours) | `beltLength`, `beltWidth` |

Values not marked as ours were set with the source as a guide.

## Variants

| Variant | Options |
|---|---|
| `short`: to the top of the thigh, sleeves past the elbow | `robeLength` 32%, `sleeveLength` 60% |

## Changes and what isn't modelled

- **Not a kimono.** The sleeve is of the kind dressmakers call a kimono sleeve, but this is a shaped Western robe. It has shoulder slope, a roll collar and curved underarms, and doesn't follow the traditional garment's construction.
- **One line for back and front** over the shoulder and arm, and one under it, so the two pieces' seams match. A little room is added over the shoulder point, which has no sleeve head to give it.
- **The facing is one long piece.** The source's is in two.
- **No underarm gusset by default.** Ours relies on a wide sleeve; if it pulls when the arm is raised, lower `sleeveAngle` or turn on `gusset` (below).
- **The centre back has a seam,** since body and sleeve together are wider than most cloth folded in half. In very wide cloth, place it on the fold without its allowance.
- **Small children:** a long loose belt is a hazard. Stitch it to the centre back or leave it off.
- **Children's robes and fire:** a loose cotton robe catches fire easily. In the United States, children's sleepwear in sizes 0 to 14, robes included, must pass flammability tests (16 CFR parts 1615 and 1616; [the CPSC's guidance](https://www.cpsc.gov/FAQ/Childrens-Sleepwear)), which untreated cotton typically fails. Use fabric sold as suitable for children's sleepwear, and check the rules where you live. The robe isn't offered at baby sizes.
- **No lining, piping or shaped cuffs.**

## Pieces

Back (cut 2), front (cut 2), front facing with collar (cut 2), patch pocket (cut 2), belt (cut 1, joined where the cloth is too narrow), belt loop (cut 2). With `gusset`, the underarm gusset (7, cut 2).

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces.

1. Turn down and stitch the tops of the pockets (4), press in their other edges and topstitch them to the fronts (2) at P.
2. Sew the CB seam of the back (1). Join the two fronts' collars at J, and the two facings' (3) the same way.
3. Sew the A seams, from the neck over the shoulder to the sleeve's end. Clip the front at the neck point, and sew the collar to the back neck at N.
4. Make the belt loops (6), and lay one at L on each side seam, at the waist. Sew the B seams from the hem up and round the underarm to the sleeve's end in one. Stitch the curve twice and clip it. For the gusset, sew the side and the underarm as two seams instead, each stopping at its notch short of the corner.
5. For the gusset, press a small square of thin fabric or interfacing over each slit's tip, then cut the slits to the tip. Set gusset **7** in along the G dotted lines, one side at a time: its two sharper corners at the slits' tips, the other two at the side seam and the sleeve's seam. Start and stop at each corner; at a tip the slit's allowance narrows to a thread or two.
6. Sew the facing to the fronts and collar at E, from hem to hem round the neck. Turn it in, press, and topstitch if the cloth is thick. Stitch its shoulder and neck edges down over the seams.
7. Turn up the H hems of the robe and the sleeves.
8. Fold the belt (5) lengthwise, stitch it round leaving a gap, turn it out and close the gap.

## Checks

`test/bathrobe.test.mjs`, at every size: the seams between back, front and facing, the waist and seat with the fronts lapped, the sleeve on the arm and past the hand, the underarm's level, the pockets clear of belt, side and hem, the belt long enough to tie, and the gusset, on the default robe and at its largest and smallest: its sides against its slits, and the slits clear of the other seams. All are measured from the drawn pieces.

## Underarm gusset (2026-12-29)

`gusset`, off by default, sets a diamond under each arm. The rounded underarm becomes a corner, and the back and front are each slit from it up toward the shoulder. The robe's sleeve is already wide, so this adds comfort and doesn't make it closer. For a closer sleeve, turn the gusset on, then lower `bicepsEase` or raise `sleeveAngle`.

- **The diamond** has four equal sides, `gussetSize` 9% of the chest each. `gussetOpening`, 120% of that, is its length under the arm. It's cut on the bias. Towelling frays: finish its edges and the slits' before setting it in.
- **Shared** with the kimono dress and kimono jacket (`lib/gusset.mjs`); see [the kimono dress](../kimono-dress/BRIEF.md) for how it works and its source, Pivnick, *How to Design Beautiful Clothes* (1949, public domain).

Not draped or sewn. The idea of a gusset on a robe is from Winifred Aldrich, *Metric Pattern Cutting for Children's Wear and Babywear*, 4th ed. (Wiley-Blackwell, 2009), in copyright: the idea only.
