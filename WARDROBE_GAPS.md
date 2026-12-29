# Wardrobe gaps vs FreeSewing

PublicSewing builds on FreeSewing's MIT code as a separate catalog of made-to-measure patterns.
Design references include public-domain drafting books, documented newer sources used within
their rights, and possible future community garment submissions. Sources still in copyright
contribute methods and proportions as design references, never copied text or figures
(ЕМКО СЭВ 1988, below). The original wardrobe tables below track earlier gaps against FreeSewing;
the research section adds candidates that those tables did not cover.

**What to build next:** [BUILD_QUEUE.md](BUILD_QUEUE.md), the ordered queue of garments still to
build, with sources, pages, the design each starts from, and how agents claim them in parallel.

## Where expansion stands (2026-11-15)
[designs/garments/COVERAGE.md](designs/garments/COVERAGE.md) has the current count of garment types built,
listed from FreeSewing, buildable and blocked. Its "What to build next" table names the queue item for each missing element.
- **The modern books** (SOURCING.md: Joseph-Armstrong 2010 and Aldrich 2015 women's wear and 2006 menswear in use; Aldrich's
  children's wear and Cole's knits next) cover most of what's left that a Western
  drafting book can: jeans (built 2026-11-15, `designs/jeans`), empire and dropped waists (built 2026-12-01 as `fitted-dress` variants), bias cutting, tucks and French cuffs, cowls,
  knits (leggings, T-shirt dress, swimwear), lingerie tops, babywear, and sources for buildable
  types that had none (boxer shorts built 2026-12-02, dungarees, coverall, shirt and smock dresses, wide-leg
  trousers). BUILD_QUEUE.md "Modern books", M5–M40 (M20–M40 added 2026-12-24 from Aldrich).
- **Still needing a source:** the non-Western traditions below; adaptive, nursing and maternity
  wear; scrubs and over-trousers; the tie-neck collar, wrist tab and snap closures.
- **Cheapest wins:** variants of built designs and buildable types that now have a source.

The wardrobe list is the style table in [SOURCING.md](SOURCING.md) (styles 1–5 plus knits).
The FreeSewing list is `@freesewing/collection` 4.10.2 (npm, 2026-09-13, MIT): 73 designs.
Status codes:
- **Have**: an existing design covers it.
- **Variant**: an existing design plus new options or parts.
- **Gap**: needs a new design.

## Children's sizes: available, with fit work ahead

`@freesewing/models` ships measurement sets for adults (women 28–46, men 32–50), dolls and
giants, but no children's sets. The project added 75 sets from the USDA O'Brien surveys in
`designs/sizes/` (39 boys', 36 girls', roughly ages 4–14). Designs draft against those sets;
adult ease and proportions still need checking through sewn tests at child sizes. Baby and toddler
sets (3 months to 3 years, `designs/sizes/babies.mjs`) came later, only for designs offered at those
sizes, each with an infant safety review (`designs/safety/`).

Source: USDA, Ruth O'Brien et al.
- *Children's Body Measurements for Sizing Garments and Patterns* (1939,
  `childrensbodymea365obri`).
- The survey report *Body Measurements of American Boys and Girls* (also held).

These are US government works, so they are public domain (17 USC §105). Some FreeSewing
measurements (e.g. shoulder slope, HPS to waist) aren't in the survey; derived values are
marked as derived in the size-set data.

## Additional wardrobe research candidates (2026-11-13)

The current garment tree covers some South Asian garments already: choli, kameez/kurta, salwar
and churidar. Their queue entries and source notes remain the starting point. The tree now also
shows research candidates from the additional garment notes. A ◇ candidate has no verified
pattern source or construction mapping yet; it is not counted as buildable. These are planning
leads, not a market-size ranking. No comparable demand dataset was provided.

| Candidate family | First source or construction question | Existing overlap |
|---|---|---|
| Sari blouse, petticoat, salwar, kameez/kurta, churidar | Confirm a measured draft, the local terminology and fit conventions, then item-level rights. Review the existing CBSE leads first. | Choli, kameez/kurta, salwar and churidar are already in `tree.yaml`; the sari petticoat is a new candidate. |
| Kimono, yukata, haori, juban, jinbei, hakama | Find Japanese garment-making instructions with dimensions, layout, seams and construction. | A kimono sleeve, kimono jacket or kimono robe does not establish traditional construction. |
| Jeogori, chima, baji; qipao | Find garment-specific Korean- or Chinese-language drafts with measurements and documented period or regional form. | No equivalent traditional construction is recorded in the current tree. |
| Boubou/mbubb, agbádá, djellaba, chapan/chopon | Identify a named maker or technical source, place and garment-specific draft; verify rights and attribution. | Generic robes and kaftans do not establish these forms. |
| Huipil, unku, Andean poncho, lliclla; Pacific wraps | Name the community or island and record fabric width, weaving, finishing, assembly and wrapping where relevant. A sewing pattern may cover only part of the method. | Generic poncho and flat-cut traits do not establish these traditions. |
| Infant sleepsuits and snowsuits | Sleepsuit, cuffed or with feet, drafted from Aldrich's flat jersey construction; unsewn, with an infant safety desk review. A lined, hooded snowsuit is drafted too (`designs/snowsuit`). | Romper and baby one-piece listed from FreeSewing (Otis, Onyx). |
| Adaptive tops and trousers, nursing and maternity garments | Define the wearer need, measurements, openings and testing requirements before choosing a base. None of the modern books covers them. | Some ordinary blocks may help, but fit and use cannot be inferred from them. |
| Medical scrubs and waterproof over-trousers | Find construction and sizing requirements for the intended use, including pocket placement, layering and fabric or seam treatment. | Existing shirts and trousers may supply bases, but do not establish functional performance. |
| Chemise, petticoat and bra | Lead: Aldrich 2015's lingerie block and camisole, Joseph-Armstrong 2010's bra-top torso (queue M8); these are bra tops, not an underwired bra. Distinguish them from the slip, corset and FreeSewing underwear listings. | The tree already lists the latter types. |

Source leads in the supplied research notes include tutorials, commercial patterns, museum
projects and catalogues. A lead is not permission to reproduce a pattern. For each candidate,
record its maker or author, community/place/period where applicable, measurements and scale,
construction evidence, rights, and what would be inferred. `SOURCING.md`'s A–D grading still
decides whether the source can support a design. Market audience remains unmeasured.

