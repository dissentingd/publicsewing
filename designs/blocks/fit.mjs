// Fitting adjustments for the men's coat blocks (Brian and Bent) and the darted bodice (Bella), for figures
// their measurements don't describe: how the wearer stands, and a back or chest long or short above the
// armhole's middle. Made on the drafted block, so every operation, facing, lining and sleeve follows. A design
// offers them by defining the options; without them, or at 0, the block is untouched.
//
// - `fitStance` (x hpsToWaistBack): forward (stooped) if positive: the back opens at the centre, level with
//   the armhole pitch, tapering to nothing at the armhole. Backward (very upright) if negative: the front does.
// - `fitBack`, `fitChest` (x hpsToWaistBack): the back or the front made longer or shorter across that line.
// - `fitMeasured` (true): the front given the wearer's own front length. The blocks draft it to the back's; the
//   difference between the two measurements is taken up across the same line, before `fitChest`. The front
//   measurement is optional: without it the front keeps the back's length. Not for Bella, whose front is
//   always drafted to its own length.
// - `shoulderPad` (x shoulderToShoulder; Brian, Bent and the women's jackets): room for a shoulder pad that deep at
//   the armhole. The shoulder line turns up about the neck point; the armhole above its middle follows, and the
//   underarm stays. The sleeve's cap follows the armhole, and the sleeve is made that much longer (`fit.pad`, mm).
//   (FreeSewing's `shoulderSlopeReduction` lifts Breanna's underarm too, which closes the armhole.)
// - `looseArmhole` (x waistToArmpit; Brian, one-piece sleeves): the underarm lowered, and the side moved out in step
//   (`SIDE`), as a loose garment needs. The armhole above its middle stays.
// - `droppedShoulder` (x shoulderToShoulder; Brian, one-piece sleeves): the shoulder seam run on past its tip, down over the
//   arm; the armhole follows, by less and less to nothing at the underarm. lib/easy-sleeve.mjs fits the sleeve to both.
//
// The centre stays straight and the shoulder and neckline keep their lengths. The armhole changes where it
// must, and its new length is stored for the sleeve.

export const FIT_OPTIONS = ['fitMeasured', 'fitStance', 'fitBack', 'fitChest', 'shoulderPad', 'looseArmhole', 'droppedShoulder']

const value = (options, name) => (name in options ? options[name] : 0)

/** The most the two measured lengths may move the front, x hpsToWaistBack: past this it's a slip, or a bust a dart should take */
export const MEASURED_LIMIT = 0.06

/** How much longer (mm) the wearer's front is than the back, from the neck point to the waist */
function measuredFront(options, measurements) {
  if (!value(options, 'fitMeasured') || !('hpsToWaistFront' in measurements) || !(measurements.hpsToWaistFront > 0)) return 0
  const most = measurements.hpsToWaistBack * MEASURED_LIMIT
  return Math.max(-most, Math.min(most, measurements.hpsToWaistFront - measurements.hpsToWaistBack))
}

/** Where the back's own points are kept while the front, which FreeSewing drafts from the back, is drawn */
const KEPT = ['fit', 'back']

/**
 * How the part above the cut moves: turned about `B`, on the armhole, so that it opens by `open` at the
 * centre, then slid level to bring `neck` back to the centre line, and raised by `longer`
 */
function mover(B, neck, { open, longer }) {
  const t = Math.atan2(open, B.x)
  const turn = (p) => ({ x: B.x + (p.x - B.x) * Math.cos(t) - (p.y - B.y) * Math.sin(t), y: B.y + (p.x - B.x) * Math.sin(t) + (p.y - B.y) * Math.cos(t) })
  const slide = neck.x - turn(neck).x
  const centre = turn(neck).y - longer
  return (p) => {
    if (p.y >= B.y - 0.01) return p.clone()
    const q = p.clone()
    const r = turn(p)
    // The armhole stays upright at B, and the neckline square to the centre
    q.x = Math.abs(p.x - B.x) < 0.01 ? p.x : r.x + slide
    q.y = Math.abs(p.y - neck.y) < 0.01 ? centre : r.y - longer
    return q
  }
}

