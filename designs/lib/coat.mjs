// Shared drafting for the PublicSewing coats built on FreeSewing's Brian block (chore coat,
// mackinaw, hunting coat). Parts call these from their own draft functions; everything they
// need to agree on goes through the store under `coat.*`.
import { stripGrain } from './grain.mjs'
import { hidePresets } from '@freesewing/core'
import { easySleeve as librarySleeve } from './easy-sleeve.mjs'
import { lapelLines } from './lapel.mjs'
import { allowanceOffFold } from './fold.mjs'
import { trimmedOffset } from './outline.mjs'
import { armholeChange, eased, levelsOf, liningLine, liningRaise, sideways, sleeveRaise } from './lining-ease.mjs'

export const BRAND = 'PublicSewing'

/**
 * Body options every Brian-based coat carries (add them to the back part's options; a design
 * overrides a default by redefining the option).
 */
export const bodyOptions = {
  stoutDrop: { pct: 8.3, min: 4, max: 15, menu: 'advanced' }, // regular waist = chest less this
  waistShaping: { bool: false, menu: 'fit' }, // take the side seam in at the waist
  waistEase: { pct: 12, min: 0, max: 40, menu: 'fit' }, // with waistShaping
  hemFlare: { pct: 0, min: 0, max: 30, menu: 'style' }, // x seat, at each side seam
}
export const bodyMeasurements = ['seat', 'waist', 'waistToSeat']

/** Title macro with our brand instead of FreeSewing's */
export const title = (macro, config) => macro('title', { brand: BRAND, ...config })

/** The credit an Inspired design carries in every file made from it, by its `about.source` */
export const adaptedCredit = (source) => {
  if (/Open\+Pattern/.test(source ?? ''))
    return ['Our own interpretation, inspired by Open+Pattern (CC BY 4.0).', 'Credit and licence: publicsewing.org/sources#open-pattern']
  // In Latin letters: the printed pattern's font may not have Cyrillic
  if (/ЕМКО/.test(source ?? ''))
    return ['Our own interpretation, inspired by EMKO SEV vol. 3 (1988).', 'More: publicsewing.org/sources#emko']
  // Both books (the jeans): Armstrong's draft, checked against Aldrich's
  if (/Armstrong/.test(source ?? '') && /Aldrich/.test(source ?? ''))
    return ["Our own interpretation, inspired by Armstrong, Patternmaking for Fashion Design (2010), and Aldrich (2015).", 'More: publicsewing.org/sources#armstrong']
  if (/Central Board of Secondary Education/.test(source ?? ''))
    return ['Our own design, inspired by CBSE and NIFT, Basic Pattern Development, Class XII (2014).', 'More: publicsewing.org/sources#cbse']
  // Aldrich's three books, each by its own title
  if (/Aldrich, Metric Pattern Cutting for Menswear/.test(source ?? ''))
    return ['Our own design, inspired by Winifred Aldrich, Metric Pattern Cutting for Menswear, 4th ed. (2006).', 'More: publicsewing.org/sources#aldrich-menswear']
  if (/Aldrich, Metric Pattern Cutting for Children/.test(source ?? '')) {
    const cole = /Julie Cole/.test(source) ? ', and Julie Cole (2016)' : ''
    return [`Our own design, inspired by Winifred Aldrich, Metric Pattern Cutting for Children's Wear (2009)${cole}.`, 'More: publicsewing.org/sources#aldrich-childrens']
  }
  if (/Aldrich/.test(source ?? ''))
    return ["Our own design, inspired by Winifred Aldrich, Metric Pattern Cutting for Women's Wear, 6th ed. (2015).", 'More: publicsewing.org/sources#aldrich']
  if (/Armstrong/.test(source ?? ''))
    return ['Our own design, inspired by Helen Joseph-Armstrong, Patternmaking for Fashion Design, 5th ed. (2010).', 'More: publicsewing.org/sources#armstrong']
  return []
}

/** Remove what an inherited part drew, except the paths named in `keep` */
export function cleanup({ paths, snippets, macro }, keep = []) {
  for (const p in paths) if (!keep.includes(p)) delete paths[p]
  for (const s in snippets) delete snippets[s]
  macro('rmcutonfold')
  macro('rmtitle')
  macro('rmgrainline')
}

/**
 * Simons' "fat" (Diagram VI, Stout Sack Coat): how far the waist exceeds a regular waist for
 * that breast (breast less 3" at 40, i.e. `stoutDrop` 8.3% of chest). Half of it goes into
 * the half-body draft: 2/3 at the front of the waist, 1/3 split between the side seams.
 */
export const stoutFat = ({ measurements, options }) =>
  Math.max(0, measurements.waist - measurements.chest * (1 - options.stoutDrop))

/**
 * Hem, seat and side seam for a Brian back ('cb') or front ('cf'). The side seam runs
 * armhole -> waist -> seat -> hem:
 * - boxy (straight) unless `waistShaping` (then taken in at the waist to `waistEase`);
 * - let out over the seat when the seat needs it (`seatEase`), and at the waist and below by
 *   the stout share of fat;
 * - flared at the hem by `hemFlare` (x seat) if the design has it.
 */
export function coatBody(sh, c) {
  const { points, Point, measurements, options } = sh
  const waistY = points[`${c}Waist`].y
  points[`${c}Seat`] = new Point(0, waistY + measurements.waistToSeat)
  points[`${c}Hem`] = new Point(0, waistY + measurements.waistToSeat * options.lengthBelowWaist)
  const fatSide = stoutFat(sh) / 12 // a quarter of the half-body's third, per piece
  const x = Math.max(points.armhole.x, (measurements.seat * (1 + options.seatEase)) / 4) + fatSide
  points.seat = new Point(x, points[`${c}Seat`].y)
  // Straight from the armhole to the seat, unless shaped at the waist
  const straight = points.armhole.x + ((x - points.armhole.x) * (waistY - points.armhole.y)) / (points.seat.y - points.armhole.y)
  let wx = straight + fatSide * ((waistY - points.armhole.y) / (points.seat.y - points.armhole.y))
  if (options.waistShaping) {
    wx = Math.min(wx, Math.max((measurements.waist * (1 + options.waistEase)) / 4 + fatSide, x * 0.8))
  }
  points.sideWaist = new Point(wx, waistY)
  points.hem = new Point(x + measurements.seat * options.hemFlare, points[`${c}Hem`].y)
  // A short garment (hem above the seat line): the side seam stops at the hem
  if (points.hem.y <= points.seat.y + 0.5) {
    const t = (points.hem.y - waistY) / (points.seat.y - waistY)
    points.hem = new Point(wx + (x - wx) * Math.max(0, t), points.hem.y)
    points.seat = points.hem.clone()
  }
}

/** Point on the side seam at height y (between the armhole and the hem) */
export function sideAt(points, Point, y) {
  const run = [points.armhole, points.sideWaist, points.seat, points.hem].filter((p, i, all) => i === 0 || p.y > all[i - 1].y + 0.01)
  for (let i = 0; i < run.length - 1; i++) {
    const [a, b] = [run[i], run[i + 1]]
    if (y <= b.y || i === run.length - 2) return new Point(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y), y)
  }
}

/** Side seam from the hem up to the armhole */
export const sidePath = (points, Path) => {
  const p = new Path().move(points.hem)
  if (points.seat.y < points.hem.y - 0.01) p.line(points.seat)
  return p.line(points.sideWaist).line(points.armhole)
}

/** Sewing length of the side seam, armhole to hem */
export const sideSeamLength = (points) =>
  points.armhole.dist(points.sideWaist) + points.sideWaist.dist(points.seat) + points.seat.dist(points.hem)

/** Armhole from the side seam up to the shoulder (Brian's curve) */
export const armhole = (points, Path, half) =>
  new Path()
    .move(points.armhole)
    .curve(points.armholeCp2, points.armholeHollowCp1, points.armholeHollow)
    .curve(points.armholeHollowCp2, points.armholePitchCp1, points.armholePitch)
    .join(half)

/** Seam allowance: hemBase gets `hemSa` x sa (3: a turned hem), saBase gets sa, closing to `from`..`to` */
function allowance(paths, Path, sa, ends, hemSa = 3) {
  const hem = paths.hemBase.offset(sa * hemSa)
  const rest = paths.saBase.offset(sa)
  let p = ends ? new Path().move(ends[0]).line(hem.start()) : new Path().move(hem.start())
  p = p.join(hem).line(rest.start()).join(rest)
  return ends ? p.line(ends[1]) : p
}

/**
 * A waist dart (`dart`: `x` from CB/CF, `top` and `bottom` heights, `width` at the waist,
 * `letOut`): the side seam is let out `letOut` at the waist (no more than its own waist
 * shaping, so it never bows out), and at the hem by as much as the dart is still open there.
 * The dart's width scales down with the let-out when that is limited. Runs after coatBody;
 * `drawDart` marks it once the hem is drawn. Store: `coat.<piece>.dart`.
 */
function letOutForDart(sh, dart) {
  const { points, Point } = sh
  const waistY = points.sideWaist.y
  const straight = points.armhole.x + ((points.seat.x - points.armhole.x) * (waistY - points.armhole.y)) / (points.seat.y - points.armhole.y)
  const room = Math.max(0, straight - points.sideWaist.x)
  const letOut = Math.min(dart.letOut ?? dart.width / 2, room)
  const k = dart.letOut > 0 ? letOut / dart.letOut : 1
  const atHem = (y) => Math.max(0, (dart.bottom - y) / (dart.bottom - waistY))
  points.sideWaist = points.sideWaist.shift(0, letOut)
  const short = points.seat.y <= points.hem.y + 0.01 && points.seat.y >= points.hem.y - 0.01
  points.hem = points.hem.shift(0, letOut * atHem(points.hem.y))
  if (short) points.seat = points.hem.clone()
  return { ...dart, width: dart.width * k, letOut }
}

function drawDart(sh, dart, key) {
  const { points, paths, Path, Point, store } = sh
  const waistY = points.sideWaist.y
  const hits = paths.hemBase.intersectsX(dart.x)
  const hemY = hits.length ? hits[0].y : points.hem.y
  const bottom = Math.min(dart.bottom, hemY)
  const w = dart.width
  points.dartTop = new Point(dart.x, dart.top)
  points.dartIn = new Point(dart.x - w / 2, waistY)
  points.dartOut = new Point(dart.x + w / 2, waistY)
  const open = Math.max(0, (w * (dart.bottom - bottom)) / (dart.bottom - waistY))
  points.dartBottomIn = new Point(dart.x - open / 2, bottom)
  points.dartBottomOut = new Point(dart.x + open / 2, bottom)
  if (w > 0.5) {
    paths.dart = new Path()
      .move(points.dartBottomIn)
      .line(points.dartIn)
      .line(points.dartTop)
      .line(points.dartOut)
      .line(points.dartBottomOut)
      .addClass('mark')
    if (open < 0.5) paths.dart = paths.dart.close()
  }
  store.set(`coat.${key}.dart`, { width: w, letOut: dart.letOut, open })
}

