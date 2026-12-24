# Build queue

The garments still to be built, in order, and how an agent takes one; the first `open` row is next.
**Finished items are in [BUILT_QUEUE.md](BUILT_QUEUE.md)**, under the same ids (rows 1–44, F0–F12,
B1–B4, K1–K6, S1–S2, M1–M2): look there for an id cited in code or a brief, and for the "As built" notes.
The catalog is [designs/README.md](designs/README.md).

## Taking an item
1. **Pick the first item with status `open` below.** If several agents are working at once,
   each takes the first open item in a free lane (see Lanes). Items in the same lane go one
   after another because they may change the same shared library file.
2. **Claim it** before any other work, if anyone else is building: change its status to
   `claimed (<agent or branch>, <date>)` in this file and commit that alone. A push to `main`
   deploys the site, so don't push a claim to `main`: agents sharing a checkout see the commit, and
   the person running several agents gives each its own item and lane. An outside contributor says
   which item in an issue or draft pull request.
3. **Build it** by the per-garment workflow (below), in a branch or worktree of your own if
   other agents share the checkout.
4. **Finish it**: set its status to `done (<design id>)` and move its row to
   [BUILT_QUEUE.md](BUILT_QUEUE.md) in the design's commit, or set it to `blocked (<why>)` with a line
   saying what's needed. Don't push unless you've been told to; the person running you decides.

Before starting, read [AGENTS.md](AGENTS.md), the book's row in [SOURCE_NOTES.md](SOURCE_NOTES.md),
and your `BUILD_NOTES.md` if you have one. The item's notes, "start from" and pages are guesses made
before the pages were read: most items extend an existing design, but read the plate before choosing
which, and correct the row as you finish.

## Per-garment workflow
Follow [AGENTS.md](AGENTS.md), with [CONTRIBUTING.md](CONTRIBUTING.md) Steps 2–10 behind it, for the item you claimed: read the
source's pages (render the diagrams and read them as images, not only the OCR), map every
source number to an option default, extend the "start from" design, make every size pass,
snapshot every design whose shared `lib/` file you change, look at the renders, write the
brief, then the preview, illustration prompt and docs of Step 10. Also:
- **Threadloop:** note in the brief whether a free equivalent exists and whether any is drafted
  from measurements (SOURCING.md, "Free modern patterns").
- **Labels and variants:** every new menu option needs a label in `designs/labels.yaml`; add the
  test's variants to `designs/tools/variants.json`.
- **This file:** the item's status, and its row moved to BUILT_QUEUE.md, in the design's commit.

Sources are cited by corpus folder id ([corpus/MANIFEST.yaml](corpus/MANIFEST.yaml)). "Tracked"
means the PDF is in `corpus/<id>/` in this repo. For an untracked source, first check the
supplied local scans, then ask the person running you if it is unavailable. Do not add a scan
to the repo without checking [SOURCING.md](SOURCING.md) and the corpus conventions.

