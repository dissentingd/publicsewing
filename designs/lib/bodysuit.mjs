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
 * - `lap`: cloth past the gusset's seam for snaps; `lined`: cut again in lining;
 * - `short`: short legs in place of the gusset, the piece cut twice with a centre seam: { front, back (how far each reaches past
 *   the centre between the legs), crotch (waist to waist between them), seatY, inseam }. The two inseams match;
 * - `bust` { room, underY, gather }: the front `room` longer than the back over the bust, its side seam gathered between two notches.
 *   `underY` is the level under the bust, `gather` where the notches start, x the back's side from the underarm to it.
 *   The front's part above that level is kept as `suit.shelf`, for `bodysuitShelf`. Give it to both, the back's with no `room`;
 * - `skirtY`: marks the line a skirt is sewn to. Stored as `skirtLine`, a quarter of the round.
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
      if (!a.short && !(points.legFoot.y > points.legSide.y + 20)) throw new Error('bodysuit: the leg opening leaves no room above the crotch')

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
      // (short legs: the side runs on from the seat's level to the hem)
      const sideFoot = a.short ? P(a.hipW, a.short.seatY) : points.legSide
      const down = (sideFoot.y - a.waistY) / 3
      const up = (a.waistY - a.armY) / 3
      const side = new Path()
        .move(sideFoot)
        .curve(P(a.hipW - (a.hipW - a.waistW) * 0.35, sideFoot.y - down), P(a.waistW, a.waistY + down), points.waistSide)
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
      if (a.bust) bustMarks(sh, a, side, armhole, neck, which)
      if (a.skirtY) {
        const at = side.intersectsY(a.skirtY)[0]
        if (!at) throw new Error('bodysuit: the skirt line misses the side seam')
        points.skirtSide = at
        points.skirtCentre = P(0, a.skirtY)
        paths.skirtLine = new Path().move(points.skirtCentre).line(at).addClass('mark dashed')
        snippets.skirt = new Snippet('notch', at)
      }
      const stored = { side: side.length(), armhole: armhole.length(), neck: neck.length(), shoulder: points.shoulder.dist(points.neck), setIn: Math.max(0, a.fullTip - a.tipW), chest: a.chestW, waist: a.waistW, hip: a.hipW, ...(a.skirtY ? { skirtLine: points.skirtSide.x } : {}) }
      if (a.short) return shortLeg(sh, a, { which, nr, label, side, armhole, neck, stored })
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
        ...(a.skirtY ? { skirtLine: points.skirtSide.x } : {}),
      })
      title(macro, { at: P(a.waistW * 0.22, a.waistY - (a.waistY - a.armY) * 0.45), nr, title: label, scale: 0.5 })
      return part
    },
  }
}

/** The gathering notches of a front longer than its back over the bust, on both, and the front's top for a shelf lining */
function bustMarks({ points, snippets, Snippet, Path, store }, { bust }, side, armhole, neck, which) {
  const under = side.intersectsY(bust.underY)[0]
  if (!under) throw new Error('bodysuit: the level under the bust misses the side seam')
  // Measured from the underarm down, and from under the bust up, the same on both pieces
  const above = side.split(under)[1]
  const short = above.length() - (bust.room ?? 0)
  points.underBust = under
  points.gatherTop = above.reverse().shiftAlong(short * bust.gather)
  snippets.underBust = new Snippet('notch', under)
  snippets.gatherTop = new Snippet('notch', points.gatherTop)
  if (which !== 'front') return
  const down = new Path().move(points.neckCentre).line(points.neckCentre.clone())
  down.ops.pop()
  store.set('suit.shelf', {
    outline: new Path().move(new points.neck.constructor(0, bust.underY)).line(under).join(above).join(armhole).line(points.neck).join(neck),
    width: under.x,
    side: above.length(),
    gathers: above.length() - short * bust.gather,
  })
}

