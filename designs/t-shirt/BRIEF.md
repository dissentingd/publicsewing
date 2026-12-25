# T-shirt

**Source:** Open+Pattern (openpattern.io), *Standard T-shirt*, 2023-12-13, CLO3D/AAMA DXF,
sample size M, grade rule `Normal_Tee`, held as `openpattern/standard-tshirt`. Licensed CC BY 4.0;
credit Open+Pattern. The source includes XS–XXL graded pattern outlines and a standard crew-neck
T-shirt illustration. No body-measurement chart accompanies the DXF.

**Block:** FreeSewing's Brian, through the shared coat body and fitted sleeve operations. The
source is used for style and proportions; Brian drafts the shape from the wearer's measurements.

**Status:** draft. Not sewn.

## What the source shows

A plain short-sleeved crew-neck T-shirt with separate front and back, a sleeve for each side, a
15 mm-wide collar band and a narrow back-neck tape. There are no pockets, closures, cuffs or
other details. At size M the DXF reports a front outline 530.5 mm wide by 719.9 mm high, a back
outline 530.7 mm wide by 738.9 mm high, a sleeve outline 394.5 by 232.2 mm, and a collar band
413.5 by 15.0 mm. These are bounding-box dimensions, not seam measurements. The pattern is
graded from XS through XXL.

## How it maps onto the block

| Feature | Source | Here (option default) |
|---|---|---|
| Body fit | M garment width is about 1,061 mm across front and back; no body chart is supplied | `chestEase` 6% and `seatEase` 6%; assumes M is near a 1,000 mm chest/seat |
| Length | M front outline height 720 mm; back 739 mm | Hem at the seat line (`lengthBelowWaist` 100% of waist to seat) |
| Sleeve | M sleeve outline is about 232 mm high | `sleeveLengthBonus` −60% of shoulder to wrist; intended to land near the upper arm |
| Neck opening | Not given as a body measurement | `neckStretch` 25%: the neck edge is long enough to pass the wearer's head with that much stretch; ours |
| Neck band | M collar piece is 413.5 mm long, 15 mm wide | A straight rib strip, `collarStretch` 15% shorter than the neck edge (about 40 cm at men's 38), `bandHeight` 4% of neck |

## Changes and what isn't modelled

- The source does not state the body measurements behind its M size. The 100 cm chest/seat
  reference is an assumption for translating its finished width to Brian; the ease defaults
  should be treated as a starting point and adjusted for the wearer's fabric and fit preference.
- The source's XS–XXL grade rules are not reproduced. This design uses Brian's measurement-driven
  geometry, including for children and sizes outside that range.
- The back-neck tape is omitted.
- **Neck opening (2026-12-23).** Brian's neck fits the neck, not the head: it needed 48% stretch at
  men's 38 and 68% on a five-year-old. The neck points now move out along the shoulder and the
  front drops until the edge passes the head at `neckStretch`. The band was as long as the neck
  edge and interfaced, so it could not stretch on; it is now a shorter strip of rib, without
  interfacing. The front was cut as a pair with no seam to join it; it is now cut on the fold.
- On a stout figure the front has no extra width at the stomach, which needs a front edge to
  shape; the seat and side seams give the room.
- The source is a knit T-shirt. Use a suitable knit; this draft does not model fabric stretch or
  recovery.

## Pieces

Front and back (each on the fold), two short sleeves and a rib neckband.

## Before you sew
Our own advice for this T-shirt at its default options.

1. **Pick the cloth.** Light cotton [jersey](https://publicsewing.org/learn#jersey), or another [knit](https://publicsewing.org/learn#knit) that springs back. Fold a
   scrap and pull it across the width: 10 cm should reach at least 12.5 cm without a struggle, or
   the neck won't go over the head.
2. **Gather the rest.** A strip of [rib knit](https://publicsewing.org/learn#rib-knit) for the neckband, which has to stretch further: 10 cm should
   reach 15 cm. Polyester thread, and a ballpoint or stretch [needle](https://publicsewing.org/learn#machine-needle). No [interfacing](https://publicsewing.org/learn#interfacing).
3. **Wash and dry the cloth** and the rib the way you'll wash the shirt. Cotton jersey can shrink
   a lot, mostly in length.
4. **Print and check.** Print at 100% and [measure the test square](https://publicsewing.org/sew-and-test#print) before cutting.
5. **Lay out and cut.** Let the jersey lie flat without pulling it, with nothing hanging off the
   table. Its stretch runs across the body and each [grainline](https://publicsewing.org/learn#grainline) runs along the length of the cloth. Cut
   the front **1** and back **2** [on the fold](https://publicsewing.org/learn#cut-on-fold), two sleeves **3** as a mirrored pair, and one
   neckband **4** from the rib, with the stretch along the band. [Seam](https://publicsewing.org/learn#seam-allowance) and [hem](https://publicsewing.org/learn#hem) allowances are included.
6. **Mark the cloth.** Copy the [notches](https://publicsewing.org/learn#notch) on the [sleeve caps](https://publicsewing.org/learn#sleeve-cap) and armholes, and mark the front
   with a pin: once cut, it's easy to mix up with the back.
7. **Try a scrap.** Sew a seam with a narrow zigzag, or on a [serger](https://publicsewing.org/learn#serger), then stretch it. If the thread
   snaps, use a wider or shorter stitch. Test a hem with a [twin needle](https://publicsewing.org/learn#twin-needle) or a zigzag.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. A: join the front (1) and back (2) at the shoulders.
2. D: sew the short ends of the neckband (4) together into a ring and fold it lengthwise, right side out. Quarter the band and the neckline, match the quarters, and stretch the band evenly onto the neckline.
3. C: set the sleeves (3) into the armholes flat.
4. F and B: sew each underarm and side seam in one pass.
5. H: hem the sleeve ends and the body.
