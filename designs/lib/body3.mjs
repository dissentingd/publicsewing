// A three-piece coat body (Simons, Diagram XIV, the military blouse): back, side body and
// forepart. Two seams replace the side seam: one from the back armhole, one from the front
// armhole, each taking in the waist and letting out over the seat. Each seam's two edges
// mirror each other about a vertical line, so they are the same length by construction.
// Built on Bent (Brian with a two-piece sleeve). Reads the options waistEase, seatEase,
// backShare (the back seam's share of the waist suppression) and lengthBelowWaist.
// Store: `blouse.back`, `blouse.front`, `blouse.sideBody`, `blouse.welts`, `blouse.insideWelts`.
import { openingSlope, pocketGrain, stripGrain } from './grain.mjs'
import { hidePresets } from '@freesewing/core'
import { cleanup, armhole, title, placeButtons, draftNotchLapel, frontLiningPart, backLiningPart, BRAND } from './coat.mjs'
import { storeArmhole } from './two-part-sleeve.mjs'
import { SIDE, armholeChange, eased, liningLine, liningRaise, sleeveRaise } from './lining-ease.mjs'

/** Hem and the body's half widths (mm) at chest, waist and seat */
function bodyTargets({ points, measurements, options }) {
  const S = points.armhole.x // quarter chest with ease: back and front both reach here
  const waistHalf = (measurements.waist * (1 + options.waistEase)) / 2
  const seatHalf = (measurements.seat * (1 + options.seatEase)) / 2
  const Dw = Math.max(0, 2 * S - waistHalf) // taken in at the waist, per half body
  const Ds = 2 * S - seatHalf // negative: let out over the seat
  return { S, Dw, Ds }
}

/**
 * One seam's two edges, as Paths from its start on the armhole down to the hem. `x0` is the
 * seam's line, dw/ds what it takes in at the waist and seat (split evenly either side), `flare` how
 * far each edge goes out past the seat line's width at the hem.
 */
function seamEdges({ Path, Point }, start, x0, dw, ds, waistY, seatY, hemY, flare = 0) {
  const edge = (sign) => {
    const w = new Point(x0 + (sign * dw) / 2, waistY)
    const s = new Point(x0 + (sign * ds) / 2, seatY)
    const h = new Point(x0 + (sign * ds) / 2 - sign * flare, hemY)
    const a = (waistY - start.y) / 3
    const b = (seatY - waistY) / 3
    // A body cut off above the seat line, for a skirt (`body3SkirtPart`): straight on from the waist
    if (hemY <= seatY) return new Path().move(start).curve(start.shift(-90, a), w.shift(90, a), w).line(new Point(w.x, hemY))
    return new Path()
      .move(start)
      .curve(start.shift(-90, a), w.shift(90, a), w)
      .curve(w.shift(-90, b), s.shift(90, b), s)
      .line(h)
  }
  return { left: edge(-1), right: edge(1) }
}

/** A copy of `path` (from another part) with every point mapped through f */
function mapPath(path, Path, f = (p) => p.clone()) {
  let out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out = out.move(f(op.to))
    else if (op.type === 'line') out = out.line(f(op.to))
    else if (op.type === 'curve') out = out.curve(f(op.cp1), f(op.cp2), f(op.to))
    else if (op.type === 'close') out = out.close()
  }
  return out
}

/** Mirror a path about the vertical line x */
const flipPathX = (path, x, Path) => mapPath(path, Path, (p) => p.flipX(p.shift(0, x - p.x)))

/** Lines shared by back and front: waist, seat and hem heights */
function levels({ points, Point, measurements, options }, c) {
  const waistY = points[`${c}Waist`].y
  points[`${c}Seat`] = new Point(0, waistY + measurements.waistToSeat)
  points[`${c}Hem`] = new Point(0, waistY + measurements.waistToSeat * options.lengthBelowWaist)
  return { waistY, seatY: points[`${c}Seat`].y, hemY: points[`${c}Hem`].y }
}

/**
 * The back panel, on the fold. Its seam leaves the armhole `seamAt` of the way up. `vent`:
 * { length, width }, a back vent from the hem `length` up, lapping `width` past CB, its top cut
 * at 45 degrees; the back is then cut in pairs with a CB seam. `flare` (mm): each seam edge out
 * this much past the seat line's width at the hem (as on the front).
 */