/**
 * A sleeveless armhole (`cut`: `drop` below Brian's, the shoulder shortened by `shoulder`, a
 * share of it): the side seam runs on down to the new armhole point; the armhole curves from
 * there to the shortened shoulder. Returns the armhole path, side to shoulder.
 */
function cutArmhole(sh, cut) {
  const { points, Path, Point } = sh
  points.armhole = sideAt(points, Point, points.armhole.y + cut.drop)
  points.s3ArmholeSplit = points.s3ArmholeSplit.shiftFractionTowards(points.s3CollarSplit, cut.shoulder)
  const s = points.s3ArmholeSplit
  const h = points.armhole.y - s.y
  points.armholeCp2 = new Point(points.armhole.x - (points.armhole.x - s.x) * 0.75, points.armhole.y)
  points.armholeShoulderCp = new Point(s.x - h * 0.08, s.y + h * 0.45)
  return new Path().move(points.armhole).curve(points.armholeCp2, points.armholeShoulderCp, s)
}

/**
 * A pullover's neck, big enough for the head: run on Brian's back (`which: back`) and front before
 * coatBack / coatFront. The neck edge is opened until, stretched by `stretch`, it is as long as the
 * `head`; a neck already that big is left alone. Both neck points move out along the shoulder by
 * the same amount, so the shoulder seams still match, and the front drops nearly twice as much at CF.
 * The shoulder seam stays where Brian draws it (`s3Collar` 0).
 */
export function draftPulloverNeck(sh, { which, head, stretch }) {
  const { points, paths, Path, Point } = sh
  if (sh.options.s3Collar) throw new Error('pulloverNeck: the shoulder seam is not shifted (s3Collar 0)')
  const hps = points.hps
  const shoulder = hps.dist(points.shoulder)
  // Brian's neck curve carried to the new neck point and centre: scaled across, and down for `drop`
  const reshape = (path, from, centre, w, drop) => {
    const to = from.shiftTowards(points.shoulder, w)
    const [kx, dy] = [to.x / from.x, to.y - from.y]
    const ky = (centre.y - from.y + drop) / (centre.y - from.y)
    const at = (p) => new Point(p.x * kx, from.y + (p.y - from.y) * ky + dy)
    const next = new Path()
    for (const op of path.ops) {
      if (op.type === 'move') next.move(at(op.to))
      else if (op.type === 'line') next.line(at(op.to))
      else if (op.type === 'curve') next.curve(at(op.cp1), at(op.cp2), at(op.to))
    }
    return { path: next, to, centre: at(centre) }
  }
  // Brian's front overwrites the back neck's control point: set it again as Brian's base does (square
  // to the shoulder, level with CB), so the back and front pieces open the neck by the same amount
  const slope = (points.shoulder.y - hps.y) / (points.shoulder.x - hps.x)
  const backCp = new Point(hps.x - slope * (points.cbNeck.y - hps.y), points.cbNeck.y)
  const back = new Path().move(hps).curve_(backCp, points.cbNeck)
  const front = new Path().move(hps).curve(points.neckCp2Front, points.cfNeckCp1, points.cfNeck)
  const opening = (w) => 2 * (reshape(back, hps, points.cbNeck, w, 0).path.length() + reshape(front, hps, points.cfNeck, w, w * DROP).path.length())
  const target = head / (1 + stretch)
  if (opening(0) >= target) return
  let [lo, hi] = [0, shoulder * 0.5]
  if (opening(hi) < target) throw new Error(`a neck to pass a ${head.toFixed(0)} mm head leaves too little shoulder`)
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (opening(mid) < target) lo = mid
    else hi = mid
  }
  const [key, centre] = which === 'back' ? ['backCollar', 'cbNeck'] : ['frontCollar', 'cfNeck']
  const neck = reshape(paths[key], points.s3CollarSplit, points[centre], hi, which === 'back' ? 0 : hi * DROP)
  paths[key] = neck.path.hide()
  points.s3CollarSplit = neck.to
  points[centre] = neck.centre
}
/** How far a pullover's front neck drops for each mm its neck points move out: ours, by eye */
const DROP = 1.8

/** The back: Brian's back, boxy, on the fold, hem `lengthBelowWaist` below the waist */
export function draftCoatBack(sh, { nr = 2, armholeCut, dart, hemSa } = {}) {
  const { points, paths, Path, Point, store, sa, macro, snippets, Snippet, part } = sh
  cleanup(sh, ['backArmhole', 'backCollar'])
  coatBody(sh, 'cb')
  if (dart) dart = letOutForDart(sh, dart)
  const backArm = armholeCut ? cutArmhole(sh, armholeCut) : armhole(points, Path, paths.backArmhole)
  if (liningRaise(sh) > 0) store.set('coat.armhole.back', backArm.clone())

  paths.hemBase = new Path().move(points.cbHem).line(points.hem).hide()
  paths.saBase = sidePath(points, Path)
    .join(backArm)
    .line(points.s3CollarSplit)
    .join(paths.backCollar)
    .hide()
  paths.seam = new Path()
    .move(points.cbNeck)
    .line(points.cbHem)
    .join(paths.hemBase)
    .join(paths.saBase)
    .close()
    .addClass('fabric')
  if (sa) paths.sa = allowance(paths, Path, sa, [points.cbHem, points.cbNeck], hemSa).addClass('fabric sa')

  store.set('coat.back', {
    side: sideSeamLength(points),
    shoulder: points.s3CollarSplit.dist(points.s3ArmholeSplit),
    neck: paths.backCollar.length(),
    waist: sideAt(points, Point, points.cbWaist.y).x,
  })

  macro('cutonfold', { from: points.cbNeck, to: points.cbHem, grainline: true })
  store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
  points.title = new Point(points.armhole.x / 2, points.armhole.y)
  title(macro, { at: points.title, nr, title: 'back' })
  if (!armholeCut) snippets.armholePitch = new Snippet('bnotch', points.armholePitch)
  if (dart) drawDart(sh, dart, 'back')
  snippets.waist = new Snippet('notch', sideAt(points, Point, points.cbWaist.y))
  // The sleeve's title (FreeSewing's sleeve part reads it from here)
  store.set('library.sleeve.title', { nr: 3, brand: BRAND })
  return part
}

/** Record the sewn lower edge of a Brian body piece for a separate rib waistband. */
export function draftCoatHem({ paths, store }, { which }) {
  store.set(`coat.hem.${which}`, paths.hemBase.length())
}

/**
 * The front: Brian's front with a button stand `ext` past CF, a front corner rounded to
 * radius `r`, and a hem that drops `drop` toward the front edge (0 for a level hem).
 * - Stout figures: the front share of the fat (Simons, Diagram VI) moves the front edge, CF
 *   and buttons forward from the chest line to the waist and below, and lengthens the front
 *   (his under-arm "vee" opened).
 * - `straightHem`: a dropped front hem runs straight to the side seam (a waistcoat point).
 * - `chamfer`: the front corner (`r`) cut off straight instead of rounded.
 * - `armholeCut`, `dart`: a sleeveless armhole and a waist dart (as on the back; see
 *   `cutArmhole`, `letOutForDart`).
 * - `neckY`: a V neck. The neckline runs straight-ish from the shoulder to the front edge at
 *   that height (no collar, or a shawl collar built on it), instead of Brian's round neck.
 * - `fold`: no front opening (a pullover): CF is a fold, cut 1. The front edge stays straight, so
 *   a stout figure's front share isn't added there; `ext` and `r` must be 0.
 */
