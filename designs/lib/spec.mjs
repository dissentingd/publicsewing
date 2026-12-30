// Build a FreeSewing design from a spec (YAML): a block, options, and pieces made by named
// operations. See chore-coat/spec.yaml for the format.
//
// Expressions (lib/expr.mjs) in a spec read names in this order: the piece's `let` values and
// the operation's own earlier arguments; measurements; options; `coat.<key>` from the store;
// `<landmark>.x` / `.y` (standard names, mapped through the block's `landmarks`).
import { Design, hidePresets, pctBasedOn } from '@freesewing/core'
import { evaluate } from './expr.mjs'
import { flagMeasurements } from './checks.mjs'
import {
  bodyOptions,
  bodyMeasurements,
  draftCoatBack,
  draftCoatFront,
  draftPulloverNeck,
  draftCoatHem,
  draftCollar,
  draftWingCollar,
  draftHiddenStand,
  draftShawl,
  draftNotchLapel,
  draftBackVent,
  placeButtons,
  placeZip,
  placeFly,
  zipFlapPart,
  coatFlyPart,
  facingPart,
  shirtBandPart,
  backNeckFacingPart,
  frontLiningPart,
  backLiningPart,
  sleevePart,
  cuffPart,
  adaptedCredit,
} from './coat.mjs'
import { markPocket, pocketPart, flapPart, beltPart, setInPocketPart } from './pockets.mjs'
import { applyRaglan, raglanSleevePart, raglanBackSleevePart } from './raglan.mjs'
import { draftGatheredRaglan, draftScoopedNeck, gatheredSleevePart } from './gathered-raglan.mjs'
import { backYokeCut, backPanelPart, frontYokeCut, frontPanelPart } from './panels.mjs'
import { hoodPart } from './hood.mjs'
import { serviceFrontPart, serviceLiningPart, bellowsPocketPart, serviceFlapPart } from './service-front.mjs'
import { kneeBandPart } from './knee-band.mjs'
import {
  draftBody3Back,
  draftBody3Front,
  sideBodyPart, body3SkirtPart,
  libraryPart,
  weltPart,
  weltBagPart,
  body3FrontLiningPart,
  body3BackLiningPart,
} from './body3.mjs'
import { topsleeve, undersleeve } from './two-part-sleeve.mjs'
import {
  yokeOptions,
  yokeMeasurements,
  draftYokeSide,
  yokePiecePart,
  yokeSleevePart,
  sleeveBandPart,
  turnBackCuffPart,
  sleevePlacketPart,
  placketPart,
  neckBandPart,
  sailorCollarPart,
  flatCollarPart,
  halfCollarPart,
  frillPart,
} from './yoke.mjs'
import { brian } from '../blocks/brian.mjs'
import { FIT_OPTIONS } from '../blocks/fit.mjs'
import { bent } from '../blocks/bent.mjs'
import { titan } from '../blocks/titan.mjs'
import { breanna } from '../blocks/breanna.mjs'
import { sarah } from '../blocks/sarah.mjs'
import { bella } from '../blocks/bella.mjs'
import { bibi } from '../blocks/bibi.mjs'
import { joinOutline } from './outline.mjs'
import { noble } from '../blocks/noble.mjs'
import { hat } from '../blocks/hat.mjs'
import { ribPart } from './rib.mjs'
import { brandPart, draftPlacketBox, draftOpenFront, draftZipFront, draftNeckAllowance, draftNeckOverHead, zipFacingPart } from './knit.mjs'
import { draftTunicBody, gatheredHeadSleevePart, squareYokePart } from './square-yoke.mjs'
import { draftWrapMidriff, midriffPart } from './wrap-top.mjs'
import { draftKnitRaglan, draftKnitRaglanSleeve } from './knit-raglan.mjs'
import { knitLegPart } from './knit-leg.mjs'
import { snowsuitBodyPart, snowsuitSleevePart, snowsuitZipFacingPart } from './snowsuit.mjs'
import { babyDungareeBodyPart, babyDungareeFacingPart } from './baby-dungarees.mjs'
import { pleatedPanelPart } from './pleated-dress.mjs'
import { knitDressPanelPart } from './knit-dress.mjs'
import { knitSkirtPart } from './knit-skirt.mjs'
import { babySuitBodyPart, babySuitSleevePart, babySuitGussetPart, babySuitCuffPart, babySuitSolePart, babySuitWristCuffPart, babySuitFrontFacingPart, babySuitLegFacingPart } from './baby-suit.mjs'
import { knitPlacketPart, frontBandPart } from './placket.mjs'
import { draftBodiceNeck, draftBodiceWaist, draftDressWaist, draftBodiceHip, draftBodiceSleeve, draftElbowSleeve, draftSleeveHead, draftBodiceSlit, draftWrapFront, draftPrincessDress, draftStraplessPanel, draftHalterBodice, draftOneShoulder, dressSkirtPart } from './bodice.mjs'
import { draftSkirtLayout, gorePart, goreFacingPart, culottePart, draftCircularLayout, circularPart, draftTunicLayout, tunicPart } from './skirt.mjs'
import { draftYokeLayout, yokePart, yokeGorePart } from './skirt-yoke.mjs'
import { draftGatheredLeg, legBandPart, draftTrouserLeg, stripPart, legInOnePart } from './trousers.mjs'
import { draftDungareeBack } from './dungarees.mjs'
import { draftJacketGores } from './gores.mjs'
import { draftJacketBase, draftJacketLayout, draftBoxLayout, draftBoxSkirtLayout, jacketPanelPart, flyPart } from './jacket.mjs'
import { draftSidePanelLayout, peplumPart, setInSleevePart } from './side-panel.mjs'
import { draftSuitBody, suitPiecePart, polygonPart } from './flat.mjs'
import { draftApronWaist } from './apron-skirt.mjs'
import { straightSkirtPart, godetPart } from './straight-skirt.mjs'
import { peggedFrontPart, drapedFrontPart } from './pegged-skirt.mjs'
import { draftCorsetLayout, corsetPanelPart, corsetFacingPart } from './corset.mjs'
import { robeBackPart, robeFrontPart } from './robe.mjs'
import { swingPiecePart } from './swing.mjs'
import { draftJeanLeg, jeanPiecePart, jeanBandPart } from './jeans.mjs'
import { draftCapeBase, draftJacketCapeBase, draftCapeLayout, draftDolmanLayout, capePart } from './cape.mjs'
import { draftKiltLayout, kiltApronPart, kiltPleatsPart } from './kilt.mjs'
import { hatPart } from './hat.mjs'
import { bodysuitPanelPart, bodysuitGussetPart, bodysuitSleevePart, bodysuitShelfPart } from './bodysuit.mjs'
import { markStormFlap, stormFlapPart } from './storm-flap.mjs'
import { markOverYoke, overYokePart } from './over-yoke.mjs'
import { dungareeSkirtPart, dungareeBibPart } from './dungaree-dress.mjs'
import { prepareMap } from './pattern-map.mjs'
import { cutLabelPlugin } from './cut-label.mjs'
import { grainPlugin } from './grain.mjs'

const blocks = { brian, bent, titan, breanna, sarah, bella, bibi, noble, hat, flat: { parts: {}, landmarks: {} } }
/** FreeSewing library parts a piece can use as is (`part: library`) */
const libraryParts = { topsleeve, undersleeve }