export function draftBody3Back(sh, { seamAt = 0.3, vent, nr = 2, flare = 0 } = {}) {
  const { points, paths, Path, Point, options, store, sa, macro, snippets, Snippet, part } = sh
  cleanup(sh, ['backArmhole', 'backCollar'])
  const { waistY, seatY, hemY } = levels(sh, 'cb')
  const { S, Dw, Ds } = bodyTargets(sh)
  paths.armholeFull = armhole(points, Path, paths.backArmhole).hide()
  points.seamStart = paths.armholeFull.shiftAlong(paths.armholeFull.length() * seamAt)
  const [lowerArm, upperArm] = paths.armholeFull.split(points.seamStart)
  const k = options.backShare
  const { left, right } = seamEdges(sh, points.seamStart, points.seamStart.x, Dw * k, Ds * k, waistY, seatY, hemY, flare)
  store.set('blouse.back', { right, lowerArm, S, hemY, levels: { under: points.armhole.y, pitch: points.armholePitch.y, foot: points.waist.y }, seam: left.length(), ...(hemY <= seatY ? { bottom: left.end().x } : {}) })
  points.seamHem = left.end()
  // CB: the fold, or a seam with a vent at the hem
  let cb = null
  let hemStart = points.cbHem
  if (vent) {
    points.ventTop = new Point(0, points.cbHem.y - vent.length)
    points.ventCorner = new Point(-vent.width, points.ventTop.y + vent.width)
    points.ventHem = new Point(-vent.width, points.cbHem.y)
    hemStart = points.ventHem
    cb = new Path().move(points.cbNeck).line(points.ventTop).line(points.ventCorner).line(points.ventHem)
    store.set('coat.vent', { length: vent.length, width: vent.width, top: points.ventTop.y })
  }
  const hem = new Path().move(hemStart).line(points.seamHem)
  const rest = new Path().move(points.seamHem).join(left.reverse()).join(upperArm).line(points.s3CollarSplit).join(paths.backCollar)
  const outline = cb ? hem.join(rest).join(cb) : hem.join(rest)
  paths.seam = outline.clone().close().addClass('fabric')
  if (sa) {
    const h = hem.offset(sa * (hemY <= seatY ? 1 : 3)) // a seam, above the seat line
    const r = rest.offset(sa)
    if (cb) {
      const c = cb.offset(sa)
      paths.sa = h.line(r.start()).join(r).line(c.start()).join(c).close().addClass('fabric sa')
    } else {
      paths.sa = new Path().move(points.cbHem).line(h.start()).join(h).line(r.start()).join(r).line(points.cbNeck).addClass('fabric sa')
    }
  }
  store.set('coat.back', {
    shoulder: points.s3CollarSplit.dist(points.s3ArmholeSplit),
    neck: paths.backCollar.length(),
  })
  if (vent) {
    const gx = points.seamStart.x * 0.3
    macro('grainline', { from: new Point(gx, points.cbHem.y - 40), to: new Point(gx, points.cbNeck.y + 60) })
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
  } else {
    macro('cutonfold', { from: points.cbNeck, to: points.cbHem, grainline: true })
    store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
  }
  title(macro, { at: new Point(points.seamStart.x * 0.45, points.armhole.y), nr, title: 'back' })
  snippets.seamStart = new Snippet('bnotch', points.seamStart)
  snippets.armhole = new Snippet('bnotch', storeArmhole(store, 'back', paths.armholeFull))
  snippets.waist = new Snippet('notch', left.intersectsY(waistY)[0] || points.seamStart)
  // The sleeves' titles (FreeSewing's sleeve parts read them from here)
  store.set('library.topsleeve.title', { nr: 4, brand: BRAND })
  store.set('library.undersleeve.title', { nr: 5, brand: BRAND })
  return part
}

/**
 * The forepart: its seam leaves the armhole `seamAt` of the way up; a straight button stand
 * `ext` past CF; a hem dropping `drop` toward the front edge; `facing` wide facings.
 * `buttons`: { count, top, bottom } on CF. `welts`: slanted welt pocket openings,
 * { <id>: { x, y, len, rise, bag, mark } }, each kept `clear` of the seam (shortened if
 * need be); the welt is `welt` x len wide, the bag `bag` x len deep; drawn when `mark`.
 * `r`: the front corner rounded to this radius (0: square). `lapel`: a notched lapel
 * ({ breakY, rollOut, gorgeAt, width }, as `draftNotchLapel` takes) instead of the round neck.
 * `toShoulder`: the facing runs round the neck to the shoulder (for a lining), not to the neckline.
 * `buttons.rows` (default on CF): double-breasted, each row's x.
 * `cutaway`: { top, by } the front edge straight down to height `top`, then sloping `by` in toward
 * the side at the hem (a dinner jacket's open front below its button); the corner rounds on that slope.
 */
