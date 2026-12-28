// The two-piece sleeve: FreeSewing's two-part sleeve (MIT) with its inner seam trued and marks that
// match it to the armhole, and a tailored cut drawn from the armhole it's sewn to: our own draft, inspired by
// Winifred Aldrich's Metric Pattern Cutting for Menswear (credit and what we took: suit-jacket/BRIEF.md).
//
// The body stores its armholes with `storeArmhole`, and puts its marks where `armholeMark` says.
// Points keep the library's names (front to the left; `ts` top sleeve, `us` under sleeve).
import { topsleeve as libTop, undersleeve as libUnder } from '@freesewing/library'

const base = libTop.from

/** The point `d` along a path. FreeSewing's shiftAlong finds none at some lengths that land on a join; a tenth of a mm either way does */
const along = (path, d) => path.shiftAlong(d) || path.shiftAlong(d + 0.1) || path.shiftAlong(d - 0.1)

/** Where the armhole's marks are, as shares of each half's length up from the underarm */
export const ARMHOLE_MARKS = { back: 0.7, front: 0.4 }

/**
 * Store one half of the armhole for the sleeve: `path` from the underarm up to the shoulder, on a
 * piece whose centre is toward x = 0. Returns the point of its mark.
 */
export function storeArmhole(store, half, path) {
  store.set(['sleeveArmhole', half], path)
  return along(path, path.length() * ARMHOLE_MARKS[half])
}

const armholes = (store) => {
  const back = store.get(['sleeveArmhole', 'back'], null)
  const front = store.get(['sleeveArmhole', 'front'], null)
  return back && front ? { back, front } : null
}

/** A root of `f` between `lo` and `hi` (the nearer end when it has none there) */
function solve(f, lo, hi) {
  const [a, b] = [f(lo), f(hi)]
  if (Math.sign(a) === Math.sign(b)) return Math.abs(a) < Math.abs(b) ? lo : hi
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2
    if (Math.sign(f(m)) === Math.sign(a)) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}

/** The sleeve's four edges, as paths: caps from the back seam to the inner seam, seams downward */
function simpleEdges({ points: p, Path }) {
  const inner = (s) => new Path().move(p[`${s}LeftEdge`]).curve(p[`${s}LeftEdge`], p[`${s}ElbowLeftCpTop`], p[`${s}ElbowLeft`]).line(p[`${s}WristLeft`])
  // The library leaves the two inner seams a few mm apart (up to 15): move each wrist corner
  // half the difference along its own seam
  const gap = inner('ts').length() - inner('us').length()
  p.tsWristLeft = p.tsWristLeft.shiftTowards(p.tsElbowLeft, gap / 2)
  p.usWristLeft = p.usWristLeft.shiftTowards(p.usElbowLeft, -gap / 2)
  const outer = (s, top) =>
    new Path()
      .move(p[`${s}WristRight`])
      .line(p.elbowRight)
      .curve(p.elbowRightCpTop, p[`${s}RightEdgeCpBottom`], p[`${s}RightEdge`])
      .curve_(p[`${s}RightEdgeCpTop`], top)
  return {
    tsOuter: outer('ts', p.backPitchPoint),
    usOuter: outer('us', p.usTip),
    capBack: new Path().move(p.backPitchPoint).curve(p.backPitchPoint, p.topCpRight, p.top),
    capFront: new Path()
      .move(p.top)
      .curve(p.topCpLeft, p.frontPitchPointCpTop, p.frontPitchPoint)
      .curve(p.frontPitchPointCpBottom, p.tsLeftEdgeCpRight, p.tsLeftEdge),
    capUnder: new Path().move(p.usTip).curve(p.usTipCpBottom, p.usLeftEdgeCpRight, p.usLeftEdgeRight).line(p.usLeftEdge),
    tsInner: inner('ts'),
    usInner: inner('us'),
  }
}

/** A path with every point put through `f` */
function mapped(path, Path, f) {
  const out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out.move(f(op.to))
    else if (op.type === 'line') out.line(f(op.to))
    else if (op.type === 'curve') out.curve(f(op.cp1), f(op.cp2), f(op.to))
  }
  return out
}

