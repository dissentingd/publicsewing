# Formal shirt

**Source:** inspired by Helen Joseph-Armstrong, *Patternmaking for Fashion Design*, 5th ed. (Pearson, 2010) and Winifred Aldrich, *Metric Pattern Cutting for Women's Wear*, 6th ed. (Wiley, 2015), the maintainer's own copies; not in the repository. In copyright: only their methods and proportions are used. This text and the pattern are our own. The parent dress shirt's body, collar and sleeve come from Vincent's public-domain shirt draft (1890).

**Block:** FreeSewing Brian through the existing `dress-shirt` and `service-shirt` specs.
The new bib is applied over the finished front so its tucked width does not change the
parent shirt's shoulder, armhole or side seams. The French cuff replaces the barrel cuff.

**Threadloop (2026-12-02):** [V&A's free customisable shirt](https://www.vam.ac.uk/articles/sew-your-own-customisable-shirt)
is an alternative shirt base. Its pattern was not used.

**Status:** draft. Not sewn.

## What we took

The sources describe marking the folds and their intake on a front panel before stitching
the tucks. A one-piece double cuff is four finished cuff depths high when open, folds back
on itself, and has matching holes at both ends for links. The cuff length accounts for
the wrist and an extension at each end.

## How it maps onto the block

| Feature | Here (option default) |
|---|---|
| Shirt body | The existing button-through `dress-shirt`, with its yoke, collar on a stand, sleeve opening and placket |
| Breast pocket | Off; the formal bib occupies that area |
| Bib | `formalBib` on; two applied panels, each `dressBibWidth` 20% of chest by `dressBibLength` 73% of high point shoulder to front waist |
| Pintucks | Four per panel; `tuckDepth` 0.4% of chest, `tuckSpacing` 2% of chest; the cut width adds eight tuck depths |
| Cuff | `cuffFit` 20% over wrist, `cuffLap` 14% of wrist at each end, `cuffDepth` 28% of wrist; open height four finished depths |
| Link holes | Two pairs per cuff, one near each end on both halves |

## Variants

| Variant | Options |
|---|---|
| `plain` | `formalBib` off |
| `wide-tucks` | `tuckDepth` 0.6%, `tuckSpacing` 2.5% of the chest |
| `wing-collar` | `neckFinish: wing`; `wingHeight` 11% of the neck at centre back, `wingTip` 19% |

The wing collar is one piece, the band and its wings together, which is Aldrich's method. Hers is a
blouse collar with large wings; ours is cut down to an evening shirt's (about 4 cm high and a 7 cm tip on a
38 cm neck). It takes the place of the stand and the fall. `neckFinish: band` is also offered.

**Threadloop (2026-12-24):** "wing collar" finds no free shirt or collar pattern.

## Changes and what isn't modelled

- The stand and fall have the dress shirt's curves (`standCurve`, `fallCurve`); the wing collar doesn't change with them.
- The tucked bib is a separate straight rectangular overlay. It starts below the collar and
  is topstitched to the ordinary shirt front; it is not an inset cut from the shirt body.
- Tuck spacing and depth scale with the chest so the layout remains buildable for child and
  stout measurement sets. The source examples use fixed lengths for a sample size.
- Aldrich's bust dart transferred into tucks is not used because the parent Brian shirt
  has no bust dart. The applied bib adds texture without changing body fit.
- The plain variant omits the bib; the wider-tuck variant changes its fold allowance and guides.
- The cuff is a single rectangular piece cut twice, with fold guides and link holes. It needs
  interfacing and links, but those are not separate drafted pieces. No button is sewn to it.
- The shirt's existing ordinary front buttons remain; a separate stud front is not modelled.

**Corrected 2026-12-27:** earlier versions made the sleeve too long, because the cuff's depth wasn't taken off it. The sleeve and cuff together are now about 3% longer than the arm. If you have an older pattern, draft it again or shorten the sleeve by the cuff's finished depth.

## Pieces

The parent shirt's two fronts, back body and yoke, facings, two sleeves, collar stand and
fall, and sleeve plackets; plus two double cuffs (piece 13) and, when selected, two tucked
bib panels (piece 15). With a wing collar, piece 16 replaces the stand and fall. Interface both cuffs.

## Construction

1. If using the bib (15), stitch its tucks at T and apply it beside each front opening (1). Turn its outer, top and
   lower edges. Place the inner edge beside the opening, below the collar,
   and topstitch each panel in place.
2. Sew the back yoke seam Y, join the shoulders A, and finish the front facings E.
3. Make the collar and stand and sew them to the neckline D. For a wing collar, interface it firmly, sew the two layers
   round the wings and lap, turn, attach it at D, and press the wings out along the marked fold.
4. Prepare the sleeve plackets, set the sleeves at C, and sew the underarm F and side B seams.
5. Interface each cuff (13) and prepare the sleeve placket (14). Fold and stitch the cuff's long edges to form a double layer and make
   the paired link holes. Pleat each sleeve hem beside its placket to the cuff's wrist
   edge and attach the cuff, keeping its end extensions free to meet under a cufflink.
6. Finish the shirt hem H and front buttonholes BH and buttons.