### Garment tradition markers on design pages

The wardrobe tree groups garments by form and use. The separate `designs/garments/traditions.yaml`
registry gives built designs multiple national, cultural, historical, social, or religious
tradition markers where supported. `source-traditions.yaml` assigns national **reference
traditions** to cited drafting books, and `design-traditions.yaml` adds named garment
associations. Specific source designs can also be marked in their specs. The same icons
appear in catalog tables and on individual design pages; names are available on hover
and to screen readers. A marker shows an influence on
our interpretation, not exclusive ownership or an authentic reconstruction.

The first pass marks 100 of 109 designs: 96 by national reference lineage (including the
seven Soviet-era ЕМКО designs with the USSR flag), three by specific cited garment, and six
by named garment tradition, with overlapping labels on five of those six. The
[tradition audit](designs/garments/TRADITION_AUDIT.md) records the assignments, qualifications,
and nine still unmarked. A book's country can identify its drafting lineage even where the
garment itself also belongs to another tradition. Research candidates in the wardrobe tree
do not receive design-page markers until a built design exists.

The linked Open+Pattern catalog rows are also marked where their own descriptions identify a
national reference: 25 of 28, including German, Finnish, Swedish, Swiss, British, and US
military garments and the Italian TuTa. Three generic T-shirts remain unassigned. The 59
FreeSewing listings need their own review.

Garment-form icons are a separate navigation idea. They could label the catalog's category
headings and make those headings recognizable if the tables become collapsible. A form icon would
describe a table section; a tradition flag would describe the source of an individual design.

### Research backlog: garment history and catalog metadata

Build a sourced reference for roughly the last 200 years of garment history, changing use, and
fashion trends or recurring "waves" across regions and communities rather than only the countries
of the current drafting books. Record when and where a style rose, receded or returned, and how
its cut, materials and social use changed; avoid treating one market's timeline as universal.
Use it to identify significant missing garments, place existing designs in context, and decide
which metadata would improve discovery as the catalog grows. Candidate fields include a
garment's own name and spelling variants, associated community or region, period, trend or wave,
use, material, construction system, source type, and how closely our design follows it. Keep source publication
origin separate from garment tradition, cite each claim, and allow multiple or uncertain values.
This is research and schema work for later; it does not change the current build queue or assign
new tradition flags without source review.

## Men