/** A panel with a short leg: down the centre, round between the legs, the inseam, the hem, and up the side */
function shortLeg({ points, paths, Path, Point, store, sa, macro, part }, a, { which, nr, label, side, armhole, neck, stored }) {
  const P = (x, y) => new Point(x, y)
  const s = a.short
  // From the waist down the centre and out `ext` between the legs, `d` below the waist
  const seam = (ext, d, y = 0) => {
    const h = Math.min(d * 0.45, ext * 1.6 + d * 0.12)
    return new Path().move(P(0, y)).line(P(0, y + d - h)).curve(P(0, y + d - h * 0.32), P(-ext * 0.4, y + d), P(-ext, y + d))
  }
  // As deep as makes front and back together the wearer's length, both forks on one level
  let [lo, hi] = [s.crotch * 0.1, s.crotch]
  for (let i = 0; i < 40; i++) {
    const d = (lo + hi) / 2
    if (seam(s.front, d).length() + seam(s.back, d).length() < s.crotch) lo = d
    else hi = d
  }
  const d = (lo + hi) / 2
  const ext = s[which]
  const forkY = a.waistY + d
  const hemY = Math.max(forkY, s.seatY) + s.inseam
  const taper = s.inseam * 0.12
  const centre = seam(ext, d, a.waistY)
  for (const k of ['crotchCentre', 'crotchSide', 'legFoot', 'legSide', 'lapCentre', 'lapSide']) delete points[k]
  points.waistCentre = P(0, a.waistY)
  points.fork = P(-ext, forkY)
  points.hemInner = P(-ext + taper, hemY)
  points.hemSide = P(a.hipW - taper, hemY)
  points.seatSide = P(a.hipW, s.seatY)
  const hem = new Path().move(points.hemInner).line(points.hemSide)
  const legSide = new Path().move(points.hemSide).line(points.seatSide)
  paths.seam = new Path().move(points.neckCentre).line(points.waistCentre).join(centre).line(points.hemInner).join(hem).join(legSide).join(side).join(armhole).line(points.neck).join(neck).close().addClass('fabric')
  if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
  macro('grainline', { from: P(a.hipW * 0.45, hemY - 20), to: P(a.hipW * 0.45, a.waistY + 20) })
  store.cutlist.setCut([{ cut: 2, from: 'fabric' }, ...(a.lined ? [{ cut: 2, from: 'lining' }] : [])])
  store.set(`suit.${which}`, {
    ...stored,
    side: stored.side + legSide.length(),
    centre: points.neckCentre.dist(points.waistCentre) + centre.length(),
    crotch: centre.length(),
    inseam: points.fork.dist(points.hemInner),
    thigh: a.hipW + ext,
    hem: hem.length(),
  })
  title(macro, { at: P(a.waistW * 0.22, a.waistY - (a.waistY - a.armY) * 0.45), nr, title: label, scale: 0.5 })
  return part
}

/**
 * A shelf lining behind a front with bust room (`bodysuitPanel`'s `bust`): the front's own top, down to the level under
 * the bust, on the fold, gathered into the side seam with it. Its lower edge takes an elastic round under the bust.
 */
export function bodysuitShelfPart({ name, after, nr, label, enabled = () => true }) {
  return {
    name,
    after,
    draft: ({ points, paths, Path, Point, snippets, Snippet, store, sa, macro, options, part }) => {
      if (!enabled(options)) return part.hide()
      const s = store.get('suit.shelf')
      const copy = new Path()
      for (const op of s.outline.ops) op.type === 'move' ? copy.move(op.to.clone()) : op.type === 'line' ? copy.line(op.to.clone()) : copy.curve(op.cp1.clone(), op.cp2.clone(), op.to.clone())
      points.underCentre = copy.start()
      points.neckCentre = copy.end()
      points.underSide = copy.ops[1].to
      points.underarm = copy.ops[2].to // (the side is one curve: see bodysuitPanel)
      paths.seam = copy.clone().close().addClass('fabric')
      if (sa) {
        const o = copy.offset(sa)
        paths.sa = new Path().move(points.underCentre).line(o.start()).join(o).line(points.neckCentre).addClass('fabric sa')
      }
      snippets.underBust = new Snippet('notch', points.underSide)
      macro('cutonfold', { from: points.neckCentre, to: points.underCentre, grainline: true })
      store.cutlist.setCut({ cut: 1, from: 'lining', onFold: true })
      const tall = points.underCentre.y - points.neckCentre.y
      title(macro, { at: new Point(s.width * 0.25, points.neckCentre.y + tall * 0.45), nr, title: label, scale: 0.4 })
      return part
    },
  }
}

/**
 * The gusset, on the fold at the centre: `length` from the front's seam (half as wide as `front`) to the
 * back's (`back`), its sides hollowed. `lap`: cloth past the front seam, for snaps. Cut again in lining.
 */
export function bodysuitGussetPart({ name, after, nr, label, enabled = () => true, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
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
