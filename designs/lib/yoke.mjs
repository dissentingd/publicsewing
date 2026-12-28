// Yoke garments for PublicSewing, on FreeSewing's Brian block (Walker 1909: child's overall
// (smock), night-dresses, frocks, pinafores). A yoke (or bodice) at the top; a body gathered
// into it, its fullness added at the fold; an opening at the back or front with a placket;
// sleeves long or short gathered into a band, or none.
//
// A design is a spec extending templates/yoke.yaml: Brian's back and front drafted by
// draftYokeSide (the `yokeSide` operation) with these options (yokeOptions), whose defaults the
// design sets. Everything the parts must agree on goes through the store under `yoke.*`.
import { stripGrain } from './grain.mjs'
import { hidePresets, pctBasedOn } from '@freesewing/core'
import { sleeve as librarySleeve } from '@freesewing/library'
import { shortenForCuff, cleanup, armhole, title, BRAND, draftCollar, sleeveGrain } from './coat.mjs'
import { drawGussetSlit, gussetSizes, gussetSlits } from './gusset.mjs'
import { trimmedOffset } from './outline.mjs'
import { bellSleeve, capSleeve, capSleeveStart, ringSlice, turnBackCuff } from './sleeve-shapes.mjs'

/** Options every yoke garment carries; a design overrides defaults by redefining one */
export const yokeOptions = {
  chestEase: { pct: 16, min: 6, max: 40, ...pctBasedOn('chest'), menu: 'fit' },
  bicepsEase: { pct: 25, min: 10, max: 60, ...pctBasedOn('biceps'), menu: 'fit' },
  cuffEase: { pct: 80, min: 20, max: 200, ...pctBasedOn('wrist'), menu: 'fit' },
  yokeAt: { dflt: 'chest', list: ['chest', 'waist'], menu: 'style' }, // a yoke, or a bodice to the waist
  yokeDepth: { pct: 45, min: 20, max: 90, menu: 'style' }, // neck point to chest line
  gathers: { pct: 150, min: 100, max: 250, menu: 'style' }, // body top edge / yoke seam
  hemFlare: { pct: 6, min: 0, max: 25, menu: 'style' }, // x seat, at each side seam
  skirtLength: { pct: 45, min: 15, max: 98, menu: 'style' }, // waist to hem, x waistToFloor
  opening: { dflt: 'back', list: ['back', 'front'], menu: 'style' },
  openingExt: { pct: 2.5, min: 1.5, max: 5, ...pctBasedOn('chest'), menu: 'style' },
  placketDepth: { pct: 45, min: 10, max: 80, menu: 'style' }, // from the neck, x hpsToWaistBack; longer if the head needs it
  buttons: { count: 3, min: 1, max: 8, menu: 'style' },
  neckFinish: { dflt: 'binding', list: ['binding', 'band'], menu: 'style' },
  bandHeight: { pct: 9, min: 5, max: 15, ...pctBasedOn('neck'), menu: 'style' },
  sleeves: { dflt: 'long', list: ['long', 'short', 'none'], menu: 'style' },
  shortSleeve: { pct: 28, min: 15, max: 60, menu: 'style' }, // x shoulderToWrist
  sleeveBand: { pct: 15, min: 8, max: 30, ...pctBasedOn('wrist'), menu: 'style' }, // finished band width, x wrist
  sleeveBandEase: { pct: 25, min: 5, max: 60, menu: 'style' },
  frontYoke: { bool: true, menu: 'style' }, // false: the front is one piece, neck to hem
  backYoke: { bool: true, menu: 'style' }, // false: the back is one piece, neck to hem
  sideSlit: { pct: 0, min: 0, max: 60, menu: 'style' }, // up from the hem, x waist-to-hem
  hemCorner: { pct: 0, min: 0, max: 100, menu: 'style' }, // round the side hem corner, x slit
}
export const yokeMeasurements = ['seat', 'waist', 'waistToFloor', 'hpsToWaistBack', 'shoulderToWrist', 'neck', 'head']

/** Where the yoke seam, waist and hem fall (y), and the body's fullness */
function levels({ points, measurements, options }, c) {
  const waistY = points[`${c}Waist`].y
  // From the neck point (y = 0) down: the same level on back and front, unless a design cuts its
  // back elsewhere (`backYokeAt`, a design option)
  const at = (c === 'cb' && 'backYokeAt' in options && options.backYokeAt) || options.yokeAt
  // (deep enough to leave a strip under the front neck, which comes to 16% of the neck measurement below the
  // neck point: on a child a shallow yoke would end above it)
  const yokeY = at === 'waist' ? waistY : Math.max(points.armhole.y * options.yokeDepth, measurements.neck * 0.215)
  const hemY = waistY + measurements.waistToFloor * options.skirtLength
  return { waistY, yokeY, hemY }
}

/**
 * A kimono sleeve cut in one with a bodice to the waist (Pivnick's loose kimono, no gusset):
 * from the side seam's foot, up to `kimonoDepth` (x chest) below the armhole, a curved underarm
 * out to the sleeve's hem, half the biceps with `bicepsEase` wide; up the hem; back along the
 * overarm, `kimonoAngle` degrees below level and `kimonoLength` (x shoulderToWrist) past the
 * shoulder point (more if the hem's under corner would otherwise not clear the side seam), blended into the shoulder from its middle; on to the neck point. Design
 * options; used when `kimonoLength` is set. The back is drafted first: the front's hem width is
 * trued so its underarm seam comes out the same length.
 */
function kimonoSleeve(sh, side, foot) {
  if (sh.options.gusset) return gussetedKimono(sh, side, foot)
  const { points, Path, options, measurements, store } = sh
  const hps = points.s3CollarSplit
  const tip = points.s3ArmholeSplit
  const a = -options.kimonoAngle
  const M = hps.shiftFractionTowards(tip, 0.5)
  const P = tip.shift(a, M.dist(tip) * 0.6)
  const blend = new Path().move(M).curve(M.shiftFractionTowards(tip, 0.6), tip.shift(a, M.dist(tip) * 0.2), P)
  const y = Math.min(points.armhole.y + measurements.chest * options.kimonoDepth, foot.y - 20)
  const t = (y - points.armhole.y) / (foot.y - points.armhole.y)
  const U = points.armhole.shiftFractionTowards(foot, t)
  const W = (measurements.biceps * (1 + options.bicepsEase)) / 2
  // The overarm's length past P: as asked, or longer if the hem's under corner wouldn't clear
  // the side seam (a wide sleeve, short and steep); the front's matches the back's
  const before = hps.dist(M) + blend.length()
  const backSide = side === 'front' ? store.get('yoke.back') : null
  let run = M.dist(tip) + measurements.shoulderToWrist * options.kimonoLength - blend.length()
  if (backSide) run = backSide.kimono.over - before
  else {
    const short = U.x + measurements.chest * 0.04 - P.shift(a, run).shift(a - 90, W).x
    if (short > 0) run += short / Math.cos((a * Math.PI) / 180)
  }
  const Over = P.shift(a, run)
  // The underarm: a rounded corner where the side seam's line meets the sleeve's underside,
  // starting at U and as far along the underside from the corner as U is from it
  const underFor = (w) => {
    const Hu = Over.shift(a - 90, w)
    const [ax, ay] = [Over.dx(P), Over.dy(P)] // along the underside's line, from Hu inward
    const [sx, sy] = [foot.x - U.x, foot.y - U.y]
    const n = ax * sy - ay * sx
    const m = ((U.x - Hu.x) * sy - (U.y - Hu.y) * sx) / n
    const C = Hu.translate(ax * m, ay * m)
    const r = Math.min(Math.max(U.dist(C), 10), Hu.dist(C) * 0.7)
    const Ut = C.shiftTowards(foot, r)
    const E = C.shiftTowards(Hu, r)
    const path = new Path().move(foot).line(Ut).curve(Ut.shiftFractionTowards(C, 0.6), E.shiftFractionTowards(C, 0.6), E).line(Hu)
    return { Hu, path }
  }
  let w = W
  const target = backSide?.yokeSide
  if (target) {
    for (let i = 0; i < 12; i++) {
      w = Math.max(W * 0.6, Math.min(W * 1.4, w + underFor(w).path.length() - target))
    }
  }
  const { Hu, path: under } = underFor(w)
  points.kimonoUnder = U
  points.kimonoHem = Hu
  points.kimonoOver = Over
  return {
    path: under.clone().line(Over).line(P).join(blend.reverse()).line(hps),
    under: under.length(),
    over: before + P.dist(Over),
    hem: Hu.dist(Over),
  }
}

/**
 * The same sleeve made close (Pivnick 1949, the fitted kimono with a gusset; `gusset`, a design option): the side seam runs
 * up to a corner `kimonoDepth` below the armhole and the underarm runs straight from there to the sleeve's end, `kimonoHem`
 * (x biceps) round. A slit from the corner (lib/gusset.mjs) takes the gusset, `gussetSize` (x chest) a side and
 * `gussetOpening` x that long under the arm. The back is drafted first; the front's side seam and overarm are as long as the
 * back's, and its angle is trued so its underarm is too. Both hang less steeply where the sleeve would be tight (LEAST_ARM). Store: `yoke.gusset`
 */
