# Smocked dress

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Children's Wear and Babywear*, 4th ed. (Wiley-Blackwell, 2009), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** FreeSewing's Brian, through our yoke garments (`extends: ../templates/yoke.yaml`, `lib/yoke.mjs`). Added there: a smocked front (`smockDepth`), a back cut at its own level (`backYokeAt`) and the back's own fullness (`backGathers`).

**Status:** draft. Not sewn.

**Threadloop (2026-12-24):** "smocked dress" finds ten free patterns or more (the Great British Sewing Bee's, Jess Dang's, Joann's). Whether any is drafted from measurements wasn't checked.

## What we took

The front is cut across at a high yoke. Everything below it, under the arms as well, is spread to about three times its width and drawn back in with smocking that ends just past the underarm. The back has a bodice to the waist, buttoned down the centre, and a gathered skirt. A flat collar, long sleeves gathered at the head, and ties at the waist finish it.

It isn't a variant of the [child's dress](../childs-dress/BRIEF.md): that has pleats or a yoke at one level all round, and no waist seam.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Chest room | 16% ease (ours) | `chestEase` |
| Front yoke | halfway from the shoulder to the chest line, read from the plate | `yokeDepth` |
| Front fullness | cut three times as wide as it finishes, the source's | `gathers` |
| Smocking depth | 60% of shoulder to chest line, from the yoke seam down, to just past the underarm | `smockDepth` |
| Rows marked | nine (ours) | `smockRows` |
| Back skirt | its top 220% of the bodice, a little less than the source's | `backGathers` |
| Length | 45% of waist to floor below the waist (ours) | `skirtLength` |
| Sleeves | long, 25% fuller at the head, gathered into a band (ours) | `sleeves`, `sleevePuff`, `sleeveBandEase` |
| Collar | flat, 21% of the neck wide (ours) | `neckFinish`, `collarWidth`, `collarSpring` |
| Ties | two, 95% of the waist long and 7% wide | `ties`, `tieLength`, `tieWidth` |

## Variants

| Variant | Options |
|---|---|
| `short-sleeves`: short puffed sleeves | `sleeves: short`, `sleevePuff` 45% |
| `gathered`: a plain gathered front with less cloth | `smockDepth` 0, `gathers` 180% |

## Changes and what isn't modelled

- **The smocking is marked, not designed.** The dotted lines are rows of gathering threads. Dot spacing, the stitches and any motif are the sewer's choice.
- **How far smocking draws in depends on the cloth, the pleats and the stitches.** Work a sample first: smock a strip of known width, measure it, and set Front fullness to match.
- **Smocking stretches.** The smocked front should measure the yoke seam at the top and the back bodice's width under the arms when it's blocked.
- **Fabric width:** at three times its size, the front of an adult's dress is wider than most cloth. Join widths, matching the seams to the smocking's pleats, or lower Front fullness.
- **The sleeves end in bands.** The source's are plain at the hem.
- **One-piece collar:** ours is a flat strip collar on the fold at the front, open at the back. The source's is in two halves, shaped from the neckline.

## Pieces

Front yoke (on the fold, cut twice, one as lining), smocked front (on the fold), back bodice (cut 2), back skirt (on the fold), two back opening facings, two sleeves and bands, collar (cut 2 on the fold), and two ties.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces.

1. Work the gathering threads along the marked rows of the front (1), across the armhole curves too, and draw them up. Smock from the first row down to M. Take out the gathering threads and steam the front to size.
2. Lay the smocked front between the yoke (3) and its lining, and sew the Y yoke seam.
3. Finish the Z edges of the back bodice (4) with the facings (9). Lap the edges at the centre, and gather the back skirt (2) to the bodice at the waist, with the same Y stitching.
4. Join the A shoulders. Make the collar and attach it at D, its ends meeting at the back opening.
5. Gather the sleeve heads and set the sleeves at C. Sew the F underarm and B side seams in one, the waist seam at the front's notch, with the ties (10) caught in there.
6. Gather each W sleeve hem into its band.
7. Turn up the H hem. Work the buttonholes down the back bodice and sew on the buttons.

## Checks

`test/smocked-dress.test.mjs`, at every size: the front's side seam against the back's two, its waist notch, the front's spread under the arms and its size once smocked, the rows, the back skirt, the sleeve in its armhole, the collar, and the open neck going over the head.
