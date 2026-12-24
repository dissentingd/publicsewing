# Shirt dress

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own. The shirt itself, its collar, cuffs and sleeve, comes from our dress shirt, which follows Vincent's public-domain shirt draft (1890).

**Block:** FreeSewing's Brian, through the dress shirt (`extends: ../dress-shirt/spec.yaml`). The shared back panel (`lib/panels.mjs`) gained `gather`, cloth added at the fold below the yoke.

**Status:** draft. Not sewn.

**Threadloop (2026-12-24):** "shirt dress" finds 18 free patterns or more (Mood's Rosalie, Tundra and Axel, Sew FYI's #2224, several from Shkatulka). Whether any is drafted from measurements wasn't checked.

## What we took

The source's dress has a shirt's yoke, collar and buttoned cuffs. The back is gathered into the yoke, the bodice is easy and gathered at the waist seam under a belt, and the front buttons from the collar on down the skirt.

It isn't a variant of the [shirtwaist dress](../shirtwaist-dress/BRIEF.md): that one has no yoke, a flat turn-down collar, and buttons to the waist only.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Chest room | 14% ease, a little more than the shirt's (ours) | `chestEase` |
| Waist room | 40% over the waist before it's belted, the sides coming in to it (ours) | `waistEase` |
| Blousing | the bodice runs on 14% of waist to seat below the waist (ours) | `lengthBelowWaist` |
| Back fullness | 9% of the chest gathered into the yoke, near the source's | `yokeGather` |
| Skirt length | 58% of waist to floor from the waist seam, below the knee (ours) | `skirtLength` |
| Skirt gathers | its top 130% of the bodice (ours) | `skirtGathers` |
| Skirt flare | each side out at the hem by 7% of the length, near the source's | `skirtFlare` |
| Buttons | five on the bodice, four on the skirt (ours) | `buttons` (the bodice's) |
| Belt | a tie belt 4.5% of the waist wide | `belt`, `beltWidth` |
| Collar, cuffs, sleeve, yoke depth | the dress shirt's | `neckFinish`, `standHeight`, `collarWidth`, `cuffDepth` and others |

## Variants

| Variant | Options |
|---|---|
| `long`: to the ankle, fuller, with a breast pocket | `skirtLength` 90%, `skirtGathers` 150%, `breastPocket` |
| `band-collar`: the collar stand alone, a shorter, slimmer skirt | `neckFinish: band`, `skirtLength` 48%, `skirtGathers` 115% |

## Changes and what isn't modelled

- **No bust dart.** The source turns its dart into fullness under a front yoke. Brian's front has none, so the ease and the blousing have to serve. A full bust may need more `chestEase`.
- **The yoke is at the back only**, as on the dress shirt; the source's comes over to the front.
- **Gathers, not pleats:** the source's skirt has a box pleat in front and an inverted one behind. Ours is gathered all round.
- **A facing, not a strap:** the front edges are faced as the shirt's are, rather than having a strap sewn on.
- **The waist seam sits below the waist** by the blousing, and the skirt's length runs from the seam, so the dress is that much longer than `skirtLength` alone.
- The skirt's four buttonholes stop at two thirds of its length. Their number is fixed.

## Pieces

The dress shirt's front (cut 2), back yoke and back (on the fold), facing, collar stand and collar, sleeve, cuff, sleeve placket and optional breast pocket; skirt front (cut 2), skirt back (on the fold), skirt facing (cut 2) and tie belt (cut 2, joined at the back).

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam codes on the pattern; numbers are the pieces.

1. Attach the breast pocket at P7, if chosen. Gather the back's top edge to the yoke's width and sew the Y yoke seam; join the A shoulders.
2. Finish the E bodice fronts with their facings. Make the collar on its stand and attach it at D.
3. Bind the sleeve slits with the placket strips; set the sleeves at C; sew the F underarm and B side seams in one.
4. Pleat each sleeve's hem into its cuff, the cuff lapping past the opening.
5. Sew the S side seams of the skirt fronts (15) and back (16). Finish the G front edges with the skirt facings (17).
6. Gather the skirt's top, leaving the button stands flat, and gather the bodice back's extra width at its foot. Sew them together at H, matching the side seams and front edges.
7. Turn up the K hem. Work the BH buttonholes down the right front of bodice and skirt and on the cuffs, buttons opposite.
8. Join the belt's halves (18), fold it lengthwise, sew round it leaving a gap, turn and press.

## Checks

`test/shirt-dress.test.mjs`: the coat checks at every size, plus the skirt's tops against the bodice, its side seams, the button stands in line, the skirt round the seat, and the back's fullness kept out of the side seam and armhole.
