// A close-fitting one-piece in stretch knit, shoulder to crotch: a swimsuit, leotard or bodysuit. No
// block: drafted from the measurements, smaller than the body all round, since the knit stretches onto
// it. The front and back share their shoulder and side seam and differ in the neck and the leg; a
// gusset joins them, narrow at the front and wider at the back. The length from the waist round the
// crotch to the waist is the wearer's `crossSeam`, eased, and shared out between the three pieces.
// Store: `suit.levels` (what the pieces agree on), `suit.<which>`, `suit.gusset`, `suit.sleeve`.
import { title } from './coat.mjs'

/** A cubic from a to b bowing `bow` (x its length) to the left of the way from a to b (negative: right) */
const bowed = (Path, Point, a, b, bow) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const k = bow * (4 / 3)
  const at = (t) => new Point(a.x + dx * t + dy * k, a.y + dy * t - dx * k)
  return new Path().move(a).curve(at(0.3), at(0.7), b)
}

/** The armhole from the underarm `u` up to the shoulder's end `t`, by way of `at`: in from `t` (`armIn` x the way to `u`) */
export function knitArmhole({ Path, Point }, u, t, armIn) {
  const P = (x, y) => new Point(x, y)
  const inX = t.x - (u.x - t.x > 0 ? Math.min((u.x - t.x) * armIn, t.x * 0.1) : t.x * 0.04)
  const at = P(inX, t.y + (u.y - t.y) * 0.52)
  const path = new Path()
    .move(u)
    .curve(P(inX + (u.x - inX) * 0.45, u.y), P(inX, at.y + (u.y - at.y) * 0.55), at)
    .curve(P(inX, at.y - (at.y - t.y) * 0.4), P(t.x - (t.x - inX) * 0.4, t.y + (at.y - t.y) * 0.35), t)
  return { path, at }
}

/** Half a neck, from the neck point `neck` to `drop` below it at the centre, square to both */
export const knitNeck = ({ Path, Point }, neck, drop) =>
  new Path().move(neck).curve(new Point(neck.x * 0.98, drop * 0.55), new Point(neck.x * 0.62, drop), new Point(0, drop))

/**
 * The front or back (`which`), on the fold at the centre. `args(sh)`, in mm unless said:
 * - `waistY`, `armY` (the underarm), down from the neck point; `slope`, the shoulder's drop;
 * - half widths: `neckW`, `tipW` (the shoulder's outer end), `chestW`, `waistW`, `hipW` where the leg
 *   opening meets the side, `legY`;
 * - `armIn`: how far the armhole comes in from the shoulder's end, x the way to the underarm;
 * - `neckY`, the neck's depth at the centre; `napeY`, the least it may be; `neckMin` (front), the least
 *   half the whole neck may measure: the front is deepened to it. The back is drafted first;
 * - `crotch` (the centre from the waist to the gusset's seam), `edge` (that seam's half width),
 *   `square` (how far a front's leg runs straight up from it; 0 on a back), `bow` (the leg curve's hollow,
 *   x its chord, negative to cover more);
 * - `lap`: cloth past the gusset's seam for snaps; `lined`: cut again in lining.
 */
