# Shorts

**Source:** Simons, *Drafting Trousers for Men, Boys, Women* (The Garment Technical Institute,
Morris Plains, N.J., 1945), corpus `simonsdraftingtrousers1945` (not tracked; a copy on the laptop and
on the home server). Men's shorts, Diagram 21, text p. 78, plate p. 79 (PDF pp. 86–87); boys' shorts,
Diagram 35 (pp. 104–105); ladies' shorts, Diagram 41 (pp. 121–123). US 1945, not renewed (NYPL renewal
records for 1972–73, checked 2026-11-11): public domain in the US. Inches below are Simons', for waist
34, seat 40, rise 11½ including a 2 in waistband, on a 32 inseam (men's).

**Block:** FreeSewing's Titan, through the suit trousers (`extends: ../suit-trousers/spec.yaml`): front
and back legs, darts, fly, side pockets, jetted back pocket, waistband and belt loops. `trouserLeg`
gained `shortInseam` and `cutFlare` (the leg cut off above the knee, the inseam flaring at the hem)
and `matchInseam` (the back's cut moved so its inseam is the front's length). Drafted from the
wearer's measurements, so one design serves men, women and children, which is what Simons' three
drafts show: the same construction at three sizes.

**Status:** draft. Not sewn.

**Threadloop (2026-11-11):** "men's shorts" finds 90 free patterns, a few of them shorts (Xavier, sweat
shorts, pyjama shorts, a minishort); whether any is drafted from measurements wasn't checked.

## What the source shows
- **Men's (Diagram 21):** "generally used for sports wear or beach wear". A plain front: "M and N are
  each ¼ of 17 from L", no pleat or dart. The back with a ½ in vee. The leg 11 in below the fork line
  ("C is 11 inches from B"), the hem 1⅛ in below that; the inseam flaring out: "S is 1½ inches from R".
  "For every inch increase in inseam of the normal leg length the shorts should be lengthened ¼ inch."
  A 2 in waistband; a back pocket 5 in long, 1½ in from the side seam.
- **Boys' (Diagram 35):** size 6, waist 24, seat 26, rise 6, inseam 5; drafted as the plus fours at the
  top, with an optional 1½ in front pleat and a ½ in back vee under a 4½ in pocket.
- **Ladies' (Diagram 41):** waist 28, seat 38, rise 13 including the band, inseam 9, "3 inches less
  than the knee length", "made with a continuous waistband"; a front vee 1½ in wide and 5 in long, a
  1 in vee in the back, the bottom 23 in round, a 1½ in hem.

## How it maps onto the block
| Feature | Simons | Here (option default) |
|---|---|---|
| Front | Plain, no pleat or dart (men's) | `frontDart` 0 |
| Back vee | ½ in (men's), of about 3⅜ in waist shaping at 34/40 | `backDart` 15% |
| Leg | 11 in below the fork on a 32 inseam | `shortsInseam` 34% of the wearer's inseam |
| Flare | 1½ in (R to S) on a 40 seat | `shortsFlare` 3.75% of the seat, on the front; the back's cut set so its inseam matches |
| Band | 2 in, separate (men's) | `waistbandHeight` 4.8% of waist to floor; `continuousBand` off |
| Ladies' | 9 in leg (30% of a 30 in inseam), cut-on band, 1½ in × 5 in front vee, 1 in back vee | the `banded` variant: `shortsInseam` 30%, `continuousBand`, `frontDart` 44%, `frontDartLength` 49%, `backDart` 30% |
| Boys' | 5 in leg, a 1½ in pleat | sizes: the USDA children's sets; no pleat (see below) |

## Variants
| Variant | Where it comes from | Options |
|---|---|---|
| `banded`: Cut-on band | Simons' ladies' shorts, above | see the table above |
| `cargo`: Cargo shorts | The field trousers' flapped bellows pocket, whose sizes are the British Army CS95 trouser's as digitised by Open+Pattern (CC BY 4.0). The length is ours, about 13 in on a man's 31 in inseam, with no flare | `cargoPockets`, `cargoWidth` 19%, `cargoDepth` 24% and `bellows` 4% of the seat; `shortsInseam` 42%, `shortsFlare` 0 |
| `bermuda`: Bermuda shorts | Each front has a small dart, inspired by Winifred Aldrich, *Metric Pattern Cutting for Menswear*, 4th ed. (Blackwell, 2006), the maintainer's own copy; in copyright, only the method and proportions are used. Length and turn-up depth (about 1½ in) are ours; the turn-up is the suit trousers' | `turnUps`, `turnUpDepth` 3.7% of waist to floor, `shortsInseam` 37%, `shortsFlare` 0, `frontDart` 15%, `frontDartLength` 30% |

The cargo pocket is marked on the front, centred on the crease, as on the field trousers. On a short leg its
depth stops 3% of the seat above the hem, and its width stops inside the leg.

**Threadloop (2026-12-24):** free cargo and Bermuda shorts exist (Mood's Sedona, Unfettered's cargo and
Bermuda shorts, Tiana's Closet's elastic-waist Bermudas). Whether any is drafted from measurements wasn't
checked.

## Changes and what isn't modelled
- **Large thighs** (`fitThigh`, off; 2026-12-27): room at the top of the leg for a thigh large beside the seat, only as much as is missing, with a note in the pattern tool when the leg looks tight. As on the suit
  trousers, whose brief explains it; the hem gets wider with the leg if they end above the point where it narrows again.
- **The band's top is at the waist** (2026-12-27): the leg leaves the band's height, as on the suit trousers. Before, the band stood 10 to 25 mm above the waist.
- **One length rule:** the leg is a share of the wearer's inseam, not Simons' ¼ in per inch of inseam.
  At his size they agree; on a child the shorts come out a little longer than his age-6 draft's 5 in.
- **The back's flare:** Simons flares the back ⅝ in more than the front. Here the back's cut height
  is set so its inseam matches the front's, since their forks and floors differ by a few millimetres.
- **The hem** is cut straight across; Simons' 1⅛ in (men's) and 1½ in (ladies') hems are the
  trousers' hem allowance.
- **The boys' pleat** isn't offered: these legs take darts. The pleated slacks have pleats.
- **The ladies' bottom** (23 in round) comes from the leg's own width at the cut plus the flare.
- **Pockets and belt loops** are the suit trousers'.

## Pieces
Front and back legs, waistband (unless cut on), fly shield and facing, belt loops, side pocket bags,
back welt and bag. With `cargoPockets`: two cargo pockets, and four flap pieces (two flaps and their facings).

## Construction
Proposed making-up order; Simons gives no making-up sequence:

1. Sew the M front and back darts, extending them to the top if the waistband is cut on. Make any selected BP back welt and SP side pockets and close their bags. For cargo pockets, hem each pocket's top, fold in its bellows, topstitch it at CP on the front, and sew the made-up flap above it.
2. Sew the O outseams and I inseams. Attach the fly facing and shield at Z, install the closure, and sew the X crotch seam to centre back.
3. For a separate W waistband, attach it with the belt loops and finish its ends over the fly. For a cut-on band, sew the side and seat seams through the band and face its upper edge.
4. Turn and secure a plain H hem on each short leg. For turn-ups, hem the raw edge, fold the leg up on the marked lines and catch the cuff at the seams.
