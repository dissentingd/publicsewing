// Baby dungarees in woven cloth, no block: each front and each back is one piece from the bib to the hem, joined down
// the middle and at the sides, with straps cut on with the back that snap to the front bib. The inner legs open
// from hem to hem for changing: the front's edges are faced, and a folded band on the back's laps under them.
// Store: `suit.dungaree` (what the pieces agree on), `suit.<side>` { side, centre, inner, hem }.
import { title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'

/**
 * The shapes both the bodies and the facings are cut from. `a`, in mm from the waist, down positive:
 * - `wide`: a quarter of the round; `crotch`, `hem`: levels; `hemWide`: the front's half of a leg's hem; `forkFront`, `forkBack`: how
 *   far each runs past the centre at the crotch;
 * - `sideTop`: the side seam's top above the waist; `bibTop`, `bibHalf`: the front bib's height and half width;
 * - `backTop`: the back's height at the centre; `shoulder`: the neck point's; `strapAt`, `strapWide`: the strap's middle
 *   and width; `strapOver`: its length past the shoulder;
 * - `sit`: extra length down the centre back, opened from nothing at the side.
 */
export function dungareeShape({ Path, Point }, a, side) {
  const P = (x, y) => new Point(x, y)
  const front = side === 'front'
  // The back above the waist turns about the side seam at the waist, so that the centre back is longer
  const turn = front ? 0 : Math.asin(Math.min(0.35, a.sit / a.wide))
  const up = (x, y) => {
    const [dx, dy] = [x - a.wide, y]
    return P(a.wide + dx * Math.cos(turn) - dy * Math.sin(turn), dx * Math.sin(turn) + dy * Math.cos(turn))
  }
  const p = {}
  const outer = a.wide * 0.93
  p.hemOut = P(outer, a.hem)
  p.hemIn = P(outer - a.hemWide, a.hem)
  const fork = front ? a.forkFront : a.forkBack
  p.fork = P(-fork, a.crotch)
  if (!front) {
    // The back's fork reaches further and hangs a little lower; its leg is wider too, by what makes the inner legs
    // as long as the front's
    const inner = Math.hypot(p.hemIn.x + a.forkFront, a.hem - a.crotch)
    p.fork.y += Math.min(a.wide * 0.04, (a.hem - a.crotch) * 0.15)
    p.hemIn.x = -fork + Math.sqrt(inner ** 2 - (a.hem - p.fork.y) ** 2)
  }
  p.sideWaist = P(a.wide, 0)
  p.sideTop = up(a.wide, -a.sideTop)
  p.centreWaist = up(0, 0)
  const rise = a.crotch * (front ? 0.5 : 0.42)
  p.centreTurn = P(0, rise)
  const crotch = new Path().move(p.centreTurn).curve(P(0, rise + (a.crotch - rise) * 0.72), P(-fork * 0.35, p.fork.y - (front ? 1 : 3)), p.fork)
  const sideDown = new Path().move(p.sideWaist).curve(P(a.wide, a.crotch * 0.6), P(outer + (a.wide - outer) * 0.4, a.crotch * 1.15), p.hemOut)
  let arm // from the side's top up to the bib's corner, or up to and round the strap to the centre
  let top
  if (front) {
    p.bibCorner = P(a.bibHalf, -a.bibTop)
    p.centreTop = P(0, -a.bibTop)
    arm = new Path().move(p.sideTop).curve(P(a.wide - (a.wide - a.bibHalf) * 0.62, -a.sideTop), P(a.bibHalf + (a.wide - a.bibHalf) * 0.06, -a.sideTop - (a.bibTop - a.sideTop) * 0.35), p.bibCorner)
    top = new Path().move(p.bibCorner).line(p.centreTop)
    p.snap = P(a.bibHalf - a.strapWide * 0.62, -a.bibTop + a.strapWide * 0.62)
  } else {
    const [x0, x1] = [a.strapAt - a.strapWide / 2, a.strapAt + a.strapWide / 2]
    const r = a.strapWide / 2
    const end = -(a.shoulder + a.strapOver)
    const k = r * 0.5523
    p.centreTop = up(0, -a.backTop)
    p.strapOuter = up(x1, -a.shoulder * 0.86)
    p.strapInner = up(x0, -a.shoulder * 0.92)
    p.strapEnd = up(a.strapAt, end)
    arm = new Path()
      .move(p.sideTop)
      .curve(up(a.wide - (a.wide - x1) * 0.62, -a.sideTop), up(x1 + (a.wide - x1) * 0.04, -a.sideTop - (a.shoulder * 0.86 - a.sideTop) * 0.4), p.strapOuter)
      .line(up(x1, end + r))
      .curve(up(x1, end + r - k), up(a.strapAt + k, end), p.strapEnd)
      .curve(up(a.strapAt - k, end), up(x0, end + r - k), up(x0, end + r))
      .line(p.strapInner)
    const drop = a.shoulder * 0.92 - a.backTop
    top = new Path().move(p.strapInner).curve(up(x0, -a.backTop - drop * 0.35), up(x0 * 0.6, -a.backTop), p.centreTop)
    p.snap = up(a.strapAt, end + r)
    p.snapGrow = up(a.strapAt, end + r + a.grow)
  }
  // Down the centre, smoothly through the waist
  const centre = front
    ? new Path().move(p.centreTop).line(p.centreTurn)
    : new Path().move(p.centreTop).line(p.centreWaist).curve(P(p.centreWaist.x - 0.5, p.centreWaist.y + (rise - p.centreWaist.y) * 0.35), P(0, rise * 0.7), p.centreTurn)
  return { p, up, crotch, sideDown, arm, top, centre }
}

/** A front or back, cut 2. `args(sh)`: the shape's `a`, with `lap`, the inner leg band's finished width, and `pocket` { w, y } */
export const babyDungareeBodyPart = ({ name, after, side, nr, label, args }) => ({
  name,
  after,
  draft: (sh) => {
    const { points, paths, Path, Point, store, sa, macro, part, snippets, Snippet } = sh
    const a = args(sh)
    const s = dungareeShape(sh, a, side)
    Object.assign(points, s.p)
    const { p } = s
    const front = side === 'front'
    const inner = p.fork.dist(p.hemIn)
    paths.seam = s.centre.clone().join(s.crotch).line(p.hemIn).line(p.hemOut).join(s.sideDown.reverse()).line(p.sideTop).join(s.arm).join(s.top).close().addClass('fabric')
    if (sa) paths.sa = trimmedOffset(paths.seam, sa, true).close().addClass('fabric sa')
    paths.armEdge = s.arm.clone().hide()
    paths.topEdge = s.top.clone().hide()
    paths.centreSeam = s.centre.clone().join(s.crotch).hide()
    paths.sideSeam = new Path().move(p.sideTop).line(p.sideWaist).join(s.sideDown).hide()
    paths.innerLeg = new Path().move(p.fork).line(p.hemIn).hide()
    snippets.sideWaist = new Snippet('notch', p.sideWaist)
    // Snaps down the inner legs, on the middle of the lap: in from the front's edge, and on the back's band
    // (clear of the crotch seam and the hem)
    const [from, to] = [a.lap * 0.95, inner - a.lap * 0.6]
    const n = Math.max(2, Math.ceil((to - from) / 50) + 1)
    if (front) {
      const len = inner
      const u = { x: (p.hemIn.y - p.fork.y) / len, y: -(p.hemIn.x - p.fork.x) / len } // square to the edge, into the leg
      for (let i = 0; i < n; i++) {
        const q = p.fork.shiftTowards(p.hemIn, from + ((to - from) * i) / (n - 1))
        snippets[`snapLeg${i}`] = new Snippet('snap-socket', new Point(q.x + (u.x * a.lap) / 2, q.y + (u.y * a.lap) / 2))
      }
      snippets.snapBib = new Snippet('snap-stud', p.snap)
      if (a.pocket) {
        const { w, h, y } = a.pocket
        paths.pocket = new Path().move(new Point(0, y)).line(new Point(w / 2, y)).line(new Point(w / 2, y + h)).line(new Point(0, y + h)).addClass('mark dashed').addText('pocket', 'center text-sm')
      }
    } else {
      snippets.snapStrap = new Snippet('snap-socket', p.snap)
      snippets.snapGrow = new Snippet('snap-socket', p.snapGrow)
    }
    const facingY = -a.sideTop + a.facing
    paths.facingLine = new Path().move(s.centre.intersectsY(front ? facingY : s.up(0, facingY).y)[0] ?? p.centreWaist).line(front ? new Point(a.wide, facingY) : s.up(a.wide, facingY)).addClass('help dashed')
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
    store.set(`suit.${side}`, { side: a.sideTop + s.sideDown.length(), above: p.sideTop.dist(p.sideWaist), centre: s.centre.length() + s.crotch.length(), inner, hem: p.hemIn.dist(p.hemOut), snaps: n })
    const gx = a.wide * 0.45
    macro('grainline', { from: new Point(gx, a.hem - 15), to: new Point(gx, a.crotch * 0.2) })
    title(macro, { at: new Point(a.wide * 0.5, a.crotch * 0.45), nr, title: label, scale: 0.4 })
    return part
  },
})

/** The facing for a front's bib or a back's top and straps: the same shape down to `facing` below the side's top. Cut 2 */
export const babyDungareeFacingPart = ({ name, after, side, nr, label, args }) => ({
  name,
  after,
  draft: (sh) => {
    const { points, paths, Path, Point, store, sa, macro, part } = sh
    const a = args(sh)
    const s = dungareeShape(sh, a, side)
    const y = -a.sideTop + a.facing
    for (const k of ['sideTop', 'centreTop', 'bibCorner', 'strapEnd', 'strapInner', 'strapOuter']) if (s.p[k]) points[k] = s.p[k]
    points.footSide = s.up(a.wide, y)
    points.footCentre = s.up(0, y)
    paths.armEdge = s.arm.clone().hide()
    paths.topEdge = s.top.clone().hide()
    paths.seam = new Path().move(points.centreTop).line(points.footCentre).line(points.footSide).line(points.sideTop).join(s.arm).join(s.top).close().addClass('fabric')
    if (sa) paths.sa = trimmedOffset(paths.seam, sa, true).close().addClass('fabric sa')
    store.cutlist.setCut([{ cut: 2, from: 'fabric' }])
    const mid = side === 'front' ? a.wide * 0.3 : a.strapAt
    macro('grainline', { from: s.up(mid, y - 6), to: s.up(mid, side === 'front' ? -a.bibTop + 10 : -a.shoulder) })
    title(macro, { at: s.up(a.wide * 0.5, y - 12), nr, title: label, scale: 0.25 })
    store.set(`suit.${side}Facing`, { arm: s.arm.length(), top: s.top.length() })
    return part
  },
})
