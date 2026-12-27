# PublicSewing

Made-to-measure sewing patterns for practical, timeless garments, available free of charge.
PublicSewing brings documented designs together so more people can make and adapt useful clothes.
Draft to your own measurements or use a size set, including children's and babies' sizes. Not for commercial AI training.

PublicSewing adds garments that [FreeSewing](https://freesewing.eu) doesn't have, and lists some of
FreeSewing's own designs beside them, credited as theirs (`designs/freesewing.yaml`). Our designs
draw on public-domain drafting books and documented newer sources used within their rights.
Community members can also submit measured garments for future designs. Each design credits its source and records how the
reference became a pattern. The geometry generally comes from FreeSewing's community-developed
blocks and is redrafted to the wearer's measurements; a few designs use other construction.
Historical accuracy is not a goal.

PublicSewing is a separate project built on FreeSewing's MIT-licensed packages and the work of its
contributors. It is not part of FreeSewing and isn't endorsed by it.

## Status

**Every design is a draft. None has been sewn yet.** Automated checks draft the designs against
the project's adult and children's measurement sets (baby sizes for the designs offered in them), and check
that seams meant to join have matching lengths. These checks catch drafting errors; they do not
verify fit on a person. A design is marked `tested` only after someone has sewn a
muslin and recorded the result in its brief. If you sew one, please report what happened.
Some designs are also draped in a 3D cloth simulator ([designs/drape](designs/drape/README.md)):
a check that the pieces sew together into the garment, not a fit result.

| | Some of the designs |
|---|---|
| Coats and jackets | `chore-coat`, `peacoat`, `trench-coat`, `balmacaan`, `cape`, `womens-box-coat`, `harrington-jacket` |
| Tailoring | `suit-jacket`, `waistcoat`, `suit-trousers`, `dinner-jacket`, `tailored-jacket` |
| Shirts and tops | `dress-shirt`, `work-shirt`, `peasant-blouse`, `t-shirt`, `henley`, `cardigan` |
| Trousers and shorts | `jeans`, `work-pants`, `womens-trousers`, `shorts`, `joggers`, `leggings` |
| Dresses and skirts | `shirt-dress`, `wrap-dress`, `shift-dress`, `gored-skirt`, `pleated-skirt`, `kilt` |
| Workwear | `coverall`, `dungarees`, `bib-overall`, `aprons`, `shop-coat` |
| South Asian and Middle Eastern | `kameez`, `salwar`, `churidar`, `kalidar-kurta`, `choli`, `kaftan` |
| Sleepwear, underwear and swimwear | `pyjama-jacket`, `nightgown`, `bathrobe`, `boxer-shorts`, `slip`, `swimsuit` |
| Children's and babies' | `girls-coat`, `childs-dress`, `smocked-dress`, `pinafore`, `sleepsuit` |

**[The full catalog](designs/CATALOG.md)** lists every design with its source. To browse them with
drawings, see [publicsewing.org/designs](https://publicsewing.org/designs).

[WARDROBE_GAPS.md](WARDROBE_GAPS.md) compares a full wardrobe against what FreeSewing already
has and lists what's next.

## Using it

**On the web: [publicsewing.org](https://publicsewing.org).** Each design has a page with the
pattern tool (your measurements or a size set, options, a tiled A4 or Letter PDF to print), its 3D drape and
its brief, plus a measuring guide, a muslin checklist with a report form, sewing lessons and a guide to
copying a garment and submitting it. The site is in
[`site/`](site/README.md).

The designs are in [`designs/`](designs/), an npm workspace (Node 22).

```bash
cd designs
npm install
npm run test:affected                                 # what your changes can affect: usually all you need
npm test                                              # every design at every size (many minutes; runs nightly)
node tools/render.mjs chore-coat cisMaleAdult38       # 1:1 SVG in out/
```

[designs/README.md](designs/README.md) covers rendering, previews and adding a design. Each
design's `BRIEF.md` records its source pages, its pieces and how the source's proportions became
options. To turn another drafting book into designs, yourself or with a coding agent, see
[CONTRIBUTING.md](CONTRIBUTING.md); the garments still to build, in order, are in
[BUILD_QUEUE.md](BUILD_QUEUE.md).

## What's in the repo

- `designs/`: the designs, shared drafting code (`lib/`) and tests.
- `designs/CATALOG.md`: every design, with its source.
- `designs/sizes/`: the measurement sets FreeSewing doesn't ship: 75 children's sets, transcribed from
  the USDA body-measurement surveys of 1939, and baby and toddler sets (3 months to 3 years), from US
  government data of 1950 and 1975.
- `corpus/`: scans (PDF) of the books the designs draw on and of others kept for research,
  with [MANIFEST.yaml](corpus/MANIFEST.yaml) recording each one's origin and rights basis.
  Sources are cited by folder id, e.g. `draftingcottonga00simo`.
- `BUILD_QUEUE.md`: the ordered queue of garments still to build, and how to take one;
  `BUILT_QUEUE.md`: the finished items, with what each became.
- `SOURCING.md`: where the designs' sources come from, what makes one worth using, and what's held but not built; `SOURCING-ARCHIVE.md`: the full research log.
- `scripts/`: the corpus manifest and fetch scripts. `docker/`: the GarmentCode image the 3D
  drapes run in.
- **`archive/`:** an earlier approach, not maintained and not used by the designs: a Python
  pipeline that reproduced drafting systems point by point and checked them against the values
  the books print. Kept for its readings of the books; see [archive/README.md](archive/README.md).

## Sources and copyright

Each design's brief names its source, and the site's
[Sources page](https://publicsewing.org/sources) credits them. [SOURCING.md](SOURCING.md) lists every
source in use with the designs drawn from it.

**Public domain in the United States.** Drafting books published before 1931, by Simons (New York,
1916, 1918 and 1922), Vincent (London, 1890 and 1897), Mitchell (1921), Walker (1909), Merz (1911), Sheifer (1908),
Schorr (1917), Weiler (1915), d'Alessio (1906), Ben-Yûsuf (1909), Tilke (1922) and the Woman's
Institute (1915); and two later American books whose copyright wasn't renewed, by Simons (1945) and
Pivnick (1949).

**In copyright, used for their methods only.** ЕМКО СЭВ, vol. 3 (Moscow, 1988); Joseph-Armstrong,
*Patternmaking for Fashion Design* (2010); Aldrich's *Metric Pattern Cutting* for women's wear
(2015), menswear (2006), and children's wear and babywear (2009); Cole, *Patternmaking with Stretch
Knit Fabrics* (2016); and CBSE, *Basic Pattern Development* (2014). The designs inspired by them take
only methods, proportions and construction, which copyright doesn't cover. Their geometry is redrafted from
the wearer's measurements and their briefs are our own words. The books' text, figures and scans
aren't in the repository, and their authors and publishers didn't make or endorse these designs.

**CC BY 4.0.** The jumpsuit, T-shirt, anorak and field trousers are inspired by patterns from
[Open+Pattern](https://openpattern.io), licensed
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): the TuTa Boiler Suit (after Thayaht,
Florence, 1920), Standard T-shirt, US Tactical Smock and British CS95 Field Trouser. They're redrafted
from the wearer's measurements, and each brief lists what changed. Credit: Open+Pattern.

**Size data.** Children's sizes come from the USDA's O'Brien surveys (1939). Baby and toddler sizes come from
Commercial Standard CS151-50 (National Bureau of Standards, 1950), with some girths from a 1975
University of Michigan study for the Consumer Product Safety Commission.

`corpus/` holds scans of some of the public-domain books above, others kept for research, and the USDA
reports, which are US government works. The books were all published before 1931, so they are in the
public domain in the United States. Outside the US, a book's status depends on when its author
died (70 years after, in the UK and Germany). The British authors died long enough ago: Agnes Walker
in 1908, M. Prince Browne in 1921, W. D. F. Vincent in 1926. We haven't found when Gertrud Behrendsen
(*Anfertigung von Wäsche und Oberkleidung*, Leipzig, 1912) died; her book is public domain
in Germany only if she died before 1956. No design uses it.

Drafting methods, formulas, proportions and body measurements aren't copyrightable; the
expression of a book (its text, layout and illustrations) is. Book-based designs take their pieces,
proportions and construction from their sources; most designs get their geometry from FreeSewing's
blocks. All briefs are written in our own words. No source text or illustration is reproduced
outside `corpus/`.

## License

PublicSewing's own work is free to use, share and adapt, commercially or not, with credit, under
one extra condition: no commercial AI training (below).

Copyright © 2026 David Borowski II.

- **Source code** (JavaScript and Python files, Dockerfiles, build and test configuration,
  wherever they are): [MIT](LICENSE), with the Additional Term below.
- **Everything else of ours** (design specs, which are the patterns, briefs, documentation,
  rendered patterns and drape renders):
  [Creative Commons Attribution 4.0](LICENSE-CONTENT) terms, with the Additional Term below.
- **Not covered:** the scanned books in `corpus/` and the USDA measurements stay in the public
  domain; FreeSewing's packages, installed from npm, keep their own MIT licence; and the
  methods and measurements read from the books aren't anyone's to license.

You may sell the patterns, as long as you credit PublicSewing and pass the Additional Term on.
Garments sewn from them are yours to sell either way: copyright in a pattern doesn't extend to
the clothes made from it.

**No commercial AI training.** This work may not be used to train or fine-tune commercial
machine-learning models, including large language models. This is a licence term (the
Additional Term in both licence files). Using AI tools to work with it is fine, as long as the
service you use doesn't train on it: a paid plan with training turned off, or similar.