export function bodysuitPanelPart({ name, after, which, nr, label, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
      const a = args(sh)
      const P = (x, y) => new Point(x, y)
      points.neck = P(a.neckW, 0)
      points.shoulder = P(a.tipW, a.slope * ((a.tipW - a.neckW) / Math.max(1, a.fullTip - a.neckW)))
      points.neckCentre = P(0, Math.max(a.neckY, a.napeY))
      points.underarm = P(a.chestW, a.armY)
      points.waistSide = P(a.waistW, a.waistY)
      points.legSide = P(a.hipW, a.legY)
      const seamY = a.waistY + a.crotch
      points.crotchCentre = P(0, seamY)
      points.crotchSide = P(a.edge, seamY)
      points.legFoot = P(a.edge, seamY - a.square)
      const lap = a.lap ?? 0
      points.lapCentre = P(0, seamY + lap)
      points.lapSide = P(a.edge, seamY + lap)
      if (!(points.legFoot.y > points.legSide.y + 20)) throw new Error('bodysuit: the leg opening leaves no room above the crotch')

      // Leg, from the crotch up to the side; side seam up to the underarm; armhole; shoulder; neck
      const [foot, top] = [points.legFoot, points.legSide]
      const rise = foot.y - top.y
      // The front's runs straight up from the gusset and sweeps out to the side (no corner to clip); the
      // back's is a single bow
      const leg =
        a.square > 0
          ? new Path()
              .move(points.crotchSide)
              .line(foot)
              .curve(P(foot.x, foot.y - rise * Math.min(0.9, a.bow * 5)), P(top.x - (top.x - foot.x) * 0.45, top.y + rise * 0.2), top)
          : bowed(Path, Point, foot, top, a.bow)
      const down = (a.legY - a.waistY) / 3
      const up = (a.waistY - a.armY) / 3
      const side = new Path()
        .move(points.legSide)
        .curve(P(a.hipW - (a.hipW - a.waistW) * 0.35, a.legY - down), P(a.waistW, a.waistY + down), points.waistSide)
        .curve(P(a.waistW, a.waistY - up), P(a.chestW - (a.chestW - a.waistW) * 0.15, a.armY + up), points.underarm)
      // The armhole: in from the shoulder's end, then down and out to the underarm
      const { path: armhole, at: armIn } = knitArmhole(sh, points.underarm, points.shoulder, a.armIn)
      points.armIn = armIn
      // The neck, square to the shoulder's line and to the centre
      const neckAt = (drop) => knitNeck(sh, points.neck, drop)
      // Deepened, on the front, until half the neck (with the back's) is `neckMin` long, to go over the head
      if (which === 'front' && a.neckMin > 0) {
        const back = store.get('suit.back').neck
        let drop = points.neckCentre.y
        while (back + neckAt(drop).length() < a.neckMin && drop < a.armY * 1.05) drop += 1
        points.neckCentre = P(0, drop)
      }
      const neck = neckAt(points.neckCentre.y)

      const edge = new Path().move(points.lapCentre).line(points.lapSide)
      if (lap > 0) edge.line(points.crotchSide)
      const outline = edge.join(leg).join(side).join(armhole).line(points.neck).join(neck)
      paths.seam = outline.clone().close().addClass('fabric')
      if (sa) {
        const o = outline.offset(sa)
        paths.sa = new Path().move(points.lapCentre).line(o.start()).join(o).line(points.neckCentre).addClass('fabric sa')
      }
      paths.waistLine = new Path().move(P(0, a.waistY)).line(points.waistSide).addClass('help dashed')
      snippets.waist = new Snippet('notch', points.waistSide)
      if (lap > 0) {
        paths.gussetLine = new Path().move(points.crotchCentre).line(points.crotchSide).addClass('mark dashed')
        for (const [i, k] of [0, 0.62].entries()) snippets[`snap${i}`] = new Snippet('snap-socket', P(a.edge * k, seamY))
      }
      macro('cutonfold', { from: points.neckCentre, to: points.lapCentre, grainline: true })
      store.cutlist.setCut([
        { cut: 1, from: 'fabric', onFold: true },
        ...(a.lined ? [{ cut: 1, from: 'lining', onFold: true }] : []),
      ])
      store.set(`suit.${which}`, {
        leg: leg.length(),
        side: side.length(),
        armhole: armhole.length(),
        neck: neck.length(),
        shoulder: points.shoulder.dist(points.neck),
        setIn: Math.max(0, a.fullTip - a.tipW), // the sleeve makes this up
        crotch: a.crotch,
        edge: a.edge,
        chest: a.chestW,
        waist: a.waistW,
        hip: a.hipW,
      })
      title(macro, { at: P(a.waistW * 0.22, a.waistY - (a.waistY - a.armY) * 0.45), nr, title: label, scale: 0.5 })
      return part
    },
  }
}

/**
 * The gusset, on the fold at the centre: `length` from the front's seam (half as wide as `front`) to the
 * back's (`back`), its sides hollowed. `lap`: cloth past the front seam, for snaps. Cut again in lining.
 */