function gussetedKimono({ points, Path, options, measurements, store }, side, foot) {
  const hps = points.s3CollarSplit
  const tip = points.s3ArmholeSplit
  const M = hps.shiftFractionTowards(tip, 0.5)
  const back = side === 'front' ? store.get('yoke.back').kimono : null
  const high = foot.dist(points.armhole)
  const up = back ? back.side : Math.max(high - measurements.chest * options.kimonoDepth, high * 0.4)
  const U = foot.shiftTowards(points.armhole, up)
  const w = (measurements.biceps * options.kimonoHem) / 2
  const at = (angle) => {
    const P = tip.shift(-angle, M.dist(tip) * 0.6)
    const blend = new Path().move(M).curve(M.shiftFractionTowards(tip, 0.6), tip.shift(-angle, M.dist(tip) * 0.2), P)
    const before = hps.dist(M) + blend.length()
    const over = back ? back.over : hps.dist(tip) + measurements.shoulderToWrist * options.kimonoLength
    const Over = P.shift(-angle, over - before)
    return { P, blend, over, Over, Hu: Over.shift(-angle - 90, w) }
  }
  let angle = options.kimonoAngle
  // Less steep where the sleeve would be too tight under the arm, past the gusset
  const deep = ({ P, Over }) => Math.abs((Over.x - P.x) * (U.y - P.y) - (Over.y - P.y) * (U.x - P.x)) / P.dist(Over)
  if (back) angle = back.angle
  else while (deep(at(angle)) < (measurements.biceps * LEAST_ARM) / 2 && angle > 15) angle -= 0.5
  if (back) {
    // Steeper is a shorter underarm
    let [lo, hi] = [angle - 20, angle + 20]
    for (let i = 0; i < 40; i++) {
      angle = (lo + hi) / 2
      if (U.dist(at(angle).Hu) > back.sleeve) lo = angle
      else hi = angle
    }
  }
  const { P, blend, over, Over, Hu } = at(angle)
  points.kimonoUnder = U
  points.kimonoHem = Hu
  points.kimonoOver = Over
  const overarm = new Path().move(Over).line(P).join(blend.reverse()).line(hps)
  const half = { U, up: new Path().move(foot).line(U), wrist: Hu, clear: [overarm] }
  if (back) {
    const { size, slits } = gussetSlits([back.half, half], measurements.chest * options.gussetSize, measurements.chest * options.gussetSize * 0.2)
    store.set('yoke.gusset', { ...gussetSizes(size, options.gussetOpening), slits: { back: slits[0], front: slits[1] } })
  }
  return { path: new Path().move(foot).line(U).line(Hu).join(overarm), under: up + U.dist(Hu), over, hem: w, side: up, sleeve: U.dist(Hu), half, angle }
}

/** The least a close kimono sleeve is round under the arm, before its gusset (x biceps) */
const LEAST_ARM = 1.15

/** The least a bust dart (mm across its mouth) is worth sewing */
const LEAST_DART = 10

/**
 * A side bust dart in a front cut in one piece (`bustDart`, a design option). All of the front below the bust is moved
 * down, so there's length enough to go over it, and a dart from the side seam to short of the bust takes that length
 * out again: the side stays as long as the back's, and the centre front is longer. Its mouth is `bustDartSize` of the
 * chest less the high bust, at most 30% of its length; under LEAST_DART there's none. The bust's point is `hpsToBust` down and 17% of the
 * chest between the two (no measurement is asked for that). `foot`: the side seam's lower end.
 * Returns { drop, upper, lower, edge (the mouth's fold), tip, size } or null
 */
function sideBustDart({ points, utils, Point, options, measurements }, armTop, foot) {
  const bust = 'highBust' in measurements ? measurements.chest - measurements.highBust : measurements.chest * 0.065
  const level = (points.hps?.y ?? 0) + measurements.hpsToBust
  // Clear of the armhole, and no lower than the bust there needs
  const y = armTop.y + Math.max(measurements.hpsToBust * 0.1, 15)
  const along = (d) => armTop.shiftTowards(foot, d)
  const upper = along(armTop.dist(foot) * ((y - armTop.y) / (foot.y - armTop.y)))
  const tip = new Point(measurements.chest * 0.085 + measurements.hpsToBust * 0.09, Math.max(level, upper.y + 2))
  const leg = upper.dist(tip)
  const size = Math.min(bust * options.bustDartSize, leg * 0.3)
  if (size < LEAST_DART) return null
  // The lower side as long as the upper; the seam below it then runs straight to the foot, moved down until the
  // side seam, dart sewn, is as long as it was
  const lower = upper.rotate(-2 * utils.rad2deg(Math.asin(size / 2 / leg)), tip)
  const left = armTop.dist(foot) - armTop.dist(upper)
  const drop = lower.y + Math.sqrt(left ** 2 - (foot.x - lower.x) ** 2) - foot.y
  const mid = upper.shiftFractionTowards(lower, 0.5)
  const down = lower.angle(foot.shift(-90, drop))
  const edge = utils.beamsIntersect(tip, mid, lower, lower.shift(2 * lower.angle(tip) - down, 100))
  return { drop, upper, lower, edge, tip, size }
}

/**
 * Draft the yoke and body for one side ('back' or 'front') into `yoke.<side>` in the store,
 * as paths in that side's coordinates (x from CB/CF, the fold).
 */