/**
 * Operations a piece's `ops` list can run, in order, inside its draft. `literal` arguments are
 * taken as written (not evaluated); `options` and `measurements` are added to the piece.
 */
export const operations = {
  coatBack: { run: draftCoatBack, options: bodyOptions, measurements: bodyMeasurements },
  coatFront: { run: draftCoatFront },
  // A pullover's neck sized from the head, on Brian (before coatBack / coatFront)
  pulloverNeck: { run: draftPulloverNeck, literal: ['which'] },
  coatHem: { run: draftCoatHem, literal: ['which'] },
  buttons: { run: placeButtons },
  // A zip up the front edge (after coatFront)
  zip: { run: placeZip },
  // A fly front's stitching on a single-breasted Brian front, after `buttons`: `width` in from the edge; its strip is the `coatFly` piece
  flyFront: { run: placeFly },
  collar: { run: draftCollar, literal: ['key', 'title'] },
  // A one-piece standing collar with turned-out wings (a formal shirt's)
  wingCollar: { run: draftWingCollar, literal: ['title'] },
  // A turn-down collar divided under its fold: `piece` stand or fall
  hiddenStand: { run: draftHiddenStand, literal: ['title', 'piece'] },
  markPocket: { run: (sh, { id, pocket }) => markPocket(sh, id, pocket), literal: ['id'] },
  store: { run: ({ store }, { key, value }) => store.set(key, value), literal: ['key'] },
  // A block's piece as it is, with our title in place of its own and no logo (Bibi's pieces)
  brand: { run: brandPart, literal: ['title'] },
  // A box placket down centre front of a front cut on the fold (Bibi's); `knit.placket` in the store
  placketBox: { run: draftPlacketBox },
  // A cardigan's open front with a V neck, on Bibi's front; `knit.front` in the store
  openFront: { run: draftOpenFront },
  // A track jacket's zip front, on Bibi's front: `gap` in from centre front each side, a facing `facing` wide
  zipFront: { run: draftZipFront },
  // Allowance at the neck of a Bibi piece on the fold, for a collar sewn to it (Bibi's edge is bound)
  neckOverHead: { run: draftNeckOverHead },
  knitRaglan: { run: draftKnitRaglan, literal: ['which'] },
  knitRaglanSleeve: { run: draftKnitRaglanSleeve },
  // A knit top gathered into a square-necked yoke (lib/square-yoke.mjs)
  tunicBody: { run: draftTunicBody },
  neckAllowance: { run: draftNeckAllowance, literal: ['which'] },
  // Bella bodices (lib/bodice.mjs): reshape the neckline (`which`, `widen`, `style`, `depth`), and
  // record the waist seam for the skirt (`bodice.waist.<which>`)
  bodiceNeck: { run: draftBodiceNeck, literal: ['which'] },
  bodiceWaist: { run: draftBodiceWaist, literal: ['which'] },
  dressWaist: { run: draftDressWaist, literal: ['which'] },
  // One shoulder: a single edge from it to the other underarm, the front one whole piece (`which`, `side`, `strap`, `drop`, `snug`, `curve`)
  oneShoulder: { run: draftOneShoulder, literal: ['which', 'side'] },
  bodiceHip: { run: draftBodiceHip, literal: ['which'] },
  bodiceSleeve: { run: draftBodiceSleeve },
  // Bella's long sleeve bent at the elbow, with a dart at the back edge (`bend`, `dart`, `elbowAt`)
  elbowSleeve: { run: draftElbowSleeve },
  sleeveHead: { run: draftSleeveHead },
  bodiceSlit: { run: draftBodiceSlit },
  wrapFront: { run: draftWrapFront },
  // A wrap front gathered over a midriff (lib/wrap-top.mjs), after wrapFront and bodiceWaist
  wrapMidriff: { run: draftWrapMidriff },
  princessDress: { run: draftPrincessDress, literal: ['panel'] },
  straplessPanel: { run: draftStraplessPanel, literal: ['panel'] },
  // Laced, boned panels from the body's girths (lib/corset.mjs), into `corset`
  corsetLayout: { run: draftCorsetLayout },
  halterBodice: { run: draftHalterBodice, literal: ['which'] },
  // Cut the back or front along its raglan line (after coatBack / coatFront)
  raglan: { run: (sh, { which, ...rest }) => applyRaglan(sh, which, rest), literal: ['which'] },
  // A blouse gathered at the neck (lib/gathered-raglan.mjs): the neck opened, then the raglan line and the gathers
  scoopedNeck: { run: draftScoopedNeck, literal: ['which'] },
  gatheredRaglan: { run: draftGatheredRaglan, literal: ['which'] },
  // A shawl collar cut in one with the front (after coatFront with a neckY)
  shawl: { run: draftShawl },
  // A notched lapel and gorge on a round-necked front (after coatFront, no neckY)
  lapel: { run: draftNotchLapel },
  // A back vent and CB seam (after coatBack)
  backVent: { run: draftBackVent },
  // A trench coat's storm flap marked on its back or front (after coatBack / coatFront)
  stormFlap: { run: markStormFlap, literal: ['which'] },
  // A loose yoke hanging over the shoulders like a short cape (lib/over-yoke.mjs)
  overYoke: { run: markOverYoke, literal: ['which'] },
  // A yoke garment's back or front (lib/yoke.mjs), drafted into the store on a hidden base
  yokeSide: {
    run: (sh, { side }) => draftYokeSide(sh, side),
    literal: ['side'],
    options: yokeOptions,
    measurements: yokeMeasurements,
  },
  // A full leg gathered into a band, on Titan's back or front (lib/trousers.mjs)
  gatheredLeg: { run: draftGatheredLeg, literal: ['which'] },
  // A tailored leg on Titan's back or front: waist dart, tapered and curved hem, fly, pockets
  trouserLeg: { run: draftTrouserLeg, literal: ['which', 'dartFrom'] },
  dungareeBack: { run: draftDungareeBack },
  // Jeans (lib/jeans.mjs), after trouserLeg with keepOutline: band cut off, back yoke, scooped pocket
  jeanLeg: { run: draftJeanLeg, literal: ['which'] },
  // Princess-seamed jackets on Breanna (lib/jacket.mjs): each base read in, then cut into panels
  jacketBase: { run: draftJacketBase, literal: ['side', 'style'] },
  boxLayout: { run: draftBoxLayout, literal: ['sleeveStore'] },
  boxSkirtLayout: { run: draftBoxSkirtLayout },
  jacketLayout: { run: draftJacketLayout, literal: ['sleeveStore'] },
  jacketGores: { run: draftJacketGores },
  // The apron riding skirt's waist from the wearer's own (lib/apron-skirt.mjs)
  apronWaist: { run: draftApronWaist },
  // A collarless jacket with one side panel between armhole seams (lib/side-panel.mjs)
  sidePanelLayout: { run: draftSidePanelLayout },
  // A three-piece body (lib/body3.mjs): back panel, then the forepart
  body3Back: { run: draftBody3Back },
  body3Front: { run: draftBody3Front },
  // Mark a coat back's yoke line, before cutting it into panels (lib/panels.mjs)
  backYokeCut: { run: backYokeCut },
  // Mark a coat front's yoke seam, before cutting it into front panels
  frontYokeCut: { run: frontYokeCut },
  // A marked line (placement for a belt, a pocket mouth...) from [x, y] to [x, y]
  markLine: {
    run: ({ paths, Path, Point }, { id, from, to, class: cls }) => {
      paths[id] = new Path().move(new Point(...from)).line(new Point(...to)).addClass(cls)
    },
    literal: ['id', 'class'],
  },
  // `count` marks (`type` notch, button, buttonhole...) evenly from [x, y] to [x, y], half a step in at each end, or (`ends`) right from one to the other
  snippetRow: {
    run: ({ Point, snippets, Snippet }, { id, type, count, from, to, ends = false }) => {
      for (let i = 0; i < count; i++) snippets[`${id}${i}`] = new Snippet(type, new Point(...from).shiftFractionTowards(new Point(...to), ends && count > 1 ? i / (count - 1) : (i + 0.5) / count))
    },
    literal: ['id', 'type'],
  },
  // A flat-cut one-piece suit's body (lib/flat.mjs): no block, sizes from measurements, into `suit.*`
  suitBody: {
    run: draftSuitBody,
    measurements: ['chest', 'seat', 'biceps', 'neck', 'hpsToWaistBack', 'waistToFloor', 'waistToUpperLeg', 'shoulderToWrist', 'shoulderToShoulder'],
  },
  // Gored skirt (lib/skirt.mjs): the gores laid out on Sarah's base, into `skirt.*`
  skirtLayout: { run: draftSkirtLayout },
  // Yoked skirt (lib/skirt-yoke.mjs): darts closed in a yoke, gores below, into `skirt.yoke`
  yokeLayout: { run: draftYokeLayout },
  // A wrap kilt (lib/kilt.mjs): aprons and pleated lengths, into `kilt`
  kiltLayout: { run: draftKiltLayout },
  // Circular skirt (lib/skirt.mjs): a fan slashed and spread from above the seat line, into `skirt.circular`
  circularLayout: { run: draftCircularLayout },
  tunicLayout: { run: draftTunicLayout, measurements: ['waist', 'seat'] },
  // A cape (lib/cape.mjs): the block's neck and shoulder into `cape.raw.<which>`, then laid out
  capeBase: { run: draftCapeBase, literal: ['which'] },
  jacketCapeBase: { run: draftJacketCapeBase, literal: ['which'] },
  capeLayout: { run: draftCapeLayout },
  dolmanLayout: { run: draftDolmanLayout },
  // Change the piece's cutting (e.g. a waistcoat back cut twice from lining)
  cutlist: {
    run: ({ store }, { cut, from, onFold = false }) => store.cutlist.setCut({ cut, from, onFold }),
    literal: ['from'],
  },
  // Leave the piece out (with `if:`); the piece's later operations don't run
  hidePiece: {
    run: ({ macro, part }) => {
      macro('rmtitle')
      part.hide()
      return STOP
    },
  },
}
const STOP = Symbol('stop')