export function bodysuitGussetPart({ name, after, nr, label, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
      const { length, front, back, lap = 0 } = args(sh)
      const P = (x, y) => new Point(x, y)
      points.frontCentre = P(0, 0)
      points.frontSide = P(front, 0)
      points.backCentre = P(0, length)
      points.backSide = P(back, length)
      points.lapCentre = P(0, -lap)
      points.lapSide = P(front, -lap)
      // Leaves the front's edge straight on, and opens toward the back
      const side = new Path().move(points.backSide).curve(P(back - (back - front) * 0.55, length * 0.62), P(front, length * 0.3), points.frontSide)
      const outline = new Path().move(points.backCentre).line(points.backSide).join(side)
      if (lap > 0) outline.line(points.lapSide)
      outline.line(points.lapCentre)
      paths.seam = outline.clone().close().addClass('fabric')
      if (sa) {
        const o = outline.offset(sa)
        paths.sa = new Path().move(points.backCentre).line(o.start()).join(o).line(points.lapCentre).addClass('fabric sa')
      }
      if (lap > 0) {
        paths.frontLine = new Path().move(points.frontCentre).line(points.frontSide).addClass('mark dashed')
        for (const [i, k] of [0, 0.62].entries()) snippets[`snap${i}`] = new Snippet('snap-stud', P(front * k, 0))
      }
      macro('cutonfold', { from: points.lapCentre, to: points.backCentre, grainline: true })
      store.cutlist.setCut([
        { cut: 1, from: 'fabric', onFold: true },
        { cut: 1, from: 'lining', onFold: true },
      ])
      store.set('suit.gusset', { length, front, back, side: side.length() })
      title(macro, { at: P(front * 0.2, length * 0.5), nr, title: label, scale: 0.25 })
      return part
    },
  }
}

/**
 * A close sleeve for it, on the fold down its middle, front and back alike: half the biceps `biceps`
 * wide, the cap raised until its curve is as long as the armhole (front's and back's mean); `length`
 * from the cap's top, `hem` its half width there.
 */
export function bodysuitSleevePart({ name, after, nr, label, enabled = () => true, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { biceps, length, hem, hemSa = 2.5 } = args(sh)
      const target = (store.get('suit.front').armhole + store.get('suit.back').armhole) / 2
      const w = Math.min(biceps, target * 0.86) // a cap needs some height
      const P = (x, y) => new Point(x, y)
      const cap = (h) => new Path().move(P(w, h)).curve(P(w * 0.72, h * 0.96), P(w * 0.62, h * 0.55), P(w * 0.5, h * 0.3)).curve(P(w * 0.38, h * 0.06), P(w * 0.2, 0), P(0, 0))
      let [lo, hi] = [0, target * 1.2]
      for (let i = 0; i < 40; i++) {
        const h = (lo + hi) / 2
        if (cap(h).length() < target) lo = h
        else hi = h
      }
      const h = (lo + hi) / 2
      points.capTop = P(0, 0)
      points.underarm = P(w, h)
      const L = Math.max(length, h + 30)
      points.hemCentre = P(0, L)
      // On a short sleeve the hem lies on the taper to the wrist
      points.hemSide = P(Math.min(hem, w), L)
      const under = new Path().move(points.hemSide).line(points.underarm)
      const outline = under.clone().join(cap(h))
      const hemP = new Path().move(points.hemCentre).line(points.hemSide)
      paths.seam = hemP.clone().join(outline).close().addClass('fabric')
      if (sa) {
        const ho = hemP.offset(sa * hemSa)
        const o = outline.offset(sa)
        paths.sa = new Path().move(points.hemCentre).line(ho.start()).join(ho).line(o.start()).join(o).line(points.capTop).addClass('fabric sa')
      }
      macro('cutonfold', { from: points.capTop, to: points.hemCentre, grainline: true })
      store.cutlist.setCut({ cut: 2, from: 'fabric', onFold: true })
      store.set('suit.sleeve', { cap: cap(h).length(), armhole: target, height: h, half: w, length: L, hem: points.hemSide.x })
      title(macro, { at: P(w * 0.2, h + (L - h) * 0.35), nr, title: label, scale: 0.5 })
      return part
    },
  }
}