| Garment | Style | FreeSewing | Status | PD source for the style |
|---|---|---|---|---|
| Dress shirt | 1 | Simon | Have | — |
| Sack/suit jacket | 1 | Jaeger (on Bent) | Have; **drafted 2026-10-27** (`designs/suit-jacket`: two-button, notched lapel, side panels, flap pockets, vent; not sewn) | ЕМКО 1988 |
| Waistcoat | 1 | Wahid | Have; **drafted 2026-10-27** (`designs/waistcoat`: V neck, cutaway points, darts, welts, lined; not sewn) | ЕМКО 1988 |
| Dress trousers (pleats, cuffs) | 1 | Titan, Charlie (Theo dropped in v4) | Variant; **darted trousers drafted 2026-10-27** (`designs/trousers`, on Titan: fly, pockets, waistband; not sewn); **pleated peg-top pants 2026-10-28** (`designs/peg-pants`); **slacks with a cut-on waistband 2026-11-11** (`designs/slacks`, Simons 1945); **shorts 2026-11-11** (`designs/shorts`, Simons 1945); **women's trousers 2026-11-15** (`designs/womens-trousers`, Simons 1945: side zip, pleated slacks variant); **jodhpurs 2026-11-15** (`designs/jodhpurs`, Simons 1945); no cuffs yet; ЕМКО 1988 | Simons *Pants and Overalls* 1916 `draftingpantsove00simo` |
| Overcoat (Chesterfield) | 1 | Carlton is a belted long coat | Variant; **drafted 2026-10-27** (`designs/overcoat`, `designs/box-overcoat`: Simons' regular and medium box overcoats; `designs/balmacaan` 2026-10-28: raglan sleeves, military collar; not sewn) | Simons *Overcoat Patterns* 1916 `designingovercoa00simo` |
| Work shirt | 2 | Simon | Variant; **drafted 2026-10-28** (`designs/work-shirt`: Vincent's working-man's shirt on the yoke template, fly front, breast pocket; not sewn) | Vincent 1890 `vincentmakingshirts18xx` (Simons 1918 has no shirt) |
| Work trousers / dungarees | 2 | Titan, Charlie | Variant; **work pants drafted 2026-10-27** (`designs/work-pants`: the trousers with Simons' work-pants proportions; not sewn); **overall pants 2026-10-28** (`designs/overall-pants`: Simons' one-piece overall, no side seam) | Simons 1916 `draftingpantsove00simo` |
| Overalls | 2 | Opal | Have; **bib overall drafted 2026-10-28** (`designs/bib-overall`: Simons' apron overall on the work pants; not sewn) | Simons 1916 `draftingpantsove00simo` |
| **Coverall / boiler suit** | 2, 3 | — | **Drafted 2026-10-27** (`designs/jumpsuit`: flat-cut, one body piece, gussets, buttoned front, patch pockets; not sewn) | Thayaht's TuTa 1920, Open+Pattern (CC BY 4.0); Simons 1916 has a one-piece overall too |
| **Chore / work coat** | 2 | — | **Drafted 2026-10-23** (`designs/chore-coat`, not sewn) | Simons 1918 (work coat) |
| **Peacoat / reefer** | 3 | — | **Drafted 2026-10-26** (`designs/peacoat`: the mackinaw at hip length with Simons' D.B. overcoat details: ulster collar and notched lapel, hand-warmer pockets, vent, lining; not sewn) | Simons 1916 D.B. overcoats (no reefer as such) |
| Boys' reefer | 3 | — | **Drafted 2026-11-05** (`designs/reefer`: longer double-breasted coat with a high welt, on the peacoat; not sewn) | Simons 1922 Diagram 23 |
| Trench / ulster | 3 | Carlton | Variant; **ulster drafted 2026-10-27** (`designs/ulster`: the peacoat at 50", four sizes up; not sewn) | Simons 1916 |
| **Overcoat, straight, yoked** | 1, 3 | Carlton is a belted long coat | **Drafted 2026-10-27** (`designs/winter-coat`: deep front and back yokes, hip welts, turn-down collar, lining; not sewn) | ЕМКО 1988 |
| Surtout (fitted, waist seam) | 1 | — | Variant; **drafted 2026-11-03** (`designs/surtout`, on the suit jacket; not sewn) | Simons 1916 pp. 38-39 |
| Fitted overcoat (flared, long vent) | 1 | — | Variant; **drafted 2026-11-03** (`designs/fitted-overcoat`, on the suit jacket; not sewn) | Simons 1916 pp. 18-19 |
| Raincoat (loose, full sweep, buttoned to the neck, two-piece collar) | 1 | — | Variant; **drafted 2026-11-04** (`designs/raincoat`, on the overcoat; not sewn) | Simons 1922 pp. 105-107 |
| Double-breasted waistcoat (wide stand, two rows, deep point) | 1 | — | Variant; **drafted 2026-11-04** (`designs/db-waistcoat`, on the waistcoat; not sewn) | Simons 1922 pp. 56-57 |
| Scout coat (three-piece, four flapped patch pockets) | 1 | — | Variant; **drafted 2026-11-04** (`designs/scout-coat`, on the military tunic; not sewn) | Simons 1922 pp. 43-47 |
| Drawers (below the knee, no side seam) | 1 | — | Variant; **drafted 2026-11-04** (`designs/drawers`, on the overall pants; not sewn) | Vincent 1890 p. 24 |
| Princess coat (fitted, long, flared, double-breasted) | 1 | — | Variant; **drafted 2026-11-03** (`designs/princess-coat`, on Breanna; not sewn) | Pivnick 1949 pp. 274-279 |
| Smoking jacket (short, wide roll collar, frogs, gauntlet cuffs) | 1 | — | Variant; **drafted 2026-11-03** (`designs/smoking-jacket`, on the dressing gown; not sewn) | Vincent 1890 p. 28 |
| High-waisted skirt (runs on above the waist, faced) | 1 | — | Variant of `designs/two-piece-skirt`; **drafted 2026-11-03** (not sewn) | Mitchell 1921 pp. 88-89 |
| Kilt (wrap, flat aprons, pleated sides and back) | 1 | — | **Drafted 2026-11-03** (`designs/kilt`, flat-cut; not sewn) | Simons 1922 pp. 50-52, hem and length only |
| **Topcoat, semi-fitted** | 1 | Carlton | **Drafted 2026-10-27** (`designs/topcoat`: side panels, back vent, slanted welts, two-piece sleeves; not sewn) | ЕМКО 1988 |
| **Hooded smock / anorak** | 3, 5 | — | **Drafted 2026-10-28** (`designs/anorak`: pullover, front yoke, hood, kangaroo pocket; not sewn) | Open+Pattern US tactical smock (CC BY 4.0) |
| **Hooded windbreaker** | 3, 5 | — (Jett is a bomber) | **Drafted 2026-10-27** (`designs/windbreaker`: zip, yokes, hood or stand collar, slanted welts; not sewn) | ЕМКО 1988 |
| **Quilted / insulated jacket** | 3 | — | **Drafted 2026-10-27** (`designs/quilted-jacket`: the windbreaker buttoned to the throat, sloped front yoke, quilted lining; not sewn) | ЕМКО 1988 |
| **Field jacket / military blouse** | 3 | — (Jett is a bomber) | **Military blouse drafted 2026-10-23** (`designs/military-tunic`, not sewn) | Simons 1918 (military blouse) |
| **Hunting / field coat** (belted, action back, bellows pockets) | 3 | — | **Drafted 2026-10-23** (`designs/hunting-coat`, not sewn) | Simons 1918 (hunting coat) |
| Cape (circular) | 3 | — | **Drafted 2026-11-03** (`designs/cape`, `lib/cape.mjs`; not sewn); **dolman drafted 2026-11-03** (`designs/dolman-cape`, on Breanna; not sewn) | Mitchell 1921 pp. 58-59 |
| Cape overcoat (full-length, standing collar) | — | **Drafted 2026-11-04** (`designs/cape-overcoat`, on the cape; not sewn) | Simons 1916 pp. 30-31; Simons 1922 Diagram 38 |
| Inverness coat (body under shoulder cape) | — | **Drafted 2026-11-05** (`designs/inverness-coat`, on Breanna and the circular cape layout; not sewn) | Merz 1911 Diagram XXIV |
| Norfolk jacket (yokes, pleats, belt) | 3 | — | Variant; **drafted 2026-11-03** (`designs/norfolk-jacket`, on the hunting coat; not sewn) | Simons 1922 Diagrams 6-7 |
| **Mackinaw** | 3 | — | **Drafted 2026-10-23** (`designs/mackinaw`, not sewn; convertible, military or shawl collar; set-in or raglan sleeves) | Simons 1918 |
| **Shop coat / lab coat / duster** (unisex) | 2 | — | **Drafted 2026-10-23** (`designs/shop-coat`, not sewn) | Simons 1918 (grocers' gown) |
| **Service coat** (barber's, white jacket; stand collar or open neck) (unisex) | 2 | — | **Drafted 2026-10-23** (`designs/barbers-coat`, not sewn) | Simons 1918 (barber's coats) |
| Painter's jacket (knee-covering work coat) | 2 | — | **Drafted 2026-11-04** (`designs/painters-jacket` on the barber's coat; not sewn) | Vincent 1890 p. 35 |
| Work aprons (bib, square, pointed, short) | 2 | — | **Drafted 2026-11-04** (`designs/aprons`, eight styles; not sewn) | Vincent 1890 pp. 39–40 |
| **Bar jacket / short white vest** (unisex) | 2 | Wahid is a dress waistcoat | **Drafted 2026-10-23** (`designs/bar-vest`, not sewn) | Simons 1918 (bar vest) |
| Combat / cargo trousers | 3 | Titan | **Drafted 2026-10-28** (`designs/field-trousers`: pleats, flapped cargo and seat pockets; not sewn) | Open+Pattern CS95 field trouser (CC BY 4.0) |
| Breeches | 3 | Cornelius (cycling) | Variant; **drafted 2026-10-28** (`designs/breeches`: Simons' riding breeches on the trousers, thigh flare, buttoned lower leg; not sewn) | Simons 1916 `draftingpantsove00simo` |
| Cycling breeches (gathered knee band) | 3 | Cornelius | **Drafted 2026-11-05** (`designs/cycling-breeches`, not sewn) | d'Alessio 1906 Fig. 30 |
| Service / camp-collar shirt | 3, 5 | Simon | Variant; **drafted 2026-10-28** (`designs/service-shirt`: Vincent's coat shirt on the pyjama jacket, back yoke, convertible collar, flapped breast pockets, shoulder straps; not sewn) | Vincent 1890 coat shirt, Simons 1918 collar |
| Classic dress shirt (collar on a stand, cuffs) | 3, 5 | Simon | Variant; **drafted 2026-11-01** (`designs/dress-shirt`: Vincent's yoked shirt on the service shirt, collar on a stand, buttoned cuffs over a bound opening; not sewn) | Vincent 1890 `vincentmakingshirts18xx` |
| Formal (tuxedo) shirt | 3, 5 | Simon is a plain shirt | **Drafted 2026-12-02** (`designs/formal-shirt`: applied pintuck bib panels and one-piece French cuffs; not sewn) | Joseph-Armstrong 2010 and Aldrich 2015, methods only |
| Slacks | 5 | Charlie | Have | — |
| **Nightshirt** | 4 | — | **Drafted 2026-10-23** (`designs/nightshirt`, not sewn) | Walker 1909 `krl00366374` |
| **Pyjamas** | 4 | — (Paco is summer pants) | **Drafted 2026-10-28** (`designs/pyjama-jacket` on the barber's coat, `designs/pyjama-trousers` on the knickerbockers; not sewn) | Vincent, *Shirts, Undergarments* 1890 `vincentmakingshirts18xx` |
| Dressing gown, bath robe | 4 | — | Variant; **drafted 2026-11-03** (`designs/dressing-gown`, on the overcoat; not sewn) | Vincent 1890 pp. 27, 30-31 |
| Drawstring trousers | 4 | Paco, Waralee | Have | — |
| Tee, sweatshirt, hoodie | 6 | Teagan, Sven, Hugo, Hannah, Huey | Have; **standard T-shirt variant drafted 2026-10-28** (`designs/t-shirt`, on Brian; not sewn) | Open+Pattern Standard T-shirt (CC BY 4.0) |
| Underwear, swim | — | Bruce, Shin | Have | — |

## Women

| Garment | Style | FreeSewing | Status | PD source for the style |
|---|---|---|---|---|
| **Tailored jacket** | 1 | — (Jaeger is menswear) | **Semi-fitted drafted 2026-10-25** (`designs/tailored-jacket`, on Breanna, not sewn); **tight-fitted with a shawl collar 2026-10-27** (`designs/fitted-jacket`, not sewn) | Mitchell 1921 `newstandardworko00mitc` |
| Kimono jacket (semi-fitted, sleeves cut with the side panels) | 1 | — | Variant; **drafted 2026-11-03** (`designs/kimono-jacket`, on Breanna; not sewn) | Mitchell 1921 pp. 40-41 |
| "Prince Albert" jacket (tight-fitted, waist seam, one-piece skirt) | 1 | — | Variant; **drafted 2026-11-03** (`designs/prince-albert-jacket`, on Breanna; not sewn) | Mitchell 1921 pp. 48-51 |
| Skirt: pencil, circle, block | 1, 4 | Penelope, Sandy, Sarah | Have | — |
| A-line / gored skirt | 5 | Sarah | **Drafted 2026-10-27** (`designs/gored-skirt`, 5–15 gores on Sarah, not sewn); **two-piece skirt 2026-10-28** (`designs/two-piece-skirt`) | Mitchell 1921 (gored and two-piece skirts) |
| Pleated skirt (side or box) | 5 | Sarah | Variant; **drafted 2026-11-02** (`designs/pleated-skirt`: the gored skirt with pleat underlays below the hip; not sewn) | Mitchell 1921 pp. 102–107 |
| Circular skirt (fitted to the hip, very wide hem) | 5 | Sarah | Variant; **drafted 2026-11-02** (`designs/circular-skirt`: a fan slashed and spread from above the hip; pointed and high-low hems since 2026-12-27; not sewn) | Mitchell 1921 pp. 110-113 |
| Tunic skirt (short radial overskirt) | 5 | Sarah | **Drafted 2026-11-05** (`designs/tunic-skirt`; not sewn) | Schorr 1917, Diagram 7 |
| Four-gore panel skirt | 5 | Sarah | **Drafted 2026-11-06** (`designs/four-gore-skirt`; not sewn) | Schorr 1917, Diagram 65 |
| Yoke skirt (hip yoke, flared gores) | 5 | Sarah | **Drafted 2026-11-15** (`designs/yoke-skirt`; not sewn) | Inspired by Aldrich 2015 |
| Tiered skirt | 5 | — | **Drafted 2026-11-15** (`designs/tiered-skirt`, four gathered tiers; not sewn) | Inspired by Joseph-Armstrong 2010 |
| **Culottes (divided skirt)** | 4, 5 | — | **Drafted 2026-10-29** (`designs/culottes`; not sewn) | Pivnick 1949 `pivnickdesignclothes1949` |
| Divided riding skirt | 5 | — | **Drafted 2026-11-04** (`designs/riding-skirt`, five gores and a front overlap; not sewn) | Mitchell 1921 pp. 116-117 |
| Apron riding skirt | 5 | — | **Drafted 2026-11-04** (`designs/apron-riding-skirt`, asymmetric two-part apron and leg strap; not sewn) | Mitchell 1921 pp. 118-121 |
| Gathered skirt | 4 | Sarah, Sandy | Variant; **drafted 2026-10-28** (`designs/gathered-skirt`: straight breadths on a waistband; not sewn) | Walker 1909 frock skirt |
| Button-down blouse | 1 | Simone | Have | — |
| Soft blouse (bust darts, other collars) | 1, 5 | Simone, Bella block | Variant | Rosenfeld 1911/1918, WI *Pattern Drafting* 1920 |
| Coat | 1 | Carlita | Have | — |
| **Loose coat** (box coat) | 1 | — (Carlita is fitted) | **Drafted 2026-10-25** (`designs/womens-box-coat`, on Breanna, not sewn) | Mitchell 1921 `newstandardworko00mitc` |
| **Shirtwaist / work dress** | 2, 5 | — | **Drafted 2026-10-25** (`designs/shirtwaist-dress`, not sewn) | WI *Pattern Drafting* §2 |
| **Shift dress** | 4 | — (Sasha is fitted) | **Drafted 2026-10-29** (`designs/shift-dress`: front and back in one piece, no waist seam; a tent variant since 2026-12-28; not sewn) | Pivnick 1949 `pivnickdesignclothes1949` |
| Kimono-sleeve dress | 4 | — | Variant; **drafted 2026-11-02** (`designs/kimono-dress`: short sleeve cut in one with the bodice, no gusset, collar, gathered skirt; not sewn) | Pivnick 1949 `pivnickdesignclothes1949` |
| **Smock** (any size) | 4 | — | **Drafted 2026-10-23** (`designs/childrens-smock`, not sewn) | Walker 1909 (child's overall) |
| Apron / pinafore apron | 2 | Albert | Have / Variant | Goldsberry 1888 (aprons) |
| Slacks / overalls | 2, 5 | Titan, Opal | Variant | — |
| **Peacoat, field jacket (women's cut)** | 3 | — | **Drafted 2026-10-28** (`designs/womens-peacoat` on the tailored jacket, double-breasted; `designs/field-jacket` on the box coat, patch pockets; not sewn) | Merz 1911 `merzspracticalcu00merz`, Diagrams XX–XXI |
| **Nightgown** | 4 | Jane (1790s shift) | **Drafted 2026-10-23** (`designs/nightgown`, not sewn) | Walker 1909 (night-dresses) |
| Knits | 6 | Teagan, Bibi, leggings ×3 | Have | — |

## Children

| Garment | FreeSewing | Status | PD source |
|---|---|---|---|
| **Measurement sets, age 4–14** | — | **Done 2026-10-23** (`designs/sizes`: 39 boys', 36 girls') | USDA O'Brien 1939 |
| Baby romper / one-piece | Otis, Onyx | Have | — |
| Bib | Bob | Have | — |
| **Middy (sailor) blouse** | — | **Drafted 2026-10-29** (`designs/middy-blouse`: V neck, square sailor collar, shield; any size; not sewn) | Simons 1922 `designingboysjuv00simo` |
| Button-on middy (buttoned to the neck, belted) | — | **Drafted 2026-11-04** (`designs/button-middy`, on the pyjama jacket; not sewn) | Simons 1922 p. 42, Diagram 10 |
| Sailor pants (bell bottom, drop front) | — | Variant; **drafted 2026-11-03** (`designs/sailor-pants`, on the overall pants; not sewn) | Simons 1922 Diagram 46 |
| Shirt, tee, trousers, overalls | adult designs | Variant; **knee pants and knickers drafted 2026-10-28** (`designs/knee-pants`, `designs/boys-knickers`) | Simons *Boys' and Juveniles'* 1922 `designingboysjuv00simo` |
| **Pinafore** | — | **Drafted 2026-10-23** (`designs/pinafore`, not sewn) | Walker 1909 |
| **Knickers / bloomers** (any size) | — | **Drafted 2026-10-23** (`designs/bloomers`, on Titan, not sewn) | Walker 1909 |
| **Boy's work coat** | — | **Drafted 2026-10-23** (`designs/boys-work-coat`; the chore coat with Simons' boys' details, all children's sizes) | Simons 1918 (boys' work coat) |
| **Boy's suit jacket** | — | **Drafted 2026-10-28** (`designs/boys-suit-jacket`: the jacket at Simons' boys' proportions; not sewn) | Simons 1922 `designingboysjuv00simo` |
| Eton jacket (short, a lapel to the waist) | — | **Drafted 2026-11-03** (`designs/eton-jacket`, on the boys' suit jacket; not sewn) | Simons 1922 pp. 46-49 |
| Golf pants (fitted through the knee, full thigh, side vent) | — | **Drafted 2026-11-03** (`designs/golf-pants`, on the breeches; not sewn) | Simons 1922 pp. 120-123 |
| Scout pants (tapered long leg, shaped back knee) | — | **Drafted 2026-11-04** (`designs/scout-pants`, on the suit trousers; not sewn) | Simons 1922 Diagram 44, pp. 122, 124-125 |
| **Girl's dress** (any size) | — | **Drafted 2026-10-23** (`designs/frock`, not sewn) | Walker 1909 (frocks) |
| **Girl's coat** | — | **Drafted 2026-10-28** (`designs/girls-coat`: Sheifer's box coat on Mitchell's, to below the knee; not sewn) | Sheifer 1908 `nssheiferssystem00shei` |

**Count** (2026-10-28, by the Men, Women and Children tables above, 56 rows; excludes the
research candidates):
- **41 rows drafted or done**, the children's measurement sets among them (rows marked
  "Variant; drafted" count here).
- **No gaps open in those tables:** the shift dress closed 2026-10-29 (Pivnick 1949). Pyjamas, the women's peacoat and
  field jacket, the boy's suit jacket and the girl's coat closed 2026-10-28.
- **5 variants.** These are options on existing designs, the cheapest wins. Breeches, the work
  shirt, the service shirt, the gathered skirt and the T-shirt drafted 2026-10-28; the bib overall
  too (a row FreeSewing already covers).
- **12 rows already covered** by FreeSewing (the apron row counted here).

## Progress
- 2026-11-19: Sheifer's skirt coat drafted on the box-coat body with a curved dropped join, a working hip dart and separate flared skirt pieces (`designs/skirt-coat`); not sewn.
- 2026-11-19: Vincent's footman's pantry jacket drafted on the existing three-piece Eton jacket (`designs/pantry-jacket`); four buttons and two welts, not sewn.
- 2026-10-23: children's measurement sets (USDA 1939 Tables 8–9, heights 40–69 in, roughly
  ages 4–14) and the chore coat (Simons 1918), both in `designs/`. The survey has no
  sizes under 40 in (about age 4); `designs/sizes/babies.mjs` has since added those from other data.
- 2026-10-23: **Simons 1918 done.** Every garment in *Drafting Cotton Garments and Mackinaws*
  is now a design or an option. Each was tested at 20 adult, 3 stout and 75 children's sizes;
  none has been sewn.
  - **Designs:** chore coat, boys' work coat, hunting coat, military blouse, mackinaw (with
    shawl collar and raglan sleeve), barber's coat (both necks), shop coat (grocers' gown),
    bar vest.
  - **Stout figures** (Diagrams VI, XI, XXII) are built into every coat.
  - **Longs and shorts, and mail-order changes** (XXIV, D, E): drafting from each person's
    measurements covers these.
  - **The conservative sack coat** (I–V): built 2026-11-10 as `designs/sack-coat`, from
    *Designing Sack Coats and Vests* (1918), on the suit jacket. Drafted, not sewn.

## Walker 1909: done (2026-10-23)
`krl00366374`. Six designs:
- nightshirt, nightgown, smock, frock, pinafore, on a new shared yoke library
  (`designs/lib/yoke.mjs`);
- knickerbockers, on FreeSewing's Titan.

All are tested at 20 adult, 3 stout and 75 children's sizes; none has been sewn. Not drafted:
- chemise, petticoats, combinations and the cooking apron. FreeSewing's Albert covers the
  apron; the rest are underwear of their era rather than gaps.
- the child's overall's plate. It's listed in the contents but not found among the scanned
  plates, so the smock follows Walker's making-up directions.

## Woman's Institute, *Pattern Drafting*: done (2026-10-25)
`patterdraftingpicken`. **The held scan is one lesson (§2, printed "Copyright, 1915"), not
the whole book**: a loose foundation waist, a plain and a shirtwaist sleeve, a collar and a
cuff (pp. 24–42). It has no jacket, shift dress or skirt, so it covers only the shirtwaist.
- **Design:** `shirtwaist-dress`: the shirtwaist (easy bodice, turn-down collar, full sleeves
  into cuffs) joined to a gathered skirt as a work dress, on the yoke template. Tested at 20
  adult, 3 stout and 75 children's sizes; not sewn.
- **Still open from the women's list:** tailored jacket, shift dress, soft blouse variants,
  the women's peacoat/field jacket.

## Mitchell 1921: in progress (2026-10-25)
- **Semi-fitted jacket** (pp. 36–39, 60–61): `designs/tailored-jacket`, the first design on
  Breanna. A new library, `designs/lib/jacket.mjs`, cuts Breanna along its darts into four
  princess panels a side, flared below the waist, with a lap, peak or notched lapel, collar
  and facing; FreeSewing's two-part sleeve fitted to the armhole. Tested at every size;
  draped (`designs/drape/README.md`); not sewn. Princess seams smoothed 2026-10-26.
  Completed 2026-10-26: a breast welt cut across the front princess seam, set-in flap pockets
  (hip and ticket) sloping on the side front, a back-neck facing, and a lining (front and
  back lining pieces, a CB pleat; side panels and sleeves cut again in lining). Pockets and
  lining aren't draped.
- **Box coat** (pp. 16–19, 60–61): `designs/womens-box-coat`, on the same library (`draftBoxLayout`):
  back and front, side seams flared from the armholes, Breanna's bust dart pivoted into a 1¼"
  front neck dart, a 3" lap, notched lapel, collar, two-part sleeve. CB seam shaped ½" out at
  the hip line, buttonholes near the lapped edge, set-in flap pockets on the hip line with a
  smaller one above, the back hem squared off the CB (2026-10-26). Tested at every size;
  re-draped after these changes (pockets left off the drape): it assembles and hangs level,
  and the only real body contact is the sleeve hems at the wrists, as on the tailored jacket
  (`designs/drape/README.md`); not sewn.
- **Gored skirts** (pp. 84–101): `designs/gored-skirt`, one design with a `gores` option (5, 7,
  9, 11, 13 or 15), on FreeSewing's Sarah and a new library, `designs/lib/skirt.mjs`: a front
  panel on the fold and gores in pairs laid on Sarah's seat line, the waist shaping in darts on
  the seams, an equal flare at every seam edge, a CB zip and a waistband (2026-10-27). Tested at
  every size; not draped, not sewn.
- **Tight-fitted jacket, single dart** (pp. 42–45): `designs/fitted-jacket`, on the jacket
  library with three additions to `jacketLayout`: an under-arm panel in place of the side seam
  (its back seam taken in at the waist), a shaped CB seam, and a shawl collar cut in one with
  the front (2026-10-27). Tested at every size; not draped, not sewn.
- **Built 2026-10-28/29:** the two-piece skirt (`designs/two-piece-skirt`) and the double-dart
  jacket (`designs/double-dart-jacket`: the fitted jacket with a second front seam).
- **Built 2026-11-03:** the kimono jacket and the "Prince Albert" jacket (`designs/prince-albert-jacket`: the fitted jacket cut through at the waist, with a one-piece skirt).
- **Built 2026-11-05:** Weiler's riding habit coat (`designs/riding-habit-coat`), with a narrow back panel, six shaped body panels per side and extra seat room. Drafted, not sewn.
- **Built 2026-11-06:** Merz's riding frock coat (`designs/riding-frock-coat`), with a fitted upper body and separately drafted swept skirt. Drafted, not sewn.
- **Built 2026-11-06:** Merz's three-piece long coat (`designs/three-piece-long-coat`), with continuous shaped panels. Drafted, not sewn.
- **Built 2026-11-10:** Simons' conservative sack coat (`designs/sack-coat`), the suit jacket at his 1918 proportions. Drafted, not sewn.
- **Built 2026-11-10:** Simons' tuxedo (`designs/dinner-jacket`), on the sack coat with the front cut away below one button. Drafted, not sewn.
- **Built 2026-11-10:** Simons' full dress coat (`designs/tailcoat`), on the surtout with its skirt cut away to tails. Drafted, not sewn.
- **Built 2026-11-11:** Simons' frock coat (`designs/frock-coat`), on the tailcoat with the skirt sloping away from the front edge. Drafted, not sewn.
- **Built 2026-11-11:** a turtleneck (`designs/turtleneck`), our own design and the first on the Bibi knit block, with a rib collar (`lib/rib.mjs`). Drafted, not sewn.
- **Built 2026-11-11:** a henley (`designs/henley`), our own design on Bibi, with a buttoned box placket (`lib/knit.mjs`, `lib/placket.mjs`) and polo and rugby-shirt variants. Drafted, not sewn.
- **Built 2026-11-11:** a cardigan (`designs/cardigan`), our own design on Bibi, its front opened with a V neck (`openFront`) and a buttoned front band (`frontBand`). Drafted, not sewn.
- **Built 2026-11-11:** a fitted dress (`designs/fitted-dress`), our own design and the first on the Bella block (`lib/bodice.mjs`), with sundress, sheath and jumper-dress variants, and a blouson and a one-shoulder dress since 2026-12-28. Drafted, not sewn.
- **Extended 2026-12-01:** the fitted dress now has a raised direct underbust join and a dropped join above the seat, each with a gathered skirt. The classic empire midriff was intentionally omitted. Drafted, not sewn.
- **Built 2026-11-12:** a shell top and a wrap dress (`designs/shell-top`, `designs/wrap-dress`), our own Bella-based designs. The shell continues its darts below the waist; the dress crosses at the front and ties. Drafted, not sewn.
- **Built 2026-12-02:** woven boxer shorts (`designs/boxer-shorts`) on Titan's pull-on pyjama trouser construction, informed by Aldrich's 2006 menswear method. Elastic casing, shallow curved hems and front patch pockets; no fly. Drafted, not sewn.
- **Built 2026-12-02:** a bias-cut slip and longer slip-dress variant (`designs/slip`) using a measured fabric stretch option to adjust the drafted widths. Front and back have matching side seams and a hanging hem correction is required. Inspired by Joseph-Armstrong's bias fitting method; drafted, not sewn.
- **Built 2026-12-02:** a formal shirt (`designs/formal-shirt`) on the dress-shirt body, with two applied four-pintuck bib panels and one-piece French cuffs with paired link holes. Inspired by Joseph-Armstrong and Aldrich's methods; drafted, not sewn.
- **Built 2026-12-01:** a short darted Bella blouse (`designs/choli`) inspired by CBSE's saree-blouse fitting methods, with short sleeves and a centre-back opening. Its continuous front differs from CBSE's separate cup and band. Drafted, not sewn.
- **Built 2026-12-01:** a brimmed fabric hat (`designs/brimmed-hat`) from Ben-Yûsuf's 1909 measured frame method, with an oval opening, adjustable brim and crown, and a soft bucket variant. Drafted, not sewn.
- **Built 2026-11-12:** a princess dress (`designs/princess-dress`), our own Noble-based design with four continuous panels, a flared skirt and a centre-back zip. Drafted, not sewn.
- **Built 2026-11-12:** a Harrington-style jacket (`designs/harrington-jacket`), our own Brian-based short raglan zip jacket with a rib waistband and cuffs. Drafted, not sewn.
- **Built 2026-11-12:** joggers (`designs/joggers`), our own Titan-based pull-on tapered trousers with in-seam pockets and rib ankle cuffs. Drafted, not sewn; knit fit needs a muslin.

## ЕМКО СЭВ vol. 3 (1988): done (2026-10-27)
Corpus `emko`, a private copy, untracked: still in copyright, used only for its methods,
proportions and construction (SOURCING.md, "Rights"). All seven of its men's garments are
drafted. The archived pipeline had read six of them (no longer published), which guided
most of the defaults. The briefs give our own numbers only. Seven designs, each tested at 20 adult, 3 stout and 75 children's sizes; none
sewn, none draped yet:
- `windbreaker` (summer jacket): new shared pieces, `lib/hood.mjs` (a two-piece hood),
  `frontYokeCut` / `frontPanel` and the back `body` panel (`lib/panels.mjs`), `zip`
  (`lib/coat.mjs`);
- `quilted-jacket` (insulated jacket), on the windbreaker: buttons to the throat, a sloping
  front yoke, quilted lining cuts;
- `winter-coat`, on the windbreaker's yoked body: knee length, turn-down collar, lining;
- `topcoat` (demi-season coat), on the military blouse's three-piece body, with a new back vent
  (`lib/body3.mjs`);
- `suit-jacket`, on the topcoat: two buttons, a notched lapel on the three-piece body, rounded
  front corners, flap pockets (`lib/body3.mjs`: `r`, `lapel`, welt `flap`);
- `waistcoat`, on Brian: V neck, cutaway points, back fish dart and front dart, cut-in
  armholes, welts (`lib/coat.mjs`: `armholeCut`, `dart`, `chamfer`);
- `suit-trousers`, on Titan: back and front waist darts, legs narrowing to a curved hem, zip fly,
  side and back pockets, waistband (`lib/trousers.mjs`: `trouserLeg`, `strip`).

FreeSewing has a jacket (Jaeger), a waistcoat (Wahid) and the Titan block; ЕМКО's versions are
added anyway, as our own designs at every size.
Left out (each brief says so): ЕМКО's belly and chest darts, the summer jacket's
yoke ease, the two-piece and inner-seam sleeves on the Brian designs, the winter coat's side-seam
shift, the jacket's darts, lining and collar stand, the waistcoat's CB shaping. Vols. 2, 5 and 6 (women's, girls', boys') were located but never obtained.

## After Mitchell: Simons' overcoats (1916), then later Woman's Institute volumes
- Mitchell's remaining garments are listed above; the archived pipeline's readings of it are in
  `archive/recipes/mitchell/FINDINGS.md` (style lines and proportions).
- **Simons, *Designing Overcoat Patterns* (1916, `designingovercoa00simo`, tracked):** it has
  no reefer; the peacoat (2026-10-26) takes its D.B. overcoat and ulster details onto the
  mackinaw. Its regular, medium box and D.B. ulster collar overcoats are built (2026-10-27:
  `designs/overcoat`, `box-overcoat`, `ulster`, on the peacoat), and the balmacaan (2026-10-28:
  `designs/balmacaan`, the split-sleeve version; the one-piece raglan sleeve isn't built) and the mantle
  (2026-10-28: `designs/mantle`, on the balmacaan; its back-and-sleeve-in-one cut since 2026-12-24). Still to
  use: the one-piece raglan sleeve. The surtout, fitted overcoat and full-length cape are drafted.
- **Later Woman's Institute volumes**, held but not tracked: `gb_wi1924_draftingpatterndesigning`
  and `gb_wi1928_patterndesigningdraping` (US 1924, 1928; public domain). Check what each scan
  actually holds before planning on it.

## How this differs from what was built before

| | Before (`archive/ccat/`, 2026-10-16 to 22) | Now |
|---|---|---|
| Role of the old book | Data to reproduce: every point, at the book's own sizes | A design reference: which pieces, where the style lines fall, proportions, ease, construction |
| Where the geometry comes from | The book's drafting arithmetic, re-implemented in Python | FreeSewing's existing blocks (Brian, Bent, Bella, Breanna, Titan, Sarah), driven by the wearer's measurements |
| Sizes | Only the sizes the book prints (ЕМКО: 176 cm men's figures) | Any measurements, including children's once those sets exist |
| Reading the source | OCR, cell repair, a glyph classifier for engraved numerals, one adapter per book | Claude looks at the page and writes a short design brief; no OCR, no adapter |
| What "checked" means | Matches the book's printed numbers to 1% | Sews together: seam pairs match, sleeve cap fits the armhole, it drafts cleanly at every size; then a tester's muslin |
| Claude's role | To be removed from the loop | Writes each design; that's where an LLM is useful |

**Per-garment workflow:**
1. **Brief.** Claude reads the source page(s) and writes a one-page brief:
   - the pieces;
   - each style line as a proportion of the body or block (e.g. yoke depth as a share of armhole depth);
   - ease, closures, pockets and construction order.

   The book's figures become option defaults (percentages the wearer can change), not fixed numbers.
2. **Code.** A FreeSewing design that inherits the nearest block (`from: brian`). FreeSewing's
   Simon builds its yoke from Brian's back this way.
3. **Automatic checks.**
   - Draft at every adult size and the children's sets, and at extreme measurements.
   - Seams that sew together must have equal lengths (a test we add; FreeSewing doesn't check this).
   - No self-intersecting outlines.
   - Snapshot SVGs.
4. **One visual comparison.** The source figure next to our draft at the book's worked size. It's a sanity look, not a gate.
5. **Tester muslin.** The design is "draft-only" until someone sews it.

From `archive/ccat/` we keep the corpus, the rights research and the trace of the night-shirt as a
reference. The gate, OCR, glyph reader and adapters stop.

## Test source: Simons, *Drafting Cotton Garments and Mackinaws* (1918)

`draftingcottonga00simo`: Library of Congress scan, 300–400 ppi, one diagram per page, US
1918 so public domain, held in the corpus. **First design: the work (chore) coat.**

**Why this one:**
- **Real gap.** FreeSewing has no chore coat. It's a practical, unisex, widely worn jacket.
- **Easy to build.** The nearest block already exists: Bent (menswear, two-part sleeve), which
  FreeSewing's Devon denim jacket already extends. The new work is the boxy body, the shirt-type
  collar, patch pockets and the button front.
- **Reusable.** One book then feeds four more gaps: military blouse, mackinaw, boys' work coat,
  and work shirt variants. Simons' other books cover overcoats/peacoat, work trousers and
  boys' sizes in the same system, so later briefs come faster.
- **Easy to read.** The page is a full diagram with lettered points, so the brief can be read
  from the figure.

**Runner-up:** Walker's night-shirt. It's simpler and already traced, but less useful to most
people. It's a good second design, as a Simon variant with gussets.

**Parallel data task:** the children's measurement sets from USDA 1939. These are tables, not
drawings, so the work is mechanical, and they unlock children's sizes across the catalog.

(Both were done 2026-10-23: `designs/chore-coat` from the work-coat pages, and `designs/sizes`.)

## Fork notes
- **Licence.** MIT: keep FreeSewing's copyright and licence notice in anything copied.
- **Name.** Use our own name, not "FreeSewing".
- **Start lean.** Depend on the npm packages (`@freesewing/core` and the blocks) and publish our
  designs as our own packages. Copy their code only where we must change it. A website or
  front-end fork can wait until there are designs to show.
- **Upstream.** Their code is upstream's; ours is ours. Track their releases (4.x).

The T-shirt dress is now drafted on Bibi with straight, sleeveless and fabric-stretch fit variants (draft, not sewn).

The undershirt is drafted as a sleeveless knit vest with a scoop neck (draft, not sewn).

The round-neck knit camisole is available as the undershirt.camisole variant (draft, not sewn). Chemise and petticoat still need separate pattern work.

Leggings now have a one-piece knit leg with negative ease and no outseam (designs/leggings; draft, not sewn).

Work dungarees now have a separate measured draft with an integral raised back and front bib (`designs/dungarees`, draft, not sewn). A waist-seamed work coverall combines a yoked shirt body with two-piece trousers (`designs/coverall`, draft, not sewn).

A cowl-neck top now uses a separate bias-cut inset on the Bella shell (`designs/cowl-top`, draft, not draped). A one-piece cowl made by transferring a dart into the neckline remains a separate construction.

A hooded duffle coat with patch pockets and three cut toggle-tab pairs is drafted for child and adult sets (`designs/duffle-coat`, draft, not sewn).

A strapless princess dress with lined panels and boning guides is drafted (`designs/strapless-dress`, draft, not sewn). Its upper-edge contour and support still need a cloth fitting.

A laced, boned bustier and a waist cincher are drafted (`designs/bustier`, `designs/waist-cincher`, 2026-12-27, draft, not sewn), for adults only, in panels from the wearer's girths.

A halter dress with a darted front, low back, neck ties and raised skirt join is drafted (`designs/halter-dress`, draft, not sewn). It adapts a knit source to woven Bella geometry and needs a cloth fitting.

A peasant blouse with gathered raglan sleeves is drafted (`designs/peasant-blouse`, 2026-12-26, draft, not sewn), on elastic or a drawstring.

A kaftan open down the front is drafted (`designs/kaftan`, 2026-12-26, draft, not sewn): a modern one, and Egyptian and yelek variants from Tilke's plates. His other plates (djellaba, binish, djubbeh, aba, shirts) are drawn to scale the same way and could source some of the robes above.