export function draftCoatFront(sh, { ext, r, drop = 0, facing, nr = 1, neckY, straightHem = false, chamfer = false, armholeCut, dart, hemSa, fold = false }) {
  if (fold && (ext || r)) throw new Error('a front on the fold has no button stand or rounded corner')
  const { points, paths, Path, Point, store, sa, macro, snippets, Snippet, part } = sh
  cleanup(sh, ['frontArmhole', 'frontCollar'])
  coatBody(sh, 'cf')
  if (dart) dart = letOutForDart(sh, dart)
  const frontArm = armholeCut ? cutArmhole(sh, armholeCut) : armhole(points, Path, paths.frontArmhole)
  if (liningRaise(sh) > 0) store.set('coat.armhole.front', frontArm.clone())

  const fat = stoutFat(sh)
  const f = fold ? 0 : fat / 3 // half the fat, two thirds of it at the front
  drop += fat / 6
  const chestY = points.armhole.y
  const waistY = points.cfWaist.y
  store.set('coat.frontShift', { f, chestY, waistY })
  r = Math.min(r, facing * 0.9)
  store.set('coat.frontEdge', { ext, facing, r, drop, f, vNeck: neckY !== undefined })
  const top = neckY ?? points.cfNeck.y
  points.edgeNeck = new Point(-ext, top)
  points.edgeHem = new Point(-ext - f, points.cfHem.y + drop)
  points.cornerTop = points.edgeHem.shift(90, r)
  points.cornerEnd = points.edgeHem.shift(0, r)
  // `chamfer`: the corner cut off straight (a waistcoat's cutaway point) instead of rounded
  points.cornerTopCp = points.cornerTop.shiftFractionTowards(points.edgeHem, chamfer ? 0 : 0.55)
  points.cornerEndCp = points.cornerEnd.shiftFractionTowards(points.edgeHem, chamfer ? 0 : 0.55)

  paths.edge = new Path().move(points.edgeNeck)
  if (f > 0.5) {
    // Bow out over the stomach: straight to the chest line, then out to the waist
    points.edgeChest = new Point(-ext, Math.max(chestY, top + 1))
    points.edgeWaist = new Point(-ext - f, Math.max(waistY, points.edgeChest.y + 1))
    const k = (points.edgeWaist.y - points.edgeChest.y) / 2
    if (points.edgeChest.y > top + 1) paths.edge = paths.edge.line(points.edgeChest)
    paths.edge = paths.edge.curve(points.edgeChest.shift(-90, k), points.edgeWaist.shift(90, k), points.edgeWaist)
  }
  paths.edge = paths.edge.line(points.cornerTop)
  if (r > 0) paths.edge = paths.edge.curve(points.cornerTopCp, points.cornerEndCp, points.cornerEnd)
  paths.edge.hide()
  if (drop > 0 && straightHem) {
    // A waistcoat point: straight from the front edge up to the side seam
    paths.hemBase = new Path().move(points.cornerEnd).line(points.hem)
  } else if (drop > 0) {
    // Level at the side seam, sweeping down to the front
    const d = points.cornerEnd.dx(points.hem)
    points.hemCp1 = points.cornerEnd.shift(0, d * 0.4)
    points.hemCp2 = points.hem.shift(180, d * 0.4)
    paths.hemBase = new Path().move(points.cornerEnd).curve(points.hemCp1, points.hemCp2, points.hem)
  } else paths.hemBase = new Path().move(points.cornerEnd).line(points.hem)
  paths.hemBase.hide()

  // Neckline, from the front edge to the shoulder
  if (neckY !== undefined) {
    const d = points.s3CollarSplit.dist(points.edgeNeck)
    paths.neckline = new Path()
      .move(points.edgeNeck)
      .curve(points.edgeNeck.shiftFractionTowards(points.s3CollarSplit, 0.35), points.s3CollarSplit.shift(-90, d * 0.25), points.s3CollarSplit)
      .hide()
  } else {
    paths.neckline = new Path().move(points.edgeNeck).line(points.cfNeck).join(paths.frontCollar.reverse()).hide()
  }
  paths.bodyBase = sidePath(points, Path)
    .join(frontArm)
    .line(points.s3CollarSplit)
    .hide()
  paths.saBase = paths.bodyBase.clone().join(paths.neckline.reverse()).hide()
  paths.seam = paths.edge.join(paths.hemBase).join(paths.saBase).close().addClass('fabric')
  if (sa && fold) paths.sa = allowance(paths, Path, sa, [points.edgeHem, points.edgeNeck], hemSa).addClass('fabric sa')
  else if (sa) {
    const edge = paths.edge.offset(sa)
    const rest = allowance(paths, Path, sa, undefined, hemSa)
    paths.sa = edge.line(rest.start()).join(rest).line(edge.start()).addClass('fabric sa')
  }
  paths.cf = new Path().move(new Point(0, top)).line(new Point(0, chestY))
  if (f > 0.5) paths.cf = paths.cf.line(new Point(-f, waistY))
  paths.cf = paths.cf.line(new Point(-f, points.cfHem.y)).addClass('help dashed')

  store.set('coat.front', {
    side: sideSeamLength(points),
    shoulder: points.s3CollarSplit.dist(points.s3ArmholeSplit),
    neck: neckY === undefined ? paths.frontCollar.length() : paths.neckline.length(),
    neckline: paths.neckline.length(),
    edge: points.edgeNeck.dist(points.cornerTop),
    waist: sideAt(points, Point, points.cfWaist.y).x,
  })

  if (fold) {
    delete paths.cf
    macro('cutonfold', { from: points.edgeNeck, to: points.edgeHem, grainline: true })
    store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
  } else {
    macro('grainline', {
      from: points.cfHem.shift(90, r + 20).shift(0, points.armhole.x * 0.2),
      to: new Point(0, Math.max(top, points.cfNeck.y)).shift(-90, 20).shift(0, points.armhole.x * 0.2),
    })
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
  }
  points.title = new Point(points.armhole.x / 2, points.cfWaist.y)
  title(macro, { at: points.title, nr, title: 'front' })
  if (!armholeCut) snippets.armholePitch = new Snippet('notch', points.armholePitch)
  if (dart) drawDart(sh, dart, 'front')
  snippets.waist = new Snippet('notch', sideAt(points, Point, points.cfWaist.y))
  if (!fold) {
    if (neckY === undefined) snippets.cfNeck = new Snippet('notch', points.cfNeck)
    snippets.cfHem = new Snippet('notch', new Point(-f, points.cfHem.y))
  }
  return part
}

/** How far a stout front's CF has moved forward at height y */
export function frontShift(store, y) {
  const s = store.get('coat.frontShift', null)
  if (!s || s.f <= 0.5) return 0
  if (y <= s.chestY) return 0
  if (y >= s.waistY) return s.f
  return (s.f * (y - s.chestY)) / (s.waistY - s.chestY)
}

/**
 * A shawl collar cut in one with the front (Simons, Diagrams XVII, XVIII, XXIII), on a front
 * drafted with a V neck (`neckY` = the break, where the lapel starts to turn back):
 * - the roll line runs from the break through a point `stand` beyond the neck point;
 * - the collar's neck edge leaves the neck point parallel to the roll line, as long as the
 *   back neck it sews to; at its end the CB seam squares out `width` toward the front;
 * - the outer edge sweeps from there through the lapel's widest point (`lapel` from the roll
 *   line) down into the front edge at the break.
 * - `lean` (degrees): the back of the collar turned that far from the roll line toward the shoulder.
 *   Straight on (0), its outer edge is hardly longer than the neck seam and has to stretch to lie over
 *   the shoulders; leaning, it's longer, and the fall lies lower.
 * Call after draftCoatFront; it replaces the front's seam.
 */
export function draftShawl(sh, { stand, width, lapel, lean = 0 }) {
  const { points, paths, Path, Point, store, sa, utils } = sh
  const hps = points.s3CollarSplit
  const B = points.edgeNeck
  points.rollPoint = hps.shiftTowards(points.s3ArmholeSplit, -stand)
  const len = B.dist(points.rollPoint)
  const u = { x: (points.rollPoint.x - B.x) / len, y: (points.rollPoint.y - B.y) / len }
  // Perpendicular to the roll line, toward the front edge
  const perp = -u.y < 0 ? { x: -u.y, y: u.x } : { x: u.y, y: -u.x }
  const along = (p, k) => new Point(p.x + u.x * k, p.y + u.y * k)
  const across = (p, k) => new Point(p.x + perp.x * k, p.y + perp.y * k)

  // Back neck length: the back's own, or before it's drafted, Brian's back neck curve recomputed on the front
  const cp = utils.beamIntersectsY(points.neck, points._tmp4, points.cbNeck.y)
  const backNeck = store.get('coat.back', null)?.neck ?? new Path().move(points.hps).curve_(cp, points.cbNeck).length()
  // Up the back neck: the roll line's direction, turned away from the front edge by `lean`
  const t = (lean * Math.PI) / 180
  const ub = { x: u.x * Math.cos(t) - perp.x * Math.sin(t), y: u.y * Math.cos(t) - perp.y * Math.sin(t) }
  const pb = { x: perp.x * Math.cos(t) + u.x * Math.sin(t), y: perp.y * Math.cos(t) + u.y * Math.sin(t) }
  const up = (p, k) => new Point(p.x + ub.x * k, p.y + ub.y * k)
  points.shawlCbNeck = up(hps, backNeck)
  points.shawlCbOuter = new Point(points.shawlCbNeck.x + pb.x * width, points.shawlCbNeck.y + pb.y * width)
  points.lapelPoint = across(B.shiftFractionTowards(points.rollPoint, 0.45), lapel)
  const k1 = B.dist(points.lapelPoint) * 0.35
  const k2 = points.lapelPoint.dist(points.shawlCbOuter) * 0.35
  paths.shawl = new Path()
    .move(B)
    .curve(B.shift(90, k1), along(points.lapelPoint, -k1), points.lapelPoint)
    .curve(along(points.lapelPoint, k2), up(points.shawlCbOuter, -k2), points.shawlCbOuter)
    .line(points.shawlCbNeck)
    .line(hps)
    .hide()
  paths.roll = new Path().move(B).line(points.rollPoint).line(up(points.rollPoint, backNeck * 0.5)).addClass('help dotted')

  paths.saBase = paths.bodyBase.clone().join(paths.shawl.reverse()).hide()
  paths.seam = paths.edge.join(paths.hemBase).join(paths.saBase).close().unhide().addClass('fabric')
  if (sa) {
    const edge = paths.edge.offset(sa)
    const rest = allowance(paths, Path, sa)
    paths.sa = edge.line(rest.start()).join(rest).line(edge.start()).addClass('fabric sa')
  }
  // The collar's neck edge sews to the back neck
  store.set('coat.collar', { neck: points.shawlCbNeck.dist(hps), target: backNeck, shawl: true })
}

/**
 * A notched (or peaked) lapel with a collar sewn to the gorge (Simons 1916, the D.B. ulster
 * collar overcoat), on a front drafted with Brian's round neck (no `neckY`):
 * - the front edge turns back at the break, `breakY` down;
 * - the crease runs from the break through a point `rollOut` beyond the neck point;
 * - the collar sews from CB to the gorge, `gorgeAt` (0-1) along the front neck from the neck
 *   point; the lapel (lib/lapel.mjs) is `width` wide from the crease.
 * Call after draftCoatFront; it replaces the front's seam. The facing (facingPart) then runs up
 * to the shoulder, lapel included. Store: `coat.lapel` { neck: neck point to gorge }.
 */
export function draftNotchLapel(sh, { breakY, rollOut, gorgeAt, width, peak = false }) {
  const { points, paths, Path, Point, store, sa, snippets, Snippet } = sh
  const hps = points.s3CollarSplit
  const B = paths.edge.intersectsY(Math.max(breakY, points.cfNeck.y + width))[0]
  if (!B) throw new Error('lapel: the break is not on the front edge')
  points.lapelBreak = B
  paths.edge = paths.edge.split(B)[1].hide()
  const neck = paths.frontCollar // neck point -> CF
  points.gorge = neck.shiftAlong(neck.length() * gorgeAt)
  const [toGorge] = neck.split(points.gorge)
  points.rollPoint = hps.shiftTowards(points.s3ArmholeSplit, -rollOut)
  const { N, P, lapelEdge } = lapelLines(Path, Point, { B, R: points.rollPoint, G: points.gorge }, { lapelWidth: width, peak })
  points.lapelNotch = N
  points.lapelPoint = P
  // Neckline, from the front edge to the shoulder: up the lapel, across the notch, the gorge
  paths.neckline = lapelEdge.reverse().line(N).line(points.gorge.clone()).join(toGorge.reverse()).hide()
  paths.roll = new Path().move(B).line(points.rollPoint).addClass('help dotted')

  paths.saBase = paths.bodyBase.clone().join(paths.neckline.reverse()).hide()
  paths.seam = paths.edge.join(paths.hemBase).join(paths.saBase).close().unhide().addClass('fabric')
  if (sa) {
    const edge = paths.edge.offset(sa)
    const rest = allowance(paths, Path, sa)
    paths.sa = edge.line(rest.start()).join(rest).line(edge.start()).addClass('fabric sa')
  }
  delete snippets.cfNeck
  snippets.gorge = new Snippet('notch', points.gorge)
  store.set('coat.frontEdge', { ...store.get('coat.frontEdge'), vNeck: true })
  store.set('coat.front', { ...store.get('coat.front'), neckline: paths.neckline.length(), edge: B.dist(points.cornerTop) })
  store.set('coat.lapel', { neck: toGorge.length(), breakY: B.y, notch: points.gorge.dist(N) })
}

/**
 * A back vent, and so a CB seam: from the hem `length` up, `width` wide past CB, its top cut
 * at 45 degrees. Call after draftCoatBack; the back is then cut in pairs. Store: `coat.vent`.
 * `pleat`: half an inverted pleat instead, its top cut square, a facing twice as wide sewn to both
 * backs' edges behind it (a trench coat's); store: `coat.backPleat`, and the lining needs no vent.
 */