/**
 * The tailored cut. The under sleeve's cap is the armhole's own lower part, from the inner seam
 * round to the back seam, so it lies in the armhole without spare cloth; the crown then takes all
 * the ease. Laid flat, the sleeve folds down its front and back; each seam sits the same distance
 * either side of its fold, on the top sleeve outside it and on the under sleeve inside it.
 */
function tailoredEdges({ points: p, Point, Path, measurements: m, options: o, store }, arm) {
  const H = (m.biceps * (1 + o.bicepsEase)) / 2 // the sleeve folded flat, at the biceps
  const [Lb, Lf] = [arm.back.length(), arm.front.length()]
  const ease = (Lb + Lf) * o.tailoredCapEase
  const [easeB, easeF] = [ease * 0.45, ease * 0.55]
  // Seams on the armhole: how far up each half from the underarm
  const upB = Lb * 0.55
  const upF = Lf * 0.14
  const lowB = arm.back.split(along(arm.back, upB))[0]
  const lowF = arm.front.split(along(arm.front, upF))[0]
  const [Ub, Uf] = [arm.back.start(), arm.front.start()]
  const span = Ub.x - lowB.end().x + Uf.x - lowF.end().x
  // The armhole's width there, unless the arm needs a wider under sleeve (or has no room for it)
  const sx = Math.min(Math.max(span, H * 0.68), H * 0.8) / span
  const shape = (sy) => ({
    b: mapped(lowB, Path, (q) => new Point((Ub.x - q.x) * sx, (q.y - Ub.y) * sy)),
    f: mapped(lowF, Path, (q) => new Point((q.x - Uf.x) * sx, (q.y - Uf.y) * sy)),
  })
  const sy = solve((k) => shape(k).b.length() + shape(k).f.length() - upB - upF, 0.3, 1.6)
  const under = shape(sy)
  const dF = H * 0.1
  const [xF, xB] = [-H / 2, H / 2] // the folds
  const ux = xF + dF - under.f.end().x // the underarm, across
  const dB = xB - (ux + under.b.end().x)
  const [yF, yB] = [under.f.end().y, under.b.end().y] // above the underarm: negative
  const slope = (path) => {
    const e = path.end()
    const q = along(path, path.length() - 2)
    return Math.atan2(q.y - e.y, Math.abs(e.x - q.x))
  }
  const [angB, angF] = [slope(under.b), slope(under.f)]

  // The crown: high enough for the armhole above the seams and its ease, and as far across as
  // makes the back and front halves fit theirs
  const wantB = Lb - upB + easeB
  const wantF = Lf - upF + easeF
  const B = new Point(xB + dB, yB)
  const F = new Point(xF - dF, yF)
  const crown = (cx, h) => {
    const top = new Point(cx, -h)
    const kB = B.dist(top) * 0.36
    const kF = F.dist(top) * 0.36
    const cpB = new Point(B.x - Math.cos(angB) * kB, B.y - Math.sin(angB) * kB)
    const cpF = new Point(F.x + Math.cos(angF) * kF, F.y - Math.sin(angF) * kF)
    const [tR, tL] = [new Point(cx + (B.x - cx) * 0.55, -h), new Point(cx - (cx - F.x) * 0.42, -h)]
    return { top, cpB, cpF, tR, tL, b: new Path().move(B).curve(cpB, tR, top), f: new Path().move(top).curve(tL, cpF, F) }
  }
  const heightAt = (cx) => solve((h) => { const c = crown(cx, h); return c.b.length() + c.f.length() - wantB - wantF }, -yB + 1, (Lb + Lf) * 0.6)
  const cx = solve((x) => crown(x, heightAt(x)).b.length() - wantB, F.x + (B.x - F.x) * 0.25, F.x + (B.x - F.x) * 0.8)
  const h = heightAt(cx)
  const c = crown(cx, h)

  // Down the arm, the crown at 0
  const at = (q) => new Point(q.x, q.y + h)
  const yE = m.shoulderToElbow
  const len = m.shoulderToWrist * (1 + o.sleeveLengthBonus)
  const cuff = (m.wrist * (1 + o.cuffEase)) / 2
  const drop = Math.tan((o.sleeveBend * Math.PI) / 180) * cuff // the hem square to the bent forearm
  const yH = len - drop / 2
  const hollow = H * 0.07
  Object.assign(p, {
    top: at(c.top),
    topCpRight: at(c.tR),
    topCpLeft: at(c.tL),
    backPitchPoint: at(B),
    backPitchPointCp: at(c.cpB),
    tsLeftEdge: at(F),
    tsLeftEdgeCp: at(c.cpF),
    usTip: at(new Point(ux + under.b.end().x, yB)),
    usLeftEdge: at(new Point(xF + dF, yF)),
    underarm: at(new Point(ux, 0)),
    elbowCenter: new Point(0, yE),
    armCenter: new Point(-H * 0.2, h + 90), // the title, clear of the cap
  })
  const inner = (s, x) => {
    p[`${s}ElbowLeft`] = new Point(x + hollow, yE)
    p[`${s}WristLeft`] = new Point(x, yH)
    const top = p[`${s}LeftEdge`]
    const e = p[`${s}ElbowLeft`]
    return new Path()
      .move(top)
      .curve(top.shift(-90, (yE - top.y) * 0.35), e.shift(90, (yE - top.y) * 0.35), e)
      .curve_(e.shift(-90, (yH - yE) * 0.35), p[`${s}WristLeft`])
  }
  const tsInner = inner('ts', xF - dF)
  const usInner = inner('us', xF + dF)
  // The back seam: both sleeves meet at the hem's back corner; straight for its lower half, for a vent
  const W = new Point(xF + cuff, yH + drop)
  p.tsWristRight = W
  p.usWristRight = W.clone()
  // At the top the seam leans back toward the fold's far side on the under sleeve, and as much the
  // other way on the top sleeve: straight down, the under sleeve would end in a spike
  const lean = Math.tan((14 * Math.PI) / 180)
  const outer = (s, top, x) => {
    const E = new Point(x, yE)
    const low = W.shiftFractionTowards(E, 0.6)
    const bend = W.shiftFractionTowards(E, 1.35)
    return { E, low, path: new Path().move(W).line(low).curve(W.shiftFractionTowards(E, 0.75), W.shiftFractionTowards(E, 0.88), E).curve(bend, new Point(top.x + (s === 'us' ? 1 : -1) * lean * (yE - top.y) * 0.4, top.y + (yE - top.y) * 0.4), top) }
  }
  const foldE = xB - H * 0.06
  const dE = H * 0.09
  const T = outer('ts', p.backPitchPoint, foldE + dE)
  // The under sleeve's elbow goes where its seam is as long as the top sleeve's
  const usAt = (x) => outer('us', p.usTip, x)
  const goal = T.path.length()
  let x = foldE - dE
  if (Math.abs(usAt(x).path.length() - goal) > 0.05) {
    // Try both ways out from there, nearest first
    let found
    for (let d = 1; d <= H * 0.4 && found === undefined; d += 1)
      for (const s of [1, -1])
        if (found === undefined && Math.sign(usAt(x + s * d).path.length() - goal) !== Math.sign(usAt(x + s * (d - 1)).path.length() - goal))
          found = solve((q) => usAt(q).path.length() - goal, x + s * (d - 1), x + s * d)
    if (found !== undefined) x = found
  }
  const U = usAt(x)
  Object.assign(p, { tsElbowRight: T.E, usElbowRight: U.E, tsOuterLow: T.low, usOuterLow: U.low, elbowRight: T.E.clone() })
  for (const [s, path] of [['ts', T.path], ['us', U.path]]) p[`${s}RightEdge`] = path.intersectsY(h + 1)[0] ?? p[`${s}RightEdge`]
  p.usLeftEdgeCpRight = new Point(p.usWristLeft.x + (W.x - p.usWristLeft.x) * 0.3, p.underarm.y + 30)
  // Named on the seam, half way down the front of the cap, for the drape configs and pattern maps
  const front = mapped(c.f, Path, at)
  const [upper, lower] = front.split(along(front, front.length() / 2))
  p.frontPitchPoint = upper.end()
  const toUnder = (q) => at(new Point(q.x + ux, q.y))
  store.set(['library', 'twoPartSleeve', 'sleevecapLength'], c.b.length() + c.f.length() + upB + upF)
  store.set(['library', 'twoPartSleeve', 'sleevecapEase'], ease)
  store.set(['library', 'twoPartSleeve', 'sleevecapTarget'], Lb + Lf + ease)
  store.set(['sleeve', 'tailored'], { height: h, span, width: span * sx, stretch: sx, rise: sy })
  return {
    tsOuter: T.path,
    usOuter: U.path,
    capBack: mapped(c.b, Path, at),
    capFront: upper.join(lower),
    capUnder: mapped(under.b, Path, toUnder).reverse().join(mapped(under.f, Path, toUnder)),
    tsInner,
    usInner,
  }
}

