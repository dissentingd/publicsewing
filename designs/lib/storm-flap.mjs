// A trench coat's storm flaps: a loose layer over the shoulders, cut from the coat's own shoulder and
// armhole, sewn into those seams and hanging free below. Mark one on the coat's back or front with
// the `stormFlap` operation; the `stormFlapPiece` part cuts it. Store: `coat.stormFlap.<which>`.
import { armhole, title } from './coat.mjs'

/**
 * On a back or front (after coatBack / coatFront): the flap reaches `depth` (x shoulder to chest line)
 * down the armhole and hangs `drop` mm lower at its inner end. The back's runs to CB, on the fold; the
 * front's inner edge falls from the neck point to `inner` x its distance from CF, under the lapel.
 */
export function markStormFlap(sh, { which, depth, drop = 0, inner = 1 }) {
  const { points, paths, Path, Point, store } = sh
  const tip = points.s3ArmholeSplit
  const hps = points.s3CollarSplit
  const y = tip.y + (points.armhole.y - tip.y) * depth
  const arm = armhole(points, Path, paths[`${which}Armhole`]).hide()
  // (a level on the very joint of the armhole's two curves meets neither: look just below it)
  const at = arm.intersectsY(y)[0] ?? arm.intersectsY(y + 0.5)[0]
  const [, above] = arm.split(at)
  const foot = new Point(which === 'back' ? 0 : hps.x * inner, y + drop)
  const dx = at.x - foot.x
  const bottom = () => new Path().move(foot).curve(foot.shift(0, dx * 0.4), at.shift(180, dx * 0.3), at)
  // From the inner foot round to the neck, counter-clockwise; the back's centre and the front's inner
  // edge are left to close it
  let outline = bottom().join(above).line(hps)
  if (which === 'back') outline = outline.join(paths.backCollar)
  points.stormFoot = foot
  points.stormArm = at
  paths.stormFlap = which === 'back' ? bottom() : new Path().move(hps).line(foot).join(bottom())
  paths.stormFlap.addClass('mark dotted').addText('storm flap', 'center text-sm')
  store.set(`coat.stormFlap.${which}`, {
    outline,
    foot,
    arm: at,
    shoulder: hps.dist(tip),
    armhole: above.length(),
    tip: tip.clone(),
    neck: hps.clone(),
    top: which === 'back' ? points.cbNeck.clone() : hps.clone(),
  })
}

/** The flap itself, in fabric and lining: the back's on the fold, the front's once, for the side that laps over */
export function stormFlapPart({ name, after, which, nr, label, enabled = () => true }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const f = store.get(`coat.stormFlap.${which}`)
      const back = which === 'back'
      for (const k of ['foot', 'arm', 'tip', 'neck', 'top']) points[k] = f[k].clone()
      const outline = f.outline.clone()
      paths.seam = outline.clone().close().unhide().addClass('fabric')
      if (sa) {
        if (back) {
          const off = outline.offset(sa)
          paths.sa = new Path().move(points.foot).line(off.start()).join(off).line(points.top).addClass('fabric sa')
        } else paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      }
      const mid = new Point((points.foot.x + points.arm.x) / 2, (points.tip.y + points.arm.y) / 2)
      if (back) macro('cutonfold', { from: points.top, to: points.foot, grainline: true })
      else {
        // Buttoned at the inner corner, to a button on the coat under it
        points.button = points.foot.shiftFractionTowards(points.arm, 0.14).shift(90, points.neck.dist(points.foot) * 0.09)
        snippets.buttonhole = new Snippet('buttonhole', points.button)
        macro('grainline', { from: new Point(mid.x, points.arm.y - 10), to: new Point(mid.x, points.tip.y + 15) })
      }
      store.cutlist.setCut([
        { cut: 1, from: 'fabric', onFold: back },
        { cut: 1, from: 'lining', onFold: back },
      ])
      title(macro, { at: new Point(back ? points.arm.x * 0.3 : mid.x, mid.y), nr, title: label, scale: 0.4 })
      return part
    },
  }
}
