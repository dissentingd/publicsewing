# Balmacaan

**Source:** Simons, *Designing Overcoat Patterns for Men and Young Men* (The Clothing Designer
Co., New York, 1916), corpus `designingovercoa00simo` (tracked). "One Piece Sleeve Balmacaan",
pp. 32–33, and "Split Sleeve Balmacaan with Hinge", pp. 34–35 (PDF pp. 36–39). US 1916, public
domain. Inches below are Simons', for a 38 breast.

**Block:** FreeSewing's Brian, through the overcoat, peacoat and mackinaw (`lib/coat.mjs`,
`lib/raglan.mjs`): the overcoat's single-breasted front, slanted pockets and vent, with the
mackinaw's raglan sleeves and military collar.

**Status:** draft. Not sewn.

## What the source shows
A loose overcoat to below the knee with raglan sleeves:
- **Size:** "made 4 sizes larger than the sack breast measurement, so that the garment will be
  full" (p. 33): a 38 breast drafted on 21 (half of 42).
- **Length:** 44 in (p. 32); the split-sleeve one 42 in (p. 34).
- **Raglan sleeves**, the shoulder cut in one with the sleeve, in two versions: one piece
  (pp. 32–33, a dart over the shoulder), or split down the over-arm line into a front and back
  sleeve (pp. 34–35), with a "hinge" (a notch, R–41, 1¼ in) where the sleeve meets the armhole.
- **Collar:** "a military collar Balmacaan. The collar is drafted the same as ... Military
  Collar Mackinaw" (p. 33).
- **Front:** a 2 in lap (Y–Z), buttons from the throat down (the diagram shows three, the top
  one about 2 in below the neck, the last about 2 in below the hip line).
- **Pocket:** a slanted welt between the waist and hip lines (diagram).
- **Back:** a CB seam let out 1½ in at the hem (F–G); the side seams flare widely (2–3 is ¼ of
  21 out from the armhole's centre line). Measured off the diagram, the sweep is about 66 in.

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Ease | Four sizes up | `chestEase` 29%, as the ulster (also four sizes up) |
| Length | 44 in | `lengthBelowWaist` 250% of waist to seat, as the overcoat (26½ in below the waist at FreeSewing's 38) |
| Sweep | About 66 in (diagram) | `hemFlare` 10% of the seat at each side seam: about 66 in at FreeSewing's 38, as the box overcoat |
| Sleeve | Raglan, one piece or split | `sleeveStyle` raglan: the split sleeve, front and back pieces (`lib/raglan.mjs`) |
| Collar | Military, as the mackinaw's | `collarStyle` military, `collarWidth` 27% of the neck (the mackinaw's) |
| Lap | 2 in | `buttonExtension` 5.3% of the chest |
| Buttons | Throat to below the hip line | `buttons` 4, evenly; the top `buttonTop` −320% of the lap from the chest line (2 in below the neck), never nearer the neck than 15% of the neck; the last `buttonBottom` 78% of waist to seat below the waist |
| Pocket | Slanted welt | The overcoat's hand pockets |
| Back | CB seam | The overcoat's CB seam and vent |
| Lining | Not given | `lining` off. The lining (from the peacoat) needs set-in sleeves |

## Changes and what isn't modelled
- **Fly front** (`flyFront`, off; the `fly-front` variant; 2026-12-27): the buttons hidden behind the front that laps over, their holes in a strip `flyLap` 145% of the lap wide, as on the raincoat. Ours; the idea of a separate strip behind the facing, stitched down past centre front, is from Winifred Aldrich, *Metric Pattern Cutting for Menswear* (2006), in copyright: the method only. With the lapel collar the top button goes down, as on the overcoat.
- **The front's own length** (`fitMeasured`, 2026-12-25): when the wearer's front length, neck point to waist, has been measured, the
  front follows it above the middle of the armhole, ours. Without it the front is as long as the back, as the block drafts it.
- **Figure settings** (`fitStance`, `fitBack`, `fitChest`; 2026-12-25, all 0 by default): for a stooped or very upright stance, and a
  back or chest long or short above the middle of the armhole. As on the suit jacket, whose brief explains and credits them.
- **Both of Simons' sleeves** (`raglanPieces`, 2026-11-01): the split sleeve (two pieces, an
  over-arm seam; the default) and the one-piece sleeve, the front and back halves joined down
  the over-arm line, the two shoulder seams becoming a dart from the neck. The dart's point is
  set where its legs are the same length, within about 1 cm of the over-arm line. The split
  sleeve's "hinge" notch is the library's armhole notch, where the raglan line meets the
  armhole.
- **The raglan line** runs from the neck to the armhole notch (`lib/raglan.mjs`, from the
  mackinaw's Diagram XXIII), not down to the underarm as in Simons' balmacaan diagram, so less of
  the body goes onto the sleeve.
- **Buttons are evenly spaced.** The diagram's three are uneven (throat, below the waist, below
  the hip line); four even ones close the front between the same two ends.
- **A clamp on the top button** (added to the overcoat's front, 2026-10-28): it stays at least
  15% of the neck below the neck point. The children's sets have a short neck-to-chest depth,
  where a top button set from the lap rose above the neck. It doesn't change the overcoat or
  box overcoat, whose top buttons are below the chest line.
- **The sweep comes from the side seams** (`hemFlare`), not also from the CB seam as in the
  source; the CB seam keeps the overcoat's line.

## Pieces
As the overcoat with raglan sleeves and the military collar: back (CB seam, vent), front,
facing, front and back raglan sleeves (cut 2 each), military collar, hand-pocket welts and
bags.

## Construction
The following order is a proposed method for this unsewn draft.
1. CB: sew the centre-back seam and form the vent when selected.
2. P8: with hand pockets on, make the slanted welt and bag at each front mark before closing the body.
3. A and C: for the split raglan sleeve, join its front and back halves along the over-arm edge, then sew them to the front and back raglan lines. With the one-piece variant, close its shoulder dart before attaching it.
4. F and B: close the sleeve underarms and body side seams from cuff to hem.
5. G, D and E: make the collar, attach it around the neck, then join the facings to the fronts. With a fly front, stitch its strip at FL as below.
6. H and BH: turn the coat and sleeve hems, work the buttonholes on the wearer's left front (men's; right for women's), and attach buttons opposite.

**With a fly front**, before step 5: sew the two fly strips together round the front and ends, turn them, and work the buttonholes in them. After the facings are on, lay the strip inside the front that laps over (the wearer's left for men, right for women), its front edge a little back from the coat's between the edge notches, and stitch it at FL through the front and facing. Leave out the buttonholes in step 6.