function adjust(sh, side) {
  const { points, paths, Path, options, measurements, store } = sh
  const scale = measurements.hpsToWaistBack
  const longer = side === 'back' ? scale * value(options, 'fitBack') : scale * value(options, 'fitChest') + measuredFront(options, measurements)
  const stance = scale * value(options, 'fitStance') * (side === 'back' ? 1 : -1)
  const open = Math.max(0, stance)
  if (Math.abs(longer) < 0.01 && open < 0.01) return

  store.set(['fit', 'added', side], { longer, open }) // a cape, which has no body, takes it at the hem (lib/cape.mjs)
  store.set(['fit', 'moved'], true) // a raglan sleeve trues its over-arm seam to it (lib/raglan.mjs)
  const B = points.armholePitch.clone() // on the armhole, level with the cut
  const neck = points[side === 'back' ? 'cbNeck' : 'cfNeck'].clone()
  const move = mover(B, neck, { open, longer })
  if (side === 'back') store.set(KEPT, Object.fromEntries(Object.entries(points).map(([id, p]) => [id, p.clone()])))
  for (const id in points) points[id] = move(points[id])
  for (const id in paths) {
    for (const op of paths[id].ops) for (const k of ['to', 'cp1', 'cp2']) if (op[k]) op[k] = move(op[k])
  }

  measureArmhole(sh, side)
}

/** Store the armhole the sleeve must fit, after it has moved */
function measureArmhole({ points, paths, Path, store }, side) {
  const half = paths[`${side}Armhole`]
  const upper = half.length()
  const lower = new Path()
    .move(points.armhole)
    .curve(points.armholeCp2, points.armholeHollowCp1, points.armholeHollow)
    .curve(points.armholeHollowCp2, points.armholePitchCp1, points.armholePitch)
    .length()
  for (const type of ['sleeve', 'twoPartSleeve', 'topsleeve', 'undersleeve']) store.set(`library.${type}.${side}ArmholeLength`, lower + upper)
}

/** The deepest pad (mm) a shoulder has room for: it never rises level with the neck point */
const padDepth = ({ options, measurements }, hps, shoulder) =>
  Math.min(value(options, 'shoulderPad') * measurements.shoulderToShoulder, 0.8 * Math.max(0, shoulder.y - hps.y))

/** How far the shoulder's tip moves when its line turns up by `pad` about the neck point, its length kept */
function lift(hps, shoulder, pad) {
  const long = hps.dist(shoulder)
  const y = shoulder.y - pad - hps.y
  return { x: hps.x + Math.sqrt(long ** 2 - y ** 2) - shoulder.x, y: -pad }
}

const share = (v) => Math.min(1, Math.max(0, v))

/** Brian's or Bent's half with room for a pad: along the shoulder all of it, down the armhole fading to its middle */
function padBlock(sh, side) {
  const { points, paths, store } = sh
  const [H, S, B] = [points.hps, points.shoulder, points.armholePitch].map((p) => p.clone())
  const pad = padDepth(sh, H, S)
  if (pad < 0.01) return
  const by = lift(H, S, pad)
  if (side === 'back' && !store.get(KEPT, null)) store.set(KEPT, Object.fromEntries(Object.entries(points).map(([id, p]) => [id, p.clone()])))
  store.set(['fit', 'pad'], pad)
  const move = (p) => {
    const across = share((p.x - H.x) / (S.x - H.x))
    const line = H.y + (S.y - H.y) * across
    const k = across * share((B.y - p.y) / (B.y - line))
    const q = p.clone()
    q.x += by.x * k
    q.y += by.y * k
    return q
  }
  for (const id in points) points[id] = move(points[id])
  for (const id in paths) for (const op of paths[id].ops) for (const k of ['to', 'cp1', 'cp2']) if (op[k]) op[k] = move(op[k])
  measureArmhole(sh, side)
}

/** How far the side moves out for each mm the armhole is lowered. Aldrich's proportion is about this for men, more for women */
const SIDE = 0.6

