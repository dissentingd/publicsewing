# Jeans

**Source:** inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson,
2010), and Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the
maintainer's own copies; not in the repository. Both are in copyright: only their methods and
proportions are used. This text and the pattern are our own.

**Threadloop (2026-11-15):** "jeans" finds 167 free patterns, about ten of them jeans (Mood Sewciety's
Calamint, Nolana, Honey, Ren, Forsythia and Obsidian; 1083's straight and bootcut; Initiative
Handarbeit's Weite Jeans; a jeans-making toolkit); whether any is drafted from measurements wasn't
checked.

**Block:** FreeSewing's Titan, through the suit trousers (`extends: ../suit-trousers/spec.yaml`): the
legs, fly, fly shield and belt loops. `trouserLeg` gained `keepOutline` (its seams kept for a later
operation); `lib/jeans.mjs` (new) cuts the legs into jeans pieces: the `jeanLeg` operation and the
`jeanPiece` and `jeanBand` piece types. Drafted from the wearer's measurements, so it serves women's,
men's and children's sizes.

**Status:** draft. Not sewn.

## What we took
The idea of a close contour fit, a shaped waistband cut from the legs' upper edge, a back yoke that
absorbs the dart, a scooped front pocket with its facing, bag and coin pocket, and pointed patch
pockets on the seat, at comparable proportions. The bootcut's flare was checked against Aldrich.

## How it maps onto the block
| Feature | Here (option default) |
|---|---|
| Seat and waist ease | `seatEase` 1.5%, `waistEase` 4% |
| Front | No dart: `frontDart` 0 |
| Back dart | `backDart` 15% of the waist shaping, its point moved to the yoke seam |
| Leg | `kneeEase` 15%, `hemWidth` 73% of the knee |
| Waistband | `waistbandHeight` 3.8% of waist to floor; the left side laps past centre front |
| Yoke | `yokeDepth` 37% at centre back, `yokeSide` 31% at the side, of waist to seat |
| Pocket opening | `pocketEntryWidth` 10.8% of the seat, `pocketEntryDepth` 34% of waist to seat |
| Pocket bag | `pocketBagWidth` 13.5% of the seat, `pocketBagDepth` 86% of waist to seat; the facing 71% of the bag's depth |
| Coin pocket | `coinPocketWidth` 7.4% of the seat, its depth 1.18 × its width |
| Back pocket | `backPocketWidth` and `backPocketDepth` 16.2% of the seat, `backPocketPoint` 12.5% of its depth |
| Fly | `flyWidth` 5.6% of the waist |
| Tapered leg | The `tapered` variant: `hemWidth` 60% |
| Bootcut leg | The `bootcut` variant: `kneeEase` 10%, `hemWidth` 115% |
| Waist level | `waistDrop` 12% of waist to seat, `waistDip` 0; the `high-waist` and `low-rise` variants |

## Where the waist sits
Jeans are cut to sit at the waist or below it. Joseph-Armstrong shows three places for the band: at the waist, a little
below it, and low, with the front dipped. Aldrich drafts women's jeans to a low waist and sizes the band to the body
there. We took the three levels and that way of sizing; the shares below are ours, set with the sources as a guide.

| Level | Options | Top of the band, men's 38 |
|---|---|---|
| High waist (variant) | `waistDrop` 0, `yokeDepth` 43%, `yokeSide` 37% | at the waist |
| Regular (default) | `waistDrop` 12% of waist to seat | 32 mm below it |
| Low rise (variant) | `waistDrop` 25%, `waistDip` 12%, `yokeDepth` 31%, `yokeSide` 25%, `pocketEntryDepth` 30% | 68 mm below it at the side, 84 in front, 51 behind |

- **`waistDrop`** is measured at the side seam. **`waistDip`** tips the top edge: half of it down at the centre front, half up at the
  centre back.
- **The band is never cut smaller than the body where it lies** (ours). The body between the waist, the hips and the seat is
  taken as straight lines; without a hip measurement, straight from waist to seat. What's missing is added at the
  side seams, just below the top. On most sizes nothing is.
- **The fly** ends at the same place on the body at every level.
- Until 2026-12-28 the top sat 20 to 40 mm below the waist, by FreeSewing's allowance for a sewn-on band, in steps that made some
  neighbouring sizes jump.

## Changes and what isn't modelled
- **Large thighs** (`fitThigh`, off; 2026-12-27): room at the top of the leg for a thigh large beside the seat, only as much as is missing, with a note in the pattern tool when the leg looks tight. As on the suit
  trousers, whose brief explains it; here the least room is 8% of the thigh, since jeans are cut closer.
- **Leg stance** (`legStance`, 0 by default; 2026-12-25): the hem moved out or in for feet set apart or close together, the leg slanted
  from the crotch with it. As on the suit trousers, whose brief explains and credits it.
- **Pocket depths** are measured down from the waistband's lower edge.
- **The back dart** ends on the yoke seam, so it closes entirely inside the yoke.
- **The yoke seam** is straight. The back pocket sits centred on the dart and square to that seam, or a little further out where
  it would crowd the seat seam.
- **The waistband** is a curved band whose edges follow the band lines on the legs. Where the waist is
  wider than the hips, it curves the other way.
- **The front pocket's opening** is our own curve.
- **Five belt loops** and the rivet positions are our choices.
- **Low rise on a slim figure** can stand away at the top: up to 10% over the body on men's 32. Wear a belt, or take in the back.
- **Not modelled:** a roomier seat, a hipster lower than the low rise, topstitching lines and stitched pocket designs.

## Pieces
Front and back legs, contour waistband (cut four: two with the lap, two ending at centre front), back
yokes, pocket facings, pocket bags and pocket linings (lining fabric), coin pocket, back patch pockets,
fly shield and facing, belt loops.

## Construction
The following order is a proposed method for this unsewn draft.
1. CO: when selected, stitch the coin pocket to the right pocket facing, then join each facing to its bag.
2. SP: join each pocket lining along the front's curved opening, turn and topstitch the edge, then close the bag.
3. Y and BP: attach and topstitch the back yokes, then place and topstitch the back patch pockets below them.
4. Z: put in the zip with its fly facing and shield.
5. I, O and X: close the inner and outer leg seams, then sew the seat seam.
6. W: join the waistband sections at centre back, attach the band, enclose the seam with its facing and topstitch.
7. H: add belt loops, turn up the leg hems, and finish the pocket corners with rivets when selected.