export function draftYokeSide(sh, side) {
  const { points, paths, Path, Point, options, measurements, store } = sh
  const c = side === 'back' ? 'cb' : 'cf'
  cleanup(sh, [`${side}Armhole`, `${side}Collar`])
  const { waistY, yokeY, hemY } = levels(sh, c)
  const S = points.armhole.x
  const arm = armhole(points, Path, paths[`${side}Armhole`]).hide() // armhole bottom -> shoulder
  let neck = paths[`${side}Collar`] // neck point -> CB/CF
  const open = options.opening === side
  const ext = open ? measurements.chest * options.openingExt : 0

  // Yoke seam meets the armhole (or, for a bodice to the waist, the side seam). A bodice to the
  // waist can be taken in at the side seam's foot (`waistShaping`, a design option: x chest),
  // and its front dropped at CF (`blouse`, x chest), tapering to the side, to blouse over the
  // waist seam.
  const optional = (k) => (k in options ? options[k] : 0)
  let armYoke, upperArm, lowerArm
  if (yokeY < points.armhole.y - 1) {
    armYoke = arm.intersectsY(yokeY)[0]
    ;[lowerArm, upperArm] = arm.split(armYoke)
  } else {
    // `waistRoom` (a design option: ease on the wearer's own waist) is the least it may be, for a figure
    // whose waist is as big as the chest
    const least = 'waistRoom' in options ? (measurements.waist * (1 + options.waistRoom)) / 4 : 0
    armYoke = new Point(Math.max(S - measurements.chest * optional('waistShaping'), least), yokeY)
    upperArm = arm
    lowerArm = null
  }
  const drop = !lowerArm && side === 'front' ? measurements.chest * optional('blouse') : 0
  const fold = new Point(0, yokeY + drop)
  let neckAtFold = points[`${c}Neck`]
  // A reshaped neckline (`neckline`, a design option: round, square, boat or v; a scoop is round, widened and deepened), used only
  // when the design declares it and leaves the block's neck when 'round' with no widening or drop.
  // `neckWiden` (x neck) moves both neck points out along the shoulder by the same amount, so the
  // shoulder seams still match; `neckDrop` (x the neck point to the chest line) deepens the front
  // at CF. A boat neck is wide and shallow, so it takes no drop.
  if ('neckline' in options) {
    const widen = measurements.neck * (options.neckWiden ?? 0)
    const dropBy = options.neckDrop ?? 0
    const shape = options.neckline
    if (shape !== 'round' || widen > 0 || dropBy > 0) {
      const shoulder = points.s3CollarSplit.dist(points.s3ArmholeSplit)
      const hps = points.s3CollarSplit.shiftTowards(points.s3ArmholeSplit, Math.min(widen, shoulder * 0.6))
      points.s3CollarSplit = hps
      let y = neckAtFold.y
      if (side === 'front') {
        y = shape === 'boat' ? hps.y + (neckAtFold.y - hps.y) * 0.35 : Math.max(neckAtFold.y, hps.y + points.armhole.y * dropBy)
      }
      // `backNeckDrop` (a design option, x the neck point to the chest line): a square back neck to go with the front's
      const squareBack = side === 'back' && shape === 'square' && 'backNeckDrop' in options
      if (squareBack) y = Math.max(neckAtFold.y, hps.y + points.armhole.y * options.backNeckDrop)
      // (such a yoke is a band under the neck, back and front: some of its depth is always left)
      if ('backNeckDrop' in options) y = Math.max(neckAtFold.y, Math.min(y, yokeY * 0.76))
      neckAtFold = new Point(0, y)
      const k = 0.55
      if ((side === 'front' && shape === 'square') || squareBack) neck = new Path().move(hps.clone()).line(new Point(hps.x, y)).line(neckAtFold)
      else if (side === 'front' && shape === 'v') neck = new Path().move(hps.clone()).line(neckAtFold)
      else {
        // Leave the neck point square to the shoulder, so a shallow neck doesn't meet it at a spike
        const tip = points.s3ArmholeSplit
        const len = Math.hypot(tip.x - hps.x, tip.y - hps.y)
        const reach = Math.max((y - hps.y) * k, hps.x * 0.2)
        const cp1 = new Point(hps.x - ((tip.y - hps.y) / len) * reach, hps.y + ((tip.x - hps.x) / len) * reach)
        neck = new Path().move(hps.clone()).curve(cp1, new Point(hps.x * (1 - k), y), neckAtFold)
      }
    }
  }
  // A V neck on the front (`vNeck`, a design option: its depth as a share of the neck point to
  // the chest line), straight from the neck point down to CF
  if (side === 'front' && 'vNeck' in options && options.vNeck > 0) {
    neckAtFold = new Point(0, Math.max(neckAtFold.y, points.armhole.y * options.vNeck))
    neck = new Path().move(points.s3CollarSplit.clone()).line(neckAtFold)
  }

  // Yoke: from the bottom of the fold round to the top (counter-clockwise on the page)
  let yoke = new Path().move(open ? new Point(-ext, fold.y) : fold)
  if (open && drop) yoke = yoke.line(fold)
  yoke = drop ? yoke.curve(fold.shift(0, armYoke.x * 0.5), armYoke.shift(180, armYoke.x * 0.3), armYoke) : yoke.line(armYoke)
  const kimono = !lowerArm && optional('kimonoLength') > 0 ? kimonoSleeve(sh, side, armYoke) : null
  if (kimono) yoke = yoke.join(kimono.path).join(neck)
  else {
    if (!lowerArm) yoke = yoke.line(points.armhole)
    yoke = yoke.join(upperArm).line(points.s3CollarSplit).join(neck)
  }
  if (open) yoke = yoke.line(new Point(-ext, neckAtFold.y))

  // Body: fullness added at the fold, flared at the side, from the bottom of the fold round.
  // With no front (or back) yoke that body runs up to the shoulder and neck, ungathered.
  const whole = side === 'front' ? !options.frontYoke : options.backYoke === false
  const top = armYoke.x
  // `backGathers` (a design option): the back's own fullness
  const gathers = side === 'back' && 'backGathers' in options ? options.backGathers : options.gathers
  const spread = whole ? 0 : top * (gathers - 1)
  // A smocked front (`smockDepth`, a design option: x neck point to chest line, below the yoke): every
  // width is spread, the armhole's lower part too, so that smocking draws it all in to its own size
  const smocked = side === 'front' && !whole && lowerArm && optional('smockDepth') > 0
  const widen = (p) => new Point(p.x * gathers, p.y)
  const flare = measurements.seat * options.hemFlare
  const sh2 = (p) => p.translate(spread, 0)
  const hemOut = new Point((smocked ? S * gathers : S + spread) + flare, hemY)
  // A tent (`tentFlare`, a design option: degrees): on a body in one piece the armhole and side swing out
  // together about the shoulder's tip, as if slashed from the hem and opened, so the flare hangs from the
  // shoulders all round. The shoulder and neck stay put, and the armhole still leaves the shoulder square
  const tent = whole ? optional('tentFlare') : 0
  const tip = points.s3ArmholeSplit
  const swing = (p) => p.rotate(tent, tip)
  let side1 = arm
  if (tent > 0) {
    side1 = new Path().move(swing(arm.start()))
    arm.ops.slice(1).forEach((op, i, all) => {
      const last = i === all.length - 1
      if (op.type === 'curve') side1.curve(swing(op.cp1), last ? op.cp2 : swing(op.cp2), last ? tip : swing(op.to))
      else if (op.type === 'line') side1.line(last ? tip : swing(op.to))
    })
  }
  const armTop = tent > 0 ? side1.start() : whole ? points.armhole : lowerArm ? points.armhole : armYoke
  // A back cut at another level has its own side seams' lengths: the front's is trued to them
  const backSide = side === 'front' && 'backYokeAt' in options ? store.get('yoke.back') : null
  if (backSide && lowerArm) hemOut.y = points.armhole.y + Math.sqrt((backSide.yokeSide + backSide.side) ** 2 - flare ** 2)
  // Side slit and a rounded corner at the foot of the side seam
  if (tent > 0) {
    // The side keeps its length, so the hem, square to the side and to the fold, hangs level
    const drop = hemY - points.armhole.y
    const out = armTop.shiftTowards(swing(hemOut), drop)
    hemOut.x = out.x
    hemOut.y = out.y
  }
  const slitLen = (hemY - waistY) * options.sideSlit
  const r = tent > 0 ? 0 : Math.min(slitLen * options.hemCorner, (S + spread) * 0.5)
  let body = new Path().move(new Point(0, hemY))
  if (tent > 0) {
    // Flat from the fold, then an arc up to the side, only as wide as its climb needs: a longer one would dip
    const turn = Math.atan2(hemOut.x - armTop.x, hemOut.y - armTop.y)
    const w = Math.min(hemOut.x, (hemY - hemOut.y) / Math.tan(turn / 2))
    body = body.curve(new Point(hemOut.x - w * 0.65, hemY), hemOut.shift(180 + (turn * 180) / Math.PI, w * 0.35), hemOut)
  } else if (r > 1) {
    const up = hemOut.shiftTowards(sh2(armTop), r)
    const k = 0.55 * r
    body = body.line(hemOut.shift(180, r)).curve(hemOut.shift(180, r - k), hemOut.shiftTowards(sh2(armTop), r - k), up)
  } else body = body.line(hemOut)
  if (whole) body = body.line(armTop).join(side1).line(points.s3CollarSplit).join(neck)
  else if (smocked) {
    body = body.line(widen(points.armhole))
    for (const op of lowerArm.ops.slice(1)) body = op.type === 'curve' ? body.curve(widen(op.cp1), widen(op.cp2), widen(op.to)) : op.type === 'line' ? body.line(widen(op.to)) : body
    body = body.line(new Point(0, yokeY))
  } else if (lowerArm) body = body.line(sh2(points.armhole)).join(lowerArm.translate(spread, 0)).line(new Point(0, yokeY))
  else body = body.line(sh2(armYoke)).line(new Point(0, yokeY))
  if (whole) yoke = null

  // A side bust dart: what is below it moved down
  const footAt = r > 1 ? hemOut.shiftTowards(sh2(armTop), r) : hemOut
  const dart = side === 'front' && whole && !tent && !optional('frontPleats') && optional('bustDart') ? sideBustDart(sh, armTop, footAt) : null
  const hemLow = hemY + (dart?.drop ?? 0)
  if (dart) {
    const low = (p) => p.shift(-90, dart.drop)
    let lowered = new Path().move(new Point(0, hemLow))
    let past = false
    for (const op of body.ops.slice(1)) {
      if (!past && op.type === 'line' && op.to.sitsOn(armTop)) {
        lowered = lowered.line(dart.lower).line(dart.edge).line(dart.upper).line(armTop)
        past = true
      } else if (op.type === 'line') lowered = lowered.line(past ? op.to : low(op.to))
      else if (op.type === 'curve') lowered = past ? lowered.curve(op.cp1, op.cp2, op.to) : lowered.curve(low(op.cp1), low(op.cp2), low(op.to))
    }
    if (!past) throw new Error('bust dart: the side seam was not found')
    body = lowered
  }

  // Front pleats (`frontPleats`, a design option: how many each side of CF; `pleatDepth` x chest,
  // each pleat's fold, so it takes up twice that; `pleatSpacing` x chest, between them on the
  // finished front), on a front in one piece: the width they take is added at the fold, the neck
  // carried across to it, and each pleat's two lines marked from the neck to the hem
  const pleatN = side === 'front' && whole ? optional('frontPleats') : 0
  const pd = measurements.chest * optional('pleatDepth')
  const pleatW = pleatN > 0 && pd > 0 ? pleatN * 2 * pd : 0
  const pleatLines = []
  if (pleatW > 0) {
    const t = body.translate(pleatW, 0)
    let pb = new Path().move(new Point(0, hemY))
    for (const op of t.ops.slice(1)) pb = op.type === 'curve' ? pb.curve(op.cp1, op.cp2, op.to) : op.type === 'line' ? pb.line(op.to) : pb
    body = pb.line(neckAtFold.clone())
    const sp = measurements.chest * optional('pleatSpacing')
    for (let i = 0; i < pleatN; i++) {
      const at = sp * (i + 0.5) + 2 * pd * i
      pleatLines.push([at, at + 2 * pd])
    }
  }
  // A buttoned opening from the neck to the hem (`openFull`, a design option) on the opening side:
  // the body runs on past the centre line by the button stand, and is cut in two, not on the fold
  const full = open && optional('openFull') > 0
  if (full) {
    const startY = hemY
    const endY = whole ? neckAtFold.y : yokeY
    let fb = new Path().move(new Point(-ext, startY)).line(new Point(0, startY))
    for (const op of body.ops.slice(1)) fb = op.type === 'curve' ? fb.curve(op.cp1, op.cp2, op.to) : op.type === 'line' ? fb.line(op.to) : fb
    body = fb.line(new Point(-ext, endY))
  }

  // Named corners of each piece (for the 3D drape configs): the fold (or opening) ends, the
  // yoke seam's ends, the underarm, shoulder, neck point and hem corners
  const marks = {
    yoke: yoke && {
      seamFold: open ? new Point(-ext, fold.y) : fold,
      seamArm: armYoke,
      ...(lowerArm ? {} : { underarm: points.armhole }),
      shoulder: points.s3ArmholeSplit,
      hps: points.s3CollarSplit,
      neckFold: neckAtFold,
      ...(open ? { openTop: new Point(-ext, neckAtFold.y) } : {}),
    },
    body: {
      hemFold: new Point(0, hemLow),
      hemSide: dart ? footAt.shift(-90, dart.drop) : footAt,
      ...(dart ? { bustDartUpper: dart.upper, bustDartLower: dart.lower, bustDartTip: dart.tip } : {}),
      sideTop: whole ? armTop : smocked ? widen(armTop) : sh2(armTop),
      ...(whole
        ? { shoulder: points.s3ArmholeSplit, hps: points.s3CollarSplit, neckFold: neckAtFold }
        : { yokeSide: smocked ? widen(lowerArm.end()) : lowerArm ? lowerArm.end().translate(spread, 0) : sh2(armYoke), topFold: new Point(0, yokeY) }),
    },
  }

  if (pleatW > 0) for (const k of ['hemSide', 'sideTop', 'shoulder', 'hps']) if (marks.body[k]) marks.body[k] = marks.body[k].translate(pleatW, 0)

  // Placket slit below the yoke (or from the neck, with no yoke) on the opening side
  // At least long enough that the neck and both edges of the opening pass the head with 5% to spare:
  // a small child's head is big for the neck (Brian's neck edge: neck x collarEase; a reshaped one is bigger)
  const forHead = (measurements.head * 1.055 - measurements.neck * (1 + options.collarEase)) / 2
  let slitDepth = Math.max(measurements.hpsToWaistBack * options.placketDepth, options.placketDepth > 0 ? forHead : 0)
  // `headSlit` (a design option, for a pullover with a big neck, opening at the front): a slit only
  // where the neck as drafted is too small for the head, no shorter than can be sewn. Back drafted first
  if (open && optional('headSlit')) {
    const need = (measurements.head * 1.055) / 2 - store.get('yoke.back').neck - neck.length()
    slitDepth = need > 0 ? Math.max(need, 40) : 0
  }
  const slitEnd = neckAtFold.y + slitDepth
  const slitTop = whole ? neckAtFold.y : yokeY
  const slit = open && !full && slitEnd > slitTop + 5 ? slitEnd - slitTop : 0

  store.set(`yoke.${side}`, {
    yoke,
    body,
    marks,
    open,
    ext,
    slit,
    opening: full ? hemY - neckAtFold.y : open ? Math.max(0, slitEnd - neckAtFold.y, whole ? 0 : yokeY - neckAtFold.y) : 0, // from the neck down
    whole,
    ...(full ? { openFull: { top: whole ? neckAtFold.y : yokeY, bottom: hemY } } : {}),
    ...(pleatW > 0 ? { pleats: { lines: pleatLines, width: pleatW } } : {}),
    slitTop,
    sideSlit: slitLen,
    yokeSeam: top,
    bodyTop: top + spread,
    side: hemOut.dist(smocked ? widen(armTop) : sh2(armTop)) - (r > 1 ? r : 0),
    // Smocked from the yoke seam down to `to`: `full` wide as cut, drawn in to `finished`, under the arm
    ...(smocked ? { smock: { to: yokeY + points.armhole.y * options.smockDepth, full: S * gathers, finished: S } } : {}),
    ...(backSide && lowerArm ? { waistNotch: backSide.yokeSide } : {}),
    yokeSide: kimono ? kimono.under : lowerArm ? 0 : points.armhole.dist(armYoke),
    ...(kimono ? { kimono: (({ path, under, ...rest }) => rest)(kimono) } : {}),
    shoulder: points.s3CollarSplit.dist(points.s3ArmholeSplit),
    neck: neck.length(),
    neckPath: neck,
    shoulderTip: points.s3ArmholeSplit.clone(),
    neckY: neckAtFold.y,
    yokeY,
    hemY: hemLow,
    waistY,
    ...(dart ? { bustDart: { size: dart.size, drop: dart.drop, legs: [dart.upper.dist(dart.tip), dart.lower.dist(dart.tip)] } } : {}),
  })
  // A full opening's length, neck to hem, for its facing strip (`yoke.openFull`)
  if (full) store.set('yoke.openFull', { length: hemY - neckAtFold.y, ext })
  // The sleeve's title (FreeSewing's sleeve part reads it from here)
  store.set('library.sleeve.title', { nr: 5, brand: BRAND })
}