A starting prompt for an agent (fill in the item's row):

> Read AGENTS.md and BUILD_QUEUE.md, and CONTRIBUTING.md and designs/SPEC.md if you haven't. Claim
> item <#> in BUILD_QUEUE.md (commit the claim alone; don't push). Build `<design id>`, <garment>, from <source, folder id,
> pages>, extending `<start from>`. Find the section with pdftotext, render the diagram pages
> and read them as images. Map every source number to an option default, showing the
> arithmetic and the page. Make every size pass, and snapshot any design whose shared lib/
> file you change. Render and compare with the diagram, write the brief, finish with
> CONTRIBUTING.md Step 10, set the item's status to done, and commit only your own files, one
> garment per commit.

## Lanes
Each lane is the shared code its items are likely to touch. One agent per lane at a time.

| Lane | Shared code | Families |
|---|---|---|
| A | `lib/trousers.mjs` | trousers, knickers, drawers (Titan) |
| B | `lib/skirt.mjs` | skirts on Sarah |
| C | `lib/yoke.mjs` | yoke garments: shirts, dresses, blouses on the yoke template (Brian) |
| D | `lib/coat.mjs`, `pockets.mjs`, `raglan.mjs` | coats, jackets, shirts on Brian |
| E | `lib/jacket.mjs` | women's jackets and coats (Breanna) |
| F | `lib/body3.mjs` | three-piece jackets (Bent) |
| G | `lib/flat.mjs` or a new lib file | flat-cut and new families (capes, aprons) |
| H | `designs/freesewing.yaml`, `site/` | FreeSewing designs listed as theirs |
| I | `designs/blocks/`, a new checks module | new blocks (Bella, Bibi) |

`lib/spec.mjs`, `labels.yaml`, `tools/variants.json`, the READMEs and `PROMPTS.md` are touched
by every item; their changes are additions, so pull and rebase before committing and expect
small merge conflicts there.

## Queue
Read open rows in order. Rows 1–44 (the book queue, Priorities 1–3, the supplied scans and the
first catalog-expansion rows) are done: [BUILT_QUEUE.md](BUILT_QUEUE.md).

### Catalog expansion (2026-11-09)

The maintainer's priorities: men's suits, trousers, casualwear, denim, dresses, shirts and
neckwear, and garments from outside Western tailoring. Pages are **book pages from each
contents list**: find the PDF page and the plate before starting, and add the offset to
SOURCE_NOTES.md. Same-source alternatives (a second button count, a double-breasted front)
are probably variants of the row above them, not designs: decide after reading the plate.
Rows 38–46, 48, 49, 52–57, 54b and 54c are done, and 47, 50 and 51 were dropped for FreeSewing's Devon, Trayvon and Benjamin:
[BUILT_QUEUE.md](BUILT_QUEUE.md).

| # | Design id | Garment | Source and pages | Start from | Lane | Notes | Status |
|---|---|---|---|---|---|---|---|

### Modern books (2026-11-15)

The books in SOURCING.md "Sources in use" and "Next modern sources", used for methods and proportions
only and credited "inspired by" with a full citation and the spec's `about.taken` (M1–M2, done:
[BUILT_QUEUE.md](BUILT_QUEUE.md)). They're in copyright, so this list names the book, not its pages,
and each design's public text is written from our own design, never from the book's text. Items are
chosen by what the wardrobe lacks and what each unblocks for the least new code, in our own garment
categories: never by working through a book's chapters or list of blocks. A row in a book not yet in
use also confirms that book.

M20–M40 were added 2026-12-24 from Aldrich's three books, after comparing them with the catalog;
rows are in suggested order (options on existing designs first, then the largest gaps), so their
numbers aren't. The plates of most were looked at, not drafted from. Threadloop hasn't been searched
for any of them: do that first.

