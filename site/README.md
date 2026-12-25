# site: publicsewing.org

A Docusaurus site: a page per design with the pattern tool, plus the measuring, sew and test,
learn, contribute, sources and credits pages. Static, on Cloudflare: its GitHub integration builds `main` and deploys it
(`../wrangler.jsonc`; headers in `static/_headers`), and gives every pull request a preview site. No accounts, no server, no cookies, no analytics.

```bash
npm install          # also applies patches/ (patch-package)
npm start            # generate + dev server on :3000
npm run build        # generate + static build in build/
```

Needs `../designs` installed (`npm install` there): the site builds the designs from it.

## How it fits together
- **`scripts/generate.mjs`** runs before every start/build. From `../designs` it writes
  `src/generated/` (specs with `extends` resolved, size sets, measurements per design),
  `docs/designs/*.mdx` (a page per design from its `BRIEF.md`, with the drape verdict from
  `designs/drape/README.md`) and `static/img/drape/`. All gitignored.
- **The pattern tool** is FreeSewing's editor (`@freesewing/react` `components/Editor`, MIT),
  in `src/components/PatternEditor.jsx`: backend off, our views only, a picker for our size sets,
  and FreeSewing's pattern stylesheet (`patternStyle.mjs`). Its FedEx Office export creates a
  full-scale, tiled ARCH E (36 × 48 in) PDF without a cover or cut-layout pages; users upload it
  themselves to FedEx Office's blueprint printing product. It recommends Black & White, 36 × 48 in,
  Standard White Bond Paper, no binding and vertical orientation, then printing at 100%.
- **`src/lib/collection.mjs`** replaces `@freesewing/collection` (webpack alias in
  `docusaurus.config.js`), so the editor sees our designs and not FreeSewing's 73.
- **`patches/@freesewing+react+4.10.2.patch`** (patch-package; FreeSewing's MIT notice
  applies to the patched files): editor state in localStorage, one key per design (4.10.2
  ignores `stateBackend` and keeps state, measurements included, in the URL); nothing that reaches
  FreeSewing's servers (no Save buttons, which need its backend; help from our own wording and
  figures, `src/components/Measure.jsx` and `ToolHelp.jsx`, not its pages in a frame; a drafting
  error links to our Measure page and issues); no Paperless setting (our designs draw no dimensions);
  no share links in
  the export view; the PDF cover page says PublicSewing, without FreeSewing's logo; a dedicated
  FedEx Office ARCH E export; exported files are named `publicsewing-<design>`.
- `@freesewing/react` imports packages it doesn't declare (`utils`, `i18n`, `plugin-i18n`,
  `plugin-svgattr`, `plugin-timing`, `react-markdown`), hence their place in `package.json`.
  Keep every `@freesewing/*` package at the designs workspace's version.
- **Variants:** a spec's `variants` (designs/SPEC.md) become a Variants section on the design's
  page, after the pattern tool: the settings to change, read from `labels.yaml` so they match the
  tool's menus (the build fails on an option the tool doesn't show), the variant's pattern pieces,
  and its line drawing if `drawings/<design>.<variant>.svg` exists. Its **Use this variant**
  button (`src/components/VariantButton.jsx`) sets those options in the tool and goes to it.
- **The Help page** (`docs/how-to-use.mdx`) names the tool's menus and buttons as visitors see them: when a
  label or a download changes, change it there and in `docs/sew-and-test.mdx` too.
- **The Measure page** (`src/components/Measure.jsx`): enter measurements beside an animated figure,
  saved as the pattern tool's "my measurements"; `/measure?for=<design>` shows only what a design needs.
  A new measurement needs its wording in `guide` there. The figures are FreeSewing's, copied into
  `static/img/measure/` from a fixed commit by `scripts/fetch-measure-figures.mjs`, and the tool's
  measurement help shows them instead of FreeSewing's page.
- **`inspired.yaml`:** the designs on Inspired Designs (`/inspired`), from a rub-off, a tracing or an
  original still in copyright. Every other design is on Historical Designs (`/designs`). A design's
  own page is at `/designs/<id>` either way.
- **`external.yaml`:** others' patterns, listed among ours on Inspired Designs and tagged External:
  a link out, with no page or files here. An entry's `ours` links it with the design drafted from it,
  and gives that design its note asking people to donate, linking to the garment's page on their site.
  The build fails on a design from Open+Pattern with no such entry.
- **Adding a design:** nothing to do here, except adding it to the dropdown in
  `.github/ISSUE_TEMPLATE/muslin-report.yml`.