export function draftBody3Front(sh, { seamAt = 0.12, ext, drop, facing, buttons, welts = {}, clear = 0, welt = 0.2, nr = 1, r = 0, lapel, toShoulder = false, flare = 0, cutaway }) {
  const { points, paths, Path, Point, options, store, sa, macro, snippets, Snippet, part } = sh
  cleanup(sh, ['frontArmhole', 'frontCollar'])
  const { waistY, seatY, hemY } = levels(sh, 'cf')
  const { S, Dw, Ds } = bodyTargets(sh)
  paths.armholeFull = armhole(points, Path, paths.frontArmhole).hide()
  points.seamStart = paths.armholeFull.shiftAlong(paths.armholeFull.length() * seamAt)
  const [lowerArm, upperArm] = paths.armholeFull.split(points.seamStart)
  const k = 1 - options.backShare
  const { left, right } = seamEdges(sh, points.seamStart, points.seamStart.x, Dw * k, Ds * k, waistY, seatY, hemY, flare)
  store.set('blouse.front', { right, lowerArm, seam: left.length() })
  points.seamHem = left.end()
  store.set('coat.frontEdge', { ext, facing, r, drop, ...(toShoulder ? { toShoulder } : {}) })
  points.edgeNeck = new Point(-ext, points.cfNeck.y)
  // A cutaway: the edge runs straight down to `cutaway.top`, then slopes `cutaway.by` in to the hem
  const cut = cutaway && cutaway.by > 0 ? cutaway : null
  if (cut) points.cutawayTop = new Point(-ext, Math.min(cut.top, hemY + drop - 1))
  points.edgeHem = new Point(-ext + (cut ? cut.by : 0), hemY + drop)
  points.cornerTop = points.edgeHem
  const edgeStart = () => {
    const p = new Path().move(points.edgeNeck)
    return cut ? p.line(points.cutawayTop) : p
  }
  paths.edge = edgeStart().line(points.edgeHem).hide()
  let hemStart = points.edgeHem
  if (r > 0) {
    const from = cut ? points.cutawayTop : points.edgeNeck
    points.cornerTop = points.edgeHem.shiftTowards(from, Math.min(r, points.edgeHem.dist(from) * 0.9))
    points.cornerEnd = points.edgeHem.shift(0, r)
    paths.edge = edgeStart()
      .line(points.cornerTop)
      .curve(points.cornerTop.shiftFractionTowards(points.edgeHem, 0.55), points.cornerEnd.shiftFractionTowards(points.edgeHem, 0.55), points.cornerEnd)
      .hide()
    hemStart = points.cornerEnd
  }
  const d = hemStart.dx(points.seamHem)
  paths.hemBase = new Path()
    .move(hemStart)
    .curve(hemStart.shift(0, d * 0.4), points.seamHem.shift(180, d * 0.4), points.seamHem)
    .hide()
  const outline = paths.edge
    .join(paths.hemBase)
    .join(left.reverse())
    .join(upperArm)
    .line(points.s3CollarSplit)
    .join(paths.frontCollar)
    .line(points.edgeNeck)
  paths.seam = outline.clone().close().unhide().addClass('fabric')
  if (sa) {
    const e = paths.edge.offset(sa)
    const hem = paths.hemBase.offset(sa * (hemY <= seatY ? 1 : 3))
    const rest = outline.split(points.seamHem)[1].offset(sa)
    paths.sa = e.line(hem.start()).join(hem).line(rest.start()).join(rest).line(e.start()).addClass('fabric sa')
  }
  paths.cf = new Path().move(points.cfNeck).line(points.cfHem).addClass('help dashed')
  // For the facing: the neckline from the front edge to the shoulder
  paths.neckline = new Path().move(points.edgeNeck).line(points.cfNeck).join(paths.frontCollar.reverse()).hide()
  placeButtons(sh, { rows: [0], ...buttons })

  // Welt pockets, clear of the seam
  const foreEdgeAt = (y) => (left.intersectsY(y)[0] || points.seamHem).x
  const geometry = {}
  for (const [id, w] of Object.entries(welts)) {
    const p = { x: w.x, y: w.y, len: w.len, rise: w.rise }
    const max = foreEdgeAt(p.y) - clear
    if (p.x + p.len > max) p.len = max - p.x
    p.welt = p.len * welt // finished welt width
    p.bag = p.len * w.bag // pocket bag depth
    geometry[id] = p
  }
  store.set('blouse.welts', geometry)
  for (const [id, w] of Object.entries(geometry)) {
    if (!welts[id].mark) continue
    points[`${id}WeltA`] = new Point(w.x, w.y)
    points[`${id}WeltB`] = new Point(w.x + w.len, w.y - w.rise)
    paths[`${id}Welt`] = new Path().move(points[`${id}WeltA`]).line(points[`${id}WeltB`]).addClass('mark')
  }

  store.set('coat.front', {
    shoulder: points.s3CollarSplit.dist(points.s3ArmholeSplit),
    neck: paths.frontCollar.length(),
    edge: points.edgeNeck.dist(points.edgeHem),
  })
  if (hemY <= seatY) store.set('blouse.frontBottom', paths.hemBase.length())
  macro('grainline', {
    from: points.cfHem.shift(90, 30).shift(0, S * 0.2),
    to: points.cfNeck.shift(-90, 30).shift(0, S * 0.2),
  })
  store.cutlist.setCut({ cut: 2, from: 'fabric' })
  title(macro, { at: new Point(points.seamStart.x * 0.4, waistY), nr, title: 'front' })
  snippets.seamStart = new Snippet('notch', points.seamStart)
  snippets.armhole = new Snippet('notch', storeArmhole(store, 'front', paths.armholeFull))
  snippets.waist = new Snippet('notch', left.intersectsY(waistY)[0] || points.seamStart)

  // Flaps over welt openings that have `flap` (its depth x len): `coat.pockets.<id>` for flapPart
  const flaps = Object.entries(welts).filter(([, w]) => w.flap)
  if (flaps.length) {
    const pockets = store.get('coat.pockets', null) ?? {}
    for (const [id, w] of flaps) {
      const g = geometry[id]
      pockets[id] = { x: g.x, y: g.y, w: g.len, shape: 'rounded', flap: { h: g.len * w.flap, gap: 0, button: false } }
      if (w.mark) {
        const f = g.len * w.flap
        paths[`${id}Flap`] = new Path()
          .move(points[`${id}WeltA`])
          .line(points[`${id}WeltA`].shift(-90, f))
          .line(points[`${id}WeltB`].shift(-90, f))
          .line(points[`${id}WeltB`])
          .addClass('mark dotted')
      }
    }
    store.set('coat.pockets', pockets)
  }

  // A notched lapel: the edge, hem and body (hem end to shoulder) as draftNotchLapel takes them
  if (lapel) {
    paths.bodyBase = left.reverse().join(upperArm).line(points.s3CollarSplit).hide()
    draftNotchLapel(sh, lapel)
  }
  return part
}