/**
 * Store the lengths that sew together, and find the marks on the sleeve's edges. `sleeveAngle` (degrees, an option
 * a design may define) sets the sleeve in turned round the armhole, for an arm that hangs forward (positive) or
 * back: the sleeve is cut the same, and all four cap marks move round it by that share of the armhole.
 */
function marks({ points: p, store, options }, e, arm) {
  const inner = e.tsInner.length()
  const elbow = Math.min(e.tsInner.split(p.tsElbowLeft)[0].length(), inner - 1)
  p.tsInnerMark = along(e.tsInner, elbow)
  p.usInnerMark = along(e.usInner, elbow)
  const up = p.tsWristRight.dist(p.elbowRight)
  p.tsOuterMark = along(e.tsOuter, up)
  p.usOuterMark = along(e.usOuter, up)
  const seams = { inner: [inner, e.usInner.length()], outer: [e.tsOuter.length(), e.usOuter.length()] }
  if (arm) {
    // The ease lies between the two marks, half behind the crown and half in front; from each
    // mark down, the cap and the armhole are the same length
    const [Lb, Lf] = [arm.back.length(), arm.front.length()]
    const [b, f, u] = [e.capBack.length(), e.capFront.length(), e.capUnder.length()]
    const ease = b + f + u - Lb - Lf
    const eB = p.backPitchPointCp ? ease * 0.45 : ease / 2
    const eF = ease - eB
    // Swung forward, the crown sits behind the shoulder seam: over the top the marks move to the front, and at
    // the underarm to the back
    const turn = 'sleeveAngle' in options ? ((Lb + Lf) * options.sleeveAngle) / 360 : 0
    const toBack = Lb * (1 - ARMHOLE_MARKS.back) + eB - turn
    const toFront = Lf * (1 - ARMHOLE_MARKS.front) + eF + turn
    const toUnderarm = u - (Lf - (f - eF)) - turn // from the back seam
    seams.marks = { toBack, toFront, toUnderarm, b, f, u, ease, turn }
    if (toBack < b && toFront < f && toUnderarm > 0 && toUnderarm < u) {
      p.capBackMark = along(e.capBack, b - toBack)
      p.capFrontMark = along(e.capFront, toFront)
      p.capUnderarmMark = along(e.capUnder, toUnderarm)
      p.capShoulderMark = Math.abs(turn) < 0.1 ? p.top.clone() : turn > 0 ? along(e.capFront, turn) : along(e.capBack, b + turn)
    }
  }
  store.set(['sleeve', 'seams'], seams)
}