export function draftBackVent(sh, { length, width, pleat = false }) {
  const { points, paths, Path, Point, store, sa, macro } = sh
  points.ventTop = new Point(0, points.cbHem.y - length)
  points.ventCorner = new Point(-width, points.ventTop.y + (pleat ? 0 : width))
  points.ventHem = new Point(-width, points.cbHem.y)
  paths.cbEdge = new Path().move(points.cbNeck).line(points.ventTop).line(points.ventCorner).line(points.ventHem).hide()
  paths.hemBase = new Path().move(points.ventHem).line(points.hem).hide()
  paths.seam = paths.cbEdge.join(paths.hemBase).join(paths.saBase).close().addClass('fabric')
  if (sa) {
    // The pleat's square top is an inside corner: its allowance is drawn, not offset, so as not to loop
    const edge = pleat
      ? new Path()
          .move(new Point(-sa, points.cbNeck.y))
          .line(new Point(-sa, points.ventTop.y - sa))
          .line(new Point(-width - sa, points.ventTop.y - sa))
          .line(new Point(-width - sa, points.ventHem.y))
      : paths.cbEdge.offset(sa)
    const rest = allowance(paths, Path, sa)
    paths.sa = edge.line(rest.start()).join(rest).line(edge.start()).addClass('fabric sa')
  }
  macro('rmcutonfold')
  const gx = points.armhole.x * 0.3
  macro('grainline', { from: new Point(gx, points.cbHem.y - 40), to: new Point(gx, points.cbNeck.y + 60) })
  store.cutlist.setCut({ cut: 2, from: 'fabric' })
  store.set(pleat ? 'coat.backPleat' : 'coat.vent', { length, width, top: points.ventTop.y })
  if (pleat) paths.pleatFold = new Path().move(points.ventTop).line(points.cbHem).addClass('help dashed').addText('fold: inverted pleat', 'center text-sm')
}

/** Buttons in one or two rows (x offsets from CF), evenly spaced from `top` to `bottom` */
export function placeButtons({ points, Point, snippets, Snippet, store }, { count, top, bottom, rows, buttonholes = false, belt = null }) {
  let ys = Array.from({ length: count }, (_, i) => (count > 1 ? top + ((bottom - top) * i) / (count - 1) : top))
  if (belt) {
    // None half under the sewn-on belt: the nearest goes to the belt's middle, any other clear of it
    const mid = belt.y + belt.w / 2
    const reach = belt.w / 2 + (belt.clear ?? 14)
    const under = ys.filter((y) => Math.abs(y - mid) < reach)
    const nearest = under.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0]
    // (`clear`, mm: all of them that far off it, for a belt with no fastening of its own)
    ys = ys.map((y) => (Math.abs(y - mid) >= reach ? y : y === nearest && !belt.clear ? mid : mid + (y < mid || belt.clear ? -1 : 1) * reach))
    if (!belt.clear) store.set('coat.beltRows', rows)
  }
  for (let i = 0; i < count; i++) {
    const y = ys[i]
    rows.forEach((x, k) => {
      const id = `button${k}_${i}`
      points[id] = new Point(x - frontShift(store, y), y)
      snippets[id] = new Snippet('button', points[id])
      // A front cut twice has its buttons and buttonholes on opposite garment sides.
      // Both use the same drafted centre-front position on the single pattern piece.
      if (buttonholes) {
        const holeId = `buttonhole${k}_${i}`
        points[holeId] = points[id].clone()
        snippets[holeId] = new Snippet('buttonhole', points[holeId])
      }
    })
  }
  store.set('coat.buttons', { top, bottom, count, rows })
}

/**
 * A zip up the front edge, from `top` (default the neckline) to `bottom` (default the edge's foot): marked on the
 * front, along the edge itself unless `inset` from it, its length stored as `coat.zip` for the cut list.
 */
export function placeZip({ points, paths, Path, Point, snippets, Snippet, store }, { top, bottom, inset = 0 }) {
  const { ext } = store.get('coat.frontEdge')
  const x = -ext + inset
  top ??= points.edgeNeck.y
  bottom ??= points.cornerTop.y
  // A stout figure's edge bows out over the stomach and drops to the hem: the zip goes with it
  let run = inset ? new Path().move(new Point(x, top)).line(new Point(x, bottom)) : paths.edge.clone()
  if (!inset && top > run.start().y + 0.1) run = run.split(run.intersectsY(top)[0])[1]
  if (!inset && bottom < run.end().y - 0.1) run = run.split(run.intersectsY(bottom)[0])[0]
  points.zipTop = run.start().clone()
  points.zipBottom = run.end().clone()
  paths.zip = run.unhide().addClass('mark dashed')
  snippets.zipTop = new Snippet('notch', points.zipTop)
  snippets.zipBottom = new Snippet('notch', points.zipBottom)
  store.set('coat.zip', { top, bottom, length: run.length(), edge: run })
}

/**
 * A buttoned flap over a zip (after `placeZip` and `placeButtons`): sewn into the front edge of the front that laps
 * over, it reaches `width(sh)` past the zip and buttons to the other front, where the button marks are, `width` less
 * its edge margin behind CF. Shaped to the edge, cut 2 (the flap and its facing); it stops short of the neck seam and
 * the hem. Store: `coat.zipFlap` { width, length }.
 */
export function zipFlapPart({ name, after, nr, width, enabled = () => true }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { paths, Path, Point, store, sa, macro, snippets, options, part } = sh
      if (!enabled(options)) return part.hide()
      const w = width(sh)
      const { edge } = store.get('coat.zip')
      const own = (path) => {
        const p = new Path()
        const q = (o) => new Point(o.x, o.y)
        for (const op of path.ops) {
          if (op.type === 'move') p.move(q(op.to))
          else if (op.type === 'line') p.line(q(op.to))
          else if (op.type === 'curve') p.curve(q(op.cp1), q(op.cp2), q(op.to))
        }
        return p
      }
      const L = edge.length()
      let run = own(edge)
      run = run.split(run.shiftAlong(6))[1]
      run = run.split(run.shiftAlong(L - 6 - 10))[0]
      paths.edge = run
      paths.outer = run.translate(-w, 0)
      paths.seam = paths.outer.clone().line(run.end()).join(run.reverse()).close().unhide().addClass('fabric')
      paths.edge.hide()
      paths.outer.hide()
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      // The buttonholes meet the other front's buttons: as far past CF as those are behind it
      const b = store.get('coat.buttons')
      placeButtons(sh, { ...b, rows: b.rows.map((x) => -x), buttonholes: true })
      store.set('coat.buttons', b)
      for (const id in snippets) if (/^button\d/.test(id)) delete snippets[id]
      store.set('coat.zipFlap', { width: w, length: run.length() })
      const [t, e] = [run.start(), run.end()]
      macro('grainline', { from: new Point(e.x - w * 0.3, e.y - 40), to: new Point(t.x - w * 0.3, t.y + 40) })
      store.cutlist.setCut([
        { cut: 2, from: 'fabric' },
        { cut: 1, from: 'interfacing' },
      ])
      const mid = run.shiftFractionAlong(0.35)
      title(macro, { at: new Point(mid.x - w * 0.85, mid.y), nr, title: 'zipFlap', scale: 0.25, rotation: 90 })
      return part
    },
  }
}

/**
 * A fly front on a single-breasted coat, after `placeButtons`: the buttons are hidden, their buttonholes in a strip
 * (`coatFlyPart`) sewn behind the buttonhole front. Marks the strip's stitching on the front, `width` in from the
 * edge, from half the lap above the top button (never above the neckline) to half the lap below the last, then
 * slanting down to the edge below the strip; notches on the edge at each end of the strip. The front's own buttonhole
 * marks go: they're in the strip. Store: `coat.fly` { w, top, bottom }.
 */
export function placeFly({ points, paths, Path, Point, snippets, Snippet, store }, { width }) {
  const { ext } = store.get('coat.frontEdge')
  const b = store.get('coat.buttons')
  const top = Math.max(b.top - ext / 2, points.edgeNeck.y + 5)
  const bottom = Math.min(b.bottom + ext / 2, points.cornerTop.y - 5)
  const at = (y, x) => new Point(x - frontShift(store, y), y)
  const inner = -ext + width
  paths.flyStitch = new Path().move(at(top, inner))
  for (const y of [points.armhole.y, points.cfWaist.y]) if (y > top && y < bottom) paths.flyStitch.line(at(y, inner))
  paths.flyStitch = paths.flyStitch.line(at(bottom, inner)).line(at(Math.min(bottom + width * 0.6, points.cornerTop.y), -ext)).addClass('mark dashed')
  // The strip's front edge is the coat's own between them (bowed out for a stout figure)
  const edge = paths.edge.split(paths.edge.intersectsY(top)[0] ?? at(top, -ext))[1]
  const outer = edge.split(edge.intersectsY(bottom)[0] ?? at(bottom, -ext))[0]
  snippets.flyTop = new Snippet('notch', outer.start())
  snippets.flyBottom = new Snippet('notch', outer.end())
  const inside = new Path().move(at(bottom, inner))
  for (const y of [points.cfWaist.y, points.armhole.y]) if (y > top && y < bottom) inside.line(at(y, inner))
  inside.line(at(top, inner))
  for (const id in snippets) if (/^buttonhole/.test(id)) delete snippets[id]
  store.set('coat.fly', { w: width, top, bottom, outer, inside })
}