/**
 * The side body: the back's strip beyond its seam and the front's strip beyond its seam,
 * joined where the side seam would be (x = S), the front half mirrored about that line.
 * Drawn in the back's coordinates.
 */
export function sideBodyPart({ name, after, nr = 3, lining = false }) {
  return {
    name,
    after,
    draft: ({ points, paths, Path, Point, store, sa, macro, snippets, Snippet, options, measurements, part }) => {
      const bk = store.get('blouse.back')
      const fr = store.get('blouse.front')
      const S = bk.S
      const backSeam = mapPath(bk.right, Path) // back seam start -> hem
      const backArm = mapPath(bk.lowerArm, Path) // armhole bottom (x = S) -> back seam start
      const frontSeam = flipPathX(fr.right, S, Path) // front seam start -> hem, mirrored
      const frontArm = flipPathX(fr.lowerArm, S, Path) // armhole bottom -> front seam start, mirrored
      points.backHem = backSeam.end()
      points.frontHem = frontSeam.end()
      // Corners for the 3D drape config: where each seam leaves the armhole, and its bottom
      points.backTop = backSeam.start()
      points.frontTop = frontSeam.start()
      points.armBottom = backArm.start()
      snippets.underarm = new Snippet('notch', points.armBottom)
      // Counter-clockwise on the page: along the hem, up the front seam, over the armhole,
      // down the back seam
      const rest = frontSeam.reverse().join(frontArm.reverse()).join(backArm).join(backSeam)
      paths.seam = new Path().move(points.backHem).line(points.frontHem).join(rest).close().addClass('fabric')
      if (sa) {
        const hem = new Path().move(points.backHem).line(points.frontHem).offset(sa * (bk.bottom === undefined ? 3 : 1))
        const off = rest.offset(sa)
        paths.sa = hem.line(off.start()).join(off).line(hem.start()).addClass('fabric sa')
      }
      const raise = lining && lining(options) ? liningRaise({ options, measurements }) : 0
      if (raise > 0) {
        // Higher under the arm, and wider at both seams
        const wide = raise * SIDE
        const over = (p) => (p.x < S ? (wide * (p.x - S)) / (S - backSeam.start().x) : (wide * (p.x - S)) / (frontSeam.start().x - S))
        // (a coat with a waist seam: none there, so its skirt's lining still fits)
        const at = (p) => wide * (bk.bottom === undefined ? 1 : Math.max(0, Math.min(1, (bk.levels.foot - p.y) / (bk.levels.foot - bk.levels.under))))
        const up = eased(frontSeam, bk.levels, raise, Path, at).reverse()
        const down = eased(backSeam, bk.levels, raise, Path, (p) => -at(p))
        const arm = eased(frontArm, bk.levels, raise, Path, over).reverse().join(eased(backArm, bk.levels, raise, Path, over))
        liningLine({ paths, sa }, up.join(arm).join(down))
        store.set('lining.sideBody', { backSeam: down.length(), frontSeam: up.length(), armhole: arm.length() })
      }
      store.set('blouse.sideBody', {
        backSeam: backSeam.length(),
        frontSeam: frontSeam.length(),
        armhole: backArm.length() + frontArm.length(),
      })
      points.mid = new Point(S, (points.backHem.y + backSeam.start().y) / 2)
      macro('grainline', { from: points.mid.shift(-90, 150), to: points.mid.shift(90, 150) })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      // Cut again from lining (a lined jacket's side body)
      if (lining && lining(options)) store.cutlist.addCut({ cut: 2, from: 'lining' })
      title(macro, { at: points.mid.shift(0, 10), nr, title: 'sideBody', scale: 0.5 })
      return part
    },
  }
}