/** The armhole's lower half, underarm to middle */
const lowerArmhole = ({ points, Path }) =>
  new Path()
    .move(points.armhole)
    .curve(points.armholeCp2, points.armholeHollowCp1, points.armholeHollow)
    .curve(points.armholeHollowCp2, points.armholePitchCp1, points.armholePitch)

/** Brian's half with a lowered armhole, a shoulder carried past its tip, or both. Store `fit.easy` for the sleeve */
function easyArmhole(sh, side) {
  const { points: p, paths, options, measurements, store } = sh
  const drop = value(options, 'looseArmhole') * measurements.waistToArmpit
  const out = value(options, 'droppedShoulder') * measurements.shoulderToShoulder
  if (drop < 0.01 && out < 0.01) return
  if (side === 'back' && !store.get(KEPT, null)) store.set(KEPT, Object.fromEntries(Object.entries(p).map(([id, q]) => [id, q.clone()])))
  const half = paths[`${side}Armhole`]
  const was = lowerArmhole(sh).length() + half.length()

  if (drop > 0.01) {
    const [A, B, H] = [p.armhole, p.armholePitch, p.armholeHollow].map((q) => q.clone())
    const by = { x: drop * SIDE, y: drop }
    const grown = { x: (A.x + by.x - B.x) / (A.x - B.x), y: (A.y + by.y - B.y) / (A.y - B.y) }
    // The lower half stretched about the middle, where it stays upright
    for (const id of ['armhole', 'armholeCp2', 'armholeHollowCp1', 'armholeHollow', 'armholeHollowCp2', 'armholePitchCp1']) {
      const q = p[id].clone()
      q.x = B.x + (q.x - B.x) * grown.x
      q.y = B.y + (q.y - B.y) * grown.y
      p[id] = q
    }
    for (const id of ['waist', 'hips', 'hem']) if (p[id]) p[id] = p[id].shift(0, by.x)
  }

  if (out > 0.01) {
    const along = p.hps.angle(p.shoulder)
    const e = p.hps.shift(along, out)
    const by = { x: e.x - p.hps.x, y: e.y - p.hps.y }
    // All of it at the shoulder, whichever side of the shoulder line the seam is; a quarter or so at the armhole's middle
    // and next to none under the arm, or the lower armhole would hook
    const top = Math.max(p.shoulder.y, p.s3ArmholeSplit.y) + (p.armholePitch.y - p.shoulder.y) * 0.1
    const foot = p.armhole.y
    const part = (y) => share((foot - y) / (foot - top)) ** 2
    const move = (q) => {
      const k = part(q.y)
      const r = q.clone()
      r.x += by.x * k
      r.y += by.y * k
      return r
    }
    // The curves above and below the middle still meet in one line there: their handles lean as the armhole does
    const B = p.armholePitch.clone()
    const lean = (by.x * (part(B.y + 1) - part(B.y - 1))) / 2
    const handle = (q) => {
      const r = move(B)
      r.x += q.x - B.x + lean * (q.y - B.y)
      r.y += q.y - B.y
      return r
    }
    const first = half.ops.find((op) => op.type === 'curve')
    for (const op of half.ops) for (const k of ['to', 'cp1', 'cp2']) if (op[k]) op[k] = op === first && k === 'cp1' ? handle(op[k]) : move(op[k])
    for (const id of ['armholePitchCp1', 'armholePitchCp2']) p[id] = handle(p[id])
    for (const id of ['armholeHollowCp1', 'armholeHollow', 'armholeHollowCp2', 'armholePitch', 'shoulderCp1', 'shoulder', 's3ArmholeSplit']) if (p[id]) p[id] = move(p[id])
  }

  measureArmhole(sh, side)
  const lower = lowerArmhole(sh).length()
  store.set(`library.sleeve.${side}ArmholeToArmholePitch`, lower)
  store.set(['fit', 'easy'], { ...store.get(['fit', 'easy'], {}), drop, shoulder: out, [side]: { was, lower } })
}

