// A crossing front gathered under the bust, over a shaped midriff that crosses with it (the wrap top), on
// Bella's darted front. The idea of moving the bust dart into gathers above a midriff is the source's; the
// lines, amounts and construction are ours.
import { title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'

/** A point turned `a` radians about `c`, then moved so that `c` lands on `to` */
const turn = (Point, c, a, to = c) => (p) => {
  const [dx, dy] = [p.x - c.x, p.y - c.y]
  return new Point(to.x + dx * Math.cos(a) - dy * Math.sin(a), to.y + dx * Math.sin(a) + dy * Math.cos(a))
}
const bearing = (from, to) => Math.atan2(to.y - from.y, to.x - from.x)
const moved = (Path, path, f) => {
  const out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out.move(f(op.to))
    else if (op.type === 'line') out.line(f(op.to))
    else if (op.type === 'curve') out.curve(f(op.cp1), f(op.cp2), f(op.to))
  }
  return out
}

/** The stretch of a closed outline from one of its corners to a later one */
const stretch = (path, a, b) => {
  const segs = path.divide()
  const at = (p, from) => segs.findIndex((s, i) => i >= from && s.end().sitsRoughlyOn(p))
  const i = segs[0].start().sitsRoughlyOn(a) ? 0 : at(a, 0) + 1
  const j = at(b, i)
  if (j < i) throw new Error('wrap top: the front has lost a corner')
  return segs.slice(i, j + 1).reduce((out, s) => (out ? out.join(s) : s.clone()), null)
}

/** A smooth edge from `a`, setting off toward `p`, to `b`, arriving from `q` */
const ease = (Path, a, p, q, b) => {
  const k = a.dist(b) * 0.36
  return new Path().move(a).curve(a.shiftTowards(p, k), b.shiftTowards(q, k), b)
}

/**
 * A wrap front (after `wrapFront` and `bodiceWaist`) cut along a midriff line, which climbs from the side seam to the
 * front edge: `height` of the way from the waist to the waist dart's point there, and `side` of that at the side
 * seam (never up to the bust dart). Above it the bust dart closes and the waist dart is left open, so both become
 * gathers over the midriff; `snug` of the front edge's length is folded out toward the bust as well, so that the edge
 * lies against the body. Below it the waist dart closes into the midriff's shape, for the `midriff` piece type.
 * Store `wrapTop`: { gathered, midriff (the seam's two sides), side: { upper, midriff }, edge: { upper, midriff },
 * waist, outline... }; and `bodice.waist.front.seam`, the midriff's foot as drawn, for what's sewn to it.
 */