/**
 * A skirt in one piece, seamed to a body3 body cut off above the seat line (Simons' surtout, 1916):
 * its top fits the back's, side body's and front's bottom edges in turn, hollowed a little, and rises
 * by the front's drop toward the back. CF straight, with `facing` folded back past the front edge; CB a
 * seam `length` long, leaning `lean` degrees out and rounded `round` (mm) at its middle.
 * `pocket`: { len, below, at, flap } a set-in flap pocket: its level mouth `len` long, `below` the waist seam, starting
 * `at` of the skirt's top from the front edge; for `flap` and `weltBag`, `coat.pockets.skirt` and `blouse.skirtWelts.pocket`.
 * `lining`: the skirt again in lining, from the facing's inner edge, with a single hem.
 * `tailAt`, `tailWidth` (both > 0): a tail (a dress coat's): the front cut away in a curve from the top,
 * `tailAt` (0-1) of its length from the front, down to the hem `tailWidth` from the back seam; no facing,
 * no pocket, the lining the same shape.
 * Store: `blouse.skirt` { top: its top edge, bottom: the body's edge it sews to, back: the CB seam }.
 */
export function body3SkirtPart({ name, after, nr, size, options, lining = false, enabled = () => true }) {
  return {
    name,
    after,
    options,
    draft: (sh) => {
      const { paths, Path, Point, store, sa, macro, part } = sh
      if (!enabled(sh.options)) return part.hide()
      const { length, lean, round, facing, pocketLen: pl = 0, pocketBelow = 0, pocketAt = 0, pocketFlap = 0, tailAt = 0, tailWidth = 0 } = size(sh)
      const tail = tailAt > 0 && tailWidth > 0
      const pocketLen = tail ? 0 : pl
      const bk = store.get('blouse.back')
      const fr = store.get('blouse.front')
      const S = bk.S
      const flip = (x) => 2 * S - x
      const [bh, fh] = [bk.right.end(), fr.right.end()]
      const side = Math.hypot(flip(fh.x) - bh.x, fh.y - bh.y)
      const bottom = bk.bottom + side + store.get('blouse.frontBottom')
      const { drop } = store.get('coat.frontEdge')
      const hollow = length * 0.05
      const t = (lean * Math.PI) / 180
      const d = { x: Math.sin(t), y: Math.cos(t) }
      const n = { x: Math.cos(t), y: -Math.sin(t) } // out, past the seam
      const topOf = (W) => {
        const c = new Point(W, -drop)
        return new Path().move(c).curve(new Point(W * 0.66, -drop * 0.66 + hollow), new Point(W * 0.33, -drop * 0.33 + hollow), new Point(0, 0))
      }
      let W = bottom
      for (let i = 0; i < 4; i++) W += bottom - topOf(W).length()
      const top = topOf(W)
      const C = top.start()
      const E = new Point(C.x + d.x * length, C.y + d.y * length)
      const yCf = length - drop * 0.4
      const k = length / 3
      const seam = new Path().move(C.clone()).curve(new Point(C.x + d.x * k + n.x * round, C.y + d.y * k + n.y * round), new Point(E.x - d.x * k + n.x * round, E.y - d.y * k + n.y * round), E.clone())
      const w = E.x
      const sweep = new Path().move(new Point(0, yCf)).curve(new Point(w / 3, yCf), new Point(E.x - (d.y * w) / 3, E.y + (d.x * w) / 3), E.clone())
      const up = seam.clone().reverse()
      let edge, hem, topEdge, hemK
      if (tail) {
        // A tail: from the top, `tailAt` of the way back, in a curve down to the hem `tailWidth` from the seam
        const P = top.shiftAlong(top.length() * (1 - Math.min(tailAt, 0.9))) // top runs back to front
        const back = sweep.clone().reverse() // E -> CF
        const H = back.shiftAlong(Math.min(tailWidth, back.length() * 0.95))
        const after = back.split(H)[1]
        const tan = after.length() > 1 ? after.shiftAlong(Math.min(30, after.length() * 0.5)) : new Point(0, yCf)
        const reach = H.dist(P)
        edge = new Path()
          .move(P)
          .curve(new Point(P.x + (H.x - P.x) * 0.2, P.y + (H.y - P.y) * 0.55), H.shiftTowards(tan, reach * 0.3), H)
        hem = back.split(H)[0].reverse()
        topEdge = top.split(P)[0]
        hemK = lining ? 1 : 2
      } else if (lining) {
        // From the facing's inner edge, which folds back `facing` from the front edge
        const atTop = top.intersectsX(facing)[0] ?? new Point(facing, 0)
        const atHem = sweep.intersectsX(facing)[0] ?? new Point(facing, yCf)
        edge = new Path().move(atTop).line(atHem)
        hem = sweep.split(atHem)[1]
        topEdge = top.split(atTop)[0]
        hemK = 1
      } else {
        edge = new Path().move(new Point(0, 0)).line(new Point(-facing, 0)).line(new Point(-facing, yCf))
        hem = new Path().move(new Point(-facing, yCf)).line(new Point(0, yCf)).join(sweep)
        topEdge = top
        hemK = 2
      }
      paths.seam = edge.clone().join(hem).join(up).join(topEdge).close().addClass('fabric')
      if (sa) {
        let o = null
        for (const [p, m] of [[edge, 1], [hem, hemK], [up, 1], [topEdge, 1]]) {
          const off = p.offset(sa * m)
          o = o ? o.line(off.start()).join(off) : off
        }
        paths.sa = o.close().addClass('fabric sa')
      }
      if (tail) {
        const g = edge.start().x + (w - edge.start().x) * 0.5
        store.set('blouse.skirt', { top: top.length(), bottom, back: seam.length(), tail: { edge: edge.length(), top: topEdge.length() } })
        macro('grainline', { from: new Point(g, yCf - 40), to: new Point(g, 40) })
        store.cutlist.setCut({ cut: 2, from: lining ? 'lining' : 'fabric' })
        title(macro, { at: new Point(g, yCf * 0.4), nr, title: lining ? 'skirtLining' : 'skirt', scale: 0.5 })
        return part
      }
      if (lining) {
        macro('grainline', { from: new Point(w * 0.3, yCf - 40), to: new Point(w * 0.3, 40) })
        store.cutlist.setCut({ cut: 2, from: 'lining' })
        title(macro, { at: new Point(w * 0.45, yCf * 0.45), nr, title: 'skirtLining', scale: 0.6 })
        return part
      }
      paths.foldLine = new Path().move(new Point(0, 0)).line(new Point(0, yCf)).addClass('mark dotted').addText('fold', 'center text-sm')
      if (pocketLen > 0) {
        const x0 = W * pocketAt
        const y = (top.intersectsX(x0)[0] ?? new Point(x0, 0)).y + pocketBelow
        const len = Math.min(pocketLen, W * 0.9 - x0)
        const h = len * pocketFlap
        const [a, b] = [new Point(x0, y), new Point(x0 + len, y)]
        paths.pocketMouth = new Path().move(a).line(b).addClass('mark')
        paths.pocketFlap = new Path().move(a).line(a.shift(-90, h)).line(b.shift(-90, h)).line(b).addClass('mark dotted')
        store.set('coat.pockets', { ...(store.get('coat.pockets', null) ?? {}), skirt: { x: x0, y, w: len, shape: 'rounded', flap: { h, gap: 0, button: false } } })
        store.set('blouse.skirtWelts', { pocket: { len, welt: len * 0.04, bag: len * 1.25 } })
        store.set('blouse.skirtPocket', { x: x0, y, len, bag: len * 1.25, W, yCf })
      }
      store.set('blouse.skirt', { top: top.length(), bottom, back: seam.length() })
      macro('grainline', { from: new Point(w * 0.15, yCf - 40), to: new Point(w * 0.15, 40) })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      title(macro, { at: new Point(w * 0.4, yCf * 0.45), nr, title: 'skirt', scale: 0.6 })
      return part
    },
  }
}

