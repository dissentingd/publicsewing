// A coat's over-yokes: a second yoke, front and back, that lies loose over the shoulders like a short cape. The two are
// joined at the shoulders and caught at the neck and under the front straps; the edges over the arms and across
// the body hang free, the lower one running down to a point that buttons to the coat. Unlike a storm flap
// (lib/storm-flap.mjs), they aren't sewn into the armhole: they reach past it, over the sleeve's head.
// Mark one on the back or front with the `overYoke` operation; the `overYokePiece` part cuts it.
// Store: `coat.overYoke.<which>`.
import { armhole, title } from './coat.mjs'

/**
 * On a back or front (after coatBack / coatFront). `armDepth`: how far down the armhole its outer corner lies, and
 * `pointDepth` the point's, both x the shoulder to the chest line; `least`: the corner at least at this height (mm).
 * `pointAt` (front): the point, x the way from the strap to the outer corner; the back's is at CB. `over`: how far it
 * reaches past the shoulder and armhole, `rise`: how much higher it is at the shoulder's end, to lie over the seam (mm).
 * The front's inner edge is the strap's: `inner` mm from CF.
 */
export function markOverYoke(sh, { which, armDepth, pointDepth, pointAt = 0.5, over, rise = 0, inner = 0, least = -Infinity }) {
  const { points, paths, Path, Point, store } = sh
  const back = which === 'back'
  const [tip, hps] = [points.s3ArmholeSplit, points.s3CollarSplit]
  const span = points.armhole.y - tip.y
  const y = Math.min(Math.max(tip.y + span * armDepth, least), points.armhole.y - span * 0.04)
  const arm = armhole(points, Path, paths[`${which}Armhole`]).hide()
  const at = arm.intersectsY(y)[0] ?? arm.intersectsY(y + 0.5)[0]
  const [, above] = arm.split(at)
  // The shoulder, run on past its end and raised there; the armhole's own curve, moved out to meet it
  const slope = (tip.y - hps.y) / (tip.x - hps.x)
  const end = new Point(tip.x + over, tip.y + slope * over - rise)
  const out = (q) => new Point(q.x + over, q.y + ((end.y - tip.y) * (at.y - q.y)) / (at.y - tip.y))
  const corner = out(at)
  const outer = new Path().move(corner)
  for (const op of above.ops.slice(1)) {
    if (op.type === 'curve') outer.curve(out(op.cp1), out(op.cp2), out(op.to))
    else if (op.type === 'line') outer.line(out(op.to))
  }
  const pointY = Math.max(tip.y + span * pointDepth, y + span * 0.12)
  let lower // from the inner end to the outer corner
  let neck // from the neck point to the inner end
  let point
  if (back) {
    point = new Point(0, pointY)
    lower = new Path().move(point).curve(new Point(corner.x * 0.35, y + (pointY - y) * 0.3), new Point(corner.x * 0.7, y), corner)
    neck = paths.backCollar.clone()
  } else {
    const cut = paths.neckline.reverse().intersectsX(inner)[0]
    neck = paths.neckline.reverse().split(cut)[0]
    const foot = new Point(inner, y)
    point = new Point(inner + (corner.x - inner) * pointAt, pointY)
    // Two shallow curves down to the point
    const dip = (a, b, t) => new Point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t * 0.78)
    lower = new Path().move(foot).curve(dip(foot, point, 0.4), dip(foot, point, 0.75), point).curve(dip(corner, point, 0.75), dip(corner, point, 0.4), corner)
  }
  const outline = lower.clone().join(outer).line(hps).join(neck)
  points.overPoint = point
  points.overCorner = corner
  paths.overYoke = lower.clone().addClass('mark dotted').addText('over-yoke', 'center text-sm')
  store.set(`coat.overYoke.${which}`, { outline: outline.hide(), lower, outer, foot: lower.start(), corner, end, hps: hps.clone(), top: neck.end(), point, shoulder: end.dist(hps), neck: neck.length(), over })
}

export function overYokePart({ name, after, which, nr, label }) {
  return {
    name,
    after,
    draft: ({ points, paths, Path, Point, snippets, Snippet, store, sa, macro, part }) => {
      const y = store.get(`coat.overYoke.${which}`)
      const back = which === 'back'
      for (const k of ['foot', 'corner', 'end', 'hps', 'top', 'point']) points[k] = y[k].clone()
      paths.lower = y.lower.clone().hide()
      paths.outer = y.outer.clone().hide()
      paths.seam = y.outline.clone().close().unhide().addClass('fabric')
      if (sa) {
        if (back) {
          const off = y.outline.offset(sa)
          paths.sa = new Path().move(points.foot).line(off.start()).join(off).line(points.top).addClass('fabric sa')
        } else paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      }
      // Buttoned at the point, to a button on the coat under it
      points.button = points.point.shift(90, 22)
      snippets.buttonhole = new Snippet('buttonhole', points.button)
      if (back) macro('cutonfold', { from: points.top, to: points.foot, grainline: true })
      else {
        const x = points.hps.x + (points.end.x - points.hps.x) * 0.35
        macro('grainline', { from: new Point(x, points.foot.y - 8), to: new Point(x, points.end.y + 15) })
      }
      store.cutlist.setCut([
        { cut: back ? 1 : 2, from: 'fabric', onFold: back },
        { cut: back ? 1 : 2, from: 'lining', onFold: back },
      ])
      title(macro, { at: new Point(back ? points.corner.x * 0.25 : points.foot.x + 12, (points.end.y + points.foot.y) / 2 + 10), nr, title: label, scale: 0.4 })
      return part
    },
  }
}