/** A block's back and front with the adjustments made after they're drafted */
export const fitted = ({ back, front }) => {
  const wrap = (part, side) => ({
    ...part,
    draft: (sh) => {
      const kept = side === 'front' ? sh.store.get(KEPT, null) : null
      if (kept) for (const id in kept) sh.points[id] = kept[id].clone()
      const out = part.draft(sh)
      adjust(sh, side)
      padBlock(sh, side)
      easyArmhole(sh, side)
      return out
    },
  })
  return { back: wrap(back, 'back'), front: wrap(front, 'front') }
}

/**
 * Bella's back or front adjusted: only the neck, the shoulder and the armhole above its middle move, so the
 * darts, the side seams and the waist, which the front takes from the back, stay as drafted. (Call after the
 * block's own draft.)
 */
function adjustBella(sh, side) {
  const { points, paths, Point, options, measurements, store, macro, sa } = sh
  const back = side === 'back'
  const scale = measurements.hpsToWaistBack
  const longer = scale * value(options, back ? 'fitBack' : 'fitChest')
  const open = Math.max(0, scale * value(options, 'fitStance') * (back ? 1 : -1))
  if (Math.abs(longer) < 0.01 && open < 0.01) return
  store.set(['fit', 'added', side], { longer, open })

  const B = points.armholePitch.clone()
  const move = mover(B, points[back ? 'cbNeck' : 'cfNeck'].clone(), { open, longer })
  const old = points.armholePitchCp2.clone()
  // The armhole runs through its middle at a slant: the handle above it stays in line with the one below
  const handle = B.shift(points.armholePitchCp1.angle(B), move(old).dist(B))
  const at = (p) => (p.sitsOn(old) ? handle.clone() : move(p))
  for (const id in points) points[id] = at(points[id])
  for (const id of ['seam', 'saBase', 'armhole', 'armholeToPitch']) {
    for (const op of paths[id].ops) for (const k of ['to', 'cp1', 'cp2']) if (op[k]) op[k] = at(op[k])
  }
  if (sa) {
    const off = paths.saBase.offset(sa)
    paths.sa = (back ? off : off.clone().line(points.cfNeck).move(points.cfHem).line(off.start())).attr('class', 'fabric sa', true)
  }
  if (back) {
    macro('rmgrainline')
    const x = points.hps.x / 2
    macro('grainline', { from: new Point(x, points.shoulder.y), to: new Point(x, points.waistSide.y) })
  } else {
    macro('rmcutonfold')
    macro('cutonfold', { from: points.cfNeck, to: points.cfHem, grainline: true, reverse: true })
  }

  // The armhole the sleeve must fit
  store.set(`library.sleeve.${side}ArmholeLength`, paths.armhole.length())
}

/** Bella's back and front with the figure adjustments made after they're drafted */
export const fittedBella = ({ back, front }) => {
  const wrap = (part, side) => ({
    ...part,
    draft: (sh) => {
      const out = part.draft(sh)
      adjustBella(sh, side)
      return out
    },
  })
  return { back: wrap(back, 'back'), front: wrap(front, 'front') }
}

/**
 * The women's jackets' half (`jacketBase`'s `raw`, read from Breanna), adjusted. Its neck, its shoulder and its
 * armhole above the middle (`pitch`) turn and rise as Bella's do; the bust, the waist, the side seam and the
 * armhole below stay. A front's shoulder dart keeps its size, and its legs stay equal, so the seam cut through it
 * still matches. Returns the half with those parts replaced.
 */