/**
 * What coat.mjs's lining parts read from a Brian back or front, rebuilt on a body3 back or
 * front (`which`): `points.hem` at the seam's hem and `paths.bodyBase`, from there up the seam
 * and armhole to the neck point; on the back `paths.saBase` carries on round the neck to CB.
 */
function liningBase(sh, which) {
  const { points, paths, Path, store } = sh
  const left = flipPathX(store.get(`blouse.${which}`).right, points.seamStart.x, Path)
  const upperArm = paths.armholeFull.split(points.seamStart)[1]
  points.hem = points.seamHem
  paths.bodyBase = left.reverse().join(upperArm).line(points.s3CollarSplit).hide()
  const raise = liningRaise(sh)
  if (raise > 0) {
    // As high at the seam as the side body's lining is there
    const { levels } = store.get('blouse.back')
    const seam = eased(left, levels, raise, Path).reverse()
    const arm = eased(upperArm, levels, raise, Path)
    paths.bodyBase = seam.join(arm).line(points.s3CollarSplit).hide()
    store.set(`lining.${which}`, { seam: seam.length(), armhole: arm.length() })
  }
  if (which === 'back') paths.saBase = paths.bodyBase.clone().join(paths.backCollar).hide()
}

/**
 * The front lining of a three-piece body (`from` the front): coat.mjs's, from the facing's
 * inner edge to the forepart's seam (the side body is cut again from lining). The facing must
 * run to the shoulder (a lapel, or `toShoulder`). `pocket(sh)`: an inside breast pocket's
 * opening length (0: none), level at the chest line from the facing's edge, kept `clear` of
 * the seam; its welt `welt` and bag `bag` x the length, in store `blouse.insideWelts.inside`.
 */
