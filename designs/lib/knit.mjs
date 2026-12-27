// Operations for knit garments on FreeSewing's Bibi block (blocks/bibi.mjs).
import { title } from './coat.mjs'

/**
 * A piece taken from a FreeSewing block as it is: drop the block's logo and print our title
 * (brand PublicSewing) where the block put its own, or mid-piece. `nr`, `title` as the title macro
 */
export function brandPart(sh, { nr, title: name }) {
  const { points, paths, snippets, store, macro, Point } = sh
  delete snippets.logo
  // Bibi marks its body pieces' fold but never says how many to cut
  const cut = store.get(['cutlist', sh.part.name], {})
  if (cut.cutOnFold && !cut.materials) store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
  // Its sleeve adds a cut to an inherited one, and its cuff keeps the sleeve's: say each once
  if (name === 'sleeve') store.cutlist.setCut({ cut: 2, from: 'fabric' })
  if (name === 'cuff') store.cutlist.setCut({ cut: 2, from: 'ribbing' })
  // Bibi's bands and bindings are drawn on end: the ribs run across them, so they stretch round the wearer.
  // (Its sleeve is made from its cuff and still has the cuff's points: its own arrow, down the arm, is right)
  if (name !== 'sleeve' && points.topFold && points.bottomFold) {
    const y = points.bottomLeft.y * 0.15
    macro('grainline', { from: new Point(points.topRight.x * 0.1, y), to: new Point(points.topRight.x * 0.9, y) })
  }
  let at = points.title
  if (!at) {
    const box = Object.values(paths).find((p) => !p.hidden)?.bbox()
    at = box ? new Point((box.topLeft.x + box.bottomRight.x) / 2, (box.topLeft.y + box.bottomRight.y) / 2) : new Point(0, 0)
  }
  title(macro, { at, nr, title: name })
}

/**
 * A box placket down centre front (a henley's or a polo's), on a front cut on the fold at x = 0
 * with its neck at `cfNeck`: marks the box to cut out (half of it on the half front), notches its
 * foot, and stores `knit.placket` { length, width, top, bottom } for the placket piece type.
 * `length` from the neck down, `width` finished (the whole box)
 */
export function draftPlacketBox(sh, { length, width }) {
  const { points, paths, snippets, store, Point, Path } = sh
  const top = points.cfNeck.y
  const bottom = top + length
  if (!(length > width) || !(bottom < points.cfHem.y - width)) throw new Error(`placket ${length.toFixed(0)} mm doesn't fit the front`)
  points.placketTop = new Point(width / 2, top)
  points.placketFoot = new Point(width / 2, bottom)
  points.placketCf = new Point(0, bottom)
  // Cut along the box's side and across its foot (on the fold, the box is half its width)
  paths.placket = new Path().move(points.placketTop).line(points.placketFoot).line(points.placketCf).addClass('mark dashed')
  snippets.placketFoot = new sh.Snippet('notch', points.placketFoot)
  store.set('knit.placket', { length, width, top, bottom })
}

/** An open front's allowance: round the whole piece, the neck and centre front too, which Bibi leaves without */
function openFrontAllowance({ paths, store, sa, options, Path }) {
  if (sa) {
    // As Bibi's own allowance (deep at a plain hem), then on round the neck and down centre front
    const sides = paths.sideSeam1 ? [paths.sideSeam1, paths.sideSeam2] : [paths.sideSeam]
    let p = new Path().move(paths.hem.start()).join(paths.hem.offset(sa * (options.useWaistRibbing ? 1 : 3)))
    for (const s of sides) p = p.join(s.offset(sa))
    p = p
      .join(paths.armhole.offset(sa * (store.get('separateSleeves') ? 1 : 0)))
      .join(paths.shoulder.offset(sa))
      .join(paths.frontNeck.offset(sa))
      .join(paths.centerLine.offset(sa))
      .close()
    paths.sa = p.attr('class', 'fabric sa')
  }
}

/**
 * Allowance at the neck of a Bibi back or front cut on the fold (`which`), for a collar sewn to it. Bibi
 * wraps a binding round its neck edge, so leaves it none
 */
