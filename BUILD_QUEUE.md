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
brief, then the preview and docs of Step 10 (its line drawing is made later, from the pattern). Also:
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

`lib/spec.mjs`, `labels.yaml`, `tools/variants.json` and the READMEs are touched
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

M41–M51 were added 2026-12-26 from Joseph-Armstrong's *Patternmaking for Fashion Design*, after the same
comparison, and come after them in suggested order. Again the plates of most were looked at, not drafted
from, and Threadloop hasn't been searched. Its cap and bell sleeves (`shift-dress`),
M41, the peasant blouse, M42, the kaftan, M43, the skirt hems, M44, the blouson
dress, and M46, the bustier and waist cincher, are done.

M52–M58 were added 2026-12-29: shared pieces of work that several missing garments wait on (movable bust darts, dropped shoulders,
support inside strapless clothes). Every setting's default leaves today's pattern as it is. Take M55 first, then M52–M54, M56 and M57,
and M58. Threadloop has free patterns for all three looks (searched by name 2026-12-29: 44 for "dropped shoulder", 320 for "gathered
bust", 18 for "strapless"); their sizing wasn't checked.

| # | Design id | Garment | Source | Start from | Lane | Unblocks / notes | Status |
|---|---|---|---|---|---|---|---|
| M49 | `swimsuit` (`lined`, `short-leg`, `skirted` variants) | Swimsuit with bust support, short legs or a skirt | Joseph-Armstrong 2010 | `swimsuit` | I | `swimsuit` has no bust shaping, so the lining comes first. Compare the skirted one with `sports-skirt` | open |
| M50 | `shell-top` (`raised-neck` variant) | Neckline raised above the neck, cut on | Joseph-Armstrong 2010 | `shell-top`; `collarless-jacket` after it | I | Completes `neck-raised`, partial now. The edge must stand clear of the neck and still pass the head, or open | open |
| M51 | `twist-dress` | Bias dress with a twisted front | Joseph-Armstrong 2010 | `slip` | I | Last: the twist can't be checked without cloth, and `slip` hasn't been sewn | open |
| M55 | `chore-coat` (`dropped-shoulder` variant) | Lowered armhole and dropped shoulder, as settings | Aldrich 2006 menswear; Joseph-Armstrong 2010 | `chore-coat` | D | New operation, 0 by default: armhole lower, side wider in step, shoulder carried past its tip, the sleeve's cap and length following. Pin in `boys-work-coat` | open |
| M52 | `shell-top` (dart variants) | Bust dart at the shoulder, neck, armhole or low on the side | Joseph-Armstrong 2010; Aldrich 2015 women's wear | `shell-top` | I | New `moveDart` in `lib/bodice.mjs`. Only the side dart moves: with the waist dart it would open wider than the shoulder on most women's sizes. Pin in `cowl-top`. After the pending change to Bella's armhole on sloping shoulders | open |
| M53 | `shell-top` (gathered, tucked, pleated and yoked variants) | Bust dart released into gathers, tucks or pleats, with or without a front yoke | Joseph-Armstrong 2010; Aldrich 2015 women's wear | M52 | I | Gathers at most about twice the seam they join; the rest stays a dart | open |
| M54 | `fitted-dress` (dart variants) | The same choices on the fitted dress, and the dart moved to the waist seam | Joseph-Armstrong 2010; Aldrich 2015 women's wear | M52, M53 | I | Check with one shoulder, blouson, raised and dropped joins, and the darted sleeve head | open |
| M56 | `shirt-jacket`, `dress-shirt` (`dropped-shoulder` variants) | Dropped shoulder on shirts with yokes | Aldrich 2006 menswear | M55 | D | The yoke seams cross the armhole and must follow it. Pin in `formal-shirt` and `shirt-dress`. `t-shirt` waits for its review | open |
| M57 | `shift-dress` (`dropped-shoulder` variant) | Dropped shoulder, plain or puffed | Aldrich 2015 women's wear | M55 | C | The same operation on the yoke garments' armhole. Pin in `childs-dress` and `kameez` | open |
| M58 | `strapless-dress` (`inner-bodice` variant) | Boned inner bodice, waist stay and padded cups; top edge shaped over the bust | Joseph-Armstrong 2010 | `strapless-dress`, with `lib/corset.mjs` | I | The dress's panels have wearing ease, so the support is a closer layer drafted from the girths, joined at the top edge. Whether it stays up needs a sewn muslin. To decide first: adults' sizes only, as the bustier? | open |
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
utility vest, wrap coat, poncho, neckerchief. (The overshirt is covered by the shirt jacket, built. The
blazer, grandad shirt, safari jacket (built), bathrobe, track jacket and blouson dress are queued above.)

**In Aldrich's books but not queued:** the denim jacket and swim trunks (listed from FreeSewing: Devon,
Shin); anoraks, duffle coat, nightshirt, waistcoat, jeans and gored, circular and yoke skirts (built);
medical trousers (a pull-on trouser only, with nothing on what scrubs need); the lingerie block's
petticoats (close to `slip` and `princess-dress`; still research).

**In Joseph-Armstrong's book but not queued:** the bikini top (listed from FreeSewing: Bee); gored, pleated,
circular, yoke and tiered skirts, princess and empire dresses, shirts, jackets, capes, hoods, dungarees,
knit tops, leotards and leggings (built). Its kimono sleeve gusset may help the bathrobe, M24.

### Source-backed follow-ups

The four scans have been inspected, and every garment taken from them is drafted (X1–X4, the skirt
coat and the pantry jacket): [BUILT_QUEUE.md](BUILT_QUEUE.md).

Vincent's *Jacket Cutting* scan is image-only and skips printed pp. 57–60. Its seamless lounge
(printed pp. 63–64/PDF pp. 58–59, Plate 29/PDF p. 60) is a seam-construction experiment rather
than another garment type; don't queue it without a separate construction decision. Ratner 1908
`ratnersuptodatem00ratn` exposes Diagram 24, "Improportion Coat" (PDF p. 84), as a fit correction,
but no reliable instruction-and-plate pair for a distinct garment in this copy. A better scan
would be needed to cite one.

### Infant wear safety

S1 (the review), S2 (the automatic check) and S3 (the pattern tool enforcing restrictions) are done:
[BUILT_QUEUE.md](BUILT_QUEUE.md). New infant wear (sleepsuit, snowsuit) can go ahead: add its review
before it's offered at the baby sets.

### Blocked
| Item | Needs |
|---|---|
| Open+Pattern British 95 combat shirt, CS95 UBACS shirt, combat rain jacket, Finnish M62 and Bundeswehr reversible jackets, MA-1 bomber, M54 jacket, Zeltbahn | Downloads from openpattern.io (a checkout asking for contact details): the maintainer downloads them. Then each is an item like the field trousers (CC BY 4.0, credit Open+Pattern). |
| Review of `designs/t-shirt` | Written by another agent outside the usual workflow; reviewed when the maintainer asks. |