/** `enabled(options)` for a factory piece's `if:` expression (true without one) */
const enabledBy = (cond) => (o) => cond === undefined || Boolean(evaluate(cond, optionLookup(o)))
const optionLookup = (o) => (name) => {
  if (name in o) return o[name]
  throw new Error(`unknown option "${name}"`)
}

/** Pieces made whole by a library part factory instead of `ops` */
const factories = {
  babySuitBody: (p, ctx) => babySuitBodyPart({ name: p.name, side: p.side, nr: p.nr, options: ctx.options(p) }),
  babySuitSleeve: (p, ctx) => babySuitSleevePart({ name: p.name, nr: p.nr, options: ctx.options(p), after: ctx.after(p) }),
  babySuitGusset: (p, ctx) => babySuitGussetPart({ name: p.name, nr: p.nr, options: ctx.options(p), after: ctx.after(p) }),
  babySuitCuff: (p, ctx) => babySuitCuffPart({ name: p.name, nr: p.nr, options: ctx.options(p), after: ctx.after(p) }),
  babySuitSole: (p, ctx) => babySuitSolePart({ name: p.name, nr: p.nr, options: ctx.options(p), after: ctx.after(p) }),
  babySuitWristCuff: (p, ctx) => babySuitWristCuffPart({ name: p.name, nr: p.nr, options: ctx.options(p), after: ctx.after(p) }),
  babySuitFrontFacing: (p, ctx) => babySuitFrontFacingPart({ name: p.name, nr: p.nr, options: ctx.options(p), after: ctx.after(p) }),
  babySuitLegFacing: (p, ctx) => babySuitLegFacingPart({ name: p.name, nr: p.nr, options: ctx.options(p), after: ctx.after(p) }),
  knitLeg: (p, ctx) => knitLegPart({ name: p.name, nr: p.nr, options: ctx.options(p), heelStretch: p.heelStretch, material: p.material, shorts: p.shorts, enabled: enabledBy(p.if) }),
  // A close knit dress's back, front or side panel (`which`), shaped by its seams (lib/knit-dress.mjs); sizes in `let`
  knitDressPanel: (p, ctx) => knitDressPanelPart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A flared knit skirt's quarter, cut twice on the fold (lib/knit-skirt.mjs): `waist`, `seat`, `depth`, `hem`, `length`
  knitSkirt: (p, ctx) => knitSkirtPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, enabled: enabledBy(p.if), size: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // Baby dungarees' front or back (`side`), bib or straps and all, and its facing (lib/baby-dungarees.mjs); sizes in `let`
  babyDungareeBody: (p, ctx) => babyDungareeBodyPart({ name: p.name, after: ctx.after(p), side: p.side, nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  babyDungareeFacing: (p, ctx) => babyDungareeFacingPart({ name: p.name, after: ctx.after(p), side: p.side, nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A baby's snowsuit: its front or back (`side`), shoulder to ankle, and its sleeve (lib/snowsuit.mjs); sizes in `let`
  snowsuitBody: (p, ctx) => snowsuitBodyPart({ name: p.name, after: ctx.after(p), side: p.side, nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  snowsuitZipFacing: (p, ctx) => snowsuitZipFacingPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, enabled: enabledBy(p.if), args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  snowsuitSleeve: (p, ctx) => snowsuitSleevePart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A close one-piece in stretch knit (lib/bodysuit.mjs): its front or back (`which`), gusset and sleeve; sizes in `let`
  bodysuitPanel: (p, ctx) => bodysuitPanelPart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  bodysuitGusset: (p, ctx) => bodysuitGussetPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, enabled: enabledBy(p.if), args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // The shelf lining behind a front with bust room
  bodysuitShelf: (p, ctx) => bodysuitShelfPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, enabled: enabledBy(p.if) }),
  bodysuitSleeve: (p, ctx) => bodysuitSleevePart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, enabled: enabledBy(p.if), args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A wrapped robe's back and front, sleeves and collar in one with them, and its facing (lib/robe.mjs); sizes in `let`
  robeBack: (p, ctx) => robeBackPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A swing coat's `piece`: backCentre, sideBack, frontCentre, sideFront, sleeve or facing (lib/swing.mjs); sizes in `let`
  swingPiece: (p, ctx) => swingPiecePart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, piece: p.piece, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  robeFront: (p, ctx) => robeFrontPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, facing: p.facing ?? false, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A straight skirt's front or back (`which`), whole or as a `panel` (centre, side), and the godets for a
  // panelled one (lib/straight-skirt.mjs); sizes in `let`
  // A panel of corsetLayout: `index` from the centre front, `spacing` between a laced centre's eyelets; and that edge's facing
  corsetPanel: (p, ctx) => corsetPanelPart({ name: p.name, after: ctx.after(p), index: p.index, nr: p.nr, label: p.label, spacing: (sh) => evaluate(p.spacing, lookupIn(sh, ctx.block, {})) }),
  corsetFacing: (p, ctx) => corsetFacingPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label }),
  straightSkirt: (p, ctx) => straightSkirtPart({ name: p.name, after: ctx.after(p), which: p.which, panel: p.panel, nr: p.nr, label: p.label, enabled: enabledBy(p.if), args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A pegged skirt's front, its waist pleats hinged at the side seam (lib/pegged-skirt.mjs); with straightSkirt's back; sizes in `let`
  peggedFront: (p, ctx) => peggedFrontPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // The draped front laid over a plain one in a wrap skirt (lib/pegged-skirt.mjs); sizes in `let`
  drapedFront: (p, ctx) => drapedFrontPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  godet: (p, ctx) => godetPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, cut: p.cut, enabled: enabledBy(p.if), args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A dungaree dress's skirt quarter and bib (`which: front` or `back`), on the fold; their sizes in `let`
  dungareeSkirt: (p, ctx) => dungareeSkirtPart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, label: p.label, size: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  dungareeBib: (p, ctx) => dungareeBibPart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, label: p.label, size: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  hat: (p, ctx) => hatPart({
    name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, kind: p.kind,
    options: ctx.options(p),
  }),
  facing: (p, ctx) =>
    facingPart({ name: p.name, from: ctx.parts[p.from], nr: p.nr, ...(p.cut === undefined ? {} : { cut: (sh) => evaluate(p.cut, lookupIn(sh, ctx.block, {})) }) }),
  // A Brian coat's fly, after `flyFront` on its front
  coatFly: (p, ctx) => coatFlyPart({ name: p.name, after: ctx.after(p), nr: p.nr, enabled: enabledBy(p.if), ...(p.options ? { options: ctx.options(p) } : {}) }),
  // A buttoned flap over a zip, `width` wide, after `zip` and `buttons` on the front
  zipFlap: (p, ctx) => zipFlapPart({ name: p.name, after: ctx.after(p), nr: p.nr, enabled: enabledBy(p.if), width: (sh) => evaluate(p.width, lookupIn(sh, ctx.block, {})) }),
  // A shirt's front band, on the buttonhole front
  shirtBand: (p, ctx) => shirtBandPart({ name: p.name, from: ctx.parts[p.from], nr: p.nr, label: p.label, cut: p.cut, enabled: enabledBy(p.if) }),
  backNeckFacing: (p, ctx) =>
    backNeckFacingPart({
      name: p.name,
      from: ctx.parts[p.from],
      nr: p.nr,
      width: (sh) => evaluate(p.width, lookupIn(sh, ctx.block, {})),
      enabled: enabledBy(p.if),
    }),
  sleeve: (p, ctx) =>
    sleevePart({
      name: p.name,
      after: ctx.after(p),
      options: ctx.options(p),
      enabled: enabledBy(p.if),
      lining: p.lining === undefined ? false : enabledBy(p.lining),
      ...(p.slit === undefined ? {} : { slit: (sh) => evaluate(p.slit, lookupIn(sh, ctx.block, {})) }),
      // `cuff`: the finished depth of the cuff sewn to it, taken off its length
      ...(p.cuff === undefined ? {} : { cuff: (sh) => evaluate(p.cuff, lookupIn(sh, ctx.block, {})) }),
      // `lift`: mm more in the underarm seam, for raising the arm
      ...(p.lift === undefined ? {} : { lift: (sh) => evaluate(p.lift, lookupIn(sh, ctx.block, {})) }),
      // `strap: { if, above, width }`: a strap's place round the sleeve
      ...(p.strap === undefined ? {} : { strap: (sh) => evalValue(p.strap, lookupIn(sh, ctx.block, {}), {}) }),
    }),
  overYokePiece: (p, ctx) => overYokePart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, label: p.label }),
  stormFlapPiece: (p, ctx) => stormFlapPart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, label: p.label, enabled: enabledBy(p.if) }),
  // A Brian coat's lining: the front (from the front) and the back (from the back, below a
  // back-neck facing `width` deep, the same expression as that facing's), `pleat` extra at CB
  frontLining: (p, ctx) =>
    frontLiningPart({ name: p.name, from: ctx.parts[p.from], after: ctx.after(p), nr: p.nr, enabled: enabledBy(p.if) }),
  backLining: (p, ctx) =>
    backLiningPart({
      name: p.name,
      from: ctx.parts[p.from],
      after: ctx.after(p),
      nr: p.nr,
      pleat: (sh) => evaluate(p.pleat, lookupIn(sh, ctx.block, {})),
      width: (sh) => evaluate(p.width, lookupIn(sh, ctx.block, {})),
      enabled: enabledBy(p.if),
    }),
  flap: (p, ctx) =>
    flapPart({ name: p.name, after: ctx.after(p), key: p.key, nr: p.nr, label: p.label, cut: p.cut, enabled: enabledBy(p.if) }),
  belt: (p, ctx) => beltPart({ name: p.name, after: ctx.after(p), piece: p.piece, nr: p.nr, enabled: enabledBy(p.if) }),
  raglanSleeve: (p, ctx) =>
    raglanSleevePart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, options: ctx.options(p), hemSa: p.hemSa ?? 3, enabled: enabledBy(p.if) }),
  // The one-piece gathered raglan sleeve, after `gatheredRaglan` on both body pieces: `gather`, `length`, `flare`
  gatheredSleeve: (p, ctx) => gatheredSleevePart({ name: p.name, after: ctx.after(p), nr: p.nr, size: (sh) => evalMap({ gather: p.gather, length: p.length, flare: p.flare }, lookupIn(sh, ctx.block, {}), {}) }),
  raglanBackSleeve: (p, ctx) =>
    raglanBackSleevePart({ name: p.name, from: ctx.parts[p.from], front: ctx.parts[p.front], after: ctx.after(p), nr: p.nr, options: ctx.options(p), hemSa: p.hemSa ?? 3, enabled: enabledBy(p.if), args: (sh) => evalMap({ width: p.width, cuff: p.cuff, hollow: p.hollow, bonus: p.bonus }, lookupIn(sh, ctx.block, {}), {}) }),
  // One panel of a back cut across the body; `from` is the hidden whole back
  // `gather` (the body panel): cloth added at the fold, gathered into the yoke
  backPanel: (p, ctx) =>
    backPanelPart({
      name: p.name,
      from: ctx.parts[p.from],
      panel: p.panel,
      nr: p.nr,
      label: p.label,
      args: (sh) => evalMap({ pleat: p.pleat, pleatAt: p.pleatAt, pleats: p.pleats, spacing: p.spacing, vent: p.vent, ventLength: p.ventLength, gather: p.gather }, lookupIn(sh, ctx.block, {}), {}),
      lining: p.lining === undefined ? () => false : enabledBy(p.lining),
    }),
  // One panel of a front cut by frontYokeCut; `from` is the hidden whole front, `keep` names
  // marks drawn on it (a pocket mouth) that the lower panel keeps
  frontPanel: (p, ctx) =>
    frontPanelPart({
      name: p.name,
      from: ctx.parts[p.from],
      panel: p.panel,
      nr: p.nr,
      label: p.label,
      keep: p.keep,
      args: (sh) => evalMap({ pleat: p.pleat, pleatAt: p.pleatAt, pleats: p.pleats, spacing: p.spacing }, lookupIn(sh, ctx.block, {}), {}),
      lining: p.lining === undefined ? () => false : enabledBy(p.lining),
    }),
  // A two-piece hood (lib/hood.mjs) sewn to the neckline; its sizes are expressions
  hood: (p, ctx) =>
    hoodPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      options: ctx.options(p),
      size: (sh) =>
        evalMap(
          { target: p.target, spring: p.spring, height: p.height, lean: p.lean, depth: p.depth, corner: p.corner, casing: p.casing },
          lookupIn(sh, ctx.block, {}),
          {},
        ),
      enabled: enabledBy(p.if),
      lining: p.lining === undefined ? () => false : enabledBy(p.lining),
    }),
  // Yoke garments (lib/yoke.mjs): a body or yoke piece cut from a base, sleeve, band, placket
  yokePiece: (p, ctx) =>
    yokePiecePart({ name: p.name, after: ctx.after(p), side: p.side, piece: p.piece, nr: p.nr, label: p.label, cut: p.cut }),
  // A low-waisted dress's pleated bodice or skirt (`panel`), front or back, below a yoke (lib/pleated-dress.mjs); sizes in `let`
  pleatedPanel: (p, ctx) => pleatedPanelPart({ name: p.name, after: ctx.after(p), side: p.side, panel: p.panel, nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  yokeSleeve: (p, ctx) => yokeSleevePart({ name: p.name, after: ctx.after(p), nr: p.nr, ...(p.cuff === undefined ? {} : { cuff: (sh) => evaluate(p.cuff, lookupIn(sh, ctx.block, {})) }) }),
  sleeveBand: (p, ctx) => sleeveBandPart({ name: p.name, after: ctx.after(p), nr: p.nr }),
  turnBackCuff: (p, ctx) => turnBackCuffPart({ name: p.name, after: ctx.after(p), nr: p.nr }),
  sleevePlacket: (p, ctx) => sleevePlacketPart({ name: p.name, after: ctx.after(p), nr: p.nr, width: p.width, storeKey: p.store }),
  // A shirt's cuff (lib/coat.mjs): { length, depth, lap }
  cuff: (p, ctx) =>
    cuffPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      size: (sh) => evalMap({ length: p.length, depth: p.depth, lap: p.lap }, lookupIn(sh, ctx.block, {}), {}),
      enabled: enabledBy(p.if),
    }),
  placket: (p, ctx) => placketPart({ name: p.name, after: ctx.after(p), nr: p.nr }),
  neckBand: (p, ctx) => neckBandPart({ name: p.name, after: ctx.after(p), nr: p.nr }),
  // A flat (Peter Pan) collar traced from the joined neck: `width`, `round` expressions in mm, `lap` degrees
  flatCollar: (p, ctx) =>
    flatCollarPart({ name: p.name, after: ctx.after(p), nr: p.nr, size: (sh) => evalMap({ width: p.width, lap: p.lap, round: p.round }, lookupIn(sh, ctx.block, {}), {}), enabled: enabledBy(p.if) }),
  // A half collar, on the front only, shoulder seam to CF: `width`, `round` expressions in mm
  frill: (p, ctx) =>
    frillPart({ name: p.name, after: ctx.after(p), nr: p.nr, size: (sh) => evalMap({ width: p.width, ripple: p.ripple }, lookupIn(sh, ctx.block, {}), {}), enabled: enabledBy(p.if) }),
  halfCollar: (p, ctx) =>
    halfCollarPart({ name: p.name, after: ctx.after(p), nr: p.nr, size: (sh) => evalMap({ width: p.width, round: p.round }, lookupIn(sh, ctx.block, {}), {}), enabled: enabledBy(p.if) }),
  // A sailor collar on a yoke garment's V neck: `depth` below the CB neck, `width` out from CB
  sailorCollar: (p, ctx) =>
    sailorCollarPart({ name: p.name, after: ctx.after(p), nr: p.nr, size: (sh) => evalMap({ depth: p.depth, width: p.width }, lookupIn(sh, ctx.block, {}), {}), enabled: enabledBy(p.if) }),
  legBand: (p, ctx) =>
    legBandPart({ name: p.name, after: ctx.after(p), nr: p.nr, size: (sh) => evalMap({ length: p.length, width: p.width }, lookupIn(sh, ctx.block, {}), {}), enabled: enabledBy(p.if) }),
  // A trouser leg cut in one, back and front joined on their straight outseam (trouserLeg's
  // straightOutseam on both)
  legInOne: (p, ctx) =>
    legInOnePart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      // A drop front: { below, centre, buttons, inset }, expressions
      ...(p.fall === undefined ? {} : { fall: (sh) => evalMap(p.fall, lookupIn(sh, ctx.block, {}), {}) }),
    }),
  // Jeans pieces cut from the legs by jeanLeg (`key`: yoke, facing, bag, bagEntry)
  jeanPiece: (p, ctx) =>
    jeanPiecePart({ name: p.name, after: ctx.after(p), nr: p.nr, key: p.key, label: p.label, cut: p.cut ?? 2, material: p.material ?? 'fabric', enabled: enabledBy(p.if) }),
  // The jeans' contour waistband: `width`, `ext` (the left side's lap past CF)
  jeanBand: (p, ctx) =>
    jeanBandPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      label: p.label,
      cut: p.cut ?? 4,
      enabled: enabledBy(p.if),
      size: (sh) => evalMap({ width: p.width, ext: p.ext }, lookupIn(sh, ctx.block, {}), {}),
    }),
  // A plain rectangle (waistband, fly shield, belt loops): `length`, `width`, `fold`, `cut`
  strip: (p, ctx) =>
    stripPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      label: p.label ?? p.name.split('.').pop(),
      cut: typeof p.cut === 'string' ? (sh) => evaluate(p.cut, lookupIn(sh, ctx.block, {})) : (p.cut ?? 1),
      fold: p.fold ?? false,
      material: p.material ?? 'fabric',
      enabled: enabledBy(p.if),
      size: (sh) => evalMap({ length: p.length, width: p.width }, lookupIn(sh, ctx.block, {}), {}),
      fastening: p.fastening,
      ...(p.options ? { options: ctx.options(p) } : {}),
    }),
  // A gored skirt's gore (`index` 0: the front panel), from skirtLayout; `zip` marks the CB zip's end
  gore: (p, ctx) =>
    gorePart({
      name: p.name,
      after: ctx.after(p),
      index: p.index,
      nr: p.nr,
      label: p.label ?? p.name.split('.').pop(),
      zip: (sh) => (p.zip === undefined ? 0 : evaluate(p.zip, lookupIn(sh, ctx.block, {}))),
      // Pleat underlays below the seat line: { style (literal or an expression), hip, hem, if }
      ...(p.pleat === undefined
        ? {}
        : {
            pleat: (sh) => {
              const look = lookupIn(sh, ctx.block, {})
              if (p.pleat.if !== undefined && !evaluate(p.pleat.if, look)) return null
              return { style: evaluate(p.pleat.style, look), hip: evaluate(p.pleat.hip, look), hem: evaluate(p.pleat.hem, look) }
            },
          }),
    }),
  // A yoked skirt's yoke (`which`: front or back) and gores (`which`: back, sideBack, sideFront, front), from yokeLayout
  skirtYoke: (p, ctx) => yokePart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, label: p.label ?? p.name.split('.').pop() }),
  yokeGore: (p, ctx) =>
    yokeGorePart({
      name: p.name,
      after: ctx.after(p),
      which: p.which,
      nr: p.nr,
      label: p.label ?? p.name.split('.').pop(),
      zip: (sh) => (p.zip === undefined ? 0 : evaluate(p.zip, lookupIn(sh, ctx.block, {}))),
    }),
  // The facing for a gore's rise above the waist (`index`), from skirtLayout's `riseHeight`
  goreFacing: (p, ctx) => goreFacingPart({ name: p.name, after: ctx.after(p), index: p.index, nr: p.nr, label: p.label ?? p.name.split('.').pop() }),
  kiltApron: (p, ctx) => kiltApronPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label }),
  kiltPleats: (p, ctx) => kiltPleatsPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label }),
  // A divided skirt's front or back (`which`), optionally targeting `index`: `crotch`, `ext`, `zip`
  culotte: (p, ctx) =>
    culottePart({
      name: p.name,
      after: ctx.after(p),
      which: p.which,
      index: p.index,
      nr: p.nr,
      size: (sh) => evalMap({ crotch: p.crotch, ext: p.ext }, lookupIn(sh, ctx.block, {}), {}),
      zip: (sh) => (p.zip === undefined ? 0 : evaluate(p.zip, lookupIn(sh, ctx.block, {}))),
    }),
  // A skirt in one piece on a body3 body cut off above the seat line: `length`, `lean`, `round`, `facing`;
  // `tailAt`, `tailWidth` (both > 0): cut away in front to a tail
  body3Skirt: (p, ctx) =>
    body3SkirtPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      options: ctx.options(p),
      lining: p.lining ?? false,
      enabled: enabledBy(p.if),
      size: (sh) =>
        evalMap({ length: p.length, lean: p.lean, round: p.round, facing: p.facing, pocketLen: p.pocketLen ?? 0, pocketBelow: p.pocketBelow ?? 0, pocketAt: p.pocketAt ?? 0, pocketFlap: p.pocketFlap ?? 0, tailAt: p.tailAt ?? 0, tailWidth: p.tailWidth ?? 0 }, lookupIn(sh, ctx.block, {}), {}),
    }),
  // A cape's piece (`which`: front, back or whole), from capeLayout: `count`, `spacing` its buttons
  cape: (p, ctx) =>
    capePart({
      name: p.name,
      after: ctx.after(p),
      which: p.which,
      nr: p.nr,
      enabled: enabledBy(p.if),
      buttons: (sh) => (p.count === undefined ? { count: 0 } : evalMap({ count: p.count, spacing: p.spacing }, lookupIn(sh, ctx.block, {}), {})),
    }),
  // A circular skirt's front or back (`which`), from circularLayout: `zip`
  circular: (p, ctx) =>
    circularPart({
      name: p.name,
      after: ctx.after(p),
      which: p.which,
      nr: p.nr,
      zip: (sh) => (p.zip === undefined ? 0 : evaluate(p.zip, lookupIn(sh, ctx.block, {}))),
    }),
  tunic: (p, ctx) => tunicPart({ name: p.name, after: ctx.after(p), nr: p.nr }),
  // `material` (default fabric); `lining:` an expression over options, when true it's cut in lining too
  jacketPanel: (p, ctx) =>
    jacketPanelPart({
      name: p.name,
      after: ctx.after(p),
      panel: p.panel,
      nr: p.nr,
      label: p.label,
      cut: p.cut,
      buttons: p.buttons,
      material: p.material,
      lining: p.lining === undefined ? false : enabledBy(p.lining),
      enabled: enabledBy(p.if),
    }),
  // Its peplum, front or back (`which`), and its one-piece sleeve (lib/side-panel.mjs); sizes in `let`
  peplum: (p, ctx) => peplumPart({ name: p.name, after: ctx.after(p), which: p.which, nr: p.nr, label: p.label, enabled: enabledBy(p.if), args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  setInSleeve: (p, ctx) => setInSleevePart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, lining: p.lining === undefined ? undefined : enabledBy(p.lining), args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A jacket's fly-front button strip: `width` x the lap (lib/jacket.mjs)
  fly: (p, ctx) => flyPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, width: (sh) => evaluate(p.width ?? 1.5, lookupIn(sh, ctx.block, {})), enabled: enabledBy(p.if) }),
  sideBody: (p, ctx) =>
    sideBodyPart({ name: p.name, after: ctx.after(p), nr: p.nr, lining: p.lining === undefined ? false : enabledBy(p.lining) }),
  // A three-piece front cut at the waist, its lining, and a service frock's pockets (lib/service-front.mjs); `from` is the
  // hidden whole front, or its whole lining; sizes in `let`
  serviceFront: (p, ctx) => serviceFrontPart({ name: p.name, from: ctx.parts[p.from], after: ctx.after(p), panel: p.panel, nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  serviceLining: (p, ctx) => serviceLiningPart({ name: p.name, from: ctx.parts[p.from], after: ctx.after(p), panel: p.panel, nr: p.nr, label: p.label, enabled: enabledBy(p.if), args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  bellowsPocket: (p, ctx) => bellowsPocketPart({ name: p.name, after: ctx.after(p), key: p.key, nr: p.nr, label: p.label, cut: p.cut, enabled: enabledBy(p.if) }),
  serviceFlap: (p, ctx) => serviceFlapPart({ name: p.name, after: ctx.after(p), key: p.key, nr: p.nr, label: p.label, cut: p.cut, pointed: p.pointed, enabled: enabledBy(p.if) }),
  // Knickerbockers' shaped band below the knee (lib/knee-band.mjs); sizes in `let`
  kneeBand: (p, ctx) => kneeBandPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, args: (sh) => evalMap(p.let, lookupIn(sh, ctx.block, {}), {}) }),
  // A three-piece body's lining (lib/body3.mjs): as frontLining and backLining; the front's
  // `pocket` is an inside breast pocket's opening length (0: none)
  body3FrontLining: (p, ctx) =>
    body3FrontLiningPart({
      name: p.name,
      from: ctx.parts[p.from],
      after: ctx.after(p),
      nr: p.nr,
      pocket: p.pocket === undefined ? undefined : (sh) => evaluate(p.pocket, lookupIn(sh, ctx.block, {})),
      enabled: enabledBy(p.if),
    }),
  body3BackLining: (p, ctx) =>
    body3BackLiningPart({
      name: p.name,
      from: ctx.parts[p.from],
      after: ctx.after(p),
      nr: p.nr,
      pleat: (sh) => evaluate(p.pleat, lookupIn(sh, ctx.block, {})),
      width: (sh) => evaluate(p.width, lookupIn(sh, ctx.block, {})),
      enabled: enabledBy(p.if),
    }),
  library: (p, ctx) =>
    libraryPart({
      name: p.name,
      from: libraryParts[p.from],
      after: ctx.after(p),
      options: ctx.options(p),
      lining: p.lining === undefined ? false : enabledBy(p.lining),
      // A sleeve vent: { if, length, width, buttons } (lib/body3.mjs sleeveVent)
      vent:
        p.vent === undefined
          ? undefined
          : (sh) => {
              const look = lookupIn(sh, ctx.block, {})
              if (p.vent.if !== undefined && !evaluate(p.vent.if, look)) return null
              return { length: evaluate(p.vent.length, look), width: evaluate(p.vent.width, look), buttons: evaluate(p.vent.buttons ?? 0, look) }
            },
    }),
  // Welt pockets: `store` names the store key (blouse.welts unless given)
  welt: (p, ctx) => weltPart({ name: p.name, after: ctx.after(p), key: p.key, nr: p.nr, store: p.store, enabled: enabledBy(p.if) }),
  weltBag: (p, ctx) => weltBagPart({ name: p.name, after: ctx.after(p), key: p.key, nr: p.nr, store: p.store, enabled: enabledBy(p.if) }),
  pocket: (p, ctx) =>
    pocketPart({ name: p.name, after: ctx.after(p), key: p.key, nr: p.nr, label: p.label, cut: p.cut, enabled: enabledBy(p.if) }),
  // A flat-cut suit's sleeve, gussets, pockets, facing or collar band (`piece`), from suitBody
  suitPiece: (p, ctx) =>
    suitPiecePart({ name: p.name, after: ctx.after(p), piece: p.piece, nr: p.nr, label: p.label, enabled: enabledBy(p.if) }),
  // A straight-edged piece from its corners (`points`, `allowance`, `fold`, marks), after `let`
  polygon: (p, ctx) =>
    polygonPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      label: p.label,
      cut: p.cut ?? 1,
      material: p.material ?? 'fabric',
      interfaced: p.interfaced ?? false,
      lengthwise: p.lengthwise ?? false,
      enabled: enabledBy(p.if),
      shape: (sh) =>
        evalMap(
          { ...p.let, points: p.points, allowance: p.allowance, fold: p.fold, notches: p.notches, buttons: p.buttons, buttonholes: p.buttonholes, eyelets: p.eyelets, lines: p.lines, grain: p.grain },
          lookupIn(sh, ctx.block, {}),
          {},
        ),
    }),
  // A dress skirt sewn to a Bella bodice (after the bodice piece with bodiceWaist): `which`, and
  // `style` (gathered, straight, aline), `gathers`, `seatEase`, `flare`, `length`, `zip`, `dartDepth`
  dressSkirt: (p, ctx) =>
    dressSkirtPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      label: p.label,
      which: p.which,
      wrapCut: Boolean(p.wrap),
      enabled: enabledBy(p.if),
      shape: (sh) =>
        evalMap(
          { ...p.let, style: p.style, gathers: p.gathers, seat: p.seat, waistToSeat: p.waistToSeat, seatEase: p.seatEase, flare: p.flare, length: p.length, zip: p.zip, dartDepth: p.dartDepth, wrap: p.wrap },
          lookupIn(sh, ctx.block, {}),
          {}
        ),
    }),
  // A tunicBody's yokes (`which`), and its sleeve gathered at the head: `width`, `gather`, `length`, `flare`
  squareYoke: (p, ctx) => squareYokePart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label, which: p.which }),
  gatheredHeadSleeve: (p, ctx) =>
    gatheredHeadSleevePart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      label: p.label,
      enabled: enabledBy(p.if),
      size: (sh) => evalMap({ width: p.width, gather: p.gather, length: p.length, flare: p.flare }, lookupIn(sh, ctx.block, {}), {}),
    }),
  // The midriff of a front gathered under the bust (after wrapMidriff)
  midriff: (p, ctx) => midriffPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label }),
  // A zip front's facing (after zipFront)
  zipFacing: (p, ctx) => zipFacingPart({ name: p.name, after: ctx.after(p), nr: p.nr, label: p.label }),
  // A cardigan's front band (after openFront): `buttons`, `height`, `stretch` round the neck, `below`
  // (the hem band's height, which the band runs past)
  frontBand: (p, ctx) =>
    frontBandPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      label: p.label,
      material: p.material ?? 'fabric',
      enabled: enabledBy(p.if),
      shape: (sh) => evalMap({ ...p.let, buttons: p.buttons, height: p.height, stretch: p.stretch, below: p.below }, lookupIn(sh, ctx.block, {}), {}),
    }),
  // A knit top's placket strips (after a front with placketBox), `buttons` buttonholes
  knitPlacket: (p, ctx) =>
    knitPlacketPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      label: p.label,
      cut: p.cut ?? 2,
      material: p.material ?? 'fabric',
      enabled: enabledBy(p.if),
      shape: (sh) => evalMap({ ...p.let, buttons: p.buttons }, lookupIn(sh, ctx.block, {}), {}),
    }),
  // A rib band or cuff (`edge`, `stretch`, `height`, `round`), sized from the edge it finishes
  rib: (p, ctx) =>
    ribPart({
      name: p.name,
      after: ctx.after(p),
      nr: p.nr,
      label: p.label,
      cut: p.cut ?? 1,
      material: p.material ?? 'ribbing',
      enabled: enabledBy(p.if),
      shape: (sh) => evalMap({ ...p.let, edge: p.edge, stretch: p.stretch, height: p.height, round: p.round }, lookupIn(sh, ctx.block, {}), {}),
    }),
  // A set-in flap pocket's flap, jet or bag (`jacket.pockets`, from boxLayout)
  setInPocket: (p, ctx) =>
    setInPocketPart({ name: p.name, after: ctx.after(p), key: p.key, piece: p.piece, nr: p.nr, label: p.label, enabled: enabledBy(p.if) }),
}