export function draftWrapMidriff(sh, { height, side, snug }) {
  const { points: p, paths, snippets, Snippet, Path, Point, store, sa, macro } = sh
  const seam = paths.seam
  const T = p.bustDartTip
  const N = p.neckPoint
  const tip = p.wrapTip
  const hasDart = p.waistDartRight.x - p.waistDartLeft.x > 0.5 && seam.divide().some((s) => s.end().sitsRoughlyOn(p.waistDartTip))
  const rise = (p.cfHem.y - p.waistDartTip.y) * height

  // The midriff line, from the side seam to the front edge
  const low = stretch(seam, p.sideHem, p.bustDartBottom)
  const S = low.shiftAlong(Math.min(rise * side, low.length() * 0.8))
  const [lowSide] = low.split(S)
  const upSide = low.split(S)[1]
  const M = tip.shiftFractionTowards(N, rise / (tip.y - N.y))
  const line = new Path().move(S).line(M)
  // Where it crosses the waist dart, or, on a waist with none, below the bust
  let dL, dR, P, Q
  if (hasDart) {
    ;[dL, dR] = [p.waistDartLeft, p.waistDartRight]
    P = [line.intersects(stretch(seam, dL, p.waistDartTip))].flat()[0]
    Q = [line.intersects(stretch(seam, p.waistDartTip, dR))].flat()[0]
    if (!P || !Q) throw new Error('wrap top: the midriff line misses the waist dart')
  } else {
    const t = (T.x - p.cfHem.x) / (p.sideHem.x - p.cfHem.x)
    dL = dR = p.cfHem.shiftFractionTowards(p.sideHem, t)
    P = Q = S.shiftFractionTowards(M, (S.x - T.x) / (S.x - M.x))
  }

  // Above: the side swings up about the bust dart's point until the dart is closed; the front edge's lower part
  // swings up the other way, by the wedge folded out of the edge where it passes nearest the bust
  const out = turn(Point, T, bearing(T, p.bustSide) - bearing(T, p.bustDartBottom))
  const edge = N.dist(M)
  const along = Math.min(0.9, Math.max(0.1, ((T.x - N.x) * (M.x - N.x) + (T.y - N.y) * (M.y - N.y)) / edge ** 2))
  const near = T.dist(N.shiftFractionTowards(M, along))
  const angle = Math.min(0.2, (edge * snug) / near)
  const closer = [angle, -angle].map((a) => turn(Point, T, a)).sort((f, g) => f(M).dist(N) - g(M).dist(N))[0]
  const [S2, Q2, P2, M2] = [out(S), out(Q), closer(P), closer(M)]
  const gathers = ease(Path, M2, P2, Q2, S2)
  const upper = new Path().move(M2).join(gathers).join(moved(Path, upSide, out)).join(stretch(seam, p.bustSide, N))

  // Below: the side part closes against the front one
  const shut = turn(Point, dR, hasDart ? bearing(dL, P) - bearing(dR, Q) : 0, dL)
  const [S3, side3] = [shut(S), shut(p.sideHem)]
  const foot = new Path().move(tip).line(p.cfHem).join(ease(Path, p.cfHem, dL, shut(dR), side3))
  const top = ease(Path, S3, shut(Q), P, M)
  const midriff = foot.clone().join(moved(Path, lowSide, shut)).join(top).line(tip).close()

  for (const [k, path] of Object.entries(paths)) if (k !== 'armhole' && !k.startsWith('__') && !/grain/i.test(k)) delete paths[k]
  paths.gathers = gathers.clone().hide()
  paths.sideSeam = moved(Path, upSide, out).join(stretch(seam, p.bustSide, p.armhole)).hide()
  paths.frontEdge = new Path().move(N).line(M2).hide()
  paths.seam = upper.clone().line(M2).close().attr('class', 'fabric', true)
  paths.saBase = upper.clone().line(M2).hide()
  if (sa) paths.sa = trimmedOffset(paths.saBase, sa, true).close().attr('class', 'fabric sa', true)
  for (const k of ['waistDartTip', 'waistDartLeft', 'waistDartRight', 'bustDartTip', 'bustDartBottom', 'bustDartTop', 'sideHem', 'cfHem', 'wrapTip']) delete p[k]
  for (const [k, s] of Object.entries(snippets)) if (s.anchor.y > p.armhole.y) delete snippets[k]
  p.midriffFront = M2
  p.midriffSide = S2
  // The gathers go under the bust: the ends of the seam, outside the notches, are sewn flat
  const [g, m] = [gathers.length(), top.length()]
  const plain = Math.min(g * 0.18, m * 0.28)
  p.gatherFront = gathers.shiftAlong(plain)
  p.gatherSide = gathers.shiftAlong(g - plain)
  snippets.gatherFront = new Snippet('notch', p.gatherFront)
  snippets.gatherSide = new Snippet('notch', p.gatherSide)
  macro('rmscalebox') // Bella's, on a piece now cut shorter; every pattern has its own test square
  macro('rmgrainline')
  const x = T.x * 0.75
  macro('grainline', { from: new Point(x, gathers.bbox().topLeft.y - 25), to: new Point(x, T.y - (T.y - N.y) * 0.45) })
  p.title = new Point(x + 12, T.y - (T.y - N.y) * 0.15)

  store.set('wrapTop', {
    gathered: g,
    midriff: m,
    plain,
    side: { upper: paths.sideSeam.length(), midriff: lowSide.length() },
    edge: { upper: N.dist(M2), midriff: M.dist(tip) },
    waist: foot.length(),
    outline: midriff,
    top,
    foot,
    corners: { midriffTip: tip.clone(), midriffFront: M.clone(), midriffTop: S3, midriffSide: side3, midriffCf: foot.ops[1].to.clone() },
  })
  store.set(['bodice', 'waist', 'front', 'seam'], foot.length())
}

/** The wrap top's midriff front, after the front it was cut from */
export const midriffPart = ({ name, after, nr, label }) => ({
  name,
  after,
  draft: ({ points, paths, snippets, Snippet, Path, Point, store, sa, macro, part }) => {
    const w = store.get('wrapTop')
    for (const [k, q] of Object.entries(w.corners)) points[k] = q.clone()
    paths.top = w.top.clone().hide()
    paths.foot = w.foot.clone().hide()
    paths.seam = w.outline.clone().unhide().attr('class', 'fabric', true)
    if (sa) {
      const open = new Path()
      open.ops.push(...w.outline.ops.filter((op) => op.type !== 'close'))
      paths.sa = trimmedOffset(open, sa, true).close().attr('class', 'fabric sa', true)
    }
    // Notches for the gathers' ends, and centre front
    points.gatherSide = w.top.shiftAlong(w.plain)
    points.gatherFront = w.top.shiftAlong(w.midriff - w.plain)
    points.centreTop = w.top.intersectsX(points.midriffCf.x)[0]
    for (const k of ['gatherSide', 'gatherFront', 'midriffCf']) snippets[k] = new Snippet('notch', points[k])
    if (points.centreTop) paths.centreFront = new Path().move(points.midriffCf).line(points.centreTop).addClass('help dashed')
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
    const x = points.midriffCf.x + (points.midriffSide.x - points.midriffCf.x) * 0.3
    const ys = paths.seam.intersectsX(x).map((q) => q.y).sort((a, b) => a - b)
    macro('grainline', { from: new Point(x, ys.at(-1) - 6), to: new Point(x, ys[0] + 6) })
    title(macro, { at: new Point(x + 10, ys[0] + (ys.at(-1) - ys[0]) * 0.35), nr, title: label, scale: 0.35 })
    return part
  },
})
