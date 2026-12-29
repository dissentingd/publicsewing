# Snowsuit

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Children's Wear and Babywear*, 4th ed. (Wiley-Blackwell, 2009), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. New in `lib/snowsuit.mjs`: a front and a back, each in one piece from the shoulder to the ankle, and a loose sleeve, drafted from the baby's measurements. The hood is our [windbreaker](../windbreaker/BRIEF.md)'s, without its drawstring.

**Status:** draft. Not sewn.

**Threadloop (2026-12-28):** "snowsuit" finds no free pattern.

## What we took

An easy one-piece for cold weather: the front in one from neck to ankle, more length in the back's seat, loose sleeves in a dropped armhole, rib at the wrists and ankles, an attached hood, and a zip that carries on through the crotch and a little way up the back.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Room | 42% round the body, over clothes (ours) | `bodyRoom`, `sleeveRoom` |
| Length | shoulder to floor, and 9% of the chest to spare (ours) | `lengthRoom` |
| Crotch and seat | 34% lower than the body's; the middle of the back 18% of the crotch depth longer | `nappyRoom`, `seatRoom` |
| Shoulder and armhole | the shoulder 12% wider, the armhole 45% of the way from armpit to waist (ours) | `dropShoulder`, `armholeRoom` |
| Neck | 14% bigger than the baby's | `neckRoom` |
| Hood | the face edge 60% of the head round, the crown 46% (ours) | `hood`, `hoodHeight`, `hoodDepth` |
| Collar, without the hood | 15% of the neck high (ours) | `collarHeight` |
| Cuffs | 22% bigger than the wrist and ankle (ours) | `wristCuffEase`, `ankleCuffEase`, `wristCuffHeight`, `ankleCuffHeight` |
| Hems, before gathering | 85% over the wrist, 25% over the heel (ours) | `wristHem`, `hemRoom` |
| Zip | to 14% of the chest up the back; 2.2% of the chest showing (ours) | `zipBack`, `zipWidth`, `zipGuardWidth` |
| Lining | the body, sleeves and hood again (ours) | `lining` |

Values not marked as ours were set with the source as a guide.

**The zip** must open right out, so that the baby can be laid on the suit and zipped in. Buy one longer than the front and back edges it's sewn to, and cut it down from the end behind.

**The length.** A one-piece that is too short pulls on the shoulders and crotch, so this one reaches past the floor before its cuffs take it in. Thick padding takes up room: raise `bodyRoom` and `lengthRoom` for it.

## Variants

| Variant | Options |
|---|---|
| `collar`: a rib collar, no hood | `hood` off |
| `fleece`: one layer, no lining | `lining` off, `bodyRoom` 34%, `sleeveRoom` 75%, `neckRoom` 10% |

## Changes and what isn't modelled

- **No waist seam or tuck, front yoke or pockets.** The source's has them in one version.
- **No feet or mittens.** Wear them with booties and mittens that can't come off as loose parts.
- **No cords,** on the hood or anywhere. The source draws one at the hood.
- **Baby and toddler sizes only:** 3 months to 3 years.
- **Never in a car seat, and never for sleep.** See the [safety review](../safety/infant-reviews.yaml).

## Pieces

1. Front, cut 2, and 2 in lining.
2. Back, cut 2, and 2 in lining.
3. Sleeve, cut 2 on the fold, and 2 in lining.
4. Hood, cut 2, and 2 in lining (with `hood`).
5. Collar, cut 1 in rib (without the hood).
6. Wrist cuff, cut 2 in rib.
7. Ankle cuff, cut 2 in rib.
8. Zip guard, cut 1.
9. Zip facing, cut 2 (without the lining).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. K and A: sew the backs (2) together from the neck down to the zip's mark. Sew the fronts (1) to the back at the shoulders.
2. C and B: sew each sleeve (3) into its armhole, its fold at the shoulder. Sew the side and sleeve seams in one.
3. I: sew each inner leg, matching the ends at the crotch. The open edges now run in one line from the neck to the mark on the back.
4. O and N: sew the hood (4) over the crown and down the back, and set it into the neck, front edge to front edge. Without a hood, fold the collar (5) lengthwise and sew it to the neck, stretching it to fit.
5. Z: fold the zip guard (8) lengthwise and close its ends. Sew the zip to the open edges, from the neck to the mark behind, with the guard caught behind it on one side. Leave the guard long enough above the zip to fold over its top at the chin. Stitch across the zip's end several times.
6. Z: with the lining, make it up the same way, leaving out the cuffs. Put it inside, wrong sides together, turn in its edges beside the zip and along the hood, and stitch them down. Without it, sew a zip facing (9) down each front's edge, over the zip's tape, and hem the hood's edge.
7. R: join each rib cuff (6, 7) into a ring and fold it. Gather the sleeves and legs, lining included, to fit, and sew the cuffs on, stretching them.
8. Turn the suit inside out. Trim every thread, and check that no gap in the lining can catch a hand or foot.

## Checks

`test/snowsuit.test.mjs`, at every baby and toddler size: the shoulder, armhole, side, inner leg and hood seams as drawn, the room round the body, through the crotch and from shoulder to floor, the sleeve's length, the cuffs over the hand and heel, and the zip, its guard and its facings.