/** A coat's fly (after `placeFly`): the strip with the hidden buttonholes on CF, cut 2 (the fly and its facing) */
export function coatFlyPart({ name, after, nr, enabled = () => true, options }) {
  return {
    name,
    after,
    ...(options ? { options } : {}),
    draft: (sh) => {
      const { paths, Path, Point, points, store, sa, macro, snippets, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { w, top, bottom, outer, inside } = store.get('coat.fly')
      const b = store.get('coat.buttons')
      const local = (path) => {
        const p = new Path()
        const q = (o) => new Point(o.x, o.y)
        for (const op of path.ops) {
          if (op.type === 'move') p.move(q(op.to))
          else if (op.type === 'line') p.line(q(op.to))
          else if (op.type === 'curve') p.curve(q(op.cp1), q(op.cp2), q(op.to))
        }
        return p
      }
      paths.edge = local(outer)
      points.topEdge = paths.edge.start()
      points.bottomEdge = paths.edge.end()
      const inner = local(inside)
      paths.seam = paths.edge.clone().line(inner.start()).join(inner).close().unhide().addClass('fabric')
      paths.edge.hide()
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      placeButtons(sh, { ...b, buttonholes: true })
      store.set('coat.buttons', b)
      for (const id in snippets) if (/^button\d/.test(id)) delete snippets[id]
      for (const id in snippets) if (/^buttonhole/.test(id)) snippets[id].attr('data-rotate', 90)
      const mid = inner.end().x - w * 0.55
      macro('grainline', { from: new Point(points.bottomEdge.x + w * 0.45, bottom - 20), to: new Point(mid, top + 20) })
      store.cutlist.setCut([
        { cut: 2, from: 'fabric' },
        { cut: 1, from: 'interfacing' },
      ])
      title(macro, { at: new Point(points.topEdge.x + w * 0.2, top + (bottom - top) * 0.3), nr, title: 'fly', scale: 0.3, rotation: 90 })
      return part
    },
  }
}

/**
 * A shirt's cuff, cut 2 and folded: round the wrist (`size(sh)`: { length, depth, lap }),
 * `length` plus `lap` past the sleeve's opening, buttoned there; the sleeve's hem (store
 * `coat.sleeve.hem`) is pleated into it.
 */
export function cuffPart({ name, after, nr, size, enabled = () => true }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { paths, Path, Point, store, sa, macro, snippets, Snippet, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { length, depth, lap } = size(sh)
      const L = length + lap
      const W = 2 * depth
      paths.seam = new Path().move(new Point(L, 0)).line(new Point(0, 0)).line(new Point(0, W)).line(new Point(L, W)).close().addClass('fabric')
      paths.fold = new Path().move(new Point(0, depth)).line(new Point(L, depth)).addClass('help dashed')
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      snippets.button = new Snippet('button', new Point(lap / 2, depth / 2))
      snippets.buttonhole = new Snippet('buttonhole', new Point(L - lap / 2, depth / 2))
      store.set('coat.cuff', { length, lap })
      store.cutlist.setCut([
        { cut: 2, from: 'fabric' },
        { cut: 2, from: 'interfacing' },
      ])
      stripGrain(sh, { length: L, width: W })
      title(macro, { at: new Point(L * 0.35, depth * 1.2), nr, title: 'cuff', scale: 0.3 })
      return part
    },
  }
}

/**
 * The strip down the front from its edge to `x`, as the piece's seam and allowance: the neckline above, the hem
 * below, the inner edge parallel to the front edge (which bows out by `f` for a stout figure). On a part from
 * the front, cleaned up to its neckline, edge and hem. Returns { neck } (the strip's part of the neckline).
 */
function edgeStrip(sh, x, f) {
  const { points, paths, Path, Point, sa } = sh
  // Neckline from the front edge to where the strip ends
  const cut = paths.neckline.intersectsX(x)[0]
  points.facingNeck = cut || paths.neckline.end()
  const neck = cut ? paths.neckline.split(cut)[0] : paths.neckline.clone()
  // Hem: follow the front's hem out to the strip's width
  const hem = hemToFacing(sh, x, f)
  let inner = new Path().move(points.facingHem)
  if (f > 0.5) {
    const waist = new Point(x - f, Math.max(points.cfWaist.y, points.facingNeck.y + 2))
    const chest = new Point(x, Math.max(points.armhole.y, points.facingNeck.y + 1))
    if (waist.y < points.facingHem.y) inner = inner.line(waist)
    if (chest.y < waist.y && chest.y > points.facingNeck.y) inner = inner.line(chest)
  }
  inner = inner.line(points.facingNeck)

  paths.seam = (hem ? paths.edge.clone().join(hem) : paths.edge.clone())
    .join(inner)
    .join(neck.reverse())
    .close()
    .unhide()
    .addClass('fabric')
  if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
  for (const p of ['neckline', 'edge', 'hemBase']) paths[p].hide()
  return { neck, inner }
}

/**
 * A shirt's front band: a strip down the buttonhole front, twice the button stand wide so that CF runs down its
 * middle. It's sewn to the front's edge from the inside, turned out and stitched down, in place of that side's
 * facing; cut 1 and interfaced, with the buttonholes. `cut` 2: a strap down both fronts, over their facings. Store: `coat.shirtBand` { width, edge, neck }.
 */
export function shirtBandPart({ name, from, nr, label = 'shirtBand', cut = 1, enabled = () => true }) {
  return {
    name,
    from,
    hide: { inherited: true },
    draft: (sh) => {
      const { points, paths, Point, store, sa, macro, snippets, options, part } = sh
      cleanup(sh, ['neckline', 'edge', 'hemBase'])
      if (!enabled(options)) return part.hide()
      const { ext, f = 0 } = store.get('coat.frontEdge')
      const { neck, inner } = edgeStrip(sh, ext, f)
      paths.stitching = inner.clone().hide()
      const b = store.get('coat.buttons')
      placeButtons(sh, { ...b, buttonholes: true })
      store.set('coat.buttons', b)
      for (const id in snippets) if (/^button\d/.test(id)) delete snippets[id]
      store.set('coat.shirtBand', { width: 2 * ext, edge: paths.edge.length(), neck: neck.length() })
      macro('grainline', { from: new Point(ext * 0.5 - f, points.cornerTop.y - 20), to: new Point(ext * 0.5, points.facingNeck.y + 60) })
      store.cutlist.setCut([
        { cut, from: 'fabric' },
        { cut, from: 'interfacing' },
      ])
      title(macro, { at: new Point(-ext * 0.2, points.cfWaist.y), nr, title: label, scale: 0.25, rotation: 90 })
      return part
    },
  }
}

/**
 * A part drawing the front facing: the front's edge strip, neckline to hem. `cut(sh)`: how many (a front with a
 * band is faced on the button side only).
 */
export function facingPart({ name, from, nr = 5, cut = () => 2 }) {
  return {
    name,
    from,
    // Hide Brian's parts only; the front itself stays
    hide: { inherited: true },
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, part } = sh
      cleanup(sh, ['neckline', 'edge', 'hemBase', 'shawl'])
      const { ext, facing } = store.get('coat.frontEdge')
      const x = -ext + facing
      const pieces = cut(sh)

      const { f = 0 } = store.get('coat.frontEdge')
      if (paths.shawl) return shoulderFacing(sh, x, f, nr, paths.shawl)
      const { vNeck, toShoulder } = store.get('coat.frontEdge')
      if (vNeck || toShoulder) return shoulderFacing(sh, x, f, nr, paths.neckline)
      const { neck } = edgeStrip(sh, x, f)
      store.set('coat.facing', { neck: neck.length(), edge: paths.edge.length() })
      macro('grainline', {
        from: points.facingHem.shift(180, facing / 2).shift(90, 40),
        to: points.facingNeck.shift(180, facing / 2).shift(-90, 40),
      })
      store.cutlist.setCut({ cut: pieces, from: 'fabric' })
      points.title = new Point(x - facing / 2, points.cfWaist.y)
      title(macro, { at: points.title, nr, title: 'facing', scale: 0.4, rotation: 90 })
      return part
    },
  }
}

/**
 * The front's hem out to a facing's width, and points.facingHem where it ends. A facing no wider
 * than a rounded front corner ends where the corner does, with no hem of its own (null).
 */
function hemToFacing({ points, paths, Point }, x, f) {
  const start = paths.hemBase.start()
  if (x - f <= start.x) {
    points.facingHem = start.clone()
    return null
  }
  points.facingHem = paths.hemBase.intersectsX(x - f)[0] || new Point(x - f, points.cfHem.y)
  return paths.hemBase.split(points.facingHem)[0]
}

/**
 * The inner edge of a facing that runs to the shoulder, from the hem up to the shoulder seam a
 * little way out from the neck point (`facingWidth`'s x, parallel to a stout front's edge).
 * Sets points.facingHem and points.facingShoulder. Out from the neck point by
 * `coat.neckFacing`'s width if the design sets one (so it meets its back-neck facing), else
 * 30% of the shoulder.
 */
function shoulderFacingInner(sh, x, f) {
  const { points, paths, Path, Point, store } = sh
  hemToFacing(sh, x, f)
  const along = store.get('coat.neckFacing', null)?.width ?? points.s3CollarSplit.dist(points.s3ArmholeSplit) * 0.3
  points.facingShoulder = points.s3CollarSplit.shiftTowards(points.s3ArmholeSplit, along)
  let inner = new Path().move(points.facingHem)
  if (f > 0.5) inner = inner.line(new Point(x - f, points.cfWaist.y))
  return inner.line(new Point(x, points.armhole.y)).line(points.facingShoulder)
}

/**
 * A facing that runs up to the shoulder seam (open V necks, and shawl collars, where it is the
 * lapel and the collar's top side cut in one). `top` runs from the front edge to the neck point.
 */
function shoulderFacing(sh, x, f, nr, top) {
  const { points, paths, Path, Point, store, sa, macro, part } = sh
  const hem = hemToFacing(sh, x, f)
  const inner = shoulderFacingInner(sh, x, f).line(points.s3CollarSplit)
  paths.seam = (hem ? paths.edge.clone().join(hem) : paths.edge.clone()).join(inner).join(top.reverse()).close().unhide().addClass('fabric')
  if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
  for (const p of ['neckline', 'edge', 'hemBase', 'shawl']) paths[p]?.hide()
  store.set('coat.facing', { neck: top.length(), edge: paths.edge.length(), shoulder: points.facingShoulder.dist(points.s3CollarSplit) })
  macro('grainline', { from: points.facingHem.shift(180, 30).shift(90, 40), to: new Point(points.facingHem.x - 30, points.armhole.y) })
  store.cutlist.setCut({ cut: 2, from: 'fabric' })
  title(macro, { at: new Point(x - 40, points.cfWaist.y), nr, title: 'facing', scale: 0.4, rotation: 90 })
  return part
}

/**
 * Back neck facing (Diagram XI: "a narrow neck piece about two inches wide"), on the fold; it
 * meets the front facings at the shoulder, `width` out from the neck point.
 */
export function backNeckFacingPart({ name, from, nr, width, enabled = () => true }) {
  return {
    name,
    from,
    hide: { inherited: true },
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, options, measurements, part } = sh
      cleanup(sh, ['backCollar'])
      if (!enabled(options)) {
        paths.backCollar.hide()
        return part.hide()
      }
      const w = width(sh)
      points.nfShoulder = points.s3CollarSplit.shiftTowards(points.s3ArmholeSplit, w)
      points.nfCb = new Point(0, points.cbNeck.y + w)
      // Lower edge: parallel-ish to the neckline, from the shoulder to CB
      const k = Math.abs(points.nfShoulder.x) * 0.5
      paths.saBase = new Path()
        .move(points.nfCb)
        .curve(points.nfCb.shift(0, k), points.nfShoulder.shift(-90, w * 0.3), points.nfShoulder)
        .line(points.s3CollarSplit)
        .join(paths.backCollar)
        .hide()
      paths.seam = paths.saBase.clone().close().unhide().addClass('fabric')
      paths.backCollar.hide()
      if (sa) {
        const off = paths.saBase.offset(sa)
        paths.sa = new Path().move(points.nfCb).line(off.start()).join(off).line(points.cbNeck).addClass('fabric sa')
      }
      store.set('coat.backNeckFacing', { shoulder: points.nfShoulder.dist(points.s3CollarSplit), width: w })
      macro('cutonfold', { from: points.cbNeck, to: points.nfCb, grainline: true })
      store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
      title(macro, { at: new Point(points.nfShoulder.x * 0.4, points.cbNeck.y + w * 0.4), nr, title: 'backNeckFacing', scale: 0.3 })
      return part
    },
  }
}

