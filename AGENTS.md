# Agent quick start

For any coding agent adding a design to PublicSewing. This is the short loop, meant to be read for
every garment. [CONTRIBUTING.md](CONTRIBUTING.md) has the reasoning and examples: read it once, then
go to the matching step only when something here isn't enough.

**If `BUILD_NOTES.md` exists at the repo root, read it first.** It's the git-ignored notes file for
this machine: its tools, what's been learned, and any private context. If it doesn't exist, make one
(CONTRIBUTING.md, "Your notes file") and add to it as you work. Never put machine details or people's
names in a tracked file.

**Don't push unless told to, each time:** a push to `main` deploys the site. Ask rather than guess
when the source can't carry the garment or a choice is the maintainer's.

## One garment
Work in `designs/`, with one commit per garment. Stage files by name.

1. **Take the item.** The first `open` row in [BUILD_QUEUE.md](BUILD_QUEUE.md), unless you've been
   given one. Its notes, base and pages are guesses.
2. **Check what's known.** The book's row in [SOURCE_NOTES.md](SOURCE_NOTES.md): page offset and
   quirks. Add to it whatever you learn about the book.
3. **Read the source.** Text first, then only the plate pages:
   ```bash
   pdftotext -layout ../corpus/<id>/<id>.pdf "$S/book.txt"           # search for the garment's name
   pdftoppm -f <pdf page> -l <pdf page> -r 130 -png ../corpus/<id>/<id>.pdf "$S/p"
   ```
   Read fractions from the image. Take a scale from the plate for what the text omits.
4. **Choose the base** from the construction the plate shows. Find the garment's type in
   `designs/garments/COVERAGE.md`: its traits name the designs to copy from. Then read that spec and its brief:
   `grep -l "<word>" */spec.yaml`. A look reached only by options is a variant, not a design.
5. **Write** `<design>/spec.yaml` and `src/index.mjs` (copy a sibling's). Each source number is an
   option default with a comment. `node tools/measures.mjs <set> <measurement>` gives the divisor.
   `grep -n "^  <name>:" labels.yaml` before naming an option.
6. **Draft now:** `node tools/probe.mjs <design> <set> '<options json>'`, at the source's size, then a
   child, an adult and `stoutMale48`.
7. **Test,** with a `plain` variant and one that pulls the defaults apart, also in `tools/variants.json`:
   ```bash
   node --test --test-reporter=dot test/<design>.test.mjs test/variants.test.mjs test/labels.test.mjs test/declared-measurements.test.mjs test/brief.test.mjs > "$S/t.txt" 2>&1; echo "exit $?"
   grep -E "AssertionError|Error:" "$S/t.txt" | sed 's/[0-9.]\+/N/g' | sort | uniq -c | sort -rn | head
   ```
8. **Shared `lib/` file changed?** Snapshot its family from the committed version (CONTRIBUTING.md, Step 7).
   Buttons on a front: `node tools/buttons.mjs <design>`.
9. **Look.** One sheet beside the plate; then a child and a stout size:
   ```bash
   NODE_PATH=$(npm root -g) node tools/compare.mjs <design> --pages <pdf pages> --sets <set>
   NODE_PATH=$(npm root -g) node tools/render.mjs <design> usdaBoyC5 stoutMale48 --png
   ```
   **Infant wear:** a design offered at the baby sets or in the `babies` category needs a review in
   `designs/safety/infant-reviews.yaml` against `infant-checklist.yaml`; `test/infant-safety.test.mjs`
   fails without it.
10. **Write `BRIEF.md`** from the template in CONTRIBUTING.md, Step 9, keeping apart what the text states, what you read from the plate and what's ours. A source still in copyright gets the shorter brief described there: nothing expressive from the book, and no quotations in the brief or spec comments. `test/brief.test.mjs` checks its sections. Then give the design its entry in `before-you-sew.yaml`: a garment family, plus only what's particular to it.
11. **Finish.** Copy the shape of the last garment's commit: `git show --stat HEAD`, then
    `git show HEAD -- designs/CATALOG.md designs/README.md SOURCING.md WARDROBE_GAPS.md BUILD_QUEUE.md`.
    Run `NODE_PATH=$(npm root -g) node tools/preview.mjs <design>`, add the
    design to the muslin report, and set the queue status. Its line drawing is made from the pattern later, by the maintainer's
    scripts: write no illustration prompt. Then `npm run build` in `site/` and
    `NODE_PATH=$(npm root -g) node tools/page-check.mjs <design>`. Add the design to its type in
    `designs/garments/tree.yaml`, mark any element you built as covered, and run `node tools/garments.mjs`.
12. **Report** what you changed from the source and anything you didn't run or verify. Add a line to
    your notes on what cost time.

`$S` is any scratch directory outside the repo, not `designs/tools/_*` or another folder inside
it. Run `npm run test:affected` (in the background) before a push: it tests what your changes can
affect, as the pull request will. The full `npm test` runs nightly, so you rarely need it.

## Pattern maps (piece numbers, seam codes, stitch key)
The chore coat has one (the boys' work coat inherits it); [PATTERN_MAP_ROLLOUT.md](PATTERN_MAP_ROLLOUT.md) is the plan and
its status. Before adding or changing one:
- **Map records go where the browser can read them.** The site's download buttons build the SVG and
  PDFs in the visitor's browser, which has only the bundled specs. Pieces, codes, stitches and
  anchors belong in the design's `spec.yaml` (`patternMap:`, SPEC.md "Pattern map").
  `construction.yaml` holds the sewing steps only. Never test a design
  id in a shared file: ask `mapFor(Design)` (`lib/pattern-map.mjs`).
- **Anchor on drafted geometry**, a path and a fraction along it, never a coordinate.
  `node tools/map-check.mjs <design> [set] [options json] --names` lists each piece's paths and points;
  without `--names` it reports labels off their seam, overlapping each other, the title block,
  snippets or the grainline. Run it at an adult, a child and `stoutMale48`, and with each variant
  that turns pieces off, with `--size 16` (page preview) and `--size 8` (downloads).
- **Prove a refactor changes nothing:** `node tools/snapshot.mjs <design> save` before,
  `compare` after. It also compares the page preview, every download file and the map text.
