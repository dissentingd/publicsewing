# Peasant blouse

**Source:** inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010), the
maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text
and the pattern are our own.

**Block:** FreeSewing's Brian, with FreeSewing's fitted sleeve, cut on our own raglan line (`lib/raglan.mjs`) and then
widened for the gathers (`lib/gathered-raglan.mjs`). Drafted from the wearer's measurements, so it fits any size,
children's included.

**Threadloop (2026-12-26):** 12 free patterns for "peasant blouse" and "peasant top" (HappiestCamper, La Maison Victor,
Mood Sewciety, Blank Slate Patterns and others). None is listed as made to measure, and the listings don't say any is openly licensed.
None was used.

**Status:** draft. Not sewn or draped.

## What we took

The idea: a loose blouse cut with raglan sleeves, its shoulder shaping and extra width gathered together into a scooped
neck, and casings at the neck and sleeve hems for elastic or a tie. Blouses like it belong to the folk dress of many
countries; this is a plain modern one, not a copy of any of them.

## How it maps onto the block

| Feature | Here (option default) |
|---|---|
| Body ease | `chestEase` and `seatEase` 8%; the gathers add the rest |
| Neck width | Each neck point 11% of the neck out along the shoulder, `neckWiden` (about 4 cm on a women's 36) |
| Neck depth | `frontNeckDepth` 14% of the neck point to the front waist, `backNeckDepth` 6% of it at the back |
| Raglan seam | From the armhole to the neck, meeting it 35% of the way round the half neck at the front, 40% at the back |
| Gathers | At the folds, `frontGather` 8% and `backGather` 5% of the chest on each half; down each sleeve, `sleeveGather` 40% of the upper arm |
| Sleeve | One piece, neck to hem; the shoulder dart isn't sewn but gathered in. `gatheredSleeveLength` 104% of shoulder to wrist, `gatheredSleeveFlare` 6% of the upper arm a side |
| Neck finish | `neckFinish`: elastic, or a drawstring out through two eyelets at the front |
| Drawn-up neck | `neckHold` 75% of the neck as it would lie without gathers |
| Length | `lengthBelowWaist` 80% of waist to seat |

On a women's 36 the neck is 126 cm round as cut and draws up to 46 cm.

## Variants
- **Short puffed sleeves:** to just above the elbow, with fuller sleeves (`sleeveGather` 60%).
- **Drawstring neck:** a folded fabric cord in place of the neck elastic.

## Draped (2026-12-26)
Several 3D drapes on a women's 36, in light cotton, with a firm band the length of the relaxed elastic standing in for it. The
gathers fall in soft, even folds at the front and back. With the neck held to 88% it moved 3 cm to one side and dropped
there when the arms came down; at 75% it sits level just outside the base of the neck, so that is now the default. The wrist
gathers and the elastic's stretch were not simulated.
Not settled: with the arms down the drapes showed high pressure on the sleeves, probably from how the arms were lowered. Check the
sleeves on the first muslin.

## Changes and what isn't modelled
- **It always goes over the head.** There's no opening, so if the gathers chosen would leave the neck under 1.1 times the head,
  the sleeves are widened until it isn't. The elastic is never cut shorter than 70% of the head.
- **Brian has no bust dart.** The gathers and ease give the room; on a full bust the front hem may ride up.
- **The neck casing is a bias strip**, drawn in one length. Join shorter bias strips to make it.
- **Elastic lengths are a starting point.** Try each round the wearer before cutting.
- **Small children:** a drawstring at the neck is a strangling hazard, and children's clothing rules in many countries
  forbid it. Use the elastic for them.

## Pieces
1. Front, on the fold.
2. Back, on the fold.
3. Sleeve, cut two.
4. Neck casing, one bias strip.
5. Neck elastic.
6. Sleeve elastic, cut two.
7. Drawstring, in place of 5 with `neckFinish: drawstring`.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. For a drawstring, reinforce and make the two eyelets in the front (1).
2. A and R: sew the sleeves (3) to the front (1), the edge with one notch, then to the back (2), the edge with two.
3. N: join the casing strip (4) into a ring. Sew it round the neck, right sides together, turn it inside and stitch its lower edge down, leaving a gap for the elastic. For a drawstring leave no gap.
4. B: sew each sleeve's underarm and the side seam below it in one.
5. W: turn up the sleeve hems as casings, leaving gaps.
6. Thread the elastic (5, 6) through each casing, try the blouse on, then join the ends and close the gaps. Or thread the drawstring (7) in at one eyelet and out at the other.
7. H: hem the blouse.
