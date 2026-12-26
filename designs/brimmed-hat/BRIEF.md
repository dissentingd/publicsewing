# Brimmed hat

**Source:** Anna Ben-Yûsuf, *The Art of Millinery* (New York: Millinery Trade Publishing Co., 1909), Lesson I, pp. 7–24, especially Figs. 2–5 (PDF pp. 12–29; `gb_benyusuf1909_artofmillinery`). Public domain in the US.

**Block:** measurement-only `hat` block. `lib/hat.mjs` drafts two mirrored half brims, an oval tip and two band halves directly from head circumference and shape options. It uses no body block.

**Threadloop (2026-12-01):** [Merchant & Mills' free bucket hat](https://threadloop.app/patterns/bucket-hat-by-merchant-and-mills) is a related sized pattern; the Threadloop listing gives M–XL sizes, not a draft from the wearer's measurements. No third-party pieces were used.

**Status:** draft. Not sewn.

## What the source shows

- The text on p. 8 gives example head openings with length and width taken separately. An oval is preferred for fit. For a straight crown band, the tip matches the head opening and the band is a strip as tall as the crown.
- The text and plate on pp. 9–11 place the head oval inside the brim, measuring the brim separately at front, back and sides. Figs. 2–4 show the oval opening and a wider brim outline.
- The text and Figs. 4–5 on pp. 11–14 put a smaller crown tip inside the head oval for a tapered crown, or a larger tip outside it for a bell shape. The band curves between those two circumferences.

## How it maps onto the block

| Feature | Source | Here (option default) |
|---|---|---|
| Head oval | Example 18 in round: 6 in long and 5½ in wide, p. 8 | `headLength` 33.3%, `headWidth` 30.6% of head circumference; scaled together to the actual head circumference plus `headEase` 1% |
| Brim | Front, back and side depths measured independently, p. 9 | `brimFront`, `brimBack`, `brimSide` 16% of head circumference each; depths are ours |
| Crown height | A 3 in example on pp. 12–13 | `crownHeight` 16.7% of head circumference (3/18) |
| Tip | Same circumference as the head opening for a straight band, p. 8 | `tipSize` 100% of the opening; bucket variant 90% |
| Crown sides | A straight strip or curved section connecting unlike circumferences | Two band halves, straight at the default and tapered for the bucket variant |

## Changes and what isn't modelled

- The original is a stiff buckram frame. This is a sewn fabric hat. Interfacing is optional for the default and omitted for the soft bucket variant; it has no wire.
- The book's ellipse is constructed by compass arcs. This draft uses smooth cubic oval curves, normalized to the head circumference. The cap shape needs a muslin fitting because a circumference alone cannot capture an individual's head shape.
- The default even 16% brim and the bucket variant's dimensions are ours. The `wide-front` variant demonstrates the source's independent brim depths without copying its very wide example.
- The band uses straight upper and lower edges whose lengths match the curved tip and head-opening seams. These pieces bend into the crown when sewn. The book's conical side-band curves and large bell crown are approximated by this cut; test them in fabric before using stiff interfacing.
- Separate lining, sweatband and interfacing pattern pieces are not drafted. Trace the fabric pieces for lining or interfacing as needed. No chin ties are included.

## Variants

- **Soft bucket hat:** narrower even brim, a 90% tip and a slightly lower crown, without stiffening.
- **Wide front brim:** deeper in front and shallower at the back.

## Pieces

1. Brim half, cut two mirrored in fabric. For a firm brim, cut matching interfacing.
2. Crown tip, cut one in fabric.
3. Crown band half, cut two in fabric.

## Construction

The following order is a proposed method for this unsewn draft. Letters are the seam and placement codes on the pattern pieces; numbers are the pieces.
1. Check the paper head opening and fit a trial band (3) around the wearer; adjust the oval options if needed.
2. J and T: join the two band halves at their short ends, then sew the oval tip (2) to their shorter edge: the joins at the tip's side notches, each half's middle notch at the front or back.
3. R: apply interfacing first if using it, then join the brim (1) halves at the front and back radial seams and press those seams open.
4. B: sew the band to the inner brim opening, the joins at the brim's side notches and the middle notches at its front and back seams, and finish the inside opening with a soft binding or a traced lining.
5. O: bind or turn the outer brim edge, and topstitch it if the chosen fabric needs support.