/** Name lookup for expressions inside a part's draft */
function lookupIn(sh, block, local) {
  const { points, measurements, options, store } = sh
  const landmarks = block?.landmarks ?? {}
  return (name) => {
    if (name in local) return local[name]
    const [head, ...rest] = name.split('.')
    if (!rest.length) {
      // `in` first: reading a missing name logs a FreeSewing warning
      if (head in measurements && measurements[head] !== undefined) return measurements[head]
      if (head in options && options[head] !== undefined) return options[head]
    } else if (head === 'coat' || head === 'blouse' || head === 'trousers' || head === 'knickers' || head === 'skirt' || head === 'kilt' || head === 'suit' || head === 'polygon' || head === 'corset' || head === 'yoke' || head === 'rib' || head === 'knit' || head === 'bodice' || head === 'jeans' || head === 'peasant' || head === 'jacket') return store.get(name)
    // A value the block stores under its own name (Bibi's `neckSizeBack`): `block.<key>`
    else if (head === 'block') return store.get(rest.join('.'))
    else {
      // A landmark names one point, or a list when the block's parts name it differently (Bella's
      // back has `waistSide`, its front `sideHem`): the first this part has
      const p = points[[landmarks[head] ?? head].flat().find((n) => n in points) ?? head]
      if (p && rest.length === 1 && (rest[0] === 'x' || rest[0] === 'y')) return p[rest[0]]
    }
    throw new Error(`unknown name "${name}"`)
  }
}