/** A part drawing one piece ('yoke' or 'body') of one side from the store */
export function yokePiecePart({ name, after, side, piece, nr, label, cut }) {
  return {
    name,
    after,
    draft: ({ paths, Path, Point, points, store, sa, macro, snippets, Snippet, options, part }) => {
      const y = store.get(`yoke.${side}`)
      if (!y[piece]) {
        macro('rmtitle')
        return part.hide()
      }
      const outline = mapPath(y[piece], Path)
      for (const [k, q] of Object.entries(y.marks?.[piece] ?? {})) points[k] = q.clone()
      const slit = piece === 'yoke' && store.get('yoke.gusset', null)?.slits[side]
      const onFold = !(piece === 'yoke' && y.open) && !(piece === 'body' && y.openFull)
      paths.seam = outline.clone().close().addClass('fabric')
      if (sa) {
        if (onFold) {
          const isBody = piece === 'body'
          // Hem (first segment of the body) gets a deeper allowance
          if (isBody) {
            const [hem, rest] = splitFirst(outline, Path)
            const ho = hem.offset(3 * sa)
            const ro = rest.offset(sa)
            paths.sa = new Path().move(outline.start()).line(ho.start()).join(ho).line(ro.start()).join(ro).line(outline.end()).addClass('fabric sa')
          } else {
            const off = slit ? trimmedOffset(outline, sa) : outline.offset(sa)
            paths.sa = new Path().move(outline.start()).line(off.start()).join(off).line(outline.end()).addClass('fabric sa')
          }
        } else paths.sa = (slit ? trimmedOffset(paths.seam, sa, true).close() : paths.seam.offset(sa)).addClass('fabric sa')
      }
      if (slit) drawGussetSlit({ points, paths, Path, snippets, Snippet, sa }, slit)
      const bb = paths.seam.bbox()
      if (onFold) macro('cutonfold', { from: outline.end(), to: outline.start(), grainline: true })
      else macro('grainline', { from: new Point(bb.topLeft.x + 30, bb.bottomRight.y - 20), to: new Point(bb.topLeft.x + 30, bb.topLeft.y + 20) })
      store.cutlist.setCut({ cut: onFold ? cut : 2 * cut, from: 'fabric', onFold })
      points.titleAt = new Point((bb.topLeft.x + bb.bottomRight.x) / 2, (bb.topLeft.y + bb.bottomRight.y) / 2)
      title(macro, { at: points.titleAt, nr, title: label, scale: piece === 'yoke' ? 0.4 : 0.8 })
      if (piece === 'body') {
        // Gathering marks along the top, and the placket slit
        if (y.smock) {
          // Rows of gathering threads for the smocking, from just under the yoke seam to its foot
          const n = Math.max(2, options.smockRows)
          const first = y.yokeY + 5
          for (let i = 0; i < n; i++) {
            const ry = first + ((y.smock.to - first) * i) / (n - 1)
            const hit = outline.intersectsY(ry).filter((p) => p.x > 1).sort((a, b) => b.x - a.x)[0]
            if (!hit) continue
            const row = new Path().move(new Point(0, ry)).line(hit)
            paths[i === n - 1 ? 'smockFoot' : `smock${i}`] = i === n - 1 ? row.addClass('mark dashed').addText('smocking ends', 'center text-sm') : row.addClass('help dotted')
          }
        } else if (!y.whole && y.bodyTop > y.yokeSeam + 1) {
          points.gatherA = new Point(10, y.yokeY)
          points.gatherB = new Point(y.bodyTop - 10, y.yokeY)
          paths.gathers = new Path().move(points.gatherA).line(points.gatherB).addClass('mark dotted').addText('gathers', 'center text-sm')
        }
        if (y.bustDart) paths.bustDart = new Path().move(points.bustDartUpper).line(points.bustDartTip).line(points.bustDartLower).addClass('fabric help')
        if (y.slit) {
          paths.slit = new Path().move(new Point(0, y.slitTop)).line(new Point(0, y.slitTop + y.slit)).addClass('mark')
          snippets.slitEnd = new Snippet('notch', new Point(0, y.slitTop + y.slit))
        }
        // A patch pocket's place (`yoke.<side>Pocket`: x from the fold, y from the neck point,
        // w, h), on one side only
        const pk = store.get(`yoke.${side}Pocket`, null)
        if (pk) {
          const [x0, y0, x1, y1] = [pk.x, pk.y, pk.x + pk.w, pk.y + pk.h]
          paths.pocket = new Path().move(new Point(x0, y0)).line(new Point(x0, y1)).line(new Point(x1, y1)).line(new Point(x1, y0)).addClass('mark dashed').addText('pocket (left side)', 'center text-sm')
        }
        // Where a cap sleeve starts, up the armhole from the underarm (a body with no yoke)
        if (options.sleeves === 'cap' && y.whole) {
          points.capSleeveStart = outline.split(points.sideTop)[1].shiftAlong(capSleeveStart(store, options))
          snippets.capSleeveStart = new Snippet('notch', points.capSleeveStart)
        }
        // Where the back's waist seam meets this side seam
        if (y.waistNotch) {
          const [a, b] = [y.marks.body.sideTop, y.marks.body.hemSide]
          points.sideWaist = a.shiftTowards(b, y.waistNotch)
          snippets.sideWaist = new Snippet('notch', points.sideWaist)
        }
        if (y.sideSlit > 1) {
          // Notch the top of the side slit on the side seam
          const hit = outline.intersectsY(y.hemY - y.sideSlit).filter((p) => p.x > 1)[0]
          if (hit) snippets.sideSlit = new Snippet('notch', hit)
        }
      }
      if (piece === 'body' && y.pleats) {
        // Each pleat's two lines, neck to hem: fold the outer onto the inner
        y.pleats.lines.forEach(([a, b], i) => {
          paths[`pleatIn${i}`] = new Path().move(new Point(a, y.neckY)).line(new Point(a, y.hemY)).addClass('mark dashed')
          paths[`pleatOut${i}`] = new Path().move(new Point(b, y.neckY)).line(new Point(b, y.hemY)).addClass('mark')
          snippets[`pleatTop${i}`] = new Snippet('notch', new Point(b, y.neckY))
        })
        paths.pleatNote = new Path().move(new Point(y.pleats.lines[0][0], y.neckY + 40)).line(new Point(y.pleats.lines.at(-1)[1], y.neckY + 40)).addClass('hidden').addText('pleats: fold each solid line onto its dashed line', 'center text-sm')
      }
      // A full opening's buttons, spaced from the neck to near the hem across yoke and body
      const fullButtons = () => {
        const n = options.buttons
        const t0 = y.neckY + 15
        const t1 = y.hemY - (y.hemY - y.neckY) * 0.15
        return Array.from({ length: n }, (_, i) => (n > 1 ? t0 + ((t1 - t0) * i) / (n - 1) : t0))
      }
      // An opening that runs on well below the yoke, in a placket: the buttons spread down all of it,
      // clear of the yoke seam
      const long = y.open && y.slit > 40 && !y.whole && !y.openFull
      const longButtons = () => {
        const n = options.buttons
        const [t0, t1] = [y.neckY + 15, y.slitTop + y.slit - 25]
        return Array.from({ length: n }, (_, i) => (n > 1 ? t0 + ((t1 - t0) * i) / (n - 1) : t0)).map((by) =>
          Math.abs(by - y.yokeY) < 12 ? y.yokeY + (by < y.yokeY ? -12 : 12) : by
        )
      }
      if (long && (piece === 'body' || piece === 'yoke')) {
        longButtons()
          .filter((by) => (piece === 'yoke') === by < y.yokeY)
          .forEach((by, i) => (snippets[`b${i}`] = new Snippet('button', new Point(0, by))))
      }
      // Notches along the yoke seam, x from the centre (`yoke.<side>SeamMarks`): a pocket sewn into it
      for (const x of Object.values(store.get(`yoke.${side}SeamMarks`, null) ?? {})) snippets[`seam${Math.round(x)}`] = new Snippet('notch', new Point(x, y.yokeY))
      // Where a sash or band goes round (`yoke.<side>Band`: { y })
      const band = piece === 'body' ? store.get(`yoke.${side}Band`, null) : null
      if (band) {
        const hit = outline.intersectsY(band.y).sort((a, b) => b.x - a.x)[0]
        if (hit) paths.band = new Path().move(new Point(0, band.y)).line(hit).addClass('mark dashed').addText('sash', 'center text-sm')
      }
      if (piece === 'body' && y.openFull) {
        // The centre line (the button stand runs past it) and the buttons on it below the yoke
        const { top, bottom } = y.openFull
        paths.centre = new Path().move(new Point(0, top)).line(new Point(0, bottom)).addClass('help dashed').addText('centre', 'center text-sm')
        fullButtons()
          .filter((by) => y.whole || by > top + 10)
          .forEach((by, i) => (snippets[`b${i}`] = new Snippet('button', new Point(0, by))))
      }
      if (piece === 'body' && y.whole && y.open && y.slit && !('headSlit' in options)) {
        // Buttons down the placket
        const n = options.buttons
        for (let i = 0; i < n; i++) {
          const by = y.slitTop + 20 + ((y.slit - 40) * i) / Math.max(1, n - 1)
          snippets[`b${i}`] = new Snippet('button', new Point(0, by))
        }
      }
      if (piece === 'yoke' && y.open && y.openFull) {
        fullButtons()
          .filter((by) => by < y.yokeY - 10)
          .forEach((by, i) => (snippets[`b${i}`] = new Snippet('button', new Point(0, by))))
      } else if (piece === 'yoke' && y.open && !long) {
        // Buttons down the opening, on the centre line
        const n = options.buttons
        const bottom = y.yokeY - 15
        const top = y.neckY + 15
        for (let i = 0; i < n; i++) {
          const by = n > 1 ? top + ((bottom - top) * i) / (n - 1) : (top + bottom) / 2
          snippets[`b${i}`] = new Snippet('button', new Point(0, by))
        }
      }
      return part
    },
  }
}