/**
 * A coat's front or back lining cut with room (lib/lining-ease.mjs): `id`, the path from the hem up the side seam and
 * round the armhole, higher under the arm and wider at the side
 */
function easeHalf(sh, which, id) {
  const { points, paths, Path, store } = sh
  const raise = liningRaise(sh)
  const arm = store.get(`coat.armhole.${which}`, null)
  if (!(raise > 0) || !arm) return
  const levels = levelsOf(arm, points.hem.y)
  const across = sideways(levels, raise)
  const hidden = paths[id].hidden
  paths[id] = eased(paths[id], levels, raise, Path, across)
  if (hidden) paths[id].hide()
  store.set(`lining.${which}`, { armhole: eased(arm, levels, raise, Path, across).length(), side: eased(sidePath(points, Path), levels, raise, Path, across).length() })
}

/**
 * The front lining (`from` the front): from the facing's inner edge (a facing that runs to the
 * shoulder: lapels, V necks, shawls) back to the side seam, armhole and shoulder. Cut 2 from
 * lining; it hems to the coat's hem allowance.
 */
export function frontLiningPart({ name, from, after, nr, enabled = () => true, ease = true }) {
  return {
    name,
    from,
    after,
    hide: { inherited: true },
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, options, part } = sh
      cleanup(sh, ['hemBase', 'bodyBase'])
      if (!enabled(options)) return part.hide()
      const { ext, facing, f = 0 } = store.get('coat.frontEdge')
      const inner = shoulderFacingInner(sh, -ext + facing, f) // hem -> shoulder
      // A facing no wider than a rounded corner leaves the lining the whole hem
      const hem = points.facingHem.sitsRoughlyOn(paths.hemBase.start()) ? paths.hemBase.clone() : paths.hemBase.split(points.facingHem)[1]
      if (ease) easeHalf(sh, 'front', 'bodyBase')
      const body = paths.bodyBase.split(points.facingShoulder)[0] // hem, side seam, armhole, shoulder
      paths.seam = hem.join(body).join(inner.reverse()).close().unhide().addClass('lining')
      if (sa) paths.sa = paths.seam.offset(sa).addClass('lining sa')
      for (const p of ['hemBase', 'bodyBase']) paths[p].hide()
      store.set('coat.frontLining', { shoulder: points.facingShoulder.dist(points.s3ArmholeSplit) })
      const gx = (points.facingHem.x + points.hem.x) / 2
      macro('grainline', { from: new Point(gx, points.cfHem.y - 40), to: new Point(gx, points.armhole.y) })
      store.cutlist.setCut({ cut: 2, from: 'lining' })
      title(macro, { at: new Point(gx, points.cfWaist.y), nr, title: 'frontLining', scale: 0.5 })
      return part
    },
  }
}

/**
 * The back lining (`from` the back): below the lower edge of a back-neck facing `width` deep
 * to the hem, with `pleat` extra at CB (an ease pleat). On the fold, or cut in pairs when the
 * back has a vent (the lining's CB seam stops at the vent's top; below it the lining's edges are
 * turned in and sewn to the vent).
 */
export function backLiningPart({ name, from, after, nr, pleat, width, enabled = () => true, ease = true }) {
  return {
    name,
    from,
    after,
    hide: { inherited: true },
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, options, part } = sh
      cleanup(sh, ['saBase'])
      if (!enabled(options)) return part.hide()
      const w = width(sh)
      const p = pleat(sh)
      points.nfShoulder = points.s3CollarSplit.shiftTowards(points.s3ArmholeSplit, w)
      points.nfCb = new Point(0, points.cbNeck.y + w)
      const k = Math.abs(points.nfShoulder.x) * 0.5
      // The facing's lower edge, shoulder -> CB (as backNeckFacingPart draws it, reversed)
      const edge = new Path().move(points.nfShoulder).curve(points.nfShoulder.shift(-90, w * 0.3), points.nfCb.shift(0, k), points.nfCb)
      if (ease) easeHalf(sh, 'back', 'saBase')
      const body = paths.saBase.split(points.nfShoulder)[0] // hem, side seam, armhole, shoulder
      points.liningCbTop = new Point(-p, points.nfCb.y)
      points.liningCbHem = new Point(-p, points.cbHem.y)
      paths.seam = new Path()
        .move(points.liningCbTop)
        .line(points.liningCbHem)
        .line(points.hem)
        .join(body)
        .join(edge)
        .line(points.liningCbTop)
        .close()
        .addClass('lining')
      const vent = store.get('coat.vent', null)
      if (vent) {
        // Cut in two for the vent: an allowance all round, the CB seam included
        if (sa) paths.sa = paths.seam.offset(sa).addClass('lining sa')
        paths.saBase.hide()
        const gx = points.armhole.x * 0.3
        macro('grainline', { from: new Point(gx, points.cbHem.y - 40), to: new Point(gx, points.nfCb.y + 40) })
        store.cutlist.setCut({ cut: 2, from: 'lining' })
        points.ventTopMark = new Point(-p, vent.top)
      } else {
        // Cut on the fold at the pleat's outer edge: no allowance along it
        macro('cutonfold', { from: points.liningCbTop, to: points.liningCbHem, grainline: true })
        store.cutlist.setCut({ cut: 1, from: 'lining', onFold: true })
        allowanceOffFold(sh, paths.seam, 'lining sa')
      }
      paths.pleat = new Path().move(new Point(0, points.nfCb.y)).line(new Point(0, points.cbHem.y)).addClass('help dashed')
      store.set('coat.backLining', { shoulder: points.nfShoulder.dist(points.s3ArmholeSplit), pleat: p })
      title(macro, { at: new Point(points.armhole.x / 2, points.cbWaist.y), nr, title: 'backLining', scale: 0.5 })
      return part
    },
  }
}

/**
 * A collar, half drawn and cut on the fold at CB. The neck edge, `target` long, rises toward
 * the front by `spring` (the CB is lower), so the outer edge is longer and the collar falls
 * over; the outer edge runs parallel to it, `width` away. `point` carries the outer corner
 * past the front end (0 for a stand collar). `key`: the store key (a collar stand and its
 * fall are two collars); under any other key than `coat.collar` its outer edge's length is
 * stored too, as `outer`, for the collar sewn to it. `title`: the part's title. `fold: 'front'`
 * (a garment opening at the back; `point` 0): cut on the fold at the front end instead, the CB
 * end open with an allowance, so that the collar opens with the garment. `shoulder`: the back
 * neck's length; names `shoulderNeck`, where the neck edge meets the shoulder seam. A negative
 * `spring` curves a band the other way, up toward the front, so it stands in to the neck; `round`
 * rounds its front end's outer corner by that radius.
 *
 * `turn` (degrees), in place of `spring`: the neck edge an even arc turning that far from CB to the front,
 * the outer edge parallel to it and the front end square. Positive, the outer edge is longer (a fall);
 * negative, shorter (a stand, leaning in to the neck). With `turn`, `buttons` { count, ext } closes a tall
 * collar up its front: that many, evenly spaced, on the CF line `ext` back from the front edge.
 *
 * `end` (mm): the front end's length, neck edge to tip, at the angle it would have had. The collar narrows to
 * it in one even sweep from CB. Beside a lapel the stand runs out at the front, so an end as deep as the
 * back would dwarf the lapel.
 */