/**
 * Evaluate a map's values in order; each value can use the ones before it. A value that comes
 * out null is left out (so a function sees it as not given), and so is a `_name`: a working
 * value for the ones after it.
 */
function evalMap(map, lookup, parent, literal = [], local = Object.create(parent)) {
  const out = {}
  for (const [k, v] of Object.entries(map ?? {})) {
    const value = literal.includes(k) ? v : evalValue(v, lookup, local)
    local[k] = value
    if (value !== null && !k.startsWith('_')) out[k] = value
  }
  return out
}

/** A map with an `if:` that is false comes out null (left out of its parent); so does a list's null item */
function evalValue(v, lookup, local) {
  if (Array.isArray(v)) return v.map((x) => evalValue(x, lookup, local)).filter((x) => x !== null)
  const find = (name) => {
    if (name in local) return local[name]
    // A dotted name can read into an earlier value: `lower.x`
    const [head, ...rest] = name.split('.')
    if (rest.length && head in local) return rest.reduce((o, k) => o?.[k], local[head])
    return lookup(name)
  }
  if (v && typeof v === 'object') {
    const { if: cond, ...rest } = v
    if (cond !== undefined && !evaluate(cond, find)) return null
    return evalMap(rest, lookup, local)
  }
  return evaluate(v, find)
}