/**
 * The library's sleeve over a shoulder pad (blocks/fit.mjs, `shoulderPad`). Given the bigger armhole it would widen the
 * whole sleeve; instead it's drafted for the armhole without the pad, and its cap raised until it fits the padded one.
 * Its width stays, and the elbow and wrist go down by the pad's depth.
 */
function padded(sh, pad) {
  const { points: p, paths, Path, store } = sh
  const key = (half) => ['library', 'twoPartSleeve', `${half}ArmholeLength`]
  const [back, front] = [store.get(key('back')), store.get(key('front'))]
  store.set(key('back'), back - pad)
  store.set(key('front'), front - pad)
  base.draft(sh)
  store.set(key('back'), back)
  store.set(key('front'), front)
  if (!paths.ts) return
  const was = store.get(['library', 'twoPartSleeve', 'sleevecapEase']) / (back + front - 2 * pad)
  const target = (back + front) * (1 + was)
  const [A, E] = [p.armCenter.y, p.elbowCenter.y]
  const down = (d) => (y) => (y <= A ? (y * (A + d)) / A : y + d + (pad - d) * Math.min(1, (y - A) / (E - A)))
  const cap = (d) => {
    const f = down(d)
    const q = (id) => new sh.Point(p[id].x, f(p[id].y))
    const top = new Path()
      .move(q('backPitchPoint'))
      .curve(q('backPitchPoint'), q('topCpRight'), q('top'))
      .curve(q('topCpLeft'), q('frontPitchPointCpTop'), q('frontPitchPoint'))
      .curve(q('frontPitchPointCpBottom'), q('tsLeftEdgeCpRight'), q('tsLeftEdge'))
    return top.length() + new Path().move(q('usTip')).curve(q('usTipCpBottom'), q('usLeftEdgeCpRight'), q('usLeftEdgeRight')).line(q('usLeftEdge')).length()
  }
  const f = down(solve((d) => cap(d) - target, 0, 3 * pad + 5))
  store.set(['library', 'twoPartSleeve', 'sleevecapLength'], cap(f(A) - A))
  store.set(['library', 'twoPartSleeve', 'sleevecapTarget'], target)
  store.set(['library', 'twoPartSleeve', 'sleevecapEase'], (back + front) * was)
  for (const id in p) p[id].y = f(p[id].y)
}