export function draftNeckAllowance({ points, paths, store, sa, options, Path }, { which }) {
  delete paths.neckBinding
  if (!sa) return
  const [neck, foot, top] = which === 'back' ? [paths.backNeck, points.cbHem, points.cbNeck] : [paths.frontNeck, points.cfHem, points.cfNeck]
  const sides = paths.sideSeam1 ? [paths.sideSeam1, paths.sideSeam2] : [paths.sideSeam]
  let p = new Path().move(foot).join(paths.hem.offset(sa * (options.useWaistRibbing ? 1 : 3)))
  for (const s of sides) p = p.join(s.offset(sa))
  paths.sa = p
    .join(paths.armhole.offset(sa * (store.get('separateSleeves') ? 1 : 0)))
    .join(paths.shoulder.offset(sa))
    .join(neck.offset(sa))
    .line(top)
    .attr('class', 'fabric sa')
}

/**
 * A Bibi pullover's neck, made to pass over the `head`: when the neckline, back and front, would have to
 * stretch by more than `stretch` (0-1), the front is deepened at the centre until it doesn't, never
 * past 0.7 of the way from there to the underarm. For a round front on the fold, before `neckAllowance`
 */
export function draftNeckOverHead(sh, { head, stretch }) {
  const { points, paths, macro, store, Path, Point } = sh
  const back = store.get('neckSizeBack')
  const [N, old] = [points.neck, points.cfNeck.y]
  const at = (y) => {
    const k = (y - N.y) / (old - N.y)
    const map = (p) => new Point(p.x, N.y + (p.y - N.y) * k)
    const out = new Path()
    for (const op of paths.frontNeck.ops) {
      if (op.type === 'move') out.move(map(op.to))
      else if (op.type === 'line') out.line(map(op.to))
      else if (op.type === 'curve') out.curve(map(op.cp1), map(op.cp2), map(op.to))
    }
    return out
  }
  const need = head / (1 + stretch) / 2 - back
  if (paths.frontNeck.length() >= need) return
  let [lo, hi] = [old, old + (points.armhole.y - old) * 0.7]
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (at(mid).length() < need) lo = mid
    else hi = mid
  }
  points.cfNeck = new Point(points.cfNeck.x, hi)
  paths.frontNeck = at(hi).addClass('fabric')
  if (paths.centerLine) paths.centerLine = new Path().move(points.cfNeck).line(points.cfHem).addClass('fabric')
  macro('rmcutonfold')
  macro('cutonfold', { from: points.cfNeck, to: points.cfHem, grainline: true })
  store.set('neckSizeFront', paths.frontNeck.length())
}

/**
 * An open front (a cardigan's), on Bibi's front cut on the fold at x = 0: a straight V neck from the
 * neck point down to centre front `depth` below it, centre front a cut edge, cut 2. Rebuilds the
 * seam allowance round the whole piece (Bibi leaves the neck and the fold without), and stores
 * `knit.front` { edge: centre front from the V to the hem, neck: the V's length, vY }. Sets
 * `neckSizeFront` to the V's length, as Bibi sets it to its neckline's
 */
export function draftOpenFront(sh, { depth }) {
  const { points, paths, macro, store, Path, Point } = sh
  const vY = points.neck.y + depth
  if (!(vY > points.neck.y + 20 && vY < points.cfHem.y - 50)) throw new Error(`V neck ${depth.toFixed(0)} mm deep doesn't fit the front`)
  points.vBottom = new Point(0, vY)
  paths.frontNeck = new Path().move(points.neck).line(points.vBottom).addClass('fabric')
  paths.centerLine = new Path().move(points.vBottom).line(points.cfHem).addClass('fabric')
  delete paths.neckBinding
  macro('rmcutonfold')
  const gx = Math.min(points.neck.x, points.armhole.x / 3)
  macro('grainline', { from: new Point(gx, points.cfHem.y - 30), to: new Point(gx, vY + 30) })
  store.cutlist.setCut({ cut: 2, from: 'fabric' })
  openFrontAllowance(sh)
  store.set('neckSizeFront', paths.frontNeck.length())
  store.set('knit.front', { edge: paths.centerLine.length(), neck: paths.frontNeck.length(), vY })
}