| # | Design id | Garment | Source | Start from | Lane | Unblocks / notes | Status |
|---|---|---|---|---|---|---|---|
| M23 | `dungarees` (`dress` variant) | Dungaree dress | Aldrich 2009 children's wear (dungaree skirts) | `dungarees` | A | The bib, braces and pockets stay; a flared skirt replaces the legs. If the legs can't be swapped by option, make it a design | open |
| M11a | `shirt-dress` | Shirt dress, adults' and children's | Aldrich 2015 women's wear (yoked, gathered, belted); Aldrich 2009 children's wear (shirt-style dress) | `shirtwaist-dress` | C | Compare with `shirtwaist-dress` first: what's new is the shirt yoke, front strap, collar and cuffs. A variant if that's only options | open |
| M11b | `smock-dress` | Smocked dress, children's first | Aldrich 2009 children's wear | `childs-dress` | C | Front fullness gathered into a yoke, three times its width in the source. Supplies shirring or smocking (a gap): mark the smocking depth and rows | open |
| M20 | `trench-coat` | Trench coat | Aldrich 2015 women's wear | `raincoat` or `ulster` | D | Double-breasted, storm flaps front and back, back pleat, shoulder and sleeve straps. The source's sleeve is set in; ours may offer the raglan. Supplies the wrist strap (`cuff-tab`) | open |
| M21 | `track-jacket` (`raglan` fleece variant) | Track jacket and fleece jacket | Aldrich 2015 women's wear; Aldrich 2006 menswear | `cardigan` on Bibi | I | Zip front, rib cuffs and hem, stand collar; pairs with `joggers`. The raglan needs a knit raglan sleeve: build the set-in jacket first | open |
| M18 | `swimsuit`, `bodysuit` | Swimsuit, leotard and bodysuit | Aldrich 2015 women's wear (separate body and swim blocks); Aldrich 2009 children's wear; Cole 2016; Joseph-Armstrong 2010 | new knit body | I | Swim and sports knit: lining, elastic edges, crotch gusset. Aldrich drafts the body from measurements, so start there and use Cole for stretch | open |
| M25 | `collarless-jacket` (`peplum` variant) | Collarless dressmaker jacket | Aldrich 2015 women's wear | `tailored-jacket` | E | Round neck, side panel, welt pockets, one-piece sleeve; the variant adds a flared peplum from the waist | open |
| M26 | `straight-skirt` (`godet` variant) | Straight skirt with a back vent | Aldrich 2015 women's wear | `two-piece-skirt` | B | We lack one (only FreeSewing's Penelope). The source gives inverted pleats, not a vent, so the vent is ours. Supplies `skirt-pencil`, which the knit skirt needs; the variant is panelled with godets | open |
| M24 | `bathrobe` | Bathrobe with sleeves cut in one | Aldrich 2006 menswear; Aldrich 2009 children's wear | `kimono-dress` for the sleeve, `dressing-gown` for the roll collar and belt | D | Easier to sew than `dressing-gown`, which has set-in sleeves. The children's draft adds an underarm gusset. A robe with a kimono-cut sleeve, not a traditional kimono: name and mark it so | open |
| M36 | `jersey-pyjamas` | Knit pyjamas, children's first | Aldrich 2009 children's wear | `t-shirt` or Bibi, and `joggers` | I | Easy top with rib neck and cuffs, one-piece pull-on trousers; long and short versions. Children's nightwear has flammability rules: state them, and review fit and fabric before offering it | open |
| M38 | `wrap-top` | Wrap top with a midriff band | Aldrich 2015 women's wear | `wrap-dress` | I | FreeSewing's Tina, the only one listed, is held. Gathers at the midriff from the bust dart; a variant of `wrap-dress` if the skirt can be dropped | open |
| M27 | `tunic-top` (`smock` variant) | Square-yoked jersey tunic | Aldrich 2015 women's wear | `shift-dress` or Bibi | I | Gathered body below a yoke, elastic waist casing; the variant has a flared body and gathered sleeves. Knit, unlike the tree's woven tunic with a split neck | open |
| M39 | `shirt-jacket` | Shirt jacket (shacket) | Aldrich 2006 menswear (easy overjacket) | `chore-coat` or `service-shirt` | D | Front and back yokes, patch pockets, underarm ease in the sleeve. Must differ from `chore-coat` in more than its yoke, or be its variant | open |
| M40 | `safari-jacket` | Safari jacket | Aldrich 2006 menswear (semi-fitted jacket) | `hunting-coat` | D | Four flapped patch pockets, shoulder straps, belt. The source's belt spans the back only; a full belt is our choice | open |
| M28 | `swing-coat` | Swing coat | Aldrich 2015 women's wear | `kimono-jacket` or `balmacaan` | E | Raglan seams taken from a sleeve cut in one, flared panels, shaped collar. A new silhouette for us | open |
| M31 | `sports-skirt` | Sports skirt with attached shorts | Aldrich 2015 women's wear | `leggings` | I | Flared knit skirt over fitted pants. After M18, which supplies the knit leg edges, and M26 | open |
| M32 | `t-shirt-dress` (`panelled` variant) or `knit-dress` | Fitted panelled knit dress | Aldrich 2015 women's wear | `t-shirt-dress` | I | Front side panels shape the waist without darts | open |
| M33 | `pleated-dress` | Pleated dress with a low waistband | Aldrich 2015 women's wear | `shift-dress` | C | Square neck, pleats from a yoke, a band at the hip, pleated skirt. Compare with `childs-dress` and `fitted-dress.dropped` | open |
| M35 | `yoked-duster` | Full-backed coat with over-yokes | Aldrich 2006 menswear | `overcoat` | D | Back gathered into a yoke under a loose cape yoke, back vent, strap front, tie belt | open |
| M30 | `baby-dungarees`; `sleepsuit` (`footed` variant) | Baby dungarees, footed sleepsuit | Aldrich 2009 children's wear | `sleepsuit` | G | Snap opening along the inner legs. Needs the infant safety review (`designs/safety`) before baby sizes are offered | open |
| M29 | `snowsuit` | Hooded snowsuit | Aldrich 2009 children's wear | `sleepsuit`, `windbreaker`'s hood | G | Front zip running on through the crotch seam, rib cuffs, attached hood. Needs the infant safety review: hood, zip, overheating and car-seat use. After M30 | open |
| M19 | — | Kim and Kim, *Patternmaking for Menswear* | On hold until the maintainer's print copy arrives | — | — | — | held |

### FreeSewing designs

FreeSewing's own designs are listed under Inspired Designs (decided 2026-11-09; F0–F12 done, see
[BUILT_QUEUE.md](BUILT_QUEUE.md) for the mechanism and each design's notes). Still open:
- **F0, the editor's `docs` view** still points at FreeSewing's docs: re-pointing it at our pages
  needs a patch.
