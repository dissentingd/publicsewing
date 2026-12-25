# Jersey pyjamas

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Children's Wear and Babywear*, 4th ed. (Wiley-Blackwell, 2009), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Bibi for the top. The trousers are the one-piece leg of `lib/knit-leg.mjs`, drawn to the whole knee and ankle (`whole`) and cut off above the knee for a short pair. New for the top: `neckOverHead`, which deepens the front neck only as far as the wearer's head needs.

**Status:** draft. Not sewn.

**Threadloop (2026-12-25):** "pajamas" finds 16 free patterns, among them Petite Stitchery's Baby and Kids Snuggle Pajamas and Ellie and Mac's Grow With Me Pajama. Whether any is drafted from measurements wasn't checked.

## Children's nightwear and fire

**These pyjamas are loose, so choose the fabric with care for a child.** Loose cotton nightwear catches fire easily.

- In the United States, children's sleepwear in sizes 0 to 14, pyjamas and robes included, must pass flammability tests unless it's an infant garment (9 months and under) or meets set limits for a tight fit (16 CFR parts 1615 and 1616). This pattern isn't drafted to those limits, at any setting. The Consumer Product Safety Commission says that untreated 100% cotton, silk, rayon and modal typically fail the tests ([its guidance](https://www.cpsc.gov/FAQ/Childrens-Sleepwear)).
- Buy fabric sold as suitable for children's sleepwear, and follow its washing instructions, which can matter to how it resists fire.
- Other countries have their own rules. Anyone selling the finished pyjamas needs to check the ones that apply.
- Keep children in any nightwear away from open fires, heaters and stoves.

They aren't offered at baby sizes.

## What we took

An easy T-shirt shape with a rib neckband and cuffs, worn with pull-on trousers cut in one piece a leg. A summer pair is the same with short sleeves and legs.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Top | 14% over the chest, 12% over the hips, straight-sided (ours) | `chestEase`, `hipsEase`, `lengthBonus` |
| Sleeve | to the wrist, 20% over the upper arm (ours), with a rib cuff | `sleeveLength`, `bicepsEase`, `useCuffRibbing` |
| Neck | set out 28% along the shoulder, and deepened until it stretches no more than 28% over the head (ours) | `necklineWidth`, `necklineDepth`, `neckStretch` |
| Neckband | 5% of the neck high, cut 12% shorter than the neckline (ours) | `bandHeight`, `bandStretch` |
| Trousers | 14% over the seat, 30% round the knee, 38% round the ankle or enough for the heel (ours) | `seatEase`, `kneeEase`, `leggingAnkleEase` |
| Trouser waist | 12% over the waist before the elastic, or enough to pass the seat (ours) | `waistEase`, `leggingCasingDepth` |
| Trouser length | 98% of waist to floor (ours) | `legLength`, `hemDepth` |

## Variants

| Variant | Options |
|---|---|
| `short`: short sleeves and legs, hemmed | `sleeveLength` 24%, `useCuffRibbing` off, `legLength` 46% |

## Changes and what isn't modelled

- **A child's head is large for the neck.** At the smallest sizes a neckline that suits an adult would have to stretch by half. The front is made deeper instead, and only on those who need it.
- **The trousers' legs have plain hems,** not rib cuffs.
- **No flared version.** The source has one, with the top and trousers spread at the hem, and a buttoned fleece jacket.
- **No opening, pockets or drawstring.** Don't add a drawstring to a child's pair.

## Pieces

Front and back (on the fold), sleeve (cut 2), neckband (cut 1, rib), cuff (cut 2, rib), trouser leg (cut 2). The short pair has no cuffs. Elastic for the waist: cut it to fit comfortably, about a tenth shorter than the waist.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam codes on the pattern; numbers are the pieces. Use a stretch stitch throughout.

1. Join the front (1) and back (2) at the A shoulders, with tape or clear elastic in the seams. Join the neckband (4) into a ring, fold it lengthwise, and sew it to the neckline at N, stretched evenly between its notches.
2. Sew the sleeves (3) into the armholes at C while the sides are open. Then sew each B side and sleeve seam in one.
3. Join each rib cuff (5) into a ring, fold it, and sew it to the sleeve's end at R, stretched to fit. On short sleeves, hem them instead.
4. Turn up and stitch the top's hem.
5. Sew the I inseam of each trouser leg (6). Put one leg inside the other, right sides together, and sew the X crotch seam from front to back.
6. Fold the waist over at the marked line and stitch the E casing, leaving a gap. Thread the elastic, join its ends and close the gap.
7. Turn up the trouser hems on the marked lines and stitch them, as the top's at H.

## Checks

`test/jersey-pyjamas.test.mjs`: the shared knit checks at every size, plus the drawn neckline and its band over the head, the trouser leg against the knee, ankle, heel, thigh and seat, the waist passing the seat, and the inseams.