/** A spec option ({ pct, min, max, of: chest, menu }) as a FreeSewing option; its label
 * (`title`, `description`, see labels.yaml) is for the site, not FreeSewing */
function option({ of, title, description, ...o }) {
  return of ? { ...o, ...pctBasedOn(of) } : o
}

export function designFromSpec(spec) {
  const block = blocks[spec.block]
  if (!block) throw new Error(`unknown block "${spec.block}"`)
  const allOptions = Object.fromEntries(Object.entries(spec.options ?? {}).map(([k, o]) => [k, option(o)]))
  const parts = {}
  const ctx = {
    block,
    parts,
    after: (p) => {
      const a = [p.after ?? []].flat().map((k) => parts[k])
      return a.length === 1 ? a[0] : a
    },
    // `options: all` takes every option the spec defines
    options: (p) => (p.options === 'all' ? { ...allOptions } : Object.fromEntries((p.options ?? []).map((k) => [k, allOptions[k]]))),
  }

  for (const [key, piece] of Object.entries(spec.pieces)) {
    const p = { ...piece, name: `${piece.prefix ?? spec.about.id}.${piece.name ?? key}` }
    if (p.part) {
      if (!factories[p.part]) throw new Error(`${key}: unknown part type "${p.part}"`)
      parts[key] = factories[p.part](p, ctx)
      // A piece type draws from what the spec's expressions name, so its measurements count too: the
      // site's size picker gives a design only those it declares
      if (p.measurements) parts[key].measurements = [...new Set([...(parts[key].measurements ?? []), ...p.measurements])]
      if (p.options) parts[key].options = { ...parts[key].options, ...ctx.options(p) }
      // Drawn for other pieces to be cut from, and not itself
      if (p.hide) parts[key].hide = p.hide
      continue
    }
    const ops = (p.ops ?? []).map((entry) => {
      const [[name, args]] = Object.entries(entry)
      if (!operations[name]) throw new Error(`${key}: unknown operation "${name}"`)
      return { name, args: args ?? {} }
    })
    const part = { name: p.name }
    if (p.from) {
      const [b, bp] = p.from.split('.')
      part.from = blocks[b]?.parts[bp]
      if (!part.from) throw new Error(`${key}: unknown block part "${p.from}"`)
    }
    if (p.after) part.after = ctx.after(p)
    if (p.hide === 'tree') part.hide = hidePresets.HIDE_TREE
    else if (p.hide) part.hide = p.hide // FreeSewing's own form: { self, from, inherited }
    const measurements = [...(p.measurements ?? [])]
    let options = {}
    for (const { name } of ops) {
      options = { ...options, ...operations[name].options }
      for (const m of operations[name].measurements ?? []) if (!measurements.includes(m)) measurements.push(m)
    }
    options = { ...options, ...ctx.options(p) }
    // The blocks (Breanna's jackets in jacketBase) read the figure settings themselves (blocks/fit.mjs): a design that defines them
    // gets them on its front, with the front measurement the men's can use
    const fits = /^((brian|bent|bella|breanna)\.front|noble\.frontInside)$/.test(p.from ?? '') ? FIT_OPTIONS.filter((k) => k in allOptions) : []
    for (const k of fits) options[k] ??= allOptions[k]
    if (measurements.length) part.measurements = measurements
    // Used when the wearer has entered them; the design drafts without
    const optional = [...(p.optionalMeasurements ?? []), ...(spec.options?.fitMeasured?.bool ? fits.filter((k) => k === 'fitMeasured').map(() => 'hpsToWaistFront') : [])]
    if (optional.length) part.optionalMeasurements = [...new Set(optional)]
    if (Object.keys(options).length) part.options = options
    part.draft = (sh) => {
      // `if:` an option expression; when false the piece isn't cut (as a block part hides itself:
      // Bibi's sleeve with `sleeves` off)
      if (p.if !== undefined && !enabledBy(p.if)(sh.options)) return sh.part.hide()
      const lookup = lookupIn(sh, block, {})
      // The piece's `let` values (null ones too, so later expressions can test them)
      const local = {}
      evalMap(p.let, lookup, {}, [], local)
      for (const { name, args } of ops) {
        const op = operations[name]
        const { if: cond, ...rest } = args
        if (cond !== undefined && !evalValue(cond, lookup, local)) continue
        if (op.run(sh, evalMap(rest, lookup, local, op.literal)) === STOP) break
      }
      // A block part drawn as separate edges (Bibi's front and back) gets one seam (lib/outline.mjs)
      if (!sh.part.hidden) joinOutline(sh)
      return sh.part
    }
    parts[key] = part
  }

  // A test square on its own piece, in every design: printed at 100%, the box is its stated size
  parts.testSquare = {
    name: `${spec.about.id}.testSquare`,
    draft: ({ points, paths, Point, Path, macro, part, store, measurements }) => {
      flagMeasurements({ store, measurements })
      points.scalebox = new Point(0, 0)
      macro('scalebox', {
        at: points.scalebox,
        lead: 'PublicSewing',
        title: spec.about.name,
        text: 'Draft pattern, untested. Print at 100% and measure this box.',
        link: 'publicsewing.org',
      })
      // Printed patterns have no other place for a source's credit that every format keeps
      adaptedCredit(spec.about.source).forEach((line, i) => {
        points[`credit${i}`] = new Point(-51, 34 + i * 5).addText(line, 'text-xs')
      })
      if (adaptedCredit(spec.about.source).length)
        paths.creditSpace = new Path().move(new Point(-51, 30)).line(new Point(58, 46)).hide()
      return part
    },
  }

  // A pattern map rides in the design's data, so the exporters find it in the browser too
  const patternMap = prepareMap(spec)
  const data = patternMap ? { ...spec.about, patternMap } : spec.about
  return { Design: new Design({ data, parts: Object.values(parts), plugins: [cutLabelPlugin, grainPlugin] }), parts, about: spec.about }
}