/** Placket for the slit below the yoke: a strip bound round both edges of the slit */
export function placketPart({ name, after, nr }) {
  return {
    name,
    after,
    draft: ({ paths, Path, Point, store, sa, macro, options, part }) => {
      const y = store.get(`yoke.${options.opening}`)
      if (!y.slit) {
        macro('rmtitle')
        return part.hide()
      }
      const L = 2 * y.slit + 20
      const W = 4 * y.ext
      paths.seam = new Path().move(new Point(L, 0)).line(new Point(0, 0)).line(new Point(0, W)).line(new Point(L, W)).close().addClass('fabric')
      paths.fold = new Path().move(new Point(0, W / 2)).line(new Point(L, W / 2)).addClass('help dashed')
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      store.cutlist.setCut({ cut: 1, from: 'fabric' })
      store.set('yoke.placket', { length: L })
      stripGrain({ macro, Point }, { length: L, width: W })
      title(macro, { at: new Point(L * 0.3, W * 0.25), nr, title: 'placket', scale: 0.25 })
      return part
    },
  }
}

/**
 * Neck band (a low stand) when neckFinish is 'band'; a turn-down collar, square-ended, when it
 * is 'collar' (the design then defines collarWidth, x neck, and collarSpring, x the neckline; or
 * fallCurve, degrees the neck edge turns, CB to the front, in place of the spring).
 */
export function neckBandPart({ name, after, nr }) {
  return {
    name,
    after,
    measurements: ['neck'],
    draft: (sh) => {
      const { store, options, measurements, part, macro } = sh
      if (options.neckFinish !== 'band' && options.neckFinish !== 'collar') {
        macro('rmtitle')
        return part.hide()
      }
      const b = store.get('yoke.back')
      const f = store.get('yoke.front')
      const target = b.neck + f.neck + (b.ext + f.ext) / 2
      // With the opening at the back, the ends meet there and the fold is at the front
      const fold = options.opening === 'back' ? 'front' : 'cb'
      const shoulder = b.neck + b.ext / 2
      if (options.neckFinish === 'collar') {
        const turn = 'fallCurve' in options && options.fallCurve > 0 ? options.fallCurve : null
        return draftCollar(sh, { target, spring: target * options.collarSpring, turn, width: measurements.neck * options.collarWidth, point: 0, nr, fold, shoulder })
      }
      return draftCollar(sh, { target, spring: target * 0.05, width: measurements.neck * options.bandHeight, point: 0, nr, fold, shoulder })
    },
  }
}

/** The depth (mm) of a turn-back cuff (`turnBackCuffs`, a design option) on any sleeve but a cap; 0 without one */
const cuffDepth = ({ options, measurements }) =>
  'turnBackCuffs' in options && options.turnBackCuffs && ['long', 'short', 'bell'].includes(options.sleeves) ? measurements.shoulderToWrist * options.turnBackDepth : 0

/** Sleeve: FreeSewing's fitted sleeve, long or short, its hem gathered into a band */
export function yokeSleevePart({ name, after, nr, cuff = () => 0 }) {
  return {
    name,
    from: librarySleeve,
    after,
    hide: hidePresets.HIDE_TREE,
    options: { libraryFitSleeve: true },
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, snippets, Snippet, macro, options, measurements, part } = sh
      for (const p in paths) if (p !== 'sleevecap') delete paths[p]
      for (const s in snippets) if (!s.toLowerCase().includes('notch')) delete snippets[s]
      if (options.sleeves === 'none') {
        macro('rmtitle')
        return part.hide()
      }
      // A deep cuff's depth comes off a long sleeve (`cuff`, mm)
      if (options.sleeves === 'long' && cuff(sh) > 0) shortenForCuff(points, cuff(sh))
      if (options.sleeves === 'short') {
        // Cut across at the short length, keeping the underarm lines
        // ...but always below the cap (a big cap can be deeper than the short length)
        // (and a turned-back cuff stays below the underarm)
        const y = Math.max(points.sleeveTip.y + measurements.shoulderToWrist * options.shortSleeve, points.bicepsLeft.y + Math.max(measurements.shoulderToWrist * 0.06, cuffDepth(sh) * 1.3))
        const at = (a, b) => new Point(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y), y)
        points.wristLeft = at(points.bicepsLeft, points.wristLeft)
        points.wristRight = at(points.bicepsRight, points.wristRight)
      }
      // A puffed sleeve (`sleevePuff`, a design option): the sleeve spread wider by this share and its
      // cap raised by half as much of the cap's height, so the cap gathers into the armhole and the
      // hem into the band (Pivnick's slashed and spread sleeve)
      const puff = 'sleevePuff' in options ? options.sleevePuff : 0
      if (puff > 0) {
        const cx = (points.bicepsLeft.x + points.bicepsRight.x) / 2
        const by = points.bicepsLeft.y
        const capH = by - points.sleeveTip.y
        const tf = (q) => new Point(cx + (q.x - cx) * (1 + puff), q.y < by ? q.y - (capH * puff * 0.5 * (by - q.y)) / capH : q.y)
        let cap = new Path().move(tf(paths.sleevecap.start()))
        for (const op of paths.sleevecap.ops.slice(1)) cap = op.type === 'curve' ? cap.curve(tf(op.cp1), tf(op.cp2), tf(op.to)) : op.type === 'line' ? cap.line(tf(op.to)) : cap
        if (paths.sleevecap.hidden) cap.hide()
        paths.sleevecap = cap
        for (const k of ['bicepsLeft', 'bicepsRight', 'wristLeft', 'wristRight']) points[k] = tf(points[k])
        // The cap's notches move with it
        for (const k in snippets) snippets[k] = new Snippet(snippets[k].def, tf(snippets[k].anchor))
        paths.capGathers = new Path().move(paths.sleevecap.shiftFractionAlong(0.3)).line(paths.sleevecap.shiftFractionAlong(0.7)).addClass('hidden').addText('gather the cap', 'center text-sm')
      }
      // Shaped sleeves (lib/sleeve-shapes.mjs), where a design's `sleeves` offers them: no band
      if (options.sleeves === 'cap' || options.sleeves === 'bell') return shapedSleeve({ points, paths, Path, Point, store, sa, snippets, Snippet, macro, options, measurements, part, nr })
      paths.hemBase = new Path().move(points.wristLeft).line(points.wristRight).hide()
      paths.saBase = new Path().move(points.wristRight).line(points.bicepsRight).join(paths.sleevecap).line(points.wristLeft).hide()
      paths.seam = paths.hemBase.join(paths.saBase).close().addClass('fabric')
      // `sleeveFinish: hem` (a design option): a plain sleeve turned up at the hem, not gathered into a band
      // `turnBackCuffs`: the hem's edge goes into the cuff's seam, ungathered
      const cuffed = cuffDepth(sh)
      const plainHem = cuffed > 0 || ('sleeveFinish' in options && options.sleeveFinish === 'hem')
      if (sa) {
        const off = paths.saBase.offset(sa)
        const hem = paths.hemBase.offset(sa * (plainHem && !cuffed ? 2.5 : 1))
        paths.sa = hem.line(off.start()).join(off).line(hem.start()).addClass('fabric sa')
      }
      if (!plainHem) paths.gathers = new Path().move(points.wristLeft.shift(90, 8)).line(points.wristRight.shift(90, 8)).addClass('mark dotted')
      // A sleeve opening (`sleeveSlit`, a design option: x wrist), long sleeves only: a slit up
      // from the hem in the middle of the back half, bound by a continuous placket, so the cuff
      // can button round the wrist
      const slit = options.sleeves === 'long' && 'sleeveSlit' in options ? measurements.wrist * options.sleeveSlit : 0
      if (slit > 0) {
        points.slitHem = points.wristLeft.shiftFractionTowards(points.wristRight, 0.25)
        points.slitTop = points.slitHem.shift(90, slit)
        paths.slit = new Path().move(points.slitHem).line(points.slitTop).addClass('mark')
        snippets.slitTop = new Snippet('notch', points.slitTop)
      }
      // Band round the wrist (long) or the arm (short)
      const round = options.sleeves === 'short' ? measurements.biceps * (1 + options.bicepsEase * 0.5) : measurements.wrist
      store.set('yoke.sleeve', {
        cap: paths.sleevecap.length(),
        armhole: store.get('library.sleeve.frontArmholeLength') + store.get('library.sleeve.backArmholeLength'),
        underarm: [points.wristLeft.dist(points.bicepsLeft), points.wristRight.dist(points.bicepsRight)],
        hem: points.wristLeft.dist(points.wristRight),
        band: plainHem ? points.wristLeft.dist(points.wristRight) : Math.min(round * (1 + options.sleeveBandEase), points.wristLeft.dist(points.wristRight)),
        ...(plainHem ? { plainHem: true } : {}),
        ...(cuffed ? { cuff: { depth: cuffed, widening: (points.wristLeft.dist(points.wristRight) - points.bicepsLeft.dist(points.bicepsRight)) / (points.wristLeft.y - points.bicepsLeft.y) } } : {}),
        bandWidth: measurements.wrist * options.sleeveBand,
        ...(puff > 0 ? { puff } : {}),
        ...(slit ? { slit } : {}),
      })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      sleeveGrain({ macro, Point, cap: paths.sleevecap, from: points.sleeveTip, side: points.bicepsLeft, hem: (slit > 0 ? points.slitTop : points.wristLeft).y })
      return part
    },
  }
}