export function body3FrontLiningPart({ name, from, after, nr, pocket = () => 0, welt = 0.18, bag = 1.3, clear = 0, enabled = () => true }) {
  const lining = frontLiningPart({ name, from, after, nr, enabled, ease: false })
  return {
    ...lining,
    draft: (sh) => {
      const { points, paths, Path, Point, store, options, part } = sh
      if (!enabled(options)) return lining.draft(sh)
      // The seam's forepart edge, kept before the lining part clears the inherited paths
      const left = flipPathX(store.get('blouse.front').right, points.seamStart.x, Path)
      liningBase(sh, 'front')
      lining.draft(sh)
      const len = pocket(sh)
      if (len > 0) {
        const { ext, facing } = store.get('coat.frontEdge')
        const x = -ext + facing
        const y = points.armhole.y
        const max = (left.intersectsY(y)[0] || points.seamHem).x - clear
        const p = { x, y, len: Math.min(len, max - x) }
        p.welt = p.len * welt
        p.bag = p.len * bag
        store.set('blouse.insideWelts', { inside: p })
        points.insideWeltA = new Point(p.x, p.y)
        points.insideWeltB = new Point(p.x + p.len, p.y)
        paths.insideWelt = new Path().move(points.insideWeltA).line(points.insideWeltB).addClass('mark')
      }
      return part
    },
  }
}

/** The back lining of a three-piece body (`from` the back): coat.mjs's, CB to the back seam */
export function body3BackLiningPart(args) {
  const lining = backLiningPart({ ...args, ease: false })
  const enabled = args.enabled ?? (() => true)
  return {
    ...lining,
    draft: (sh) => {
      if (enabled(sh.options)) liningBase(sh, 'back')
      return lining.draft(sh)
    },
  }
}

/**
 * A part from FreeSewing's library as is (e.g. the two-part sleeve), with its logo removed.
 * `vent(sh)`: on the two-part sleeve, { length, width, buttons } for a closed vent at the hem
 * of the back (elbow) seam, or null; see `sleeveVent`.
 */
export function libraryPart({ name, from, after, options, lining = false, vent = () => null }) {
  return {
    name,
    from,
    after,
    hide: hidePresets.HIDE_TREE,
    options,
    draft: (sh) => {
      const { snippets, store, options, part } = sh
      delete snippets.logo
      // Cut again from lining (a lined jacket's sleeves)
      if (lining && lining(options)) store.cutlist.addCut({ cut: 2, from: 'lining' })
      const v = vent(sh)
      if (v) sleeveVent(sh, from.name === 'library.topsleeve' ? 'ts' : 'us', v)
      const raise = lining && lining(options) ? liningRaise(sh) : 0
      if (raise > 0) {
        // The cap's lower part and the top of the inner seam, up with the armhole's
        const { Path, points, paths, sa } = sh
        const e = store.get(['sleeve', 'edges'])
        const { levels } = e
        const top = from.name === 'library.topsleeve'
        const [cap, inner] = top ? [e.capFront, e.tsInner] : [e.capUnder, e.usInner]
        // A jacket's layout has worked out how its armhole changes; a three-piece body's is worked out here
        const bk = store.get('blouse.back', null)
        const change = bk?.levels
          ? armholeChange({ arm: ['back', 'front'].map((half) => store.get(['sleeveArmhole', half])), raise, side: { levels: bk.levels, ends: [bk.lowerArm.end(), store.get('blouse.front').lowerArm.end()] } }, Path)
          : store.get('lining.change')
        const up = sleeveRaise({ change, raise, caps: [e.capFront, e.capUnder], levels }, Path)
        const [capL, innerL] = [eased(cap, levels, up, Path), eased(inner, levels, up, Path)]
        const elbow = points[top ? 'tsInnerMark' : 'usInnerMark']
        liningLine({ paths, sa }, capL.join(innerL.split(elbow)[0]))
        store.set(`lining.${top ? 'topsleeve' : 'undersleeve'}`, { cap: capL.length() + (top ? e.capBack.length() : 0), inner: innerL.length() })
      }
      return part
    },
  }
}

/**
 * A closed sleeve vent on the two-part sleeve's top (`ts`) or under (`us`) sleeve: the back
 * seam's last `length` above the wrist extended `width` out (square to the seam) to the hem
 * line, its top cut at 45 degrees; the top sleeve carries `buttons` buttons, the lowest a third
 * of the way up.
 * Both pieces get the same extension, so the back seam still matches.
 */