export function draftCollar(sh, { target, spring = 0, turn = null, buttons = null, end = null, width, point, nr = 4, key = 'coat.collar', title: label = 'collar', fold = 'cb', shoulder, round = 0 }) {
  const { points, paths, Path, Point, store, sa, macro, snippets, Snippet, part } = sh
  const atFront = fold === 'front'
  // Square to a fold at the front, or the cut piece would come to a shallow V there
  const towardCb = (p, to, span) => (atFront ? p.shift(180, span * 0.35) : p.shiftFractionTowards(to, 0.35))
  points.cbNeck = new Point(0, spring)
  let span = target
  for (let run = 0; run < 20; run++) {
    points.frontNeck = new Point(span, 0)
    points.cbNeckCp = points.cbNeck.shift(0, span * 0.5)
    points.frontNeckCp = towardCb(points.frontNeck, points.cbNeck, span)
    paths.neck = new Path().move(points.cbNeck).curve(points.cbNeckCp, points.frontNeckCp, points.frontNeck)
    const delta = paths.neck.length() - target
    if (Math.abs(delta) < 0.2) break
    span -= delta
  }
  if (turn !== null) {
    // An arc of `target` turning by `turn`, CB level; y runs down the page, toward the outer edge
    const t = (turn * Math.PI) / 180
    const at = (r) => (Math.abs(t) < 1e-6 ? [target, 0] : [r * Math.sin(t), r * (Math.cos(t) - 1)])
    const [x, y] = at(target / t)
    points.cbNeck = new Point(0, -y)
    points.frontNeck = new Point(x, 0)
    const k = (4 / 3) * Math.tan(t / 4)
    const handle = Math.abs(t) < 1e-6 ? target / 3 : (k * target) / t
    points.cbNeckCp = points.cbNeck.shift(0, handle)
    points.frontNeckCp = points.frontNeck.shift(180 + turn, handle)
    paths.neck = new Path().move(points.cbNeck).curve(points.cbNeckCp, points.frontNeckCp, points.frontNeck)
    // The outer edge: `width` out all along, then on past the front end by `point`
    points.cbOuter = points.cbNeck.shift(-90, width)
    points.outerEnd = points.frontNeck.shift(turn - 90, width)
    points.tip = points.outerEnd.shift(turn, point)
    const reach = handle * (1 + (t * width) / target) + point / 3
    points.cbOuterCp = points.cbOuter.shift(0, reach)
    points.tipCp = points.tip.shift(180 + turn, reach)
    if (buttons) {
      points.cfNeck = paths.neck.shiftAlong(target - buttons.ext)
      points.cfOuter = points.cfNeck.shift(turn - 90, width)
      paths.cf = new Path().move(points.cfNeck).line(points.cfOuter).addClass('help dashed')
      for (let i = 0; i < buttons.count; i++) snippets[`button${i}`] = new Snippet('button', points.cfNeck.shiftFractionTowards(points.cfOuter, (i + 0.5) / buttons.count))
    }
    span = x
  }
  // `shoulder`: the back neck's length, so the neck edge names where it meets the shoulder seam
  if (shoulder) points.shoulderNeck = paths.neck.shiftAlong(Math.min(shoulder, paths.neck.length() - 1))
  if (turn === null) {
    points.cbOuter = new Point(0, spring + width)
    points.tip = new Point(span + point, width)
    points.cbOuterCp = points.cbOuter.shift(0, span * 0.5)
    points.tipCp = towardCb(points.tip, points.cbOuter, span)
  }

  // Counter-clockwise on the page (outer edge first), so the allowance offsets outward
  if (end && end < points.frontNeck.dist(points.tip)) {
    points.tip = points.frontNeck.shiftTowards(points.tip, end)
    // An even arc, square to CB
    const rise = points.cbOuter.angle(points.tip)
    const lift = rise > 180 ? rise - 360 : rise
    const chord = points.cbOuter.dist(points.tip)
    const reach = Math.abs(lift) < 0.1 ? chord / 3 : ((4 / 3) * Math.tan((lift * Math.PI) / 360) * chord) / (2 * Math.sin((lift * Math.PI) / 180))
    points.cbOuterCp = points.cbOuter.shift(0, reach)
    points.tipCp = points.tip.shift(180 + 2 * lift, reach)
  }
  const outer = new Path().move(points.cbOuter).curve(points.cbOuterCp, points.tipCp, points.tip)
  // `round`: the front end's outer corner rounded by this radius (a band collar)
  const r = Math.min(round, points.tip.dist(points.frontNeck) * 0.9)
  let edge = outer
  if (r > 0 && !atFront) {
    points.roundStart = outer.shiftAlong(outer.length() - r)
    points.roundEnd = points.tip.shiftTowards(points.frontNeck, r)
    edge = outer
      .split(points.roundStart)[0]
      .curve(points.roundStart.shiftFractionTowards(points.tip, 0.55), points.roundEnd.shiftFractionTowards(points.tip, 0.55), points.roundEnd)
  }
  paths.saBase = atFront
    ? paths.neck.reverse().line(points.cbOuter).curve(points.cbOuterCp, points.tipCp, points.tip).hide()
    : edge.line(points.frontNeck).join(paths.neck.reverse()).hide()
  paths.seam = paths.saBase.clone().close().unhide().addClass('fabric')
  paths.neck.hide()
  // The two ends of the fold, in the direction that puts the piece on the macro's inner side
  const [foldFrom, foldTo] = atFront ? [points.frontNeck, points.tip] : [points.cbOuter, points.cbNeck]
  if (sa) {
    const off = paths.saBase.offset(sa)
    const [start, end] = atFront ? [points.frontNeck, points.tip] : [points.cbOuter, points.cbNeck]
    paths.sa = new Path().move(start).line(off.start()).join(off).line(end).addClass('fabric sa')
  }
  store.set(key, { neck: paths.neck.length(), target, ...(atFront ? { fold } : {}), ...(key === 'coat.collar' ? {} : { outer: new Path().move(points.cbOuter).curve(points.cbOuterCp, points.tipCp, points.tip).length() }) })
  macro('cutonfold', { from: foldFrom, to: foldTo, grainline: true })
  store.cutlist.setCut([
    { cut: 2, from: 'fabric', onFold: true },
    { cut: 1, from: 'interfacing', onFold: true },
  ])
  title(macro, { at: new Point(span * 0.45, (points.cbNeck.y + points.frontNeck.y) / 2 + (turn === null ? spring / 2 : 0) + width * 0.45), nr, title: label, scale: 0.5 })
  return part
}

/**
 * A turn-down collar with a hidden stand: the collar divided on a curve just under its fold, `height` above the
 * neck seam at CB and meeting that seam `reach` (0-1) of the way to the front, so that the join never shows. The
 * two then curve apart, as one piece can't: the stand turns `standTurn` degrees in to the neck, the fall
 * `fallTurn` the other way, over the same stretch. `piece`: `stand` or `fall`, both on the fold at CB, with a
 * notch where the stand ends. The rest as `draftCollar`. Store: `coat.collar` (the whole neck edge, from
 * the fall) and `coat.hiddenStand` { stand, fall }, the join's length on each.
 */
export function draftHiddenStand(sh, { piece, target, width, height, reach, standTurn, fallTurn, point, nr, title: label }) {
  const { points, paths, Path, Point, store, sa, macro, snippets, Snippet, part } = sh
  const S = target * reach
  const rad = Math.PI / 180
  const divide = (s) => (s < S ? height * (1 - (s / S) ** 2) : 0) // the join, down from the neck seam
  // Bend the flat collar: heading `k` radians a mm up to S, straight on after it; lengths kept on the line `v0`
  const bend = (k, v0) => (s, v) => {
    const a = k * Math.min(s, S)
    const x = Math.abs(k) < 1e-9 ? Math.min(s, S) : Math.sin(a) / k
    const y = Math.abs(k) < 1e-9 ? 0 : -(1 - Math.cos(a)) / k
    const on = Math.max(0, s - S)
    return new Point(x + on * Math.cos(a) + (v - v0) * Math.sin(a), y - on * Math.sin(a) + (v - v0) * Math.cos(a))
  }
  // A smooth path through f(s), from a to b, as cubics that keep its direction at each join
  const trace = (path, f, a, b, n = 4) => {
    const h = (b - a) / n
    const e = 0.01 * Math.sign(h)
    for (let i = 0; i < n; i++) {
      const [s, t] = [a + i * h, a + (i + 1) * h]
      const [p, q] = [f(s), f(t)]
      const [p1, q1] = [f(s + e), f(t - e)]
      const m = h / 3 / e
      path.curve(new Point(p.x + (p1.x - p.x) * m, p.y + (p1.y - p.y) * m), new Point(q.x + (q1.x - q.x) * m, q.y + (q1.y - q.y) * m), q)
    }
    return path
  }
  const stand = bend((-standTurn * rad) / S, 0)
  const joinOf = (f) => trace(new Path().move(f(0, divide(0))), (s) => f(s, divide(s)), 0, S)
  const join = joinOf(stand).length()
  // The fall's own bend, about the line that makes its join as long as the stand's
  let [lo, hi] = [-width, width]
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2
    if (joinOf(bend((fallTurn * rad) / S, m)).length() > join) lo = m
    else hi = m
  }
  const fall = bend((fallTurn * rad) / S, (lo + hi) / 2)
  let outline
  let foldAt
  if (piece === 'stand') {
    points.cbNeck = stand(0, 0)
    points.cbJoin = stand(0, height)
    points.standEnd = stand(S, 0)
    paths.neck = trace(new Path().move(points.cbNeck), (s) => stand(s, 0), 0, S).hide()
    outline = joinOf(stand).join(paths.neck.reverse())
    foldAt = [points.cbJoin, points.cbNeck]
    snippets.standEnd = new Snippet('notch', points.standEnd)
  } else {
    points.cbJoin = fall(0, height)
    points.cbOuter = fall(0, width)
    points.standEnd = fall(S, 0)
    points.frontNeck = fall(target, 0)
    points.outerEnd = fall(target, width)
    points.tip = points.outerEnd.shift(fallTurn, point)
    const outer = trace(new Path().move(points.cbOuter), (s) => fall(s, width), 0, S).line(points.tip)
    paths.neck = joinOf(fall).line(points.frontNeck).hide()
    outline = outer.clone().line(points.frontNeck).join(paths.neck.reverse())
    foldAt = [points.cbOuter, points.cbJoin]
    snippets.standEnd = new Snippet('notch', points.standEnd)
    store.set('coat.collar', { neck: S + points.standEnd.dist(points.frontNeck), target })
    store.set('coat.hiddenStand', { stand: join, fall: joinOf(fall).length(), outer: outer.length() - point })
  }
  paths.seam = outline.clone().close().addClass('fabric')
  if (sa) {
    const off = outline.offset(sa)
    paths.sa = new Path().move(foldAt[0]).line(off.start()).join(off).line(foldAt[1]).addClass('fabric sa')
  }
  macro('cutonfold', { from: foldAt[0], to: foldAt[1], grainline: true })
  store.cutlist.setCut([
    { cut: 2, from: 'fabric', onFold: true },
    { cut: 1, from: 'interfacing', onFold: true },
  ])
  const mid = piece === 'stand' ? stand(S * 0.3, divide(S * 0.3) * 0.5) : fall(target * 0.45, height + (width - height) * 0.35)
  title(macro, { at: mid, nr, title: label, scale: piece === 'stand' ? 0.25 : 0.5 })
  return part
}

/**
 * A wing collar, on the fold at CB: a standing band in one with the wings that turn out at the
 * front. Its neck edge (`target` long, `rise` higher at the front than at CB) runs to the front
 * edge; the band is `width` high at CB and `front` high at CF, where the wing starts, with a
 * rounded lap (`ext`) past CF for the button. The wing's tip stands `wing` above the neck edge
 * and `point` past CF. The dashed line is the wing's crease.
 */
export function draftWingCollar(sh, { target, ext, rise = 0, width, front, wing, point = 0, nr = 6, title: label = 'wingCollar' }) {
  const { points, paths, Path, Point, store, sa, macro, part, snippets, Snippet } = sh
  points.cbNeck = new Point(0, -rise)
  let span = target
  for (let run = 0; run < 20; run++) {
    points.frontNeck = new Point(span, 0)
    points.cbNeckCp = points.cbNeck.shift(0, span * 0.5)
    points.frontNeckCp = points.frontNeck.shiftFractionTowards(points.cbNeck, 0.35)
    paths.neck = new Path().move(points.cbNeck).curve(points.cbNeckCp, points.frontNeckCp, points.frontNeck)
    const delta = paths.neck.length() - target
    if (Math.abs(delta) < 0.2) break
    span -= delta
  }
  points.cfNeck = paths.neck.shiftAlong(target - ext)
  points.wingBase = points.cfNeck.shift(-90, front)
  points.tip = new Point(points.cfNeck.x + point, points.cfNeck.y + wing)
  points.cbOuter = points.cbNeck.shift(-90, width)
  points.wingStart = points.cbOuter.shift(0, span * 0.5)
  points.wingStartCp = points.wingStart.shift(0, span * 0.22)
  points.tipCp = new Point(points.tip.x - span * 0.15, points.tip.y - (wing - width) * 0.55)
  points.lapCp1 = points.wingBase.shift(0, ext * 0.7)
  points.lapCp2 = points.frontNeck.shift(-90, front * 0.6)
  const outer = new Path().move(points.cbOuter).line(points.wingStart).curve(points.wingStartCp, points.tipCp, points.tip)
  // Outer edge first, as draftCollar, so the allowance offsets outward
  paths.saBase = outer
    .clone()
    .line(points.wingBase)
    .curve(points.lapCp1, points.lapCp2, points.frontNeck)
    .join(paths.neck.reverse())
    .hide()
  paths.seam = paths.saBase.clone().close().unhide().addClass('fabric')
  paths.neck.hide()
  if (sa) {
    // The notch under the wing is an inside corner: the two sides' allowances stop where they cross
    let wingOff = outer.clone().line(points.wingBase).offset(sa)
    let lapOff = new Path()
      .move(points.wingBase)
      .curve(points.lapCp1, points.lapCp2, points.frontNeck)
      .join(paths.neck.reverse())
      .offset(sa)
    const at = wingOff.intersects(lapOff)[0]
    if (at) {
      wingOff = wingOff.split(at)[0]
      lapOff = lapOff.split(at)[1]
    }
    paths.sa = new Path().move(points.cbOuter).line(wingOff.start()).join(wingOff).join(lapOff).line(points.cbNeck).addClass('fabric sa')
  }
  points.creaseTop = outer.intersectsX(span * 0.72)[0] ?? points.wingStart
  paths.crease = new Path().move(points.wingBase).line(points.creaseTop).addClass('mark dashed').addText('fold', 'center text-sm')
  points.button = points.cfNeck.shift(-90, front * 0.5)
  snippets.buttonhole = new Snippet('buttonhole', points.button)
  store.set('coat.collar', { neck: paths.neck.length(), target })
  macro('cutonfold', { from: points.cbOuter, to: points.cbNeck, grainline: true })
  store.cutlist.setCut([
    { cut: 2, from: 'fabric', onFold: true },
    { cut: 1, from: 'interfacing', onFold: true },
  ])
  title(macro, { at: new Point(span * 0.3, -rise + width * 0.45), nr, title: label, scale: 0.4 })
  return part
}

