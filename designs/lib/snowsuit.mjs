// A baby's snowsuit in woven or fleece cloth, no block: each front and each back is one piece from the shoulder to the
// ankle, cut wide to go over clothes and a nappy. The fronts meet at a zip that runs from the neck down the middle,
// through the crotch and a little way up the back, so that the suit opens right out. Loose sleeves sit in a
// dropped armhole; wrists and ankles are gathered into rib cuffs; a hood or a rib collar finishes the neck.
// Store: `coat.front`, `coat.back` { neck, ... } (for lib/hood.mjs), `suit.snow.<side>`, `suit.snow.sleeve`.
import { title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'

/**
 * A front or back, cut 2 and again in lining. `args(sh)`, in mm from the neck point down:
 * - `wide`: a quarter of the round; `waist`, `crotch`, `hem`: levels; `under`: the underarm's;
 * - `neckW`, `neckFront`, `neckBack`: the neck's half width, and its depth at the centre; `tip`: the shoulder's end, from
 *   the centre, and `slope`, how far it falls per mm;
 * - `forkFront`, `forkBack`: how far each runs past the centre at the crotch; `hemWide`: the front's half of a leg's hem;
 * - `sit`: extra length down the centre back, opened from nothing at the side seam's waist;
 * - `gap`: half the zip's showing width, cut away from each front; `zipBack`: the zip's length up the back;
 * - `lined`: cut again in lining.
 */
export const snowsuitBodyPart = ({ name, after, side, nr, label, args }) => ({
  name,
  after,
  draft: (sh) => {
    const { points: p, paths, Path, Point, store, sa, macro, part, snippets, Snippet } = sh
    const a = args(sh)
    const P = (x, y) => new Point(x, y)
    const front = side === 'front'
    // The back above the waist turns about the side seam there, so that its middle is longer
    const turn = front ? 0 : Math.asin(Math.min(0.3, a.sit / a.wide))
    const up = (x, y) => {
      const [dx, dy] = [x - a.wide, y - a.waist]
      return P(a.wide + dx * Math.cos(turn) - dy * Math.sin(turn), a.waist + dx * Math.sin(turn) + dy * Math.cos(turn))
    }
    const x0 = front ? a.gap : 0
    const drop = front ? a.neckFront : a.neckBack
    p.neckCentre = up(x0, drop)
    p.neckPoint = up(a.neckW, 0)
    p.shoulder = up(a.tip, (a.tip - a.neckW) * a.slope)
    p.underarm = up(a.wide, a.under)
    p.sideWaist = P(a.wide, a.waist)
    const neck = new Path().move(p.neckCentre).curve(up(x0 + (a.neckW - x0) * 0.55, drop), up(a.neckW * 0.98, drop * 0.5), p.neckPoint)
    const tipY = (a.tip - a.neckW) * a.slope
    const armhole = new Path().move(p.shoulder).curve(up(a.tip - (a.wide - a.tip) * 0.12, tipY + (a.under - tipY) * 0.5), up(a.tip + (a.wide - a.tip) * 0.25, a.under), p.underarm)

    // The legs: both hems level, the back's wider by what makes the inner legs alike
    const outer = a.wide * 0.94
    p.hemOut = P(outer, a.hem)
    p.hemIn = P(outer - a.hemWide, a.hem)
    const fork = front ? a.forkFront : a.forkBack
    p.fork = P(-fork, a.crotch)
    if (!front) {
      const inner = Math.hypot(p.hemIn.x + a.forkFront, a.hem - a.crotch)
      p.fork.y += Math.min(a.wide * 0.04, (a.hem - a.crotch) * 0.15)
      p.hemIn.x = -fork + Math.sqrt(inner ** 2 - (a.hem - p.fork.y) ** 2)
    }
    const deep = a.crotch - a.waist
    const rise = a.waist + deep * (front ? 0.5 : 0.42)
    p.centreTurn = P(x0, rise)
    const crotch = new Path().move(p.centreTurn).curve(P(x0, rise + (a.crotch - rise) * 0.72), P(-fork * 0.35, p.fork.y - (front ? 1 : 3)), p.fork)
    p.centreWaist = up(x0, a.waist)
    const centre = front
      ? new Path().move(p.neckCentre).line(p.centreTurn)
      : new Path().move(p.neckCentre).line(p.centreWaist).curve(P(p.centreWaist.x - 0.5, p.centreWaist.y + (rise - p.centreWaist.y) * 0.35), P(0, a.waist + (rise - a.waist) * 0.7), p.centreTurn)
    const sideDown = new Path().move(p.sideWaist).curve(P(a.wide, a.waist + deep * 0.6), P(outer + (a.wide - outer) * 0.4, a.crotch), p.hemOut)

    paths.neckEdge = neck.clone().hide()
    paths.armhole = armhole.clone().hide()
    paths.centreSeam = centre.clone().join(crotch).hide()
    paths.sideSeam = new Path().move(p.underarm).line(p.sideWaist).join(sideDown).hide()
    paths.innerLeg = new Path().move(p.fork).line(p.hemIn).hide()
    paths.seam = paths.centreSeam.clone().line(p.hemIn).line(p.hemOut).join(sideDown.reverse()).line(p.underarm).join(armhole.reverse()).line(p.neckPoint).join(neck.reverse()).close().unhide().addClass('fabric')
    if (sa) paths.sa = trimmedOffset(paths.seam, sa, true).close().addClass('fabric sa')
    snippets.sideWaist = new Snippet('notch', p.sideWaist)
    // Where the zip ends, up the back's crotch seam
    if (!front) {
      p.zipEnd = paths.centreSeam.reverse().shiftAlong(a.zipBack)
      snippets.zipEnd = new Snippet('bnotch', p.zipEnd)
    }
    paths.waistLine = new Path().move(p.centreWaist).line(p.sideWaist).addClass('help dashed')
    store.cutlist.setCut([{ cut: 2, from: 'fabric' }, ...(a.lined ? [{ cut: 2, from: 'lining' }] : [])])
    const seam = paths.centreSeam.length()
    store.set(`coat.${side}`, { neck: neck.length(), shoulder: p.neckPoint.dist(p.shoulder) })
    if (front) store.set('suit.snowEdge', paths.centreSeam.clone())
    store.set(['suit', 'snow', side], { armhole: armhole.length(), side: paths.sideSeam.length(), centre: seam, inner: paths.innerLeg.length(), hem: p.hemIn.dist(p.hemOut), straight: p.centreTurn.y - p.neckCentre.y, zip: front ? seam : a.zipBack })
    const gx = a.wide * 0.55
    macro('grainline', { from: P(gx, a.hem - 20), to: P(gx, a.under + 25) })
    title(macro, { at: P(a.wide * 0.6, a.waist + deep * 0.4), nr, title: label, scale: 0.5 })
    return part
  },
})

/**
 * Its sleeve, on the fold down the middle, alike front and back, cut 2 and again in lining: half `upper` wide under a
 * low cap as long as the armhole, `length` from the shoulder, `lower` half wide at the cuff.
 */
export const snowsuitSleevePart = ({ name, after, nr, label, args }) => ({
  name,
  after,
  draft: (sh) => {
    const { points: p, paths, Path, Point, store, sa, macro, part } = sh
    const a = args(sh)
    const P = (x, y) => new Point(x, y)
    const target = store.get('suit.snow').front.armhole
    const w = Math.min(a.upper, target * 0.94) // (a cap needs some height)
    const cap = (h) => new Path().move(P(0, 0)).curve(P(w * 0.38, 0), P(w * 0.66, h * 0.92), P(w, h))
    let [lo, hi] = [0, target]
    for (let i = 0; i < 40; i++) {
      const h = (lo + hi) / 2
      if (cap(h).length() < target) lo = h
      else hi = h
    }
    const h = (lo + hi) / 2
    const L = Math.max(a.length, h + 25)
    p.capTop = P(0, 0)
    p.underarm = P(w, h)
    p.hemCentre = P(0, L)
    p.hemSide = P(Math.min(a.lower, w), L)
    paths.cap = cap(h).hide()
    const round = new Path().move(p.hemCentre).line(p.hemSide).line(p.underarm).join(cap(h).reverse())
    paths.seam = round.clone().close().addClass('fabric')
    if (sa) {
      const off = round.offset(sa)
      paths.sa = new Path().move(p.hemCentre).line(off.start()).join(off).line(p.capTop).addClass('fabric sa')
    }
    macro('cutonfold', { from: p.capTop, to: p.hemCentre, grainline: true })
    store.cutlist.setCut([{ cut: 2, from: 'fabric', onFold: true }, ...(a.lined ? [{ cut: 2, from: 'lining', onFold: true }] : [])])
    store.set(['suit', 'snow', 'sleeve'], { cap: cap(h).length(), hem: 2 * p.hemSide.x, half: w, height: h, length: L })
    title(macro, { at: P(w * 0.35, h + (L - h) * 0.35), nr, title: label, scale: 0.45 })
    return part
  },
})

/** An unlined suit's zip facing: a strip `width` wide along a front's whole edge, neck to crotch, inside. Cut 2 */
export const snowsuitZipFacingPart = ({ name, after, nr, label, enabled = () => true, args }) => ({
  name,
  after,
  draft: (sh) => {
    const { points: p, paths, Path, Point, store, sa, macro, options, part } = sh
    if (!enabled(options)) return part.hide()
    const { width } = args(sh)
    const own = (q) => new Point(q.x, q.y)
    const edge = new Path()
    for (const op of store.get('suit.snowEdge').ops) {
      if (op.type === 'move') edge.move(own(op.to))
      else if (op.type === 'line') edge.line(own(op.to))
      else if (op.type === 'curve') edge.curve(own(op.cp1), own(op.cp2), own(op.to))
    }
    // Into the front, which lies to the right of its edge
    let inner = edge.offset(width)
    if (inner.start().x < edge.start().x) inner = edge.offset(-width)
    Object.assign(p, { neckEdge: edge.start(), crotchEdge: edge.end(), neckInner: inner.start(), crotchInner: inner.end() })
    paths.edge = edge.clone().hide()
    paths.seam = edge.clone().line(inner.end()).join(inner.reverse()).close().addClass('fabric')
    if (sa) paths.sa = trimmedOffset(paths.seam, sa, true).close().addClass('fabric sa')
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
    const x = p.neckEdge.x + width * 0.75
    macro('grainline', { from: new Point(x, p.neckEdge.y + edge.length() * 0.5), to: new Point(x, p.neckEdge.y + 15) })
    title(macro, { at: new Point(p.neckEdge.x + width * 0.4, p.neckEdge.y + edge.length() * 0.45), nr, title: label, scale: 0.25, rotation: 90 })
    return part
  },
})
