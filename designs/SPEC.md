# Design specs

Every design is `<design>/spec.yaml`, built into a FreeSewing design by `lib/spec.mjs`
(`<design>/src/index.mjs` only loads it). A spec is data: a block, options, and pieces made
by named operations. [chore-coat/spec.yaml](chore-coat/spec.yaml) is the plainest example.

## Top level

| Key | What |
|---|---|
| `about` | The design's data: `id` (prefixes its piece names), `name`, `category` (its section on the site's Designs page and sidebar: one of `lib/categories.mjs`), `description`, `difficulty`, `tags`, `techniques`, `version`, `source` (book, figure, corpus folder id), `preview` (the measurement set of the pattern-pieces preview on its site page, default `cisMaleAdult38`; `tools/preview.mjs`). `sizes: babies` or `adults` limits who it is for: `babies` offers only the baby and toddler sets in the pattern tool, and `adults` leaves the children's out; the variants test follows them. |
| `block` | The FreeSewing block it starts from: `brian`, `bent`, `titan`, `breanna`, `sarah`, `bella`, `bibi`, `noble` (`blocks/`). A flat-cut design (the jumpsuit) names one but drafts no piece from it. |
| `options` | Every option, with the source's number as its default. An option with a block option's name replaces it (the gored skirt sets Sarah's `length`, and hides Sarah's unused options by leaving out `menu`). `{ pct, min, max, of: chest, menu }` is a percentage (of a measurement with `of`); `{ count, min, max }`, `{ bool }` and `{ dflt, list }` as in FreeSewing. The pattern tool labels options from [labels.yaml](labels.yaml) by name (`npm test` checks every shown option has one); `title:` and `description:` on an option override that label for this design. |
| `pieces` | The pattern pieces, in order (below). |
| `variants` | The same pattern with other options, shown on the design's page: `<key>: { name, description, options: { <option>: <value> } }`. Each option must be shown in the pattern tool (have a `menu`); the page's instructions come from `labels.yaml`. `tools/preview.mjs` renders each one, `site/drawings/<design>.<key>.svg` is its line drawing (made from the pattern by the maintainer's scripts; the page builds without it), and `test/variants.test.mjs` drafts each at every size. Not inherited through `extends`. |
| `extends` | Start from another spec file: its pieces, block and options. This spec's `options` entries are merged into the parent's (`buttons: { count: 5 }` changes only the default); its `pieces` are added, or replace the parent's by key. A parent with no `about` is a template (`templates/`): its pieces take this design's name. |
| `without` | With `extends`: the parent's options, pieces and pattern-map codes this design doesn't take, `{ options: [...], pieces: [...], codes: [...] }`. A name the parent hasn't got is an error. |
| `patternMap` | Printed piece numbers, seam and placement codes and a stitch key, drawn on the page preview, the SVG and PDF downloads and the drape input (below). Inherited through `extends`; a spec's own map replaces it, `patternMap: false` drops it, and `patternMap: { merge: true, pieces, codes }` adds to it (a `null` piece number or code drops the inherited one). |

## Pieces

A piece is either drafted by operations or made by a piece type.

**Drafted:** `from: <block>.<part>` (e.g. `brian.front`) or nothing (a new piece, with
`after: [pieces]` it needs drafted first), then:

| Key | What |
|---|---|
| `hide` | `tree` hides the block's own parts; or FreeSewing's `{ self, from, inherited }`. |
| `if` | An option expression: when it's false the piece isn't cut (`if: sleeves` on Bibi's sleeve, which hides itself when `sleeves` is off). Typed pieces take `if:` too. |
| `measurements` | Measurements it needs beyond what its operations declare. On a typed piece (`part:`) too, with `options`. |
| `options` | The spec options it uses (a list), or `all`. |
| `let` | Named values for its operations, worked out in order (`ext: chest * buttonExtension`). |
| `ops` | Operations, run in order: `- <operation>: { arguments }`. Any operation takes `if:`. |
| `addOps` | On its own (with `options` if needed) in a spec that extends another: the parent's piece, with these operations run after its own. |

**Piece types** (`part: <type>`, with their own keys): `facing` (`cut` an expression: 1 where the other front has a band),
`shirtBand` (a shirt's band down the buttonhole front, twice the button stand wide, CF down its middle; store `coat.shirtBand`),
`coatFly` (the hidden button strip of a Brian coat's fly, after `flyFront`), `zipFlap` (a buttoned flap over a zip, `width`, sewn into the
front edge, after `zip` and `buttons`; store `coat.zipFlap`), `backNeckFacing`, `sleeve`,
`hat` (measurement-only `hat` block; `kind: brim`, `tip` or `band`, in that order; `lib/hat.mjs` sizes an oval opening to `head`, cut as two mirrored brim halves, one oval tip and two crown band halves; `hat.brim`, `hat.tip`, `hat.band` store the joining seam lengths),
`raglanSleeve`, `pocket`, `flap`, `belt`, `backPanel`, `sideBody`, `library`, `welt`,
`weltBag`, `yokePiece`, `yokeSleeve`, `sleeveBand`, `placket`, `neckBand`, `legBand`,
`strip` (a rectangle: `length`, `width` expressions, `fold`, `cut` (a number or an expression), `material`, `label`, `options` its own; e.g. a
waistband or fly shield, its grain along its length; its size goes to `trousers.strips.<piece>`),
`sailorCollar` (a sailor collar on a yoke garment's V neck, the front's `vNeck` option: `depth` below the CB neck, `width` out from CB; store `yoke.sailorCollar`),
`flatCollar` (a flat, Peter Pan collar on a yoke garment's round neck, traced from the joined back and front: `width`, `round` its corners' radius, `lap` degrees the front is turned over the back at the neck point, for a slight roll; in halves over a back opening; store `yoke.flatCollar`),
`turnBackCuff` (a yoke sleeve's turned-up cuff, cut to the band of the sleeve it lies on; the design's options `turnBackCuffs`, `turnBackDepth`, `turnBackStand`; store `yoke.turnBackCuff`),
`frill` (a frilled collar on a yoke garment, cut in a curve, `width` and `ripple`; store `yoke.frill`),
`halfCollar` (a flat collar on the front only, shoulder seam to CF, `width` and `round`; store `yoke.halfCollar`),
`culotte` (a divided skirt's `which: front` or `back` from a three-gore `skirtLayout`: the centre edge carried to `crotch` mm and out by `ext`, the inseam straight down; `zip`; store `skirt.culotte.<which>`),
`legInOne` (a trouser leg cut in one: the back and front, both drafted with `straightOutseam`, joined on the outseam line; store `trousers.leg`; `fall: { below, centre, buttons, inset }`, a drop front, the waist cut back to `trousers.<which>.fit` (`keepFit` on `trouserLeg`) at a V on the outseam's line, a fold marked from its tip; store `trousers.fall`),
`rib` (a knit rib band or cuff sized from the edge it finishes: `edge` in mm, `stretch` the fraction it's shortened by (default 0.15), `height` finished, `round: true` for one joined into a ring; cut double and folded, quarter notches; `rib.<piece>` holds `edge`, `length`, `stretch`, `height`; `lib/rib.mjs`), `polygon` (a straight-edged piece from its corners: `points` a list of [x, y] expressions, `allowance` per edge in seam allowances, `interfaced` to cut it in interfacing too, `fold` the index of the edge on the fold, `notches` (one with a null coordinate, from an `if`, is left out), `buttons`, `buttonholes`, `lines` (marks), `let` values first, `cut`, `material`, `label`; `grain` its arrow's two ends, or `lengthwise: true` for a strap, belt or tie, else it runs up the middle; its edges' lengths go to `polygon.<piece>`),
`suitPiece` (a flat-cut suit's `piece`: `sleeve`, `armGusset`, `crotchGusset`, `facing`, `band`, `breastPocket`, `lowerPocket`, sized by `suitBody`),
`kiltApron` and `kiltPleats` (a wrap kilt's pieces, from `kiltLayout`), `skirtYoke` (a yoked skirt's yoke, `which: front` or `back`, on the fold, from `yokeLayout`), `yokeGore` (its gores, `which: back`, `sideBack`, `sideFront` or `front`; back and front on the fold; `zip` an expression, the side zip's end below the waist, notched on the side gores), `goreFacing` (the facing for a gore's rise above the waist, `index` as the gore's; hidden with no rise; store `skirt.riseFacing`), `gore` (a gored skirt's gore from `skirtLayout`: `index` 0 is the front panel, on the fold; a gore past the design's count is left out; `zip` an expression, the CB zip's length, notched on the last gore; `pleat: { style, hip, hem, if }`, a pleat underlay below the seat line, `hip`/`hem` mm wide, on the gore's CB edge (`side`) or both edges (`box`, never the CF fold), the gore's edge marked as the fold),
`body3Skirt` (a skirt in one piece on a body3 body cut off above the seat line, which `lengthBelowWaist` does: `length`, `lean`, `round`, `facing`; `pocketLen`, `pocketBelow`, `pocketAt`, `pocketFlap`, a set-in flap pocket for `flap`, `welt` and `weltBag` pieces; `lining: true`, the same from the facing's inner edge; store `blouse.skirt`),
`circular` (a circular skirt's `which: front` or `back` from `circularLayout`; `zip` an expression, notched on the back's CB; store `skirt.seams.<which>`),
`tunic` (Schorr's radial half panel from `tunicLayout`, cut twice with a central dart and matched front and back seams; store `skirt.tunic.seams`),
`frontLining` and `backLining` (a Brian coat's lining, `from` the front or the back; the back
takes `width:`, its back-neck facing's, and `pleat:`; `sleeve` takes `lining:` too, and
`slit:` (a cuffed sleeve's opening, its length; store `coat.sleeve.slit` and `.hem`),
`cuff:` (the finished depth of the cuff sewn to it, taken off its length, so that the two together are the sleeve's length; `yokeSleeve` takes it too),
and `lift:` (mm more in the underarm seam, for raising the arm; the cap keeps its length)),
`body3FrontLining` and `body3BackLining` (the same on a three-piece body, `from` its front or
back; the front takes `pocket:`, an inside breast pocket's opening length, its welt and bag the
`welt`/`weltBag` pieces with `store: blouse.insideWelts`; `sideBody` and `library` take
`lining:`), `cuff` (a shirt's cuff: `length`, `depth`, `lap` expressions; store `coat.cuff`),
`sleevePlacket` (a sleeve opening's continuous placket: `width` x the wrist, `store:` the
sleeve's store key, `yoke.sleeve` unless given), `fly` (a jacket's fly-front button strip from
`jacketLayout` or `boxLayout`: `width` x the lap), `library` also takes `vent: { if, length,
width, buttons }` (a buttoned vent on the two-part sleeve's back seam; the sleeve, `lib/two-part-sleeve.mjs`, is FreeSewing's with its inner seams trued and marks to match the armhole, or with the options `sleeveCut: tailored` and `tailoredCapEase` one drawn from the armhole; with `sleeveAngle`, in degrees, set in turned forward or back: its cap marks move round it, its outline doesn't), `raglanSleeve` takes
`which: one` (both halves in one piece, a dart for the shoulder seams),
`frontPanel` (a front cut by `frontYokeCut`: `panel: yoke` or `lower`, or cut at the waist too, `middle` (with `pleat`, `pleats`, `spacing`, `pleatAt`) and `skirt`, `from` the hidden
whole front; `keep:` marks the lower panel keeps, e.g. `[handPocket]`; `lining:` an expression,
true cuts it again in lining, as `backPanel` takes too), `hood` (`lib/hood.mjs`: a two-piece hood
sewn to the neckline; `target`, `spring`, `height`, `lean`, `depth`, `corner`, `casing` are
expressions, `lining:` an expression), `jacketPanel` (`material:` lining to cut it from lining; `lining:` an expression, true cuts it
again in lining; `library` takes `lining:` too), `setInPocket` (a flap, jet or bag of a set-in
flap pocket from `boxLayout`'s or `jacketLayout`'s `pockets`). `welt` and `weltBag` take
`store:` for a store key other than `blouse.welts` (`jacket.welts`). A piece
type's `if:` is an expression over options; when it is false the piece is left out.

## Operations

| Operation | Does | Library |
|---|---|---|
| `coatBack` / `coatFront` | Coat body on Brian: hem, seat, side seam, waist shaping, stout figures; the front's button stand, front corner, dropped hem, V neck (`neckY`). Both take `hemSa` (the hem's allowance in seam allowances: default 3, a turned hem; 1 for a hem sewn to a belt), `armholeCut: { drop, shoulder }` (a sleeveless armhole: lowered, the shoulder shortened by that share) and `dart: { x, top, bottom, width, letOut }` (a waist dart, open at the hem if `bottom` is below it; the side seam let out by `letOut` at most to straight); the front takes `chamfer: true` (the corner `r` cut off straight) and `fold: true` (a pullover: no front opening, CF on the fold). | `lib/coat.mjs` |
| `pulloverNeck` | A knit pullover's neck on Brian, opened until the neck edge, stretched by `stretch`, passes the `head`. Before `coatBack` / `coatFront`, with `which: back` or `front` and the same arguments on both. | `lib/coat.mjs` |
| `collar` | A turn-down or stand collar, cut on the fold. `key` (literal) stores it under another key than `coat.collar`, with its outer edge's length as `outer` (a shirt's stand, `coat.collarStand`, its fall sewn to that edge); `title` (literal) names the piece. A negative `spring` curves a band up to the front, and `round` rounds its front corner (the dress shirt's `grandad`). `turn` (degrees), in place of `spring`, draws an even arc with square ends: positive for a fall, negative for a stand (the shirts); with it, `buttons: { count, ext }` closes a tall collar (the winter coat's `funnel`). `end` (mm) narrows the collar in one sweep from CB to a front end this long (the suit jacket's, sized from `coat.lapel.notch`). | `lib/coat.mjs` |
| `hiddenStand` | A turn-down collar divided on a curve under its fold: `piece` `stand` or `fall` (one operation in each piece), `height` at CB, `reach` (0-1) along the neck to where the stand ends, `standTurn` and `fallTurn` in degrees; otherwise as `collar`. Stores `coat.collar` and `coat.hiddenStand`. | `lib/coat.mjs` |
| `wingCollar` | A one-piece wing collar on the fold: `target` (the neckline to the front edge), `ext` (the lap past CF), `rise`, `width` at CB, `front` (the band at CF), `wing` (the tip's height), `point` past CF. Stores `coat.collar`. | `lib/coat.mjs` |
| `shawl` | A shawl collar cut in one with the front. | `lib/coat.mjs` |
| `lapel` | A notched lapel and gorge on a round-necked front (`breakY`, `rollOut`, `gorgeAt`, `width`); the facing then runs to the shoulder. | `lib/coat.mjs`, `lib/lapel.mjs` |
| `backVent` | A back vent and CB seam (`length`, `width`); the back is then cut in pairs. | `lib/coat.mjs` |
| `buttons` | Buttons in rows, evenly from `top` to `bottom`. | `lib/coat.mjs` |
| `zip` | A zip up the front edge, from `top` (the neckline) to `bottom` (the edge's foot), following the edge where it bows out for a stout figure; the fronts should meet at CF (`ext: 0`). Coat checks take it in place of buttons. Store: `coat.zip`. | `lib/coat.mjs` |
| `flyFront` | A fly on a single-breasted front (Brian's or a three-piece body's), after its buttons: its stitching `width` in from the edge, and notches at the strip's ends; the front's own buttonhole marks go. Under a lapel, set the top button below its fold. Store: `coat.fly`. | `lib/coat.mjs` |
| `raglan` | Cut the back or front along a raglan line. | `lib/raglan.mjs` |
| `backYokeCut` | Mark a coat back's yoke line, to cut it into `backPanel`s (`yoke`, `middle` with `pleat`, `pleatAt`, `pleats`, `spacing`; `lower`, with `vent` a CB seam open to the hem; or `body`: yoke line to hem in one, with `gather` mm of cloth added at the fold to gather into the yoke). | `lib/panels.mjs` |
| `frontYokeCut` | Mark a coat front's yoke seam, from the front edge `depth` down to the armhole at `armDepth` (shares of CF neck to the chest line), to cut it into `frontPanel`s. | `lib/panels.mjs` |
| `body3Back` / `body3Front` | A three-piece body (back, side body, forepart) on Bent; `flare` (either): each seam edge out that much at the hem; a `lengthBelowWaist` above the seat line stops the body for `body3Skirt`; the back takes `vent: { length, width }`; the front takes `r` (a rounded front corner), `lapel: { breakY, rollOut, gorgeAt, width }` (a notched lapel), `toShoulder` (the facing runs round the neck to the shoulder, for a lining) and, per welt, `flap` (a flap this share of the mouth deep, into `coat.pockets` for a `flap` piece). | `lib/body3.mjs` |
| `serviceFront`, `serviceLining`, `bellowsPocket`, `serviceFlap` (piece types) | A three-piece front cut through at the waist (`panel`: body, with two darts, or skirt, its top hollowed by `spring` degrees) and its lining, both `from` a hidden whole one; and a bellows patch and a flap (`pointed`: three points) for `coat.pockets.<key>`. Give the whole front or lining `hide: { self: true, from: true, inherited: true }`, which any piece type now takes. Store: `coat.serviceFront`, `coat.serviceLining`. | `lib/service-front.mjs` |
| `yokeSide` | A yoke garment's back or front, into the store. A design's options can add, on a bodice to the waist: `blouse`, `waistShaping`, `waistRoom` (the least ease on the wearer's own waist), and a kimono sleeve (`kimonoLength`, `kimonoAngle`, `kimonoDepth`; close with `gusset`, `gussetSize`, `gussetOpening`, `kimonoHem`: `yoke.gusset` { size, open, across } for a `polygon` piece); under a yoke, a smocked front (`smockDepth`, `smockRows`: spread by `gathers` under the arms too); a back cut at its own level (`backYokeAt`, the front's side seam trued to it) and with its own fullness (`backGathers`). | `lib/yoke.mjs` |
| `bodiceNeck` / `bodiceWaist` | Reshape a Bella neckline and record its darted waist seam for a skirt. | `lib/bodice.mjs` |
| `sleeveHead` | Bella's sleeve with a darted head: `fullness` (x the cap) more cap, taken in by `count` darts up to `length` deep. Before `elbowSleeve`. Store `bodice.sleeveHead`. |
| `oneShoulder` | One edge from the wearer's right shoulder to under the left arm, in place of a Bella bodice's neck: the front one whole piece, the back two unlike halves (`side: kept` or `bare`). | `lib/bodice.mjs` |
| `elbowSleeve` | Bend Bella's long sleeve at the elbow (`bend` degrees), with a dart at the back edge (`dart` x its width). | `lib/bodice.mjs` |
| `dressWaist` | Move a Bella dress's skirt join above or below the natural waist (`shift` mm); record the joining seam for `dressSkirt`. `blouson: { drop, width, hips }` leaves the bodice loose and longer instead, its waist darts unsewn; `bodice.waist.<which>.loose` is its edge. | `lib/bodice.mjs` |
| `bodiceHip` | Carry a Bella front or back past the waist to a hip hem, with the waist dart continuing below the waist (`length`, `flare`); on a back cut in two, `zip` notches a centre-back zip's end that far below the waist. A long tunic's back (with `seat`) takes `fold: true` to be cut in one, folded down its centre. | `lib/bodice.mjs` |
| `wrapFront` | Extend a Bella front across centre front to a waist tip and run the neck edge diagonally to it (`overlap`); cut a mirrored pair. | `lib/bodice.mjs` |
| `wrapMidriff` | Cuts a crossing Bella front (after `wrapFront` and `bodiceWaist`) along a line from the side seam to the front edge: `height` of the way from the waist to the waist dart's point at the edge, `side` of that at the side. Above it both darts become gathers, and `snug` of the front edge is folded out into them; below it the waist dart closes, for the `midriff` piece type (`part: midriff`, after the front). Store: `wrapTop`, `bodice.waist.front.seam`. | `lib/wrap-top.mjs` |
| `princessDress` | Continue one Noble panel below the waist with matched princess and side flares (`panel`, `length`, `princessFlare`, `sideFlare`); the centre back takes `zip` to mark the end of a zip opening. | `lib/bodice.mjs` |
| `scoopedNeck`, `gatheredRaglan` | A blouse gathered at the neck, on Brian. `scoopedNeck` (before `coatBack` or `coatFront`) opens the neck: `which`, `widen` along the shoulder, `drop` at the centre. `gatheredRaglan` (after them, the front with `fold`) cuts the raglan line, leaving the neck `neckShare` of the way round, and adds `gather` at the fold; `eyelets` marks a drawstring's way out. The `gatheredSleeve` piece type (`gather`, `length`, `flare`) is its one-piece sleeve, widened if the neck would not pass the head. Store `peasant.*`. | `lib/gathered-raglan.mjs` |
| `coatHem` | Record a Brian body's lower edge after `coatBack` or `coatFront` (and optional raglan cut), under `coat.hem.back` or `.front` for a rib waistband. `raglanSleeve` with `which: one` also stores `coat.raglanSleeveHem`; both raglan operations take `hemSa` (1 for rib trim, 3 for a turned hem). | `lib/coat.mjs`, `lib/raglan.mjs` |
| `jacketBase` / `jacketLayout` | A princess-seamed jacket on Breanna: each side read in, then cut along its darts into panels, flared below the waist, with a lap, lapel and gorge. `waistGirth` (the waist with its ease) lets the princess seams out on a very full figure, where Breanna's waist falls short; always pass it. Optional: `underarm: { back, front, backSuppression, frontSuppression }` (an under-arm panel in place of the side seam, its seams leaving the armholes `back`/`front` (0-1) of the way in, taken in at the waist), `cb: { waist, hip }` (a shaped CB seam, in at the waist and at the seat line), `shawl: { width, lapel }` (a shawl collar cut in one with the front, in place of the lapel and collar), `rows` (double-breasted: two rows of buttons this far either side of CF, holes on the outer row; `boxLayout` takes it too). `closed` (no lapel: the front buttoned to the neck, the collar sewn round to the front edge; Merz's storm collar). `second: { at, suppression }` (with `underarm`): a second front seam from the side front's shoulder to the hem, splitting it into `middleFront` and `sideFront`. `backArmhole: { rise, chest }` (with `underarm`): the back seam leaves the armhole, not the shoulder, `rise` (0-1) of the way up to the shoulder point, `chest` x the back's waist width from the CB on the chest line. `waistSeam: { lapWaist, lapHip, pleatWaist, pleatHem, ventWaist, ventHem, spread }` (with `underarm`): every panel but the back stops at the waist, and their skirts are laid together as one `skirt` (and `skirtLining`); the lap narrows to `lapWaist` and widens to `lapHip`, with a pleat at the back seam, a CB vent, and `spread` more at the hem per skirt seam. `hemFlare`: each seam edge's width past its waist point at the hem, if more than the seat needs, every edge then `length` long so the hem rises at the seams. `cb: { waist: 0, hip: 0, flare: true }`: a CB seam flaring the same way, cut in pairs, the back lining too. `buttonBottom`: the last button this far below the waist. `frontSeamMin`: the front seam at least this far from CF at the waist, moved toward the side with the dart's width unchanged. `jacketBase` also accepts `backWaistWidth` (the narrow back panel's waist width from CB); `jacketLayout` accepts `backHemFlare` (that panel's separate hem flare). | `lib/jacket.mjs` |
| `jacketGores` | After `jacketLayout` with an `underarm` panel and a `second` front seam: three more seams a side, to the hem. `front` (`rise` up the armhole), `side`, and `back` (`at` along the shoulder, `waist`), each with a `suppression`; `third` (`front`, `back`: their suppressions) adds a further seam from the shoulder to each. `hipDepth` and `length` as the layout's. Tell the layout with `extra: { seams: 3, suppression }` (5 with `third`). With its `fitWaist` (a girth) the suppressions are shares of what's taken in to reach it. Adds panels `goreBack`, `underArmBack`, `armFront` and `goreBackLining`, and with `third` `outerMiddle`, `outerBack` and `outerBackLining`. | `lib/gores.mjs` |
| `sidePanelLayout` | After `jacketBase` on both sides: a collarless body with one side panel between seams from the armholes (`frontSeamAt`, `backSeamAt`), buttoned to a round neck, with facings and linings; `pocket` a welt pocket on the panel, `peplum` stops it at the waist. All its lengths are listed in the file. Its pieces: `jacketPanel`, `peplum` (`which`; `depth`, `flare`, `round` in `let`) and `setInSleeve` (`biceps`, `length`, `hem`, `ease`). Store: `jacket.*`. | `lib/side-panel.mjs` |
| `boxLayout` | A box body on the same bases (`jacketBase` with `style: box`): back and front, side seams flared from the armholes, the bust dart pivoted into the front neck, lap, lapel, gorge. Optional: `patch: { <id>: { x, y, w, h, shape, topHem, flap } }`, patch pockets from CF and the waist (to `coat.pockets`, for the `pocket` and `flap` pieces), kept clear of the armhole, side seam and hem; `rows`, as `jacketLayout`'s. When the design's `lapelStyle` is `closed`, the front runs straight to the edge at the neck without a lapel. `armholeDrop` lowers both armhole bottoms, retaining the shoulder points. | `lib/jacket.mjs` |
| `boxSkirtLayout` | After `boxLayout`, split its front and back on a curved dropped skirt join. `drop` places the back cut below the waist, `frontDrop` lowers the front, `sideDrop` lowers the side, `curve` bows each join, and `buttonClear` keeps buttons above it. `dartIntake`, `dartDepth` and `dartAt` pivot the front skirt about a hip point to open a working dart while preserving the sewn join length. Adds `frontSkirt` and `backSkirt` panels. | `lib/jacket.mjs` |
| `jacketLayout`'s `kimono` | `{ length, hem, depth, angleBack, angleFront, gusset: { size, open, least } }`: the sleeve cut in one with the side back and side front, no armhole; the hem shared so the underarm seams match. `gusset`: slits each side panel at the underarm for a diamond `size` a side, `open` x that between the side and sleeve seams (`jacket.gusset` { size, open, across }, for a `polygon` piece), the sleeves raised where they'd be less than `least` round the arm. Store: `jacket.kimono`. Drop the two-part sleeve pieces. | `lib/jacket.mjs` |
| `capeBase`, `capeLayout` | A cape (`which`; `length`, `drop`, `gap`, `pivotLess`, `seamDrop`, `flare`, `lap`, `facing`): the block's neck and shoulder laid out as a quarter circle. Optional `dartWidth`, `dartGap`, `dartLength` mark two shoulder darts on a `whole` cape. Store: `cape.layout`, `cape.seams`, `coat.back.neck`, `coat.front.neck`. With the `cape` piece type (`which: front`, `back` or `whole`; `count`, `spacing` its buttons). | `lib/cape.mjs` |
| `jacketCapeBase` | Copies `jacketBase`'s neck and shoulder to `cape.raw.*` (`which: front` or `back`) so `capeLayout` can add a separate shoulder cape above a jacket body. The optional `capeShoulderExtension` moves the cape tip beyond the coat shoulder. | `lib/cape.mjs` |
| `dolmanLayout` | A dolman cape on `jacketBase`'s raw front and back (`seat`, `hipDepth`, `length`, `arm`, `hip`, `lap`, `facing`, `shoulderMax`, `curveMax`, `dartLen`), for the `cape` pieces. | `lib/cape.mjs` |
| `gatheredLeg` | A full pull-on leg on Titan; with `hem` (a depth), no band: a plain hem turned up at `hemY - hem`. Optional `hemCurve` bows the hem and `patchPocket` marks a shaped front pocket. `minimumHem`, `matchOutseam` and `pocket` add an ankle width floor, true the back outseam and mark an in-seam pocket. Stores hem and seam lengths under `knickers.<which>`. | `lib/trousers.mjs` |
| `trouserLeg` | A tailored leg on Titan (`which: back` or `front`, `fitKnee` on, and off the menu): a waist dart (`dart`, `dartAt`, `dartLength`, `dartFrom: centre` to take it from Titan's CB shaping), the hem narrowed (`hemWidth`) and curved (`hemSag`), or cuff bottoms (`turnUp`, the depth), a fly (`fly`, `flyLength`), a side pocket (`pocketTop`, `pocketLength`, `pocketWidth`, `pocketDepth`), a jetted back pocket (`backPocket`, `backPocketBelow`, `backPocketWelt`); `matchOutseam` trues its outseam to the other leg's; `legStance` moves the hem toward the outseam (or, negative, the inseam) and slants the leg from the fork with it, the seams keeping their lengths, the same on both pieces (not with `straightOutseam` or `shortInseam`). Breeches (with `cuffBelow`): a thigh flare at the outseam (`thighFlare`, `thighAt`), fitted below the knee to `calfW` and `cuffW` round (`calfBelow`, `cuffBelow` under the knee; `share` at the knee, optionally `calfShare` and `cuffShare` at the lower stations), an opening at the lower outseam (`openingBelow`, `buttons`, `buttonInset`; `openingLength` on the back measures it along the seam, to match the front's where the outseams differ), moved toward the front from the knee down by `openingShift` (both legs) so it runs down the shin. `backKneeV` and `backHemPleat` on the back add sewing marks for a transverse knee tuck and a hem pleat. `pleats`, `pleatSpacing` (front): the dart laid as pleats at a straight waist (with `dartLength: 0`). `straightOutseam`: the outseam a straight line out past the seat, for a `legInOne` leg; the paths go to `trousers.paths.<which>`. Store: `trousers.back` / `trousers.front`, `trousers.pockets`.; room for a large thigh (`fitThigh`, `thighEase`, with `upperLeg` an optional measurement), a band cut from its own top kept no smaller than the body (`bandBelow`, `bandDeep`, `dartTo`, with `hips` optional) | `lib/trousers.mjs` |
| `kneeBand` (a piece type) | Knickerbockers' band, shaped from below the knee (`top`) to the calf (`bottom`), `depth` deep, with a `vee` behind, a button `stand` and `buttons` in its upper half. The leg above it: `trouserLeg` with `openingShift`, and `kneeShift` where the side seam moves less at the knee. Store: `knickers.kneeBand`. | `lib/knee-band.mjs` |
| `kiltLayout` | A wrap kilt: aprons and pleated lengths (`waist`, `seat`, `hipDepth`, `length`, `apronShare`, `apronShaping`, `lap`, `face`, `depth`, `hem`, `edge`), the pleats taking in more toward the waist. Store: `kilt`. | `lib/kilt.mjs` |
| `skirtLayout` | A gored skirt on Sarah's base (`gores`, odd; three is Mitchell's two-piece skirt, with `panelShare` the front's share of the half hip; `panelNarrowing`, `cbShaping`, `panelShaping` for five gores, less with more; `middleShaping` optionally assigns an unequal back-middle waist share when there are four pattern panels; `flare`; `frontDrop`; `riseHeight`, `riseAdd`, `riseFlare`, the top running on above the waist, Mitchell's high-waisted skirt): the gores laid on the seat line, the waist shaping as darts on the seams, the same flare at every seam edge. Store: `skirt.gores`, `skirt.count`, `skirt.waist`; the `gore` pieces add `skirt.seams`. | `lib/skirt.mjs` |
| `circularLayout` | A circular skirt on Sarah's base (`frontShare`, `hinge` mm above the seat line, `spreadFront`, `spreadSide`, `spreadBack` mm at the hem at floor length, `flare`, `frontDrop`, `waistShift`): a fan slashed along four lines, spread, the rest of the waist in a dart on the side seam. Store: `skirt.circular`, `skirt.count`, `skirt.waist`; the `circular` pieces add `skirt.seams`. | `lib/skirt.mjs` |
| `yokeLayout` | A yoked skirt on Sarah's base (`depth` mm below the waist, `flare` mm at the hem on each gore edge, `flareFrom` x the length): the waist darts carried to the yoke line and closed in front and back yokes; below, four gores a half, cut halfway across, each edge flared from the balance point. Store: `skirt.yoke`, `skirt.waist`; the `skirtYoke` and `yokeGore` pieces add `skirt.yokeSeams`. | `lib/skirt-yoke.mjs` |
| `tunicLayout` | Schorr's radial half panel (`hipDepth`, `hipEase`, `dartTip`, `length`, `hemOffset` in mm), with a central waist dart, hip arc and sweeping hem. Store: `skirt.tunic`, `skirt.waist`; the `tunic` piece adds `skirt.tunic.seams`. | `lib/skirt.mjs` |
| `suitBody` | A flat-cut one-piece suit's body, no block: one piece round the figure, armhole slashes, a V leg slit up the back, neck, button stand, buttons, pocket marks (`width`, `length`, `crotch`, `taper`, `slit`, `neckWidth`, `neckDrop`, `ext`, `opening`, `buttons`, `hem`; maps `sleeve`, `crotchGusset`, `breastPocket`, `lowerPocket`; `facing`, `band`). Store: `suit.body`, `suit.pieces`; the `suitPiece` pieces add `suit.<piece>`. | `lib/flat.mjs` |
| `store` | Put a value in the store (`key: coat.pockets`), e.g. pocket sizes for later pieces. | |
| `markPocket` | Draw a pocket's place on the piece. | `lib/pockets.mjs` |
| (piece types) `bodysuitPanel`, `bodysuitGusset`, `bodysuitSleeve`, `bodysuitShelf` | A close one-piece in stretch knit, with no block: a front or back (`which`), the gusset between them, and a sleeve fitted to the armhole. Their sizes go in `let`, listed in the file. Store: `suit.<which>`, `suit.gusset`, `suit.sleeve`. The panel also takes `bust` (a front longer over the bust, gathered in, with `bodysuitShelf` its lining), `short` (short legs with centre seams, no gusset) and `skirtY` (the line a `knitSkirt` is sewn to). | `lib/bodysuit.mjs` |
| (piece types) `robeBack`, `robeFront` | A wrapped robe with no block, sleeves in one with the body and a roll collar in one with the front; `robeFront` with `facing: true` is its facing. The same sizes go in each one's `let`, listed in the file; `gusset: { size, open }` slits both for an underarm gusset (`coat.gusset` { size, open, across }, for a `polygon` piece). Store: `coat.robe`, `coat.collar`, `coat.facing`. | `lib/robe.mjs` |
| (piece types) `straightSkirt`, `godet` | A straight skirt's front or back (`which`), whole or as a `panel` (centre, side) for a panelled one, and its godets (`cut`); no block. Their sizes go in `let`, listed in the file. Store: `skirt.straight`, `skirt.band` { front, back } (half the finished waist each, for the band), `skirt.godet`. | `lib/straight-skirt.mjs` |
| (piece type) `peggedFront` | A pegged skirt's front: `straightSkirt`'s quarter cut in `pleats` slanting lines from the waist, each hinged at the side seam and opened by `opening` (mm); goes with `straightSkirt`'s back. Sizes go in `let`. Store: `skirt.pegged`, `skirt.straight`, `skirt.band`. | `lib/pegged-skirt.mjs` |
| (piece type) `drapedFront` | A wrap skirt's draped front, one whole piece over a plain skirt: `peggedFront`'s fanned `pleats` across the body from `wrapTo` past the centre to the side seam, and a `cascade` (mm of waist to gather). Sizes go in `let`. Store: `skirt.draped`. | `lib/pegged-skirt.mjs` |
| `corsetLayout`; (piece types) `corsetPanel`, `corsetFacing` | Laced, boned panels with no block, for adults: the body's `levels` (height, girth and how what's taken in is shared between the seams), the panels' `widths`, the edges' heights at each seam (`top`, `bottom`), which centre has the `lacing` and its `gap`. A panel by its `index` from the centre front, with eyelets at most `spacing` apart on the laced one; and that edge's facing. | `lib/corset.mjs`; store `corset` |
| `zipFront` | Open Bibi's front, cut on the fold, for a zip: each edge `gap` mm in from centre front, cut 2, with allowance all round and a facing `facing` mm wide (cut by the `zipFacing` piece type). Store: `knit.front`, `knit.zipFacing`. | `lib/knit.mjs` |
| `neckOverHead` | Deepens a Bibi pullover's front neck until the whole neckline stretches no more than `stretch` over the `head`. On a front drafted after its back, before `neckAllowance`. | `lib/knit.mjs` |
| `neckAllowance` | Seam allowance at the neck of a Bibi `back` or `front` (`which`) on the fold, for a collar sewn to it; Bibi's neck edge is bound, so has none. | `lib/knit.mjs` |
| `tunicBody` | Bibi's back made into the body of a knit top gathered into a square-necked yoke, cut twice on the fold for front and back: `yokeDepth`, `inset`, `neckWidth`, `frontDepth`, `backDepth`, `snug`, `gather`, `length` below the waist, `flare`, `casingDrop` and `casingHeight` (elastic; 0 for none), and `head` with `stretch`, which open the neck further where it needs it. Its pieces: `squareYoke` (`which`), and `gatheredHeadSleeve` (`width`, `gather`, `length`, `flare`). Store: `knit.tunic`, `knit.tunicSleeve`. | `lib/square-yoke.mjs` |
| `swingPiece` (a piece type) | A swing coat with no block, its sizes in `let`: `piece` backCentre, sideBack, frontCentre, sideFront, sleeve or facing. `neckW`, `backNeck`, `frontNeck`, `slope`, `reach`, `cuff`, `arm`, `half`, `armpit`, `round`, `waistY`, `length`, `flare`, `raglanBack`, `raglanFront`, `panel`, `lift`, `ext`, `facing`, `pocket` { top, long }, `buttons` { count, from, to }: see the file. Store: `coat.swing`. | `lib/swing.mjs` |
| `knitSkirt` (a piece type) | A flared knit skirt with no block, its sizes in `let`, a quarter of the round each: `waist`, `seat` (`depth` down), `hem` and `length`. Part of a ring, cut twice on the fold for front and back. Its shorts: `knitLeg` with `shorts: true` and the option `shortsInseam`. Store: `knit.skirt`. | `lib/knit-skirt.mjs` |
| `knitDressPanel` (a piece type) | A close knit dress with no block or darts, its sizes in `let`; `which`: back (cut 2, a seam down the middle), front (the centre, on the fold) or side (the front's panel), drafted in that order. `inner` is the share of the waist's shaping the back and panel seams each take. Its sleeve: `bodysuitSleeve`. Store: `suit.back`, `suit.front`, `knit.dress`. | `lib/knit-dress.mjs` |
| `pleatedPanel` (a piece type) | On the yoke template: a dress's `panel` (bodice, from the yoke to a low band, or skirt, below it) for one `side` (front, back), on the fold, with its pleats let in on the same lines above and below the band; sizes in `let`. The band is a `polygon`. The template's `backNeckDrop` option squares the back neck too. Store: `yoke.<side>Pleats`. | `lib/pleated-dress.mjs` |
| `overYoke` (and the `overYokePiece` part) | Loose yokes over a coat's shoulders, on its back or front (`which`): joined at the shoulders, caught at the neck and under a front strap, free at the arms and below, each with a buttoned point. `armDepth`, `pointDepth` (x shoulder to chest line), `over` past the armhole, `rise`, `inner` (the strap's edge), `least`. Store: `coat.overYoke.<which>`. | `lib/over-yoke.mjs` |
| `babyDungareeBody`, `babyDungareeFacing` (piece types) | Baby dungarees with no block, sizes in `let`: a front or back (`side`) in one piece from the bib or straps to the hem, and the facing of its top cut from the same shape. The inner legs open: snaps marked down the lap. Store: `suit.<side>`. | `lib/baby-dungarees.mjs` |
| `snowsuitBody`, `snowsuitSleeve` (piece types) | A baby's snowsuit with no block, sizes in `let`: a front or back (`side`) from the shoulder to the ankle, the fronts cut away for a zip that runs on through the crotch, and a loose sleeve on the fold. Store: `coat.front`, `coat.back` (the neck, for `hood`), `suit.snow`. | `lib/snowsuit.mjs` |
| `knitRaglan` | Cuts a Bibi `back` or `front` (`which`) for a raglan sleeve, after its neck is finished (`neckAllowance` or `zipFront`): from `neckShare` of the way round the neckline to `depth` of the way up the armhole. A zip facing is recut to end on the seam. Store: `knit.raglan.<which>`. | `lib/knit-raglan.mjs` |
| `knitRaglanSleeve` | Bibi's sleeve, drafted after both of those, made to match them in one piece with no dart; `lift` mm added to the underarm seam. Store: `knit.sleeve`, `knit.neck.half` (half the whole neckline, for a collar). | `lib/knit-raglan.mjs` |
| `stormFlap` | Mark a trench coat's storm flap on its back or front (`which`), after `coatBack` / `coatFront`: `depth` (x shoulder to chest line), `drop` mm, the front's `inner` edge (x the neck point's distance from CF). Cut by the `stormFlapPiece` piece type (`which`). Store: `coat.stormFlap.<which>`. | `lib/storm-flap.mjs` |
| `markLine` | Draw a marked line (a belt's place). | |
| `snippetRow` | `count` marks of one `type` (notch, button, buttonhole, eyelet), evenly spaced `from` one point `to` another (half a step in, or with `ends: true` from end to end) |
| `cutlist` | Change the piece's cutting: `cut`, `from` (e.g. `lining`), `onFold`. | |
| `hidePiece` | Leave the piece out (with `if:`); its later operations don't run. | |

## Figure settings

A design on Bella can offer `fitStance`, `fitBack` and `fitChest` too (not `fitMeasured`: Bella's front is always its own length).
The darts, side seams and waist stay as drafted. `test/fit-bodice.test.mjs` finds and checks each design that does.
So can one on Noble, whose panels are cut from Bella's adjusted back and front (`test/fit-princess.test.mjs`), and a jacket on Breanna: `jacketBase` makes the changes to what it reads from the block (`test/fit-jacket.test.mjs`).

`liningEase` (x the chest) gives a lining room under the arm and at the sides (`lib/lining-ease.mjs`, `test/lining-ease.test.mjs`): a lined
coat or jacket on Brian or Bent by defining it (in a piece's `options`), a princess jacket as its layout's `liningEase` (mm) too. Pieces cut from both carry `paths.liningCut`.

`shoulderPad` (`of: shoulderToShoulder`), on a design cut from Brian, Bent or, through `jacketBase`, Breanna, makes room for a shoulder pad in the
armhole and the sleeve (`blocks/fit.mjs`, `test/shoulder-pad.test.mjs`).

`looseArmhole` (`of: waistToArmpit`) and `droppedShoulder` (`of: shoulderToShoulder`), on a design cut from Brian with the one-piece `sleeve`
piece type, lower the armhole and carry the shoulder past its tip (`blocks/fit.mjs`); the sleeve follows (`lib/easy-sleeve.mjs`,
`test/easy-armhole.test.mjs`). List them in the `options` of a piece whose sizes use them, and pin them (`menu: false`) in designs that extend yours.

**Sloping shoulders (Bella, Noble).** FreeSewing hangs Bella's armhole from the shoulder's tip, so a steeper shoulder takes it down
too, and makes the back's shoulder seam ever longer than the front's. `blocks/sloping.mjs` stops the armhole at the wearer's armpit
(`waistToArmpit`, optional) and keeps the seams as even as on a level shoulder. At 13 degrees, the slope of every standard
size, and below, the block is FreeSewing's own (`test/sloping-shoulders.test.mjs`).

`fitSway`, a sway back, is `princessDress`'s `sway` (mm) on its back panels, `jacketLayout`'s on princess jackets, and `bodiceHip`'s on a tunic's back (`fold` false): a wedge out at the waist, deepest at the centre back seam.

A design on Brian or Bent can offer `fitStance`, `fitBack` and `fitChest` (each `of: hpsToWaistBack`), and `fitMeasured`, which gives the
front its own measured length, only by defining them: its front takes them, and with `fitMeasured` the optional measurement
`hpsToWaistFront`. `blocks/fit.mjs` then adjusts the drafted block before any operation runs, and stores the new armhole lengths for
the sleeve; a raglan sleeve moves its over-arm line until its two sides match. Without them, or at 0, the block is untouched. The men's
coats, jackets, waistcoats and capes all offer the four (a cape takes them at its hem); the dressing gown and pyjama jacket, which extend them, turn them off.

## Expressions

Argument values are expressions: numbers, `'strings'`, `null`, `+ - * / ( )`, comparisons
(`== != < <= > >=`), `and`, `or`, `not`, and `min`, `max`, `abs`, `sqrt`, `if(cond, a, b)`. Names are
looked up in this order:

1. the piece's `let` values, then the operation's own earlier arguments (and, in a map, its
   earlier entries: `lower.x`);
2. measurements (`chest`, `waistToSeat`);
3. options (`buttonExtension`, already a fraction);
4. `coat.<key>`, `trousers.<key>`, `skirt.<key>`, `suit.<key>` or `rib.<key>` from the store (`coat.frontEdge.ext`, `trousers.front.fly`, `skirt.waist`), or `block.<key>` for a value the block stores under its own name (Bibi's `block.neckSizeBack`);
5. `<landmark>.x` / `.y`: points on the piece, by their standard name (`underarm`,
   `neckPoint`, `shoulderTip`, `sideSeat`, `sideHem`; mapped to the block's own names in
   `blocks/`) or the block's name (`cfNeck`, `cfWaist`, `armholeHollow`).

A value that comes out `null` is left out (so an operation sees it as not given), from a list too
(`rows: ["if(doubleBreasted, -ext, 0)", "if(doubleBreasted, ext, null)"]` is one row or two; quote an
item with a comma in it). A map with
`if:` false is left out. A `_name` entry is a working value: later entries can use it, but it
isn't stored.

## Pattern map

`patternMap:` labels the drafted pieces for sewing. `lib/pattern-map.mjs` places every label on the
draft at the chosen size and options, so nothing stores a coordinate; a piece or path the options
leave out drops its labels and key lines. The chore coat is the example.

```yaml
patternMap:
  pieces: { front: 1, back: 2 }            # spec piece key: printed number (unique)
  stitches:
    FF: { name: flat-felled seam, key: flat-fell the allowances }   # key: the line in the printed key
  codes:
    A:
      name: shoulder
      stitch: FF                          # a stitches code
      kind: seam                          # seam (default), dart, placement (pocket lines) or closure (buttonholes)
      drape: shoulder                     # optional: the seam's id in the design's drape config
      at:                                 # where the code is printed, one entry per piece
        - { part: front, path: frontArmhole, along: 0.5 }   # a fraction along a drafted path
        - { part: back, between: [neck, shoulder] }         # midway between two points, on the seam line
        - { part: side, between: [hip, shoulder], via: waist } # via: halfway along the run that passes it
        - { part: front, point: buttonhole0_0 }             # at a point (a dart tip)
        - { part: front, snippet: buttonhole0 }             # at a snippet (a buttonhole)
        # optional: true: skip it when the options don't draft that path (a pocket turned off)
        # unless: raglan: skip it when the piece has that path, which takes its seam away (a raglan line, the armhole)
```

`construction.yaml` beside the spec holds the sewing steps that use these codes;
`tools/validate-construction.mjs` checks them against the map and the brief's numbered steps, and
the site shows a design's map section only once they pass. `node tools/map-check.mjs <design>`
reports labels off their seam or overlapping (`--names` lists the paths and points to anchor on).

## Checking a change

`tools/snapshot.mjs <design> save` before, `compare` after: every point, path, snippet and
stored value at every test size and option variant (`tools/variants.json`) must match.
