# Track jacket

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Bibi (knit block, on Brian), through `blocks/bibi.mjs`. Added in `lib/knit.mjs`: `zipFront` (the front opened for a zip, with a facing), the `zipFacing` piece, and `neckAllowance` (seam allowance at the neck of a piece on the fold; Bibi's own neck edge is bound, so it has none).

**Status:** draft. Not sewn.

**Threadloop (2026-12-24):** "track jacket" finds no garment among its free patterns, and "zip fleece jacket" two or three (Unfettered's half-zip sweatshirt, Sew Daily's Huron). None was used.

## What we took

A roomy knit body with its fronts trimmed for the zip and faced to the shoulder. A straight rib collar cut shorter than the neckline.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Chest room | 18% ease | `chestEase` |
| Hips, seat, upper arm | 14%, 10% and 22% ease (ours) | `hipsEase`, `seatEase`, `bicepsEase` |
| Zip | 1.4% of the chest showing between the fronts, about 12 mm (ours) | `zipWidth` |
| Facing | 7% of the chest wide, running up to the shoulder (ours) | `facingWidth` |
| Collar | a folded rib 14% of the neck high, cut 15% shorter than the neckline (ours) | `collarHeight`, `collarStretch` |
| Neckline | close, since the zip opens it (ours) | `necklineWidth`, `necklineDepth` |
| Cuffs and hem band | Bibi's rib, on | `useCuffRibbing`, `useWaistRibbing` |
| Pockets | slanted, with a welt (ours) | `pockets`, `pocketSlant` |

Values not marked as ours were set with the source as a guide.

**The zip.** Buy a separating zip as long as the front edge, plus the hem band's finished height, plus the collar's. Set `zipWidth` to what shows of your zip between the fronts.

## Variants

| Variant | Options |
|---|---|
| `high-collar`: a taller collar and more room, for fleece | `collarHeight` 20%, `chestEase` 24%, `bicepsEase` 32% |
| `hemmed`: hems in place of the rib, no pockets | `useCuffRibbing`, `useWaistRibbing` and `pockets` off |

## Changes and what isn't modelled

- **No hood or back yoke.** The source's track suit top has both; the collar here is from its fleece jacket.
- **No raglan sleeve.** The source's fleece jacket has one. It needs a knit raglan we don't have yet, so it's queued separately.
- **Slanted welt pockets** in place of the source's front pouch and zipped pockets.
- **The hem band** is Bibi's, drafted as a ring for a closed top. Here its ends stop at the zip, so don't join them. It is longer than the hem needs by the zip's width: trim it to fit.
- **Zip guard** (`zipGuard`, off; 2026-12-27): the windbreaker's, a strip folded to `zipGuardWidth` 4% of the chest, as long as the zip: front edge, finished hem band and finished collar. Cut it from the body cloth or a light woven. The width is ours; the idea is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only.
- **No sleeve stripes.** Sew tape down the sleeve's centre before closing it, if you want them.
- The pocket bags are plain shapes to trim to the jacket; their fit hasn't been tried.

## Pieces

1. Front, cut 2.
2. Back, on the fold.
3. Sleeve, cut 2.
4. Collar, a rib strip folded along its length.
5. Cuff, cut 2 (with `useCuffRibbing`).
6. Hem band (with `useWaistRibbing`).
7. Zip facing, cut 2.
8. Pocket welt, cut 2, and 9. pocket bag, cut 4 (with `pockets`).
10. Zip guard, cut 1 (with `zipGuard`).

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. P: interface the pocket mouths. Fold the welts (8) and sew them and the bags (9) at the marked lines; cut the mouths, turn the bags in and sew them closed.
2. A: join the fronts (1) and back (2) at the shoulders, with a stay tape in the seam.
3. C and B: set the sleeves (3) in flat, then sew each side and sleeve seam in one.
4. R and H: fold the hem band (6) in half lengthwise and sew it to the hem, its ends at the front edges; sew on the cuffs (5) as rings. In the hemmed variant, turn and stitch the hems instead.
5. N: sew one long edge of the collar (4) to the neckline, stretching it evenly between the quarter notches, its ends at the front edges.
6. Z: interface the fronts' edges and the facings (7). Baste the zip face down along each front, from the foot of the hem band to the collar's fold line, and sew the facings over it. Turn them in and press. With a zip guard (10), fold it lengthwise, right side in, sew its ends, turn it, and catch its raw edges between the zip and the facing on one front only.
7. Fold the collar down over the top of the zip, turn in its ends, and stitch its inner edge over the neck seam. Topstitch beside the zip, and catch the facings at the shoulders.

## Checks

`test/track-jacket.test.mjs`: the knit checks at every size, plus the zip gap, the allowance down the front and round the neck, the collar against the neckline and the neck, the facing against the front, and the pockets clear of the facing, zip, side seam and hem.