- **Tina (F7) is held:** its title point is NaN at every size (it reads `options.lengthBonus`, which
  it doesn't have); the geometry is fine. List it when FreeSewing fixes that.
- Not planned: Jane, Lucy, Lunetius, Tiberius, Walburga, Sunny, the toys and costumes.

The Bella, Bibi, Noble blocks, rib bands (B1–B4) and our designs on them (K1–K6) are done:
[BUILT_QUEUE.md](BUILT_QUEUE.md).

### Buildable now, needing a source or a decision

Every element of these is covered (`COVERAGE.md`, ◐), so each is a spec on an existing base. Queue them
when a source turns up, or as our own designs.

Button-down collar shirt (a `dress-shirt` variant), shirtwaist blouse, shawl-collar waistcoat,
utility vest, wrap coat, poncho, neckerchief, blouson dress. (The overshirt is covered by the shirt
jacket, M39. The blazer, grandad shirt, safari jacket, bathrobe and track jacket are queued above.)

**In Aldrich's books but not queued:** the denim jacket and swim trunks (listed from FreeSewing: Devon,
Shin); anoraks, duffle coat, nightshirt, waistcoat, jeans and gored, circular and yoke skirts (built);
medical trousers (a pull-on trouser only, with nothing on what scrubs need); the lingerie block's
petticoats (close to `slip` and `princess-dress`; still research).

### Source-backed follow-ups

The four scans have been inspected. Sheifer's skirt coat and Vincent's pantry jacket are drafted:
[BUILT_QUEUE.md](BUILT_QUEUE.md). The remaining distinct garments need construction beyond an
option change; take them after the open catalog and modern-book rows above.

| # | Design id | Garment | Source and pages | Start from | Lane | Needed construction | Status |
|---|---|---|---|---|---|---|---|
| X1 | `corset-coat-17` | Seventeen-piece corset coat | Sheifer 1908 `nssheiferssystem00shei`, text PDF p. 48, plate p. 49 | `princess-coat` | E | Curved full-length gores from shoulder/bust to hem; the 18-piece is a center-back-seam variant | open |
| X2 | `corset-coat-22` | Twenty-two-piece corset coat | Sheifer 1908, text PDF p. 52, plate p. 53 | X1 | E | Additional shaped gores; compare against X1 before making a separate design | open |
| X3 | `khaki-knickerbockers` | Officer's khaki knickerbockers | Vincent, *British Military Uniforms* `militaryuniformsbritish-images`, text PDF p. 9, plate p. 10 | `cycling-breeches` | A | Forward-shifted lapped side opening, calf vee and two-button 4 in lower bands | open |
| X4 | `service-frock` | Universal service frock | Vincent, *British Military Uniforms*, text PDF p. 11, plate p. 12 | `military-tunic` or `prince-albert-jacket` | D | Waist seam, box-pleated breast patches, bellows skirt pockets, back vent, turned lapels, sleeve slash and shoulder straps | open |

Vincent's *Jacket Cutting* scan is image-only and skips printed pp. 57–60. Its seamless lounge
(printed pp. 63–64/PDF pp. 58–59, Plate 29/PDF p. 60) is a seam-construction experiment rather
than another garment type; don't queue it without a separate construction decision. Ratner 1908
`ratnersuptodatem00ratn` exposes Diagram 24, "Improportion Coat" (PDF p. 84), as a fit correction,
but no reliable instruction-and-plate pair for a distinct garment in this copy. A better scan
would be needed to cite one.

### Infant wear safety

S1 (the review) and S2 (the automatic check) are done: [BUILT_QUEUE.md](BUILT_QUEUE.md). New infant
wear (sleepsuit, snowsuit) can go ahead: add its review before it's offered at the baby sets.

| # | Item | Scope | Status |
|---|---|---|---|
| S3 | Enforce restrictions in the editor | The site's pattern editor applies a review's `restrict` at baby sizes (Onyx: hide `zipperPosition: none`), instead of only stating it on the page | open |

### Blocked
| Item | Needs |
|---|---|
| Open+Pattern British 95 combat shirt, CS95 UBACS shirt, combat rain jacket, Finnish M62 and Bundeswehr reversible jackets, MA-1 bomber, M54 jacket, Zeltbahn | Downloads from openpattern.io (a checkout asking for contact details): the maintainer downloads them. Then each is an item like the field trousers (CC BY 4.0, credit Open+Pattern). |
| Review of `designs/t-shirt` | Written by another agent outside the usual workflow; reviewed when the maintainer asks. |