function sleeveVent({ points, paths, Path, sa, snippets, Snippet }, s, { length, width, buttons = 0 }) {
  const W = points[`${s}WristRight`]
  const L = points[`${s}WristLeft`]
  const rad = (deg) => (deg * Math.PI) / 180
  // The tailored cut's back seam is straight as far as `OuterLow`; the simple one's, to the elbow
  const up = W.angle(points[`${s}OuterLow`] ?? points.elbowRight)
  const hem = L.angle(W) // along the hem, away from the sleeve
  // Square to the seam, on the hem's side: the lap is `width` out from the seam on both sleeves
  const out = Math.cos(rad(up - 90 - hem)) > 0 ? up - 90 : up + 90
  points.ventTop = W.shift(up, length)
  points.ventHem = W.shift(hem, width / Math.abs(Math.sin(rad(hem - up))))
  points.ventCorner = points.ventTop.shift(out, width).shift(up + 180, width)
  // The library's seam starts move(wrist right), line(elbowRight) and ends line(wrist left),
  // line(wrist right), close
  const rest = new Path()
  rest.ops = paths.seam.ops.slice(1, -1)
  const body = new Path().move(points.ventHem).line(points.ventCorner).line(points.ventTop)
  body.ops.push(...rest.ops)
  paths.seam = body.close().unhide().setClass('fabric')
  if (sa) {
    const open = new Path()
    open.ops = body.ops.slice(0, -2) // ventHem ... wrist left (less the hem and the close)
    const hem = new Path().move(L).line(points.ventHem) // W is on this line
    paths.sa = open.offset(sa).join(hem.offset(sa * 3)).close().setClass('fabric sa')
  }
  paths.ventFold = new Path().move(W).line(points.ventTop).addClass('help dashed')
  if (s === 'ts') {
    for (let i = 0; i < buttons; i++) {
      const at = length * (buttons > 1 ? 0.3 + (0.4 * i) / (buttons - 1) : 0.4)
      snippets[`ventButton${i}`] = new Snippet('button', W.shift(up, at).shift(out + 180, width / 2))
    }
  }
}

/** A welt for welt pocket `key` (in store `blouse.welts`, or `store`), cut on the fold */
export function weltPart({ name, after, key, nr, store: storeKey = 'blouse.welts', enabled = () => true }) {
  return {
    name,
    after,
    draft: ({ paths, Path, Point, store, sa, macro, options, part }) => {
      if (!enabled(options)) return part.hide()
      const w = store.get(storeKey)[key]
      const L = w.len + 20 // past the opening each end
      paths.seam = new Path()
        .move(new Point(L, 0))
        .line(new Point(0, 0))
        .line(new Point(0, 2 * w.welt))
        .line(new Point(L, 2 * w.welt))
        .close()
        .addClass('fabric')
      paths.fold = new Path().move(new Point(0, w.welt)).line(new Point(L, w.welt)).addClass('help dashed')
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      store.cutlist.setCut([
        { cut: 2, from: 'fabric' },
        { cut: 2, from: 'interfacing' },
      ])
      // A welt that shows lies as the garment does; a narrow one along its opening, to hold it firm
      if (w.welt < 10) stripGrain({ macro, Point }, { length: L, width: 2 * w.welt })
      else pocketGrain({ macro, Point }, { length: L, depth: 2 * w.welt, slope: openingSlope(w) })
      title(macro, { at: new Point(L * 0.3, w.welt * 0.3), nr, title: `${key}Welt`, scale: 0.25 })
      return part
    },
  }
}

/** The pocket bag for welt pocket `key`: rounded bottom corners, cut 4 from lining */
export function weltBagPart({ name, after, key, nr, store: storeKey = 'blouse.welts', enabled = () => true }) {
  return {
    name,
    after,
    draft: ({ paths, Path, Point, store, sa, macro, options, part }) => {
      if (!enabled(options)) return part.hide()
      const w = store.get(storeKey)[key]
      const W = w.len + 30
      const r = W * 0.2
      paths.seam = new Path()
        .move(new Point(W, 0))
        .line(new Point(0, 0))
        .line(new Point(0, w.bag - r))
        .curve(new Point(0, w.bag - r * 0.45), new Point(r * 0.45, w.bag), new Point(r, w.bag))
        .line(new Point(W - r, w.bag))
        .curve(new Point(W - r * 0.45, w.bag), new Point(W, w.bag - r * 0.45), new Point(W, w.bag - r))
        .close()
        .addClass('fabric')
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      store.cutlist.setCut({ cut: 4, from: 'lining' })
      pocketGrain({ macro, Point }, { length: W, depth: w.bag, slope: openingSlope(w) })
      title(macro, { at: new Point(W * 0.3, w.bag * 0.3), nr, title: `${key}PocketBag`, scale: 0.3 })
      return part
    },
  }
}
