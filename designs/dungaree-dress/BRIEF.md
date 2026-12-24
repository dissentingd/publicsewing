# Dungaree dress

**Source:** inspired by Winifred Aldrich, *Metric Pattern Cutting for Children's Wear and Babywear*, 4th ed. (Wiley-Blackwell, 2009), the maintainer's own copy; not in the repository. In copyright: only its methods and proportions are used. This text and the pattern are our own.

**Block:** none. Every piece is drafted from the wearer's measurements (`lib/dungaree-dress.mjs`), so it fits any size.

**Status:** draft. Not sewn.

**Threadloop (2026-12-24):** "dungaree dress" finds one free pattern (Bernette's Blue Denim Dress) and "pinafore dungaree" fourteen or more, mostly pinafores in fixed sizes. Whether any is drafted from measurements wasn't checked.

## What we took

The skirt starts as a plain panel as wide as the bib, is cut from the hem and spread to flare it, and is the same front and back, each on the fold. A front bib and a back bib with scooped sides are sewn to it at the waist. Braces go over the shoulders, and the sides button.

A design of its own, not a variant of the [work dungarees](../dungarees/BRIEF.md): those raise the back in one with the trouser leg and have a fly, and no option turns two legs into a skirt on the fold.

## Options and proportions

| Feature | Our default | Option |
|---|---|---|
| Waist and seat room | 15% ease each (ours) | `waistEase`, `seatEase` |
| Skirt length | 52% of waist to floor, about the knee (ours) | `skirtLength` |
| Flare | each quarter spread at the hem by 22% of the skirt's length, close to the source's | `skirtFlare` |
| Side opening | from the bib's side down 95% of waist to seat (ours) | `sideOpening` |
| Front bib | 64% of shoulder to waist high; its top half as wide as its foot | `bibHeight`, `bibWidth` |
| Back bib | 62% of shoulder to waist high; its top 40% as wide as its foot | `backBibHeight`, `backBibWidth` |
| Bib's straight side | 9% of shoulder to waist, the source's narrow band above the waist | `bibSide` |
| Braces | 9% of shoulder to waist wide; as long as the way over the shoulder between the bibs, plus 32% to adjust | `braceWidth`, `braceSpare` |
| Pockets | one on the bib, two at the hips, none at the back | `bibPocket`, `hipPockets`, `seatPockets` |

## Variants

| Variant | Options |
|---|---|
| `long`: to the lower calf, a little less spread, back pockets too | `skirtLength` 80%, `skirtFlare` 16%, `seatPockets` |
| `straight`: short, hardly flared, closer at the waist and seat | `skirtLength` 42%, `skirtFlare` 4%, `waistEase` and `seatEase` 10% |

## Changes and what isn't modelled

- **The sides are shaped over the seat.** The source's panel is as wide as the bib all the way down. On an adult whose seat is much larger than the waist it wouldn't pass, so the side is let out to the seat and its ease.
- **Separate braces.** The source cuts each brace in one with a back strap and yoke; ours are straight, folded strips sewn to the back bib.
- **Patch pockets at the hips** in place of the source's cut-away pocket, whose bag holds the button facing. Ours has a separate stand and facing.
- **No bust shaping.** The bib lies flat over the chest. On a full bust it may stand away at the sides.
- The dress is loose at the waist, as it hangs from the braces. A belt or a drawstring isn't drafted.
- Brace fastenings aren't drafted: use dungaree clips or buttons, set after a fitting.

## Pieces

Front skirt and back skirt (on the fold), front bib and back bib (on the fold, cut twice, one as facing), two braces, two side stands, two side facings, and the chosen pockets: one bib pocket, two hip pockets, two seat pockets.

## Construction

Proposed making-up order for this unsewn draft. Letters are the seam and placement codes on the pattern; numbers are the pieces.

1. Hem the tops of the chosen pockets (8, 9, 10), turn in their other edges and topstitch each at its P mark.
2. Sew one front bib (3) and one back bib (4) to their skirts at W, and press the seams up.
3. Fold and sew the braces (5). Pin their ends to the back bib at R, between the bib and its facing, then sew the facings to both bibs round the F edges and across the tops. Turn, and stitch the facings' lower edges over the W seams.
4. Sew the S side seams below the notches. At each O opening, sew the folded stand (6) to the back edge and the facing (7) to the front edge, and stitch both across the foot of the opening.
5. Turn up and stitch the H hem.
6. Work the BH buttonholes on the front at each side, and sew the buttons to the back stands. Fasten the braces to the front bib with clips or buttons at the length that fits.

## Checks

`test/dungaree-dress.test.mjs`, at every size: the side seams match, each bib fits its skirt, the waist is the wearer's plus the ease, the skirt passes the seat with its sides open, the braces reach over the shoulders and fit on the bibs, and the pockets lie on their pieces.