/**
 * A bell or cap sleeve in place of the fitted one. Bell: `bellLength` (x shoulder to wrist, from the
 * top of the cap) and `bellFlare` (the hem's extra width, x the sleeve's). Cap: `capSleeveLength` (x
 * shoulder to wrist, at the shoulder) and `capSleeveStart` (x the armhole, up from the underarm);
 * the armhole below it is bound, and the sleeve is cut double, seamed along its hem.
 */
function shapedSleeve({ points, paths, Path, Point, store, sa, snippets, Snippet, macro, options, measurements, part, nr }) {
  const armhole = store.get('library.sleeve.frontArmholeLength') + store.get('library.sleeve.backArmholeLength')
  const tip = points.sleeveTip
  const fitted = paths.sleevecap
  const bell = options.sleeves === 'bell'
  const cuffed = cuffDepth({ options, measurements })
  const start = bell ? 0 : capSleeveStart(store, options)
  let shape
  if (bell) {
    const y = Math.max(tip.y + measurements.shoulderToWrist * options.bellLength, points.bicepsLeft.y + Math.max(measurements.shoulderToWrist * 0.06, cuffed * 1.3))
    shape = bellSleeve(fitted, { y, flare: options.bellFlare }, { Path, Point })
    for (const k in snippets) snippets[k] = new Snippet(snippets[k].def, shape.turn(snippets[k].anchor))
    Object.assign(points, { bicepsRight: shape.cap.start(), bicepsLeft: shape.cap.end(), wristLeft: shape.hem.start(), wristRight: shape.hem.end() })
  } else {
    shape = capSleeve(fitted, { start, length: measurements.shoulderToWrist * options.capSleeveLength, tip }, { Path, Point })
    const lowest = Math.max(shape.from.y, shape.to.y)
    for (const k in snippets) if (snippets[k].anchor.y > lowest - 1) delete snippets[k]
    for (const k of ['bicepsLeft', 'bicepsRight', 'wristLeft', 'wristRight']) delete points[k]
    Object.assign(points, { capStart: shape.from, capEnd: shape.to })
  }
  paths.sleevecap = shape.cap.hide()
  paths.hemBase = shape.hem.hide()
  paths.seam = bell
    ? new Path().move(points.wristRight).line(points.bicepsRight).join(shape.cap).line(points.wristLeft).join(shape.hem).close().addClass('fabric')
    : shape.cap.clone().unhide().join(shape.hem).close().addClass('fabric')
  if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
  store.set('yoke.sleeve', {
    cap: shape.cap.length(),
    armhole: armhole - 2 * start,
    underarm: bell ? [points.wristLeft.dist(points.bicepsLeft), points.wristRight.dist(points.bicepsRight)] : [0, 0],
    hem: shape.hem.length(),
    band: shape.hem.length(),
    plainHem: true,
    shape: options.sleeves,
    ...(bell ? { width: shape.width } : { start }),
    ...(cuffed ? { cuff: { depth: cuffed, widening: shape.widening } } : {}),
  })
  store.cutlist.setCut({ cut: bell ? 2 : 4, from: 'fabric' })
  if (bell) sleeveGrain({ macro, Point, cap: shape.cap, from: tip, side: points.bicepsLeft, hem: shape.hem })
  else {
    // A cap sleeve is too small for that: its grain line down the middle, and a small title beside it
    const foot = shape.hem.intersectsX(tip.x)[0].y
    const grain = (share) => new Point(tip.x, tip.y + (foot - tip.y) * share)
    macro('grainline', { from: grain(0.92), to: grain(0.08) })
    macro('rmtitle')
    points.titleAt = new Point(tip.x + 8, tip.y + (foot - tip.y) * 0.4)
    title(macro, { at: points.titleAt, nr, title: 'sleeve', scale: 0.25 })
  }
  return part
}

/**
 * A turn-back cuff (`turnBackCuffs`) for the sleeve drafted before it, cut to the band of the sleeve it lies on
 * (lib/sleeve-shapes.mjs). `stand`: how much looser its free edge is. Each is cut double, outer and facing. Store:
 * `yoke.turnBackCuff` { sewn, free, depth, under: the sleeve round at the free edge, angle }.
 */
export function turnBackCuffPart({ name, after, nr }) {
  return {
    name,
    after,
    draft: ({ points, paths, Path, Point, store, sa, macro, options, snippets, Snippet, part }) => {
      const s = store.get('yoke.sleeve', null)
      if (!s?.cuff) return part.hide()
      const { depth, widening } = s.cuff
      const c = turnBackCuff({ hem: s.hem, widening, depth, stand: options.turnBackStand }, { Path, Point })
      paths.seam = c.outline.clone().close().addClass('fabric')
      paths.sewn = c.sewn.clone().hide()
      paths.free = c.free.clone().hide()
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      Object.assign(points, { sewnLeft: c.sewn.start(), sewnRight: c.sewn.end(), freeLeft: c.free.start(), freeRight: c.free.end(), overarm: c.sewn.shiftFractionAlong(0.5) })
      snippets.overarm = new Snippet('notch', points.overarm)
      store.set('yoke.turnBackCuff', { sewn: c.sewn.length(), free: c.free.length(), depth, under: s.hem - widening * depth, angle: c.angle })
      store.cutlist.setCut([{ cut: 4, from: 'fabric' }, { cut: 2, from: 'interfacing' }])
      const mid = c.free.shiftFractionAlong(0.5)
      macro('grainline', { from: new Point(12, points.overarm.y - depth * 0.1), to: new Point(12, mid.y + depth * 0.1) })
      points.titleAt = new Point(-s.hem * 0.2, (points.overarm.y + mid.y) / 2)
      title(macro, { at: points.titleAt, nr, title: 'turnBackCuff', scale: 0.25 })
      return part
    },
  }
}

/**
 * The sleeve band: a straight strip folded in half. With a sleeve opening (`yoke.sleeve.slit`)
 * it laps `cuffLap` (a design option, x wrist) past the opening, buttoned there.
 */
export function sleeveBandPart({ name, after, nr }) {
  return {
    name,
    after,
    draft: ({ points, paths, Path, Point, store, sa, macro, options, measurements, snippets, Snippet, part }) => {
      // A plain hemmed sleeve (`sleeveFinish: hem`, a design option) has no band
      if (['none', 'cap', 'bell'].includes(options.sleeves) || cuffDepth({ options, measurements }) > 0 || ('sleeveFinish' in options && options.sleeveFinish === 'hem')) {
        macro('rmtitle')
        return part.hide()
      }
      const s = store.get('yoke.sleeve')
      const lap = s.slit ? measurements.wrist * options.cuffLap : 0
      const L = s.band + lap
      const W = 2 * s.bandWidth
      if (lap) {
        snippets.button = new Snippet('button', new Point(lap / 2, W / 4))
        snippets.buttonhole = new Snippet('buttonhole', new Point(L - lap / 2, W / 4))
      }
      paths.seam = new Path().move(new Point(L, 0)).line(new Point(0, 0)).line(new Point(0, W)).line(new Point(L, W)).close().addClass('fabric')
      paths.fold = new Path().move(new Point(0, W / 2)).line(new Point(L, W / 2)).addClass('help dashed')
      // Where the band meets the sleeve, along its sewn edge (y 0) and on the fold (y W/2): the
      // lap's end and the band's far end meet at the opening; from the opening (a quarter of the
      // hem from the underarm seam) the band reaches the underarm seam after a quarter of its
      // length and the middle of the sleeve, over the arm, after three quarters. With no opening
      // it starts and ends at the underarm seam
      const at = (id, x) => {
        points[id] = new Point(x, 0)
        points[`${id}Fold`] = new Point(x, W / 2)
      }
      at('lapEnd', lap)
      at('bandEnd', L)
      at('underarm', lap ? lap + s.band * 0.25 : 0)
      at('overarm', lap ? lap + s.band * 0.75 : s.band / 2)
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      stripGrain({ macro, Point }, { length: L, width: W })
      title(macro, { at: new Point(L * 0.3, W * 0.3), nr, title: 'sleeveBand', scale: 0.25 })
      return part
    },
  }
}

