// A collarless jacket body with one side panel, on FreeSewing's Breanna block: a seam from each
// armhole, front and back, down to the hem, and no side seam.
// - The front: Breanna's shoulder dart is closed, which opens it at the armhole instead, where the
//   front seam starts; the seam runs over the bust into the waist dart.
// - The back seam runs from the armhole into the back waist dart.
// - The side panel is what's left of the back and front between them, laid together on the side line.
// - Below the waist the four seam edges of each half share what the seat needs over the waist.
// With `peplum` the body stops at the waist and a peplum, a piece of a ring, is sewn on there.
//
// Draft: jacketBase on a hidden Breanna back and front (in that order), sidePanelLayout on the front
// base, then jacketPanelPart (lib/jacket.mjs) for each panel, peplumPart, and setInSleevePart.
// Store: `jacket.*`, as lib/jacket.mjs's.
import { mapPath } from './jacket.mjs'
import { title } from './coat.mjs'
import { SIDE, eased, liningLine, sleeveRaise } from './lining-ease.mjs'

const go = (Point, p, d, k) => new Point(p.x + d.x * k, p.y + d.y * k)
const dir = (a, b) => {
  const d = a.dist(b)
  return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }
}
const mix = (Point, a, b, t) => new Point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)

/** x in [lo, hi] where the rising function f reaches 0 (the nearer end if it doesn't) */
const solve = (f, lo, hi) => {
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (f(mid) < 0) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/**
 * The two edges of a seam from the armhole to the waist, each { top, out (the direction it leaves the
 * armhole in), bottom }, through a shared point M: the shorter is bowed until they are as long as each
 * other. Returns [a, b], each a path from top to bottom.
 */
function seamPair(Path, Point, a, b, M) {
  const edge = ({ top, out, bottom }, h) => {
    // Over M, half way between the way in and the way out
    const [i, o] = [dir(top, M), dir(M, bottom)]
    const l = Math.hypot(i.x + o.x, i.y + o.y)
    const t = { x: (i.x + o.x) / l, y: (i.y + o.y) / l }
    const [k1, k2] = [(top.dist(M) / 3) * h, (M.dist(bottom) / 3) * h]
    return new Path()
      .move(top.clone())
      .curve(go(Point, top, out, k1), go(Point, M, t, -k1), M.clone())
      .curve(go(Point, M, t, k2), mix(Point, bottom, M, h / 3), bottom.clone())
  }
  const [la, lb] = [edge(a, 1).length(), edge(b, 1).length()]
  const longer = Math.max(la, lb)
  const fit = (s, l) => (longer - l < 0.02 ? edge(s, 1) : edge(s, solve((h) => edge(s, h).length() - longer, 1, 2.2)))
  return [fit(a, la), fit(b, lb)]
}

/**
 * Lengths in mm: { waist, seat: girths with ease, hipDepth: waist to seat, length: waist to hem, lap, neckWiden:
 * along the shoulder from the neck point, neckDrop, backNeckDrop: down the centre, frontSeamAt,
 * backSeamAt: where the seams leave the armhole, x the height from the underarm to the shoulder point,
 * frontSeamMin: the front seam at least this far from CF at the waist, cbIn: the centre-back seam in at
 * the waist, hemCurve: the front corner's rounding, facing, backFacing, lining (bool), liningPleat,
 * buttonBottom: the last button below the waist, peplum (bool),
 * pocket (none when absent): { below (the waist), share (of the panel's width), at (its middle, 0 back seam to 1
 *   front seam), rise (degrees, up to the front), welt, bag } }
 */
export function draftSidePanelLayout(sh, a) {
  const { Path, Point, store } = sh
  let bk = store.get('jacket.raw.back')
  let fr = store.get('jacket.raw.front')
  const panels = {}
  const seams = {}
  const P = (x, y) => new Point(x, y)
  const lineTo = (p, ...pts) => pts.reduce((q, t) => q.line(t.clone()), p)

  // Keep the front seam behind the buttons: move the dart toward the side, no further than leaves
  // half the side front
  const cfx = fr.centerWaist.x
  const { c, s, tip } = fr.lower
  const by = Math.min(Math.max(0, a.frontSeamMin - (c.x - cfx)), 0.5 * (fr.waist.x - s.x))
  const slip = (fr.waist.y - s.y) / (fr.waist.x - s.x)
  const move = (q) => P(q.x + by, q.y + by * slip)
  fr = { ...fr, lower: { c: move(c), s: move(s), tip: move(tip) } }

  const cbx = bk.centerWaist.x
  const ang = (p, q) => Math.atan2(q.y - p.y, q.x - p.x)
  // Lays the front's side on the back's: mirrored, and turned onto the side line, armhole to waist
  const mir = (p) => ({ x: -p.x, y: p.y })
  const th = ang(bk.armhole, bk.waist) - ang(mir(fr.armhole), mir(fr.waist))
  const [cth, sth] = [Math.cos(th), Math.sin(th)]
  const fA = mir(fr.armhole)
  const T = (p) => {
    const m = mir(p)
    return P(bk.armhole.x + (m.x - fA.x) * cth - (m.y - fA.y) * sth, bk.armhole.y + (m.x - fA.x) * sth + (m.y - fA.y) * cth)
  }
  // Breanna's waist less the centre back's shaping comes out a little short of its ease, and on a very
  // full figure smaller than the body: let the four seam edges out equally there until it has it
  const half = bk.lower.c.x - cbx - a.cbIn + bk.lower.s.dist(T(fr.lower.s)) + fr.lower.c.x - cfx
  const short = Math.max(0, a.waist / 2 - half) / 4
  const letOut = (r) => ({ ...r, lower: { c: r.lower.c.shift(0, short), s: r.lower.s.shift(180, short), tip: r.lower.tip } })
  bk = letOut(bk)
  fr = letOut(fr)

  // Where each seam leaves the armhole
  const cut = (r, at) => {
    const Z = r.scye.intersectsY(r.armhole.y - at * (r.armhole.y - r.shoulder.y))[0]
    if (!Z) throw new Error('side panel: a seam misses the armhole')
    const [below, above] = r.scye.split(Z)
    return { Z, below, above }
  }
  // The side panel's two sides of the armhole need room between them for their allowances. A narrow chest's
  // armhole nearly closes over the panel: its seams then leave it lower down, both by the same share
  let [bz, fz] = [cut(bk, a.backSeamAt), cut(fr, a.frontSeamAt)]
  const tilt = Math.atan2(-sth, 1 + cth) // of the panel's middle, off straight down
  const across = () => (T(fz.Z).x - bz.Z.x) * Math.cos(tilt) - (T(fz.Z).y - bz.Z.y) * Math.sin(tilt)
  for (let k = 0.95; across() < 24 && k > 0.3; k -= 0.05) [bz, fz] = [cut(bk, a.backSeamAt * k), cut(fr, a.frontSeamAt * k)]

  // ---- the seams, armhole to waist ----
  // Back: over the shoulder blade to the waist dart
  const Mb = P(Math.min(0.5 * (bk.lower.c.x + bk.lower.s.x), bz.Z.x - 0.12 * (bz.Z.x - bk.centerNeck.x)), bk.armhole.y)
  const inward = { x: -1, y: 0 }
  const [backC, backS] = seamPair(Path, Point, { top: bz.Z, out: inward, bottom: bk.lower.c }, { top: bz.Z, out: inward, bottom: bk.lower.s }, Mb)
  // Front: the shoulder above the seam turns about the shoulder dart's tip until the dart is closed
  const U = fr.upper.tip
  const turn = ang(U, fr.upper.c) - ang(U, fr.upper.s)
  const [ct, st] = [Math.cos(turn), Math.sin(turn)]
  const R = (p) => P(U.x + (p.x - U.x) * ct - (p.y - U.y) * st, U.y + (p.x - U.x) * st + (p.y - U.y) * ct)
  const Mf = mix(Point, U, fr.lower.tip, 0.5)
  const [frontC, frontS] = seamPair(
    Path,
    Point,
    { top: R(fz.Z), out: { x: -ct, y: -st }, bottom: fr.lower.c },
    { top: fz.Z, out: inward, bottom: fr.lower.s },
    Mf
  )

  // ---- the side panel, in the back's frame ----
  const [Wb, Wf] = [bk.lower.s, T(fr.lower.s)]
  // Half way between the back's and the front's own way down
  const dl = Math.hypot(-sth, 1 + cth)
  const d = { x: -sth / dl, y: (1 + cth) / dl }
  const n = { x: d.y, y: -d.x } // toward the front
  const width = (Wf.x - Wb.x) * n.x + (Wf.y - Wb.y) * n.y
  const e = Math.max(0, (a.seat / 2 - (bk.lower.c.x - cbx) - width - (fr.lower.c.x - cfx)) / 4)
  const slope = e / a.hipDepth
  const L = a.length
  // The armhole runs smoothly under the arm: the two halves meet there at an angle, so the lower part
  // of each is redrawn square to the panel's middle
  const A = bk.armhole
  const ease = (path, sign) => {
    const k = path.length() * 0.45
    const [low, high] = path.split(path.shiftAlong(k))
    const Q = low.end()
    const t = dir(Q, high.shiftAlong(1))
    const reach = A.dist(Q) * 0.42
    return new Path().move(A.clone()).curve(go(Point, A, n, sign * reach), go(Point, Q, t, -reach), Q.clone()).join(high)
  }
  const armBack = ease(bz.below, -1)
  const armFront = ease(mapPath(fz.below, Path, T), 1)
  // Turn the panel about the underarm so its middle hangs straight, for the grain
  const V = (p) => P(A.x + (p.x - A.x) * d.y - (p.y - A.y) * d.x, A.y + (p.x - A.x) * d.x + (p.y - A.y) * d.y)
  const hemAt = (w, k) => P(w.x + k * slope * L, w.y + L)
  const Hb = P(Wb.x + d.x * L - n.x * slope * L, Wb.y + d.y * L - n.y * slope * L)
  const Hf = P(Wf.x + d.x * L + n.x * slope * L, Wf.y + d.y * L + n.y * slope * L)
  // With a peplum the waist seam runs straight across; the side is where the side seam was
  const sideWaist = mix(Point, Wb, Wf, ((bk.waist.x - Wb.x) * n.x + (bk.waist.y - Wb.y) * n.y) / width)
  const side = lineTo(backS.clone(), ...(a.peplum ? [sideWaist] : [Hb, Hf]), Wf)
    .join(mapPath(frontS, Path, T).reverse())
    .join(armFront.reverse())
    .join(armBack.clone())
  panels.sidePanel = {
    outline: mapPath(side, Path, V),
    fold: false,
    marks: {
      backTop: V(bz.Z),
      backWaist: V(Wb),
      frontWaist: V(Wf),
      frontTop: V(T(fz.Z)),
      underarm: A,
      ...(a.peplum ? { sideWaist: V(sideWaist) } : { backHem: V(Hb), frontHem: V(Hf) }),
    },
  }
  if (a.lining && a.liningEase > 0) {
    // The lining (lib/lining-ease.mjs): higher under the arm, none of it at the seams' tops, so the front and back
    // linings still meet it there, and wider at both seams (fading to none at a peplum's waist seam)
    const raise = a.liningEase
    const wide = (sign, w) => (p) => sign * raise * SIDE * (a.peplum ? Math.max(0, Math.min(1, (w.y - p.y) / (w.y - A.y))) : 1)
    const arm = (path, sign) => {
      const Z = path.end()
      return eased(path, { under: A.y, pitch: Z.y, foot: Infinity }, raise, Path, (p) => (sign * raise * SIDE * Math.abs(p.x - A.x)) / Math.abs(Z.x - A.x))
    }
    const none = { under: A.y, pitch: Infinity, foot: Infinity }
    const [upFront, downBack] = [mapPath(frontS, Path, T).reverse(), backS.clone()].map((p, i) => eased(p, none, raise, Path, wide(i ? -1 : 1, i ? Wb : Wf)))
    const [front, back] = [arm(armFront, 1), arm(armBack, -1)]
    let line = a.peplum ? upFront : new Path().move(Hf.shift(0, raise * SIDE)).join(upFront)
    line = line.join(front.reverse()).join(back).join(downBack)
    panels.sidePanel.lining = mapPath(a.peplum ? line : line.line(Hb.shift(180, raise * SIDE)), Path, V)
    store.set('lining.change', front.length() + back.length() - armFront.length() - armBack.length())
  }
  const welts = {}
  if (a.pocket && !a.peplum) {
    const q = a.pocket
    const t = Math.min(q.below / L, 0.38) // on a short jacket, higher, to leave the bag its room
    const [M0, M1] = [V(mix(Point, Wb, Hb, t)), V(mix(Point, Wf, Hf, t))]
    const len = Math.min(M0.dist(M1) * q.share, 0.65 * a.hipDepth) // no longer than a hand needs
    const mid = mix(Point, M0, M1, q.at)
    const u0 = dir(M0, M1)
    const r = (q.rise * Math.PI) / 180
    const u = { x: u0.x * Math.cos(r) + u0.y * Math.sin(r), y: -u0.x * Math.sin(r) + u0.y * Math.cos(r) }
    const mouth = [go(Point, mid, u, -len / 2), go(Point, mid, u, len / 2)]
    panels.sidePanel.lines = { hipWelt: mouth }
    const room = Math.min(V(Hb).y, V(Hf).y) - Math.max(mouth[0].y, mouth[1].y)
    welts.hip = { len, front: 0, side: len, welt: q.welt, bag: Math.min(q.bag, 0.85 * room) }
  }
  store.set('jacket.welts', welts)

  // ---- back ----
  const neckOn = (r, tip) => r.hps.shiftTowards(tip, a.neckWiden)
  const Nb = neckOn(bk, bk.shoulder)
  const Cb = P(bk.centerNeck.x, bk.centerNeck.y + a.backNeckDrop)
  /** The neck: square to the shoulder, level at the centre */
  const neck = (N, tip, C) => {
    const v = dir(N, tip)
    const down = v.x > 0 ? { x: -v.y, y: v.x } : { x: v.y, y: -v.x }
    return new Path().move(N.clone()).curve(go(Point, N, down, (C.y - N.y) * 0.55), P(C.x + (N.x - C.x) * 0.6, C.y), C.clone())
  }
  const backNeck = neck(Nb, bk.shoulder, Cb)
  const cbWaist = P(cbx + a.cbIn, bk.centerWaist.y)
  const cbDown = [P(cbx, bk.armhole.y), cbWaist, ...(a.peplum ? [] : [P(cbx, cbWaist.y + a.hipDepth), P(cbx, cbWaist.y + L)].slice(L > a.hipDepth + 1 ? 0 : 1))]
  const hemCb = cbDown.at(-1)
  const hemB = hemAt(bk.lower.c, 1)
  const backUp = (p) => p.line(bk.lower.c.clone()).join(backC.reverse()).join(bz.above.clone())
  panels.back = {
    outline: backUp(lineTo(new Path().move(Nb.clone()).join(backNeck.clone()), ...cbDown, ...(a.peplum ? [] : [hemB]))).line(Nb.clone()),
    fold: false,
    marks: { neckShoulder: Nb, cbNeck: Cb, cbWaist, seamWaist: bk.lower.c, seamTop: bz.Z, shoulder: bk.shoulder, ...(a.peplum ? {} : { cbHem: hemCb, hemSeam: hemB }) },
  }

  // ---- front ----
  const tipF = R(fr.shoulder)
  const Nf = neckOn(fr, tipF)
  const Cf = P(cfx, fr.centerNeck.y + a.neckDrop)
  const frontNeck = neck(Nf, tipF, Cf)
  const edgeX = cfx - a.lap
  const top = P(edgeX, Cf.y)
  const waistY = fr.centerWaist.y
  const hemF = hemAt(fr.lower.c, 1)
  const hemY = waistY + L
  const fx = cfx + Math.min(a.facing - a.lap, 0.6 * (Math.min(fr.lower.c.x, Mf.x) - cfx))
  // The front corner, rounded no further than the facing reaches
  const round = a.peplum ? 0 : Math.min(a.hemCurve, 0.92 * (fx - edgeX), 0.6 * L)
  const waistAt = (x) => P(x, waistY + ((fr.lower.c.y - waistY) * (x - edgeX)) / (fr.lower.c.x - edgeX))
  /** From the neck point round the neck, down the front edge and round its corner */
  const edge = () => {
    const p = new Path().move(Nf.clone()).join(frontNeck.clone()).line(top.clone())
    if (a.peplum) return p.line(waistAt(edgeX))
    if (round < 1) return p.line(P(edgeX, hemY))
    const k = round * 0.448
    return p.line(P(edgeX, hemY - round)).curve(P(edgeX, hemY - k), P(edgeX + k, hemY), P(edgeX + round, hemY))
  }
  const frontUp = (p) => p.line(fr.lower.c.clone()).join(frontC.reverse()).join(mapPath(fz.above, Path, R))
  panels.front = {
    outline: frontUp(a.peplum ? edge() : edge().line(hemF.clone())).line(Nf.clone()),
    fold: false,
    marks: {
      neckShoulder: Nf,
      cfNeck: Cf,
      topEdge: top,
      seamWaist: fr.lower.c,
      seamBust: Mf,
      seamTop: R(fz.Z),
      shoulder: tipF,
      ...(a.peplum ? { waistEdge: waistAt(edgeX) } : { hemEdge: P(edgeX + round, hemY), hemSeam: hemF }),
    },
  }

  // ---- facings and linings ----
  const faceW = Math.min(0.45 * Nf.dist(tipF), 0.45 * Nb.dist(bk.shoulder), a.facing * 0.7)
  const Sf = Nf.shiftTowards(tipF, faceW)
  const Sb = Nb.shiftTowards(bk.shoulder, faceW)
  const inner = P(fx, fr.bustY)
  const foot = a.peplum ? waistAt(fx) : P(fx, hemY)
  const drop = inner.y - Sf.y
  const down = new Path().move(Sf.clone()).curve(Sf.shift(-90, drop * 0.3), P(fx, inner.y - drop * 0.5), inner.clone()).line(foot.clone())
  panels.facing = { outline: edge().line(foot.clone()).join(down.reverse()).line(Nf.clone()), fold: false }
  const Fb = P(Cb.x, Cb.y + a.backFacing)
  const under = new Path().move(Sb.clone()).curve(Sb.shift(-90, (Fb.y - Sb.y) * 0.6), P(Cb.x + (Sb.x - Cb.x) * 0.55, Fb.y), Fb.clone())
  panels.backNeckFacing = { outline: new Path().move(Nb.clone()).join(backNeck.clone()).line(Fb.clone()).join(under.reverse()).line(Nb.clone()), fold: true }
  if (a.lining) {
    panels.frontLining = { outline: frontUp(a.peplum ? down.clone() : down.clone().line(hemF.clone())).line(Sf.clone()), fold: false }
    // On the fold, straight down the centre, with a pleat for ease
    const px = cbx - a.liningPleat
    panels.backLining = {
      outline: backUp(lineTo(new Path().move(Sb.clone()).join(under.clone()).line(P(px, Fb.y)), P(px, hemCb.y), ...(a.peplum ? [] : [hemB]))).line(Sb.clone()),
      fold: true,
      foldX: px,
    }
  }

  // The front's pieces are narrow at the waist and reach out to the armhole above it: their grain and
  // titles go where there's cloth
  const footY = a.peplum ? waistY : hemY
  const upright = (x, y0, y1) => [P(x, y0), P(x, y1)]
  const chestAt = (x) => P(x, Cf.y + (fr.bustY - Cf.y) * 0.45)
  panels.front.grain = upright(cfx + 0.6 * (fr.lower.c.x - cfx), footY - 25, Cf.y + 25)
  panels.front.titleAt = chestAt(cfx + 0.75 * (fr.lower.c.x - cfx))
  panels.facing.grain = upright((edgeX + fx) / 2, footY - round - 10, Cf.y + 25)
  panels.facing.titleAt = P(edgeX + 0.15 * (fx - edgeX), fr.bustY)
  if (a.lining) {
    panels.frontLining.grain = upright((fx + fr.lower.c.x) / 2, footY - 15, fr.bustY)
    panels.frontLining.titleAt = P(mix(Point, Sf, tipF, 0.2).x, Sf.y + (fr.bustY - Sf.y) * 0.4)
  }

  // ---- what the pieces agree on ----
  seams.backPrincess = [backC.length() + (a.peplum ? 0 : bk.lower.c.dist(hemB)), backS.length() + (a.peplum ? 0 : Wb.dist(Hb))]
  seams.frontPrincess = [frontC.length() + (a.peplum ? 0 : fr.lower.c.dist(hemF)), frontS.length() + (a.peplum ? 0 : Wf.dist(Hf))]
  seams.shoulderBack = Nb.dist(bk.shoulder)
  seams.shoulderFront = Nf.dist(tipF)
  seams.facingShoulder = [Nb.dist(Sb), Nf.dist(Sf)]
  seams.sidePanel = true
  const last = a.peplum ? waistY - a.lap * 0.5 : Math.min(waistY + a.buttonBottom, hemY - round - a.lap * 0.5)
  store.set('jacket.panels', panels)
  store.set('jacket.seams', seams)
  store.set('jacket.pockets', {})
  store.set('jacket.flare', e)
  store.set('jacket.front', {
    lap: a.lap, cfx, edgeX, B: top, R: top, G: Cf, N: top, P: top, closed: true, collarless: true, facingX: fx, hemY, waistY,
    cfEnd: a.peplum ? waistY : hemY - round * 0.3,
    buttonTop: top.y + a.lap * 0.75,
    buttonBottom: last,
    holeX: cfx,
    buttonX: cfx,
  })
  // `backSeam`, `frontSeam`: from the underarm to each seam, for the sleeve's notches
  store.set('jacket.armhole', {
    back: armBack.length() + bz.above.length(),
    front: armFront.length() + fz.above.length(),
    backSeam: armBack.length(),
    frontSeam: armFront.length(),
  })
  // The body's waist seam, for the peplum: from the front edge to the side, and on to the CB
  store.set('jacket.waist', {
    front: waistAt(edgeX).dist(fr.lower.c) + Wf.dist(sideWaist),
    back: sideWaist.dist(Wb) + bk.lower.c.dist(cbWaist),
    // The least angle all round a half (radians) that leaves the seat its room
    angle: Math.max(0, a.seat / 2 - (width + bk.lower.c.x - cbx - a.cbIn + fr.lower.c.x - cfx)) / a.hipDepth,
    hipDepth: a.hipDepth,
  })
  return sh.part
}

/**
 * A peplum, front or back (`which`), sewn to the body's waist: a piece of a ring as long as its share
 * of the waist inside, `depth` deep, its outer edge longer by `flare` x its waist (more if the seat needs
 * it). The back is on the fold; the front's lower front corner is rounded by `round`.
 */
export function peplumPart({ name, after, which, nr, label, enabled = () => true, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { depth, flare, round = 0 } = args(sh)
      const w = store.get('jacket.waist')
      const len = w[which]
      // The seat's angle is shared by length. Never more than most of a half circle
      const angle = Math.min(2.7, Math.max((flare * len) / depth, 1.05 * w.angle * (len / (w.front + w.back)), 0.05))
      const r = len / angle
      // From the centre (straight down at x = 0) round to the side
      const at = (rad, t) => new Point(rad * Math.sin(t), rad * Math.cos(t) - r)
      const arc = (rad, from, to) => {
        const steps = Math.max(1, Math.ceil(Math.abs(to - from) / 0.7))
        const step = (to - from) / steps
        const k = (4 / 3) * Math.tan(step / 4) * rad
        let p = new Path().move(at(rad, from))
        for (let i = 0; i < steps; i++) {
          const [t0, t1] = [from + i * step, from + (i + 1) * step]
          const [p0, p1] = [at(rad, t0), at(rad, t1)]
          p = p.curve(new Point(p0.x + Math.cos(t0) * k, p0.y - Math.sin(t0) * k), new Point(p1.x - Math.cos(t1) * k, p1.y + Math.sin(t1) * k), p1)
        }
        return p
      }
      const R = r + depth
      points.waistCentre = at(r, 0)
      points.waistSide = at(r, angle)
      points.hemCentre = at(R, 0)
      points.hemSide = at(R, angle)
      const waist = arc(r, angle, 0) // side -> centre
      const q = which === 'front' ? Math.min(round, 0.8 * depth, 0.5 * R * angle) : 0
      let edge = new Path().move(points.waistCentre)
      if (q > 1) {
        const t = q / R
        const [p0, p1] = [new Point(0, points.hemCentre.y - q), at(R, t)]
        const k = q * 0.55
        points.curveTop = p0
        points.curveFoot = p1
        edge = edge.line(p0).curve(new Point(0, p0.y + k), new Point(p1.x - Math.cos(t) * k, p1.y + Math.sin(t) * k), p1).join(arc(R, t, angle))
      } else edge = edge.line(points.hemCentre).join(arc(R, 0, angle))
      const open = edge.line(points.waistSide).join(waist)
      paths.seam = open.clone().close().addClass('fabric')
      const cuts = (cut, onFold) => ['fabric', 'lining'].map((from) => ({ cut, from, ...(onFold ? { onFold: true } : {}) }))
      if (which === 'back') {
        const free = arc(R, 0, angle).line(points.waistSide).join(waist)
        if (sa) {
          const o = free.offset(sa)
          paths.sa = new Path().move(points.hemCentre).line(o.start()).join(o).line(points.waistCentre).addClass('fabric sa')
        }
        macro('cutonfold', { from: points.waistCentre, to: points.hemCentre, grainline: true })
        store.cutlist.setCut(cuts(1, true))
      } else {
        if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
        const x = Math.min(points.waistSide.x, R * Math.sin(angle / 2)) * 0.3
        macro('grainline', { from: new Point(x, points.hemCentre.y - depth * 0.35), to: new Point(x, depth * 0.1) })
        store.cutlist.setCut(cuts(2))
      }
      store.set(`jacket.peplum.${which}`, { waist: waist.length(), hem: R * angle, side: points.waistSide.dist(points.hemSide), angle, depth })
      title(macro, { at: at(r + depth * 0.55, angle * 0.5), nr, title: label, scale: 0.35 })
      return part
    },
  }
}