export function fitJacket(sh, raw, side, pitch) {
  const { options, measurements, store } = sh
  const back = side === 'back'
  const scale = measurements.hpsToWaistBack
  const longer = scale * value(options, back ? 'fitBack' : 'fitChest')
  const open = Math.max(0, scale * value(options, 'fitStance') * (back ? 1 : -1))
  if (Math.abs(longer) < 0.01 && open < 0.01) return raw
  store.set(['fit', 'added', side], { longer, open })

  // The shoulder dart shut: the part outside it swung about its tip until its leg lies on the inner one. There
  // the two parts move as one; then the outer is swung open again
  const { c, s, tip } = raw.upper ?? {}
  const dart = back || !raw.upper ? 0 : tip.angle(s) - tip.angle(c)
  const shut = (p) => (dart ? p.rotate(-dart, tip) : p.clone())
  const reopen = (p) => (dart ? p.rotate(dart, tip) : p)
  const B = shut(pitch)
  const t = Math.atan2(open, B.x - raw.centerNeck.x)
  const turn = (p) => ({ x: B.x + (p.x - B.x) * Math.cos(t) - (p.y - B.y) * Math.sin(t), y: B.y + (p.x - B.x) * Math.sin(t) + (p.y - B.y) * Math.cos(t) })
  const neck = turn(raw.centerNeck)
  const inn = (p) => {
    const q = p.clone()
    const r = turn(p)
    q.x = r.x + raw.centerNeck.x - neck.x
    // The neckline stays square to the centre
    q.y = (Math.abs(p.y - raw.centerNeck.y) < 0.01 ? neck.y : r.y) - longer
    return q
  }
  const out = (p) => reopen(inn(shut(p)))
  const through = (path) => {
    const q = path.clone()
    for (const op of q.ops) for (const k of ['to', 'cp1', 'cp2']) if (op[k]) op[k] = inn(op[k])
    return q
  }
  // The armhole: as it is up to its middle, then moved, the handle above in line with the one below
  let past = false
  let below
  const scye = raw.scye.clone()
  for (const op of scye.ops) {
    if (past) {
      const first = below && op.cp1 && inLine(op.cp1)
      for (const k of ['cp1', 'cp2', 'to']) if (op[k]) op[k] = k === 'cp1' && first ? first : out(op[k])
      below = null
    } else if (op.to?.dist(pitch) < 0.1) {
      past = true
      below = op.cp2
    }
  }
  function inLine(cp) {
    return pitch.shift(below.angle(pitch), out(cp).dist(pitch))
  }
  if (!past) throw new Error(`jacket: the ${side} armhole doesn't pass its middle`)
  return {
    ...raw,
    hps: inn(raw.hps),
    shoulder: out(raw.shoulder),
    centerNeck: inn(raw.centerNeck),
    neck: through(raw.neck),
    scye,
    ...(raw.upper ? { upper: { ...raw.upper, c: inn(c), s: out(s) } } : {}),
  }
}

/**
 * The women's jackets' half (as `fitJacket`'s) with room for a shoulder pad. The front's shoulder dart is shut while
 * the shoulder turns, so its legs stay equal. The bust, the underarm and everything below stay.
 */
export function padJacket(sh, raw, pitch) {
  const { c, s, tip } = raw.upper ?? {}
  const dart = raw.upper ? tip.angle(s) - tip.angle(c) : 0
  const shut = (p) => (dart ? p.rotate(-dart, tip) : p.clone())
  const reopen = (p) => (dart ? p.rotate(dart, tip) : p)
  const [H, S, B] = [raw.hps, shut(raw.shoulder), shut(pitch)]
  const pad = padDepth(sh, H, S)
  if (pad < 0.01) return raw
  sh.store.set(['fit', 'pad'], pad)
  const by = lift(H, S, pad)
  const moved = (p, k) => {
    const q = p.clone()
    q.x += by.x * k
    q.y += by.y * k
    return q
  }
  const along = (p) => moved(p, share(H.dist(p) / H.dist(S)))
  const down = (p) => {
    const q = shut(p)
    return reopen(moved(q, share((B.y - q.y) / (B.y - S.y))))
  }
  let past = false
  const scye = raw.scye.clone()
  for (const op of scye.ops) {
    if (past) for (const k of ['cp1', 'cp2', 'to']) if (op[k]) op[k] = down(op[k])
    if (op.to?.dist(pitch) < 0.1) past = true
  }
  if (!past) throw new Error("jacket: the armhole doesn't pass its middle")
  scye.ops.at(-1).to = reopen(along(S))
  const top = c ? along(c) : null
  return {
    ...raw,
    shoulder: reopen(along(S)),
    scye,
    ...(raw.upper ? { upper: { ...raw.upper, c: top, s: dart ? reopen(top) : top } } : {}),
  }
}