/**
 * The continuous placket binding a sleeve opening: a strip twice the slit long (it is sewn
 * round the slit opened out straight), `width` x the wrist wide, folded in half. The slit is
 * read from `storeKey` (`coat.sleeve` for the Brian coats' and shirts' sleeves).
 */
export function sleevePlacketPart({ name, after, nr, width = 0.2, storeKey = 'yoke.sleeve' }) {
  return {
    name,
    after,
    draft: ({ paths, Path, Point, store, sa, macro, options, measurements, part }) => {
      const s = store.get(storeKey, null)
      if ((storeKey === 'yoke.sleeve' && options.sleeves !== 'long') || !s?.slit) {
        macro('rmtitle')
        return part.hide()
      }
      const L = 2 * s.slit + 10
      const W = 2 * measurements.wrist * width
      paths.seam = new Path().move(new Point(L, 0)).line(new Point(0, 0)).line(new Point(0, W)).line(new Point(L, W)).close().addClass('fabric')
      paths.fold = new Path().move(new Point(0, W / 2)).line(new Point(L, W / 2)).addClass('help dashed')
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      stripGrain({ macro, Point }, { length: L, width: W })
      title(macro, { at: new Point(L * 0.3, W * 0.2), nr, title: 'sleevePlacket', scale: 0.2 })
      return part
    },
  }
}

/** Copy of a path from the store into this part */
function mapPath(path, Path) {
  let out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out = out.move(op.to.clone())
    else if (op.type === 'line') out = out.line(op.to.clone())
    else if (op.type === 'curve') out = out.curve(op.cp1.clone(), op.cp2.clone(), op.to.clone())
    else if (op.type === 'close') out = out.close()
  }
  return out
}

/** Split a path after its first segment */
function splitFirst(path, Path) {
  const [m, first, ...rest] = path.ops
  const a = new Path().move(m.to)
  first.type === 'curve' ? a.curve(first.cp1, first.cp2, first.to) : a.line(first.to)
  let b = new Path().move(first.to)
  for (const op of rest) {
    if (op.type === 'line') b = b.line(op.to)
    else if (op.type === 'curve') b = b.curve(op.cp1, op.cp2, op.to)
  }
  return [a, b]
}

/**
 * A sailor collar (Simons' middy blouse), flat on the shoulders: its neck edge is the back neck
 * and the front's V neck, laid together at the neck point with the front's shoulder over the
 * back's; square across the back `depth` below the CB neck and `width` out from CB, its outer
 * edge running straight from that corner to the V's point. Cut twice (collar and facing), on the
 * fold at CB. `size(sh)` gives { depth, width }. Store: `yoke.sailorCollar` (neck, target).
 */
export function sailorCollarPart({ name, after, nr, size, enabled = () => true }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { paths, Path, Point, points, snippets, Snippet, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { depth, width } = size(sh)
      const b = store.get('yoke.back')
      const f = store.get('yoke.front')
      // Back neck: neck point -> CB; front neck: neck point -> CF (the V's point)
      const [hb, cb] = [b.neckPath.start(), b.neckPath.end()]
      const hf = f.neckPath.start()
      const unit = (p, q) => {
        const l = p.dist(q)
        return [(q.x - p.x) / l, (q.y - p.y) / l]
      }
      const ub = unit(hb, b.shoulderTip)
      const uf = unit(hf, f.shoulderTip)
      // Normals toward each body (down, +y), the front then mirrored across the shoulder line
      const norm = (u) => (u[0] > 0 ? [-u[1], u[0]] : [u[1], -u[0]])
      const nb = norm(ub)
      const nf = norm(uf)
      const T = (q) => {
        const t = (q.x - hf.x) * uf[0] + (q.y - hf.y) * uf[1]
        const d = (q.x - hf.x) * nf[0] + (q.y - hf.y) * nf[1]
        return new Point(hb.x + ub[0] * t - nb[0] * d, hb.y + ub[1] * t - nb[1] * d)
      }
      const map = (path) => {
        const out = new Path()
        for (const op of path.ops) {
          if (op.type === 'move') out.move(T(op.to))
          else if (op.type === 'line') out.line(T(op.to))
          else if (op.type === 'curve') out.curve(T(op.cp1), T(op.cp2), T(op.to))
        }
        return out
      }
      const frontNeck = map(f.neckPath) // neck point -> V point
      points.v = frontNeck.end()
      points.cbNeck = cb.clone()
      points.cbOut = new Point(cb.x, cb.y + depth)
      points.corner = new Point(cb.x + width, cb.y + depth)
      const neck = b.neckPath.clone().reverse().join(frontNeck) // CB -> neck point -> V
      // Counter-clockwise on the page from the fold's foot: across the back, up to the V, round
      // the neck to CB
      const outline = new Path().move(points.cbOut).line(points.corner).line(points.v).join(frontNeck.clone().reverse()).join(b.neckPath.clone())
      paths.seam = outline.clone().close().addClass('fabric')
      if (sa) {
        const off = outline.offset(sa)
        paths.sa = new Path().move(outline.start()).line(off.start()).join(off).line(outline.end()).addClass('fabric sa')
      }
      paths.fold = new Path().move(points.cbNeck).line(points.cbOut).addClass('help dashed')
      snippets.shoulder = new Snippet('notch', hb.clone())
      store.set('yoke.sailorCollar', { neck: neck.length(), target: b.neck + f.neck })
      macro('cutonfold', { from: points.cbOut, to: points.cbNeck, grainline: true })
      store.cutlist.setCut({ cut: 2, from: 'fabric', onFold: true })
      title(macro, { at: new Point(cb.x + width * 0.25, cb.y + depth * 0.4), nr, title: 'sailorCollar', scale: 0.5 })
      return part
    },
  }
}

/** Carry `path` on from p (heading a degrees) to q (heading c) in one smooth part of a ring */
function ringArc(path, p, a, q, c) {
  const turn = (((c - a) % 360) + 360) % 360
  const k = ((4 / 3) * Math.tan((turn * Math.PI) / 720) * p.dist(q)) / (2 * Math.sin((turn * Math.PI) / 360))
  return path.curve(p.shift(a, k), q.shift(c + 180, k), q)
}

/**
 * A flat (Peter Pan) collar on a yoke garment's round neck: its neck edge is the garment's own, the back
 * and the front laid together at the neck point, so that it lies flat on the shoulders. The front is
 * turned `lap` degrees over the back there, which shortens the outer edge a little: the collar then rolls
 * just enough to hide its seam. The neck edge keeps its length. `size(sh)` gives { width, lap, round }: the
 * width all along, and the radius rounding its corners. It meets edge to edge at CF; over a back opening at CB
 * too, in two halves (cut 4), otherwise it's on the fold there (cut 2). Store: `yoke.flatCollar`.
 */