/**
 * A one-piece set-in sleeve for a woven jacket: `biceps` its width at the underarm, the cap raised
 * until its curve is the armhole's length and `ease` (0-1) more, hollower in front; straight sides to
 * `hem`, its width at the end, `length` from the cap's top. The cap is notched where it meets the
 * shoulder and the two armhole seams, twice at the back one.
 */
export function setInSleevePart({ name, after, nr, label, args, lining = () => false }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, options, measurements, part } = sh
      const { biceps, length: asked, hem, ease, hemSa = 3 } = args(sh)
      const length = asked + store.get(['fit', 'pad'], 0) // up over a shoulder pad (blocks/fit.mjs)
      const arm = store.get('jacket.armhole')
      const target = (arm.front + arm.back) * (1 + ease)
      const w = Math.min(biceps, target * 0.86) / 2 // a cap needs some height
      const pt = (x, y) => new Point(x, y)
      // Back underarm (left) up over the top and down to the front underarm (right)
      const cap = (h) =>
        new Path()
          .move(pt(-w, h))
          .curve(pt(-w * 0.76, h * 0.98), pt(-w * 0.68, h * 0.5), pt(-w * 0.5, h * 0.24))
          .curve(pt(-w * 0.36, h * 0.03), pt(-w * 0.2, 0), pt(0, 0))
          .curve(pt(w * 0.2, 0), pt(w * 0.34, h * 0.05), pt(w * 0.48, h * 0.3))
          .curve(pt(w * 0.62, h * 0.55), pt(w * 0.66, h), pt(w, h))
      const h = solve((x) => cap(x).length() - target, 0, target)
      const top = cap(h)
      const L = Math.max(length, h + 40)
      const half = Math.min(hem / 2, w)
      points.capTop = pt(0, 0)
      points.underarmBack = pt(-w, h)
      points.underarmFront = pt(w, h)
      points.hemBack = pt(-half, L)
      points.hemFront = pt(half, L)
      // The shoulder: as far round from the back underarm as the back armhole, with its share of the ease
      points.shoulderNotch = top.shiftAlong(target * (arm.back / (arm.front + arm.back)))
      snippets.shoulder = new Snippet('notch', points.shoulderNotch)
      // No ease under the arm, so the seams' notches are at the armhole's own lengths
      points.backNotch = top.shiftAlong(arm.backSeam)
      points.backNotch2 = top.shiftAlong(arm.backSeam + 8)
      points.frontNotch = top.shiftAlong(top.length() - arm.frontSeam)
      snippets.back = new Snippet('bnotch', points.backNotch)
      snippets.back2 = new Snippet('bnotch', points.backNotch2)
      snippets.front = new Snippet('notch', points.frontNotch)
      const outline = new Path().move(points.hemFront).line(points.underarmFront).join(top.reverse()).line(points.hemBack)
      paths.seam = outline.clone().close().addClass('fabric')
      const raise = store.get('lining.change', null) !== null && lining(options) && 'liningEase' in options ? measurements.chest * options.liningEase : 0
      if (raise > 0) {
        const levels = { under: h, pitch: h * 0.45, foot: (h + L) / 2 }
        const up = sleeveRaise({ change: store.get('lining.change'), raise, caps: [top], levels }, Path)
        const cut = eased(top, levels, up, Path)
        liningLine({ paths, sa }, new Path().move(points.hemFront).join(cut.reverse()).line(points.hemBack))
        store.set('lining.sleeve', { cap: cut.length(), was: top.length(), change: store.get('lining.change') })
      }
      paths.bicepsLine = new Path().move(points.underarmBack).line(points.underarmFront).addClass('help dashed')
      if (sa) {
        // The hem allowance follows the taper back up, so it turns up flat
        const o = outline.offset(sa)
        const up = sa * hemSa
        const out = half + sa + ((w - half) / (L - h)) * up
        paths.sa = o.clone().line(pt(-out, L + up)).line(pt(out, L + up)).close().addClass('fabric sa')
      }
      macro('grainline', { from: pt(0, L - 30), to: pt(0, h * 0.5) })
      store.cutlist.setCut([{ cut: 2, from: 'fabric' }, ...(lining(options) ? [{ cut: 2, from: 'lining' }] : [])])
      store.set('jacket.sleeve', { cap: top.length(), target, height: h, width: 2 * w, hem: 2 * half, length: L })
      title(macro, { at: pt(-w * 0.45, h + (L - h) * 0.3), nr, title: label, scale: 0.6 })
      return part
    },
  }
}