const twoPartSleeve = {
  ...base,
  measurements: [...base.measurements, 'biceps'],
  draft: (drafted) => {
    // Over a shoulder pad the arm is that much further away (blocks/fit.mjs, `shoulderPad`)
    const pad = drafted.store.get(['fit', 'pad'], 0)
    const long = (k) => ({ [k]: drafted.measurements[k] + pad })
    const sh = pad ? { ...drafted, measurements: { ...drafted.measurements, ...long('shoulderToWrist'), ...long('shoulderToElbow') } } : drafted
    const { points: p, paths, Path, options, store, part } = sh
    const tailored = 'sleeveCut' in options && options.sleeveCut === 'tailored'
    if (pad && !tailored) padded(sh, pad)
    else base.draft(sh)
    if (!paths.ts) return part
    const arm = armholes(store)
    if (tailored && !arm) throw new Error('two-part sleeve: the tailored cut needs the armhole (storeArmhole)')
    const e = tailored ? tailoredEdges(sh, arm) : simpleEdges(sh)
    marks(sh, e, arm)
    // For a lining cut higher under the arm (lib/lining-ease.mjs): the edges, the underarm, the back seam's top and the elbow
    store.set(['sleeve', 'edges'], { ...e, levels: { under: (tailored ? p.underarm : p.armCenter).y, pitch: p.backPitchPoint.y, foot: p.tsInnerMark.y } })
    paths.ts = e.tsOuter.clone().join(e.capBack).join(e.capFront).join(e.tsInner).line(p.tsWristRight).close().hide()
    paths.us = e.usOuter.clone().join(e.capUnder).join(e.usInner).line(p.usWristRight).close().hide()
    return part
  },
}

const withMarks = (lib, s) => ({
  ...lib,
  from: twoPartSleeve,
  draft: (sh) => {
    // The tailored cut's elbow isn't one point on both sleeves, as the library's is
    if (s === 'us' && sh.points.usElbowRight) sh.points.elbowRight = sh.points.usElbowRight.clone()
    lib.draft(sh)
    const { points: p, snippets, Snippet, part } = sh
    const put = (id, at, type = 'notch') => {
      if (at) snippets[id] = new Snippet(type, at)
    }
    put('innerSeam', p[`${s}InnerMark`])
    put('outerSeam', p[`${s}OuterMark`], 'bnotch')
    if (s === 'ts') {
      put('crown', p.capShoulderMark) // where the shoulder seam goes
      put('capBack', p.capBackMark, 'bnotch')
      put('capFront', p.capFrontMark)
    } else put('capUnderarm', p.capUnderarmMark)
    return part
  },
})

export const topsleeve = withMarks(libTop, 'ts')
export const undersleeve = withMarks(libUnder, 'us')