/**
 * A front opened down centre front for a separating zip (a track jacket's), on Bibi's front cut on the
 * fold at x = 0, its round neck kept: each front's edge is `gap` in from the centre (half the zip's
 * showing width), cut 2. A facing `facing` wide down the front, its inner edge curving to the shoulder,
 * goes to the store as `knit.zipFacing`, for the `zipFacing` piece type. Stores `knit.front`
 * { edge, neck, gap }, and sets `neckSizeFront` to the trimmed neckline's length
 */
export function draftZipFront(sh, { gap, facing }) {
  const { points, paths, macro, store, Path, Point } = sh
  const top = paths.frontNeck.intersectsX(gap)[0]
  const foot = paths.hem.intersectsX(gap)[0] ?? new Point(gap, points.cfHem.y)
  if (!top) throw new Error('zip front: the neckline does not reach the zip')
  points.zipTop = top
  points.zipFoot = foot
  // frontNeck runs neck point -> centre front; hem centre front -> side
  paths.frontNeck = paths.frontNeck.split(top)[0].addClass('fabric')
  const hem = paths.hem.split(foot)
  paths.hem = hem[hem.length - 1].addClass('fabric')
  paths.centerLine = new Path().move(top).line(foot).addClass('fabric')
  delete paths.neckBinding
  macro('rmcutonfold')
  const gx = Math.max(gap + 15, Math.min(points.neck.x, points.armhole.x / 3))
  macro('grainline', { from: new Point(gx, foot.y - 30), to: new Point(gx, points.cfNeck.y + 40) })
  store.cutlist.setCut({ cut: 2, from: 'fabric' })
  openFrontAllowance(sh)
  const neck = paths.frontNeck.length()
  const edge = paths.centerLine.length()
  store.set('neckSizeFront', neck)
  store.set('knit.front', { edge, neck, gap })
  // The facing: down centre front, along the hem, up its inner edge to the shoulder, round the neck
  const x = gap + facing
  const hemAt = paths.hem.intersectsX(x)[0] ?? new Point(x, foot.y)
  const s = points.neck.shiftTowards(points.shoulder, Math.min(facing * 0.6, points.neck.dist(points.shoulder) * 0.5))
  const turn = new Point(x, points.cfNeck.y + (foot.y - points.cfNeck.y) * 0.3)
  const inner = new Path().move(hemAt).line(turn).curve(turn.shift(90, turn.dy(s) * -0.5), s.shift(-90, Math.abs(turn.dy(s)) * 0.35), s)
  store.set('knit.zipFacing', {
    outline: new Path().move(top).line(foot).line(hemAt).join(inner).line(points.neck).join(paths.frontNeck),
    top: top.clone(),
    foot: foot.clone(),
    hem: hemAt.clone(),
    neck: points.neck.clone(),
    shoulder: s.clone(),
    edge,
    neckLength: neck,
  })
  if (paths.waist) paths.waist = new Path().move(new Point(gap, points.waist.y)).line(points.waist).attr('class', 'help')
  paths.facingLine = inner.clone().addClass('help dotted')
}

/** The zip front's facing, one for each front */
export const zipFacingPart = ({ name, after, nr, label }) => ({
  name,
  after,
  draft: ({ points, paths, Point, store, sa, macro, part }) => {
    const f = store.get('knit.zipFacing')
    for (const k of ['top', 'foot', 'hem', 'neck', 'shoulder']) points[k] = f[k].clone()
    paths.seam = f.outline.clone().close().unhide().attr('class', 'fabric', true)
    if (sa) paths.sa = paths.seam.offset(sa).attr('class', 'fabric sa', true)
    const x = (points.foot.x + points.hem.x) / 2
    macro('grainline', { from: new Point(x, points.foot.y - 20), to: new Point(x, points.top.y + 60) })
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
    title(macro, { at: new Point(points.foot.x + 8, points.top.y + (points.foot.y - points.top.y) * 0.6), nr, title: label, scale: 0.3, rotation: 90 })
    return part
  },
})