export function flatCollarPart({ name, after, nr, size, enabled = () => true }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { paths, Path, Point, points, snippets, Snippet, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { width, lap, round } = size(sh)
      const [b, f] = [store.get('yoke.back'), store.get('yoke.front')]
      const [hb, hf] = [b.neckPath.start(), f.neckPath.start()]
      // The front laid on the other side of the shoulder line, its shoulder along the back's, then turned
      const ab = hb.angle(b.shoulderTip)
      const af = hf.angle(f.shoulderTip)
      const T = (q) => (q.dist(hf) < 1e-6 ? hb.clone() : hb.shift(ab - (hf.angle(q) - af) - lap, hf.dist(q)))
      const front = new Path()
      for (const op of f.neckPath.ops) {
        if (op.type === 'move') front.move(T(op.to))
        else if (op.type === 'line') front.line(T(op.to))
        else if (op.type === 'curve') front.curve(T(op.cp1), T(op.cp2), T(op.to))
      }
      const neck = b.neckPath.clone().reverse().join(front) // CB -> neck point -> CF
      const L = neck.length()
      // The neck edge's direction at each end and at the neck point, and the outer edge `width` out
      const dir = (d) => (neck.shiftAlong(Math.max(d - 1, 0.01)) ?? neck.start()).angle(neck.shiftAlong(Math.min(d + 1, L - 0.01)) ?? neck.end())
      const ends = [180 - 180, dir(b.neckPath.length()), dir(L)]
      points.cbNeck = neck.start()
      points.shoulderNeck = hb.clone()
      points.cfNeck = neck.end()
      points.cbOuter = points.cbNeck.shift(ends[0] - 90, width)
      points.shoulderOuter = hb.shift(ends[1] - 90, width)
      points.cfOuter = points.cfNeck.shift(ends[2] - 90, width)
      const arc = ringArc
      // A square neck's corner: the outer edge passes it at the collar's full width, or it would pinch there
      const corner = f.neckPath.ops.length === 3 && f.neckPath.ops.every((op) => op.type !== 'curve') ? T(f.neckPath.ops[1].to) : null
      const sharp = corner && Math.abs(((hb.angle(corner) - corner.angle(points.cfNeck) + 540) % 360) - 180) > 45
      let outer = new Path().move(points.cbOuter)
      if (sharp) {
        // Halfway between the neck edge's directions before and after it
        const before = hb.angle(corner)
        const mid = before + ((((corner.angle(points.cfNeck) - before + 540) % 360) - 180) / 2)
        ends[1] = before
        points.shoulderOuter = hb.shift(before - 90, width)
        points.cornerOuter = corner.shift(mid - 90, width)
        outer = arc(arc(arc(outer, points.cbOuter, ends[0], points.shoulderOuter, before), points.shoulderOuter, before, points.cornerOuter, mid), points.cornerOuter, mid, points.cfOuter, ends[2])
      } else outer = arc(arc(outer, points.cbOuter, ends[0], points.shoulderOuter, ends[1]), points.shoulderOuter, ends[1], points.cfOuter, ends[2])
      const open = options.opening === 'back'
      const r = Math.min(round, width * 0.85)
      const O = outer.length()
      const cf = outer.shiftAlong(O - r)
      let edge = outer.split(cf)[0]
      points.cfRound = points.cfOuter.shiftTowards(points.cfNeck, r)
      edge = edge.curve(cf.shiftFractionTowards(points.cfOuter, 0.55), points.cfRound.shiftFractionTowards(points.cfOuter, 0.55), points.cfRound).line(points.cfNeck)
      if (open) {
        // The back corners are rounded too, a little less
        const s = r * 0.6
        const cb = outer.shiftAlong(s)
        points.cbRound = points.cbOuter.shiftTowards(points.cbNeck, s)
        edge = new Path()
          .move(points.cbNeck)
          .line(points.cbRound)
          .curve(points.cbRound.shiftFractionTowards(points.cbOuter, 0.55), cb.shiftFractionTowards(points.cbOuter, 0.55), cb)
          .join(edge.split(cb)[1])
      }
      paths.neck = neck.clone().hide()
      const outline = edge.clone().join(neck.clone().reverse())
      paths.seam = outline.clone().close().addClass('fabric')
      if (sa) {
        const off = outline.offset(sa)
        paths.sa = (open ? off.close() : new Path().move(points.cbOuter).line(off.start()).join(off).line(points.cbNeck)).addClass('fabric sa')
      }
      snippets.shoulder = new Snippet('notch', hb.clone())
      // Its narrowest, neck edge to outer edge, for the checks
      const at = (path, k) => path.shiftAlong(Math.min(Math.max(path.length() * k, 0.01), path.length() - 0.01))
      const out = Array.from({ length: 61 }, (_, i) => at(outer, i / 60)).filter(Boolean)
      const least = Math.min(...Array.from({ length: 41 }, (_, i) => at(neck, i / 40)).filter(Boolean).map((q) => Math.min(...out.map((o) => o.dist(q)))))
      store.set('yoke.flatCollar', { neck: L, target: b.neck + f.neck, outer: outer.length(), halves: open, least: least / width })
      if (open) {
        macro('grainline', { from: points.cbRound.shift(0, 12), to: points.cbNeck.shift(0, 12) })
        store.cutlist.setCut([{ cut: 4, from: 'fabric' }, { cut: 2, from: 'interfacing' }])
      } else {
        macro('cutonfold', { from: points.cbOuter, to: points.cbNeck, grainline: true })
        store.cutlist.setCut([{ cut: 2, from: 'fabric', onFold: true }, { cut: 1, from: 'interfacing', onFold: true }])
      }
      title(macro, { at: points.shoulderNeck.shiftFractionTowards(points.shoulderOuter, 0.5), nr, title: 'flatCollar', scale: 0.25 })
      return part
    },
  }
}

/**
 * A frilled collar on a yoke garment's neck, cut in a curve: smooth where it's sewn, rippling at its free edge, with
 * no gathers. A flat collar's outer edge is longer than the neck by its width times the neck's own turn; the frill's
 * is longer than that by `ripple` (a share). It's cut as rings' slices, each half of the neck in as many equal
 * pieces as keep a slice under `most` of a turn, and joined end to end. `size(sh)` gives { width, ripple }. One layer.
 * Store: `yoke.frill` { neck, target, flat, free (the whole frill's), pieces, angle }.
 */
export function frillPart({ name, after, nr, size, enabled = () => true }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { paths, Path, Point, points, snippets, Snippet, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { width, ripple } = size(sh)
      const [b, f] = [store.get('yoke.back'), store.get('yoke.front')]
      const half = b.neck + f.neck
      // How far the half neck turns, CB to CF, with the shoulders sewn: from square to CB to square to CF, less the
      // slope of the two shoulders, and less what a V falls short of square at CF
      const slope = (y) => Math.abs((Math.atan2(y.shoulderTip.y - y.neckPath.start().y, y.shoulderTip.x - y.neckPath.start().x) * 180) / Math.PI)
      const end = f.neckPath.end()
      const before = f.neckPath.shiftAlong(f.neckPath.length() - 1)
      const short = Math.abs((Math.atan2(end.y - before.y, before.x - end.x) * 180) / Math.PI)
      const turn = ((180 - slope(b) - slope(f) - short) * Math.PI) / 180
      const flat = half + width * turn
      const free = flat * (1 + ripple)
      const most = 0.8 * 2 * Math.PI
      const n = Math.max(1, Math.ceil((free - half) / width / most))
      const c = ringSlice({ sewn: half / n, free: free / n, depth: width }, { Path, Point })
      paths.seam = c.outline.clone().close().addClass('fabric')
      paths.neck = c.sewn.clone().hide()
      paths.free = c.free.clone().hide()
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      Object.assign(points, { sewnLeft: c.sewn.start(), sewnRight: c.sewn.end(), freeLeft: c.free.start(), freeRight: c.free.end() })
      // The shoulder seam, on the slice it falls in when there is only one to a half
      if (n === 1) snippets.shoulder = new Snippet('notch', c.sewn.shiftAlong(b.neck))
      const [low, high] = [c.sewn.shiftFractionAlong(0.5), c.free.shiftFractionAlong(0.5)]
      macro('grainline', { from: new Point(0, low.y - width * 0.12), to: new Point(0, high.y + width * 0.12) })
      points.titleAt = c.sewn.shiftFractionAlong(0.3).shiftFractionTowards(c.free.shiftFractionAlong(0.3), 0.5)
      title(macro, { at: points.titleAt, nr, title: 'frill', scale: 0.25 })
      store.set('yoke.frill', { neck: c.sewn.length() * n, target: half, flat, free: c.free.length() * n, pieces: 2 * n, angle: c.angle })
      store.cutlist.setCut({ cut: 2 * n, from: 'fabric' })
      return part
    },
  }
}

/**
 * A half collar: a flat collar on the front only, from the shoulder seam to CF, in two halves that meet there
 * (cut 4). Its neck edge is the front's own neckline and its shoulder edge lies along the front's shoulder,
 * `width` out from the neck point, caught in the shoulder seam. `size(sh)` gives { width, round }: the
 * width at CF too, and the radius rounding its corner there. Store: `yoke.halfCollar`.
 */
export function halfCollarPart({ name, after, nr, size, enabled = () => true }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { paths, Path, points, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { width, round } = size(sh)
      const f = store.get('yoke.front')
      const neck = mapPath(f.neckPath, Path) // neck point -> CF
      points.neckPoint = neck.start()
      points.cfNeck = neck.end()
      // Along the shoulder, short of its end
      const w = Math.min(width, f.shoulder * 0.9)
      points.shoulderOuter = points.neckPoint.shiftTowards(f.shoulderTip, w)
      points.cfOuter = points.cfNeck.shift(-90, width)
      const r = Math.min(round, width * 0.85)
      // From CF, where the outer edge runs level, round to the shoulder, square to it
      const up = points.neckPoint.angle(points.shoulderOuter) + 90
      // A square neck's corner: round it at the collar's full width, or the collar would pinch there
      const bend = f.neckPath.ops.length === 3 && f.neckPath.ops.every((op) => op.type !== 'curve') ? f.neckPath.ops[1].to : null
      const turnsIn = bend && Math.abs(points.neckPoint.angle(bend) - bend.angle(points.cfNeck)) > 45
      let outer = new Path().move(points.cfOuter)
      if (turnsIn) {
        points.cornerOuter = bend.shift(-45, width)
        outer = ringArc(ringArc(outer, points.cfOuter, 0, points.cornerOuter, 45), points.cornerOuter, 45, points.shoulderOuter, up)
      } else outer = ringArc(outer, points.cfOuter, 0, points.shoulderOuter, up)
      const corner = outer.shiftAlong(r)
      points.cfRound = points.cfOuter.shiftTowards(points.cfNeck, r)
      const edge = new Path()
        .move(points.cfNeck)
        .line(points.cfRound)
        .curve(points.cfRound.shiftFractionTowards(points.cfOuter, 0.55), corner.shiftFractionTowards(points.cfOuter, 0.55), corner)
        .join(outer.split(corner)[1])
        .line(points.neckPoint)
      paths.neck = neck.clone().hide()
      const outline = edge.join(neck)
      paths.seam = outline.clone().close().addClass('fabric')
      if (sa) paths.sa = outline.offset(sa).close().addClass('fabric sa')
      // Its narrowest, neck edge to outer edge (away from the rounded corner), for the checks
      const at = (path, k) => path.shiftAlong(Math.min(Math.max(path.length() * k, 0.01), path.length() - 0.01))
      const out = Array.from({ length: 41 }, (_, i) => at(outer, i / 40)).filter(Boolean)
      const least = Math.min(...Array.from({ length: 21 }, (_, i) => at(neck, i / 20)).filter(Boolean).map((q) => Math.min(...out.map((o) => o.dist(q)))))
      store.set('yoke.halfCollar', { neck: neck.length(), target: f.neck, shoulder: w, least: least / width })
      macro('grainline', { from: points.cfRound.shift(0, 12), to: points.cfNeck.shift(0, 12).shift(-90, 5) })
      store.cutlist.setCut([{ cut: 4, from: 'fabric' }, { cut: 2, from: 'interfacing' }])
      points.titleAt = points.cfNeck.shiftFractionTowards(points.shoulderOuter, 0.4).shift(-90, width * 0.35)
      title(macro, { at: points.titleAt, nr, title: 'halfCollar', scale: 0.25 })
      return part
    },
  }
}