/**
 * The grain line of a one-piece sleeve: straight down the arm from its `cap` to its `hem` (y, or a path), between the
 * middle (`from`) and the underarm edge (`side`): left, clear of the title, and
 * ending above a wrist opening (its top is then the `hem`). The library sleeve's own is lost
 * with the paths a design draws again
 */
export function sleeveGrain({ macro, Point, cap, from, side, hem }) {
  const x = from.x + (side.x - from.x) * 0.3
  const top = Math.min(...cap.intersectsX(x).map((p) => p.y))
  const foot = typeof hem === 'number' ? hem : hem.intersectsX(x)[0].y
  const at = (share) => new Point(x, top + (foot - top) * share)
  macro('grainline', { from: at(0.92), to: at(0.12) })
}

/** Take `depth` mm, a cuff's, off the hand end of a long sleeve, which keeps its width there. Never up to the underarm */
export function shortenForCuff(points, depth) {
  const by = Math.min(depth, (points.wristLeft.y - points.bicepsLeft.y) * 0.5)
  for (const k of ['wristLeft', 'wristRight', 'centerWrist']) if (points[k]) points[k] = points[k].shift(90, by)
}

/**
 * Room to raise the arm: `by` mm more in a sleeve's underarm seam. The cap's lowest `share` on each side swings out and
 * up about its upper end, so the cap keeps its length and still fits the armhole. Bella's and Brian's front and back
 * underarm points swing to one seam length. Ours, after the idea of easing a sleeve at the underarm
 */
function liftUnderarm({ points, paths, Path, Point }, by, share = 0.17) {
  const cap = paths.sleevecap // front underarm -> top -> back underarm
  const reach = cap.length() * share
  const side = (path, wrist, x) => {
    const [low, rest] = path.split(path.shiftAlong(reach))
    const c = low.end()
    const about = (a) => (p) => new Point(c.x + (p.x - c.x) * Math.cos(a) - (p.y - c.y) * Math.sin(a), c.y + (p.x - c.x) * Math.sin(a) + (p.y - c.y) * Math.cos(a))
    return { low, rest, wrist, at: (a) => about(-x * a) }
  }
  const back = cap.reverse()
  const [R, L] = [side(cap, points.wristRight, 1), side(back, points.wristLeft, -1)]
  const seam = (s, a) => s.wrist.dist(s.at(a)(s.low.start()))
  const MOST = 0.8 // radians: a short cap can't swing further
  const want = Math.min(Math.max(seam(R, 0), seam(L, 0)) + by, seam(R, MOST), seam(L, MOST))
  const swung = (s) => {
    let [lo, hi] = [-0.2, MOST]
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      if (seam(s, mid) < want) lo = mid
      else hi = mid
    }
    const f = s.at(lo)
    const out = new Path()
    for (const op of s.low.ops) {
      if (op.type === 'move') out.move(f(op.to))
      else if (op.type === 'line') out.line(f(op.to))
      else if (op.type === 'curve') out.curve(f(op.cp1), f(op.cp2), f(op.to))
    }
    return out
  }
  const [r, l] = [swung(R), swung(L)]
  const middle = R.rest.split(L.low.end())[0]
  paths.sleevecap = r.clone().join(middle).join(l.reverse()).hide()
  points.bicepsRight = r.start().clone()
  points.bicepsLeft = l.start().clone()
}

/**
 * One-piece sleeve: FreeSewing's sleeve fitted to the armhole, straight to a hem. `slit(sh)`:
 * a cuffed sleeve's opening, this long up from the hem in the middle of the back half (0:
 * none, a turned hem); with one the hem takes a plain seam allowance, for the cuff. `strap(sh)`:
 * { above, width }, a strap's place round the sleeve, that far above the hem, caught in the underarm
 * seam; store `coat.sleeveStrap` { round, width }.
 */
export function sleevePart({ name, after, options, enabled = () => true, lining = false, slit = () => 0, strap = () => null, lift = () => 0, cuff = () => 0 }) {
  return {
    name,
    from: librarySleeve,
    after,
    hide: hidePresets.HIDE_TREE,
    options: { ...options, libraryFitSleeve: true },
    draft: (sh) => {
      const { points, paths, Path, store, sa, snippets, Snippet, macro, options: o, part } = sh
      for (const p in paths) if (p !== 'sleevecap') delete paths[p]
      for (const s in snippets) if (!s.toLowerCase().includes('notch')) delete snippets[s]
      if (!enabled(o)) {
        macro('rmtitle')
        return part.hide()
      }
      const cut = slit(sh)
      // A cuff's depth comes off the sleeve, so that the two together are the sleeve's length
      const cuffed = cuff(sh)
      if (cuffed > 0) shortenForCuff(points, cuffed)
      // A shortened sleeve's hem sits on the taper from the biceps to the full-length wrist, not at
      // the wrist's width (a short sleeve would not go over the arm). A cuffed one keeps the
      // wrist's: its cuff sets the size.
      const fullY = points.sleeveTop.y + sh.measurements.shoulderToWrist - (store.get(['fit', 'easy'], null)?.shoulder ?? 0)
      if (cut <= 0 && cuffed <= 0 && points.wristRight.y < fullY && fullY > points.bicepsRight.y) {
        const t = (points.wristRight.y - points.bicepsRight.y) / (fullY - points.bicepsRight.y)
        const half = points.bicepsRight.x + (points.wristRight.x - points.bicepsRight.x) * Math.max(0, t)
        points.wristRight = points.wristRight.clone()
        points.wristRight.x = half
        points.wristLeft = points.wristRight.rotate(180, points.centerWrist)
      }
      const raised = lift(sh)
      if (raised > 0) liftUnderarm(sh, raised)
      paths.hemBase = new Path().move(points.wristLeft).line(points.wristRight).hide()
      paths.saBase = new Path()
        .move(points.wristRight)
        .line(points.bicepsRight)
        .join(paths.sleevecap)
        .line(points.wristLeft)
        .hide()
      paths.seam = paths.hemBase.join(paths.saBase).close().addClass('fabric')
      const hemSa = cut > 0 || cuffed > 0 ? 1 : 3
      if (sa) paths.sa = allowance(paths, Path, sa, null, hemSa).line(paths.hemBase.offset(sa * hemSa).start()).addClass('fabric sa')
      if (sa && raised > 0) {
        // (the cap turns inward where it was swung: trim the allowance there)
        const hem = paths.hemBase.offset(sa * hemSa)
        const rest = trimmedOffset(paths.saBase, sa)
        paths.sa = hem.line(rest.start()).join(rest).line(hem.start()).addClass('fabric sa')
      }
      // Cut again from lining (a lined coat's sleeves)
      if (lining && lining(o)) store.cutlist.addCut({ cut: 2, from: 'lining' })
      const arm = ['back', 'front'].map((half) => store.get(`coat.armhole.${half}`, null))
      const raise = lining && lining(o) && arm.every(Boolean) ? liningRaise(sh) : 0
      if (raise > 0) {
        // The whole of the sleeve above its hem: higher under the arm, as the armhole's lining is
        const under = points.bicepsLeft.y
        const levels = { under, pitch: (under + points.sleeveTip.y) / 2, foot: (under + points.wristLeft.y) / 2 }
        const change = armholeChange({ arm, raise }, Path)
        const up = sleeveRaise({ change, raise, caps: [paths.sleevecap], levels }, Path)
        liningLine({ paths, sa }, eased(paths.saBase, levels, up, Path))
        store.set('lining.sleeve', { cap: eased(paths.sleevecap, levels, up, Path).length(), was: paths.sleevecap.length(), change })
      }
      if (cut > 0) {
        points.slitHem = points.wristLeft.shiftFractionTowards(points.wristRight, 0.25)
        points.slitTop = points.slitHem.shift(90, cut)
        paths.slit = new Path().move(points.slitHem).line(points.slitTop).addClass('mark')
        snippets.slitTop = new Snippet('notch', points.slitTop)
        paths.pleats = new Path().move(points.wristLeft.shift(90, 8)).line(points.wristRight.shift(90, 8)).addClass('mark dotted').addText('pleats', 'center text-sm')
      }
      const st = strap(sh)
      if (st) {
        const at = (side, y) => new Path().move(points[`wrist${side}`]).line(points[`biceps${side}`]).intersectsY(y)[0]
        const y = points.wristLeft.y - st.above
        for (const [k, yy] of [['strapBottom', y], ['strapTop', y - st.width]]) {
          points[`${k}Left`] = at('Left', yy)
          points[`${k}Right`] = at('Right', yy)
          paths[k] = new Path().move(points[`${k}Left`]).line(points[`${k}Right`]).addClass('mark dashed')
        }
        store.set('coat.sleeveStrap', { round: points.strapTopLeft.dist(points.strapTopRight), width: st.width })
      }
      store.set('coat.sleeve', {
        ...(cut > 0 ? { slit: cut, hem: points.wristLeft.dist(points.wristRight) } : {}),
        cap: paths.sleevecap.length(),
        armhole:
          store.get('library.sleeve.frontArmholeLength') + store.get('library.sleeve.backArmholeLength'),
        underarm: [points.wristLeft.dist(points.bicepsLeft), points.wristRight.dist(points.bicepsRight)],
      })
      sleeveGrain({ macro, Point: sh.Point, cap: paths.sleevecap, from: points.sleeveTip, side: points.bicepsLeft, hem: (cut > 0 ? points.slitTop : points.wristLeft).y })
      return part
    },
  }
}
