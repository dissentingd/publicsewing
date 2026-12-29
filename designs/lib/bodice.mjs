// Dresses on FreeSewing's Bella bodice block (blocks/bella.mjs): reshape its neckline, record its
// waist seam, and the skirt joined to it at the waist (BUILD_QUEUE K4, 2026-11-11).
import { sleeveGrain } from './coat.mjs'
import { allowanceOffFold } from './fold.mjs'
import { polygonPart } from './flat.mjs'
import { dartedHead } from './sleeve-shapes.mjs'

/**
 * Reshape a Bella back or front neckline. The neck is widened along the shoulder by `widen` (mm,
 * the same on back and front, so the shoulder seams still match). The front's neck runs to centre
 * front `depth` below the neck point: `round` (a curve), `square` (straight down, then across) or
 * `v` (a straight line); the back's is lowered `depth` at centre back, curved. Rebuilds `seam`,
 * `saBase` and `sa`, and stores `bodice.<which>` { shoulder, neck } for the checks
 */
export function draftBodiceNeck(sh, { which, widen = 0, style = 'round', depth }) {
  const { points, paths, store, sa, Path, Point } = sh
  const shoulderLength = points.hps.dist(points.shoulder)
  if (!(widen >= 0 && widen < shoulderLength - 25)) throw new Error(`neck widened ${widen.toFixed(0)} mm leaves no shoulder`)
  const nP = points.hps.shiftTowards(points.shoulder, widen)
  points.neckPoint = nP
  let neck
  if (which === 'front') {
    const cf = new Point(points.cfNeck.x, Math.max(points.hps.y + depth, nP.y + 10))
    if (!(cf.y < points.cfHem.y - 60)) throw new Error(`front neck ${depth.toFixed(0)} mm deep reaches the waist`)
    points.neckCf = cf
    if (style === 'square') {
      points.neckCorner = new Point(nP.x, cf.y)
      neck = new Path().move(nP).line(points.neckCorner).line(cf)
    } else if (style === 'v') neck = new Path().move(nP).line(cf)
    else neck = new Path().move(nP).curve(nP.shift(-90, (cf.y - nP.y) * 0.6), cf.shift(0, nP.x * 0.6), cf)
    // The front's outline ran cfHem ... shoulder, hps, cfNeck, cfHem
    const toShoulder = (p) => p.split(points.shoulder)[0]
    paths.seam = toShoulder(paths.seam).line(nP).join(neck).line(points.cfHem).close().attr('class', 'fabric')
    paths.saBase = toShoulder(paths.saBase).line(nP).join(neck).hide()
    if (sa) paths.sa = paths.saBase.offset(sa).line(cf).move(points.cfHem).line(paths.saBase.offset(sa).start()).attr('class', 'fabric sa')
    else delete paths.sa
  } else {
    // The back's outline ran cbNeck, down centre back to waistCenter ... shoulder, hps, cbNeck
    const cbLine = new Path().move(points.cbNeck).curve_(points.cbNeckCp2, points.waistCenter)
    const y = points.cbNeck.y + depth
    if (!(y < points.waistCenter.y - 80)) throw new Error(`back neck ${depth.toFixed(0)} mm deep reaches the waist`)
    const cb = depth > 0.5 ? cbLine.intersectsY(y)[0] ?? points.cbNeck : points.cbNeck
    points.neckCb = cb
    const cbLower = depth > 0.5 ? cbLine.split(cb)[1] : cbLine
    neck = new Path().move(nP).curve(nP.shift(-90, (cb.y - nP.y) * 0.5), cb.shift(0, nP.x * 0.5), cb)
    // (split at waistCenter, the path after it starts with a zero-length curve to it: drop that)
    const middle = (p) => {
      const after = p.split(points.waistCenter)[1].split(points.shoulder)[0]
      while (after.ops[1]?.to?.sitsRoughlyOn(points.waistCenter)) after.ops.splice(1, 1)
      return after
    }
    paths.seam = new Path().move(cb).join(cbLower).join(middle(paths.seam)).line(nP).join(neck).close().attr('class', 'fabric')
    paths.saBase = new Path().move(cb).join(cbLower).join(middle(paths.saBase)).line(nP).join(neck).close().hide()
    if (sa) paths.sa = paths.saBase.offset(sa).attr('class', 'fabric sa')
    else delete paths.sa
  }
  store.set(`bodice.${which}`, { shoulder: nP.dist(points.shoulder), neck: neck.length() })
}

/**
 * A bodice's waist seam, for the skirt sewn to it: `bodice.waist.<which>` { seam (mm, half the
 * figure, the darts closed), dartX (the waist dart's middle, from centre front or back), dartLength }
 * and the side seam's foot. Front: cfHem to sideHem; back: waistCenter to waistSide
 */
export function draftBodiceWaist(sh, { which, overlap = 0 }) {
  const { points, store } = sh
  const front = which === 'front'
  const [start, l, r, end] = front
    ? [points.cfHem, points.waistDartLeft, points.waistDartRight, points.sideHem]
    : [points.waistCenter, points.dartBottomLeft, points.dartBottomRight, points.waistSide]
  // Closed on figures whose waist is as big as the chest: the back's points meet, the front's cross
  const dart = l && r && r.x - l.x > 0.5
  const seam = dart ? start.dist(l) + r.dist(end) : start.dist(end)
  const dartX = dart ? (l.x + r.x) / 2 - start.x : (end.x - start.x) / 2
  store.set(`bodice.waist.${which}`, { seam: seam + overlap, dartX, dart: dart ? l.dist(r) : 0 })
}

/** Move a dress's skirt join above or below Bella's waist. A negative shift cuts the darted
 * bodice below the bust dart; a positive shift continues the bodice and its waist dart below
 * the waist. The two side seams lose or gain the same length. `blouson` leaves it loose instead (`draftBlousonWaist`). */
export function draftDressWaist(sh, { which, shift = 0, blouson }) {
  if (blouson) return draftBlousonWaist(sh, { which, ...blouson })
  if (Math.abs(shift) < 0.01) return draftBodiceWaist(sh, { which })
  const { points: p, paths, Path, Point, sa, store } = sh
  const front = which === 'front'
  const center = front ? p.cfHem : p.waistCenter
  const side = front ? p.sideHem : p.waistSide
  const left = front ? p.waistDartLeft : p.dartBottomLeft
  const right = front ? p.waistDartRight : p.dartBottomRight
  if (shift > 0) {
    draftBodiceHip(sh, { which, length: shift })
    p.joinCenter = p.hipCenter
    p.joinSide = p.hipSide
    const seam = p.hipCenter.dist(p.hipSide)
    store.set(`bodice.waist.${which}`, { seam, dartX: seam / 2, dart: 0 })
    store.set(`bodice.join.${which}`, { shift })
    return
  }
  const rise = -shift
  const sideAbove = front ? p.bustDartBottom : p.armhole
  const sideLength = side.dist(sideAbove)
  if (!(rise > 0 && rise < sideLength - 12)) throw new Error(`raised join reaches the ${front ? 'bust dart' : 'armhole'}`)
  const fraction = rise / sideLength
  const cutSide = new Point(side.x + (sideAbove.x - side.x) * fraction, side.y + (sideAbove.y - side.y) * fraction)
  const cutCenter = front
    ? new Point(center.x, center.y - rise)
    : new Point(p.neckCb.x + (center.x - p.neckCb.x) * (center.y - rise - p.neckCb.y) / (center.y - p.neckCb.y), center.y - rise)
  if (!cutCenter) throw new Error('raised join misses centre back')
  const cutLeg = (leg, tip) => {
    const t = rise / (leg.y - tip.y)
    if (!(t > 0 && t < 0.8)) throw new Error('raised join reaches the waist dart tip')
    return new Point(leg.x + (tip.x - leg.x) * t, leg.y - rise)
  }
  const tip = front ? p.waistDartTip : p.dartTip
  const hasDart = left && right && left.dist(right) > 0.5 && baseHasPoint(paths.seam, left)
  const cutLeft = hasDart ? cutLeg(left, tip) : null
  const cutRight = hasDart ? cutLeg(right, tip) : null
  p.joinCenter = cutCenter
  p.joinSide = cutSide
  if (hasDart) {
    p.joinDartLeft = cutLeft
    p.joinDartRight = cutRight
  }
  const old = paths.seam
  const upper = front
    ? old.split(cutSide)[1].split(cutCenter)[0]
    : new Path().move(cutSide).line(p.armhole).join(old.split(p.armhole)[1]).line(cutCenter)
  if (!upper) throw new Error('raised join does not meet Bella outline')
  const lower = new Path().move(cutCenter)
  if (hasDart) lower.line(cutLeft).line(tip).line(cutRight)
  const outline = lower.line(cutSide).join(upper).close().attr('class', 'fabric')
  paths.seam = outline
  allowanceOffFold(sh, outline)
  const seam = hasDart ? cutCenter.dist(cutLeft) + cutRight.dist(cutSide) : cutCenter.dist(cutSide)
  store.set(`bodice.waist.${which}`, { seam, dartX: hasDart ? (cutLeft.x + cutRight.x) / 2 - cutCenter.x : seam / 2, dart: hasDart ? cutLeft.dist(cutRight) : 0 })
  store.set(`bodice.join.${which}`, { shift })
}

/**
 * A bodice left loose, to blouse over the waist: the waist dart isn't sewn, the side runs from the underarm (or
 * the bust dart, which is) straight to the lower edge, out by `width` (mm), and the bodice is longer by twice
 * `drop`, how far it hangs over. Its edge is at least as wide as the hips, `hips` mm round. The side seams still
 * match. `bodice.waist.<which>` keeps the fitted waist's `seam`, for a skirt shaped to it, and gains `loose`, the edge's length.
 */
function draftBlousonWaist(sh, { which, drop, width, hips = 0 }) {
  const { points: p, paths, Path, Point, store } = sh
  const front = which === 'front'
  draftBodiceWaist(sh, { which })
  const fitted = store.get(`bodice.waist.${which}`)
  const [center, corner] = front ? [p.cfHem, p.bustDartBottom] : [p.waistCenter, p.armhole]
  const extra = 2 * drop
  // The front takes a little more than half the hips, as it does of the chest
  const out = Math.max(width, (hips / 2) * (front ? 0.54 : 0.46) - (corner.x - center.x))
  // The back's side seam sets the length; the front's, its bust dart sewn, is as long
  const backSide = front ? store.get('bodice.blousonSide', null) : Math.hypot(out, p.waistSide.y + extra - corner.y)
  const top = front ? p.armhole.dist(p.bustDartTop) : 0
  const down = front ? Math.sqrt(Math.max((backSide - top) ** 2 - out ** 2, 1)) : p.waistSide.y + extra - corner.y
  if (!front) store.set('bodice.blousonSide', backSide)
  const side = new Point(corner.x + out, corner.y + down)
  // Centre back leans a little: carry it on down its own line
  const lean = front ? 0 : ((center.x - p.neckCb.x) / (center.y - p.neckCb.y)) * extra
  const middle = new Point(center.x + lean, center.y + extra)
  const upper = paths.seam.split(corner)[1]
  const outline = front
    ? new Path().move(middle).line(side).line(corner).join(upper).line(middle).close()
    : new Path().move(p.neckCb).line(middle).line(side).line(corner).join(upper).close()
  paths.seam = outline.attr('class', 'fabric')
  allowanceOffFold(sh, outline)
  // The waist's own points move with the edge; the unsewn dart's go
  if (front) {
    p.cfHem = middle
    p.sideHem = side
  } else {
    p.waistCenter = middle
    p.cbWaist = middle
    p.waistSide = side
  }
  for (const k of front ? ['waistDartHem', 'waistDartLeft', 'waistDartRight', 'waistDartLeftMid', 'waistDartRightMid', 'waistDartTip'] : ['dartBottomCenter', 'dartBottomLeft', 'dartBottomRight', 'bustDartLeft', 'bustDartRight', 'dartTip']) delete p[k]
  store.set(`bodice.waist.${which}`, { ...fitted, loose: middle.dist(side) })
}

/** A crossing front cut twice: the neckline runs from the shoulder to the other side of the
 * waist, and the waist edge carries on past centre front. The pair overlap when worn. */
export function draftWrapFront(sh, { overlap }) {
  const { points, paths, Path, Point, sa, store, macro } = sh
  const tip = new Point(points.cfHem.x - overlap, points.cfHem.y)
  points.wrapTip = tip
  const throughShoulder = paths.seam.split(points.neckPoint)[0]
  paths.seam = new Path().move(tip).line(points.cfHem).join(throughShoulder).line(tip).close().attr('class', 'fabric')
  paths.saBase = paths.seam.clone().hide()
  if (sa) paths.sa = paths.saBase.offset(sa).attr('class', 'fabric sa')
  else delete paths.sa
  // Bella's front is on the fold; this one is cut in a pair, so its fold line goes too
  macro('rmcutonfold')
  if (store.cutlist.getGrainOrigin() === 'cutonfold') store.cutlist.removeGrain()
  store.cutlist.removeCutOnFold()
  store.cutlist.setCut({ cut: 2, from: 'fabric', onFold: false })
  macro('grainline', { from: new Point(points.waistDartTip.x, points.cfHem.y - 30), to: new Point(points.waistDartTip.x, points.hps.y + 60) })
  store.set('bodice.wrap', { overlap, neckline: points.neckPoint.dist(tip) })
}

/** Continue one Noble princess panel below the waist. Matching princess edges receive the same
 * flare and length, and both outside panels receive the same side flare. `sway` (mm): a hollow back, taken
 * out of the back panels as a wedge across the waist, this deep at the centre back and nothing at the side
 * (negative: let in, for a long back). What is below turns up about the side waist to close it, so the
 * centre back seam bends at the waist, both panels lose the same where they meet, and the side seam keeps
 * its length. Store: `princessDress.sway` { panel: { centre, princess } }, the lengths lost. */
export function draftPrincessDress(sh, { panel, length, princessFlare = 0, sideFlare = 0, zip = 0, sway = 0 }) {
  const { points, paths, Path, Point, Snippet, snippets, sa, store } = sh
  const inside = panel.endsWith('Inside')
  const back = panel.startsWith('back')
  const pathName = back ? (inside ? 'insideSeam' : 'outsideSeam') : 'seam'
  const base = paths[pathName]
  let waist = back
    ? (inside ? points.dartBottomLeft : points.dartBottomRight)
    : (inside ? points.waistDartLeft : points.waistDartRight)
  let outer = inside
    ? (back ? points.waistCenter : points.cfHem)
    : (back ? points.waistSide : points.sideHem)
  let princessHip = new Point(waist.x + princessFlare, waist.y + length)
  let outerHip = new Point(outer.x + (inside ? 0 : sideFlare), outer.y + length)
  const hollow = back && Math.abs(sway) > 0.01
  if (hollow) {
    // The two panels turn as one, the dart between them shut
    const { waistCenter, waistSide, dartBottomLeft: left, dartBottomRight: right, dartTip: tip } = points
    const gap = right.x - left.x
    const pivot = inside ? new Point(waistSide.x - gap, waistSide.y - (right.y - left.y)) : waistSide
    const angle = (Math.atan2(sway, waistSide.x - waistCenter.x - gap) * 180) / Math.PI
    // Turning also moves the shared point a little sideways, which lengthens one of the dart's legs more than
    // the other: the inside panel gives up the difference
    const [dx, dy] = [right.rotate(-angle, waistSide)].flatMap((p) => [p.x - right.x, p.y - right.y])
    const longer = (p) => Math.hypot(p.x + dx - tip.x, p.y + dy - tip.y) - p.dist(tip)
    const trim = inside ? longer(left) - longer(right) : 0
    const up = (p) => p.rotate(-angle, pivot).shift(90, trim)
    const was = { waist, outer }
    ;[waist, princessHip, outerHip] = [waist, princessHip, outerHip].map(up)
    if (inside) outer = up(outer)
    // The princess seam between the dart's tip and the waist, shortened evenly
    const eased = (p) => {
      const k = Math.max(0, (p.y - tip.y) / (was.waist.y - tip.y))
      return new Point(p.x + (waist.x - was.waist.x) * k, p.y + (waist.y - was.waist.y) * k)
    }
    const { ops } = base
    const start = ops.findIndex((op) => op.to?.sitsRoughlyOn(was.waist))
    const curves = ops.filter((op, i) => op.type === 'curve' && [op.to, ops[i - 1]?.to].some((p) => p?.sitsRoughlyOn(was.waist)) && [op.to, ops[i - 1]?.to].some((p) => p?.sitsRoughlyOn(tip)))
    if (start < 0 || curves.length !== 1) throw new Error(`sway back: ${panel}'s princess seam not found`)
    for (const op of curves) for (const k of ['cp1', 'cp2']) op[k] = eased(op[k])
    for (const op of ops) if (op.to?.sitsRoughlyOn(was.waist)) op.to = waist.clone()
    points[inside ? 'dartBottomLeft' : 'dartBottomRight'] = waist
    if (inside) points.waistCenter = outer
    store.set(['princessDress', 'sway', panel], { princess: was.waist.y - waist.y, ...(inside ? { centre: was.outer.y - outer.y } : {}) })
  }
  points.princessHip = princessHip
  points.outerHip = outerHip
  let outline
  if (back && inside) {
    const upper = base.split(waist)[1]
    outline = new Path().move(outerHip).line(princessHip).line(waist).join(upper)
    if (hollow) outline.line(outer)
    outline.line(outerHip).close()
  } else if (inside) {
    const upper = base.split(waist)[1].split(outer)[0]
    outline = new Path().move(outerHip).line(princessHip).line(waist).join(upper).line(outerHip).close()
  } else {
    const upper = base.split(outer)[1]
    outline = new Path().move(princessHip).line(outerHip).line(outer).join(upper).line(princessHip).close()
  }
  paths[pathName] = outline.attr('class', 'fabric')
  // Named ends for the pattern map: the princess seam runs princessHip, princessWaist, princessTop;
  // the shoulder edge (where this panel has one) shoulderInner to shoulderOuter
  const armholeStyle = sh.options.dartPosition === 'armhole'
  points.princessWaist = waist
  points.princessTop = back
    ? points.shoulderDart
    : points[`${armholeStyle ? 'armhole' : 'shoulder'}Dart${inside ? 'Inside' : 'Outside'}`]
  const corners = outline.ops.filter((o) => o.to).map((o) => o.to)
  const at = (p) => corners.findIndex((c) => c.dist(p) < 0.01)
  const nextTo = (p, pick) => {
    const i = at(p)
    if (i < 0) return undefined
    const n = corners.length
    return pick(corners[(i + n - 1) % n], corners[(i + 1) % n])
  }
  if (inside) {
    points.shoulderInner = points.hps
    points.shoulderOuter = nextTo(points.hps, (a, b) => (a.x > b.x ? a : b))
  } else if (!armholeStyle) {
    points.shoulderInner = points.princessTop
    // The outline runs up the side and armhole to the shoulder, then the princess seam down
    points.shoulderOuter = nextTo(points.princessTop, (before) => before)
  }
  allowanceOffFold(sh, outline)
  if (back && inside) {
    if (store.cutlist.getGrainOrigin() === 'cutonfold') store.cutlist.removeGrain()
    store.cutlist.removeCutOnFold()
    store.cutlist.setCut({ cut: 2, from: 'fabric', onFold: false })
    if (zip > 0) {
      const y = outer.y + zip
      const top = hollow ? outer : points.cbNeck
      const x = top.x + (outerHip.x - top.x) * (y - top.y) / (outerHip.y - top.y)
      snippets.zipEnd = new Snippet('notch', new Point(x, y))
    }
  }
  store.set(`princessDress.${panel}`, {
    lowerPrincess: waist.dist(princessHip),
    lowerSide: inside ? null : outer.dist(outerHip),
    hem: princessHip.dist(outerHip),
  })
}

/** Trim a continuous Noble princess panel at a measured strapless upper edge. */
export function draftStraplessPanel(sh, { panel, bustTopRise = 0, backTopDrop = 0 }) {
  const { points, paths, Path, Point, sa, store } = sh
  const back = panel.startsWith('back')
  const name = panel === 'backInside' ? 'insideSeam' : panel === 'backOutside' ? 'outsideSeam' : 'seam'
  const outline = paths[name]
  const reference = back ? points.armhole.y : points.bust.y
  const y = reference + (back ? backTopDrop : -bustTopRise)
  const hits = outline.intersectsY(y).sort((a, b) => a.x - b.x)
  if (hits.length < 2) throw new Error(`${panel} strapless line misses panel`)
  const left = hits[0]
  let right = hits[hits.length - 1]
  // The side seam above the waist: the front's top edge slopes from the princess seam down to
  // where the back's ends, so the two sew together
  if (panel === 'backOutside') store.set('strapless.side', points.waistSide.dist(right))
  if (panel === 'frontOutside') right = points.sideHem.shiftTowards(points.armhole, store.get('strapless.side'))
  const [first, second] = outline.split(left)[0].length() < outline.split(right)[0].length()
    ? [left, right] : [right, left]
  const suffix = outline.split(second)[1]
  const prefix = outline.split(first)[0]
  const cut = new Path().move(second).join(suffix).join(prefix).line(second).close()
  paths[name] = cut.attr('class', 'fabric')
  for (const [key, path] of Object.entries(paths)) {
    if (key !== name && key !== 'sa' && key !== 'saBase') path.hide()
  }
  allowanceOffFold(sh, cut)
  points.straplessLeft = left
  points.straplessRight = right
  points.title = new Point((left.x + right.x) / 2, y + (points.princessHip.y - y) * 0.5)
  const waistY = back ? points.dartBottomLeft.y : points.waistDartLeft.y
  const waistHits = cut.intersectsY(waistY).sort((a, b) => a.x - b.x)
  if (waistHits.length >= 2) {
    const topMid = new Point((left.x + right.x) / 2, y + 18)
    const waistMid = new Point((waistHits[0].x + waistHits[waistHits.length - 1].x) / 2, waistY)
    paths.boningChannel = new Path().move(topMid).line(waistMid).attr('class', 'help')
  }
  store.cutlist.addCut(panel === 'frontInside' ? { cut: 1, from: 'lining', onFold: true } : { cut: 2, from: 'lining' })
  store.set(`strapless.${panel}`, { top: left.dist(right), y })
}

/** A halter front with a narrow shoulder attachment; the back ends below the underarm. */
export function draftHalterBodice(sh, { which, strapWidth = 30, backTopDrop = 0 }) {
  const { points: p, paths, Path, Point, sa, store } = sh
  let cut
  if (which === 'front') {
    const tip = p.neckPoint.shiftTowards(p.shoulder, strapWidth)
    const toUnderarm = paths.seam.split(p.armhole)[0]
    const underarm = toUnderarm.shiftAlong(toUnderarm.length() - backTopDrop)
    const lower = paths.seam.split(underarm)[0]
    const neck = paths.seam.split(tip)[1]
    if (!lower || !neck) throw new Error('halter front misses the shoulder or underarm')
    cut = new Path().move(lower.start()).join(lower)
      .curve(underarm.shift(-strapWidth * 2, -10), tip.shift(strapWidth, 70), tip)
      .join(neck).close()
    p.halterTip = tip
    p.halterUnderarm = underarm
  } else {
    const y = p.armhole.y + backTopDrop
    const hits = paths.seam.intersectsY(y).sort((a, b) => a.x - b.x)
    if (hits.length < 2) throw new Error('halter back upper edge misses bodice')
    const [first, second] = paths.seam.split(hits[0])[0].length() < paths.seam.split(hits[hits.length - 1])[0].length()
      ? [hits[0], hits[hits.length - 1]] : [hits[hits.length - 1], hits[0]]
    cut = new Path().move(second).join(paths.seam.split(second)[1])
      .join(paths.seam.split(first)[0]).line(second).close()
    // The back waist dart must finish below the new upper edge.
    if (p.dartTip.y < y + 25) {
      const oldTip = p.dartTip
      const newTip = new Point(oldTip.x, y + 25)
      for (const op of cut.ops) if (op.to?.sitsRoughlyOn(oldTip)) op.to = newTip
      p.dartTip = newTip
    }
    p.halterBackTop = second
    p.halterBackSide = hits[hits.length - 1]
  }
  paths.seam = cut.attr('class', 'fabric')
  allowanceOffFold(sh, cut)
  p.title = new Point((cut.bbox().topLeft.x + cut.bbox().bottomRight.x) / 2,
    (cut.bbox().topLeft.y + cut.bbox().bottomRight.y) / 2)
  store.set(`halter.${which}`, { upperY: cut.bbox().topLeft.y })
}

/** Extend Bella's darted waist to a hip hem in the same piece. The waist dart continues below
 * the waist and closes at the hip; there is no seam across the waist. `zip` (mm down from the
 * waist) notches a centre-back zip's end on a back cut in two; with `seat` it is the side seam's.
 * With `seat` (mm, the whole hip round with its ease) the side seam is shaped as a long tunic's:
 * in at the waist, out to a quarter of `seat` at `hipDepth` below it, then straight (plus `flare`)
 * to the hem; `dartLength` (mm below the waist) sets where the waist dart closes, `slit` (mm up from
 * the hem) and `zip` (mm down from the waist) notch the side seam. `fold`: a back in one piece, folded
 * down its centre. Back and front are drafted in
 * either order: the second matches its side seam's length below the hip to the first's. */
export function draftBodiceHip(sh, args) {
  if (args.seat > 0) return draftBodiceTunic(sh, args)
  const { which, length, flare = 0, zip = 0, dartTo = 0 } = args
  const { points, paths, Path, Point, Snippet, snippets, store } = sh
  const front = which === 'front'
  const center = front ? points.cfHem : points.waistCenter
  const side = front ? points.sideHem : points.waistSide
  const left = front ? points.waistDartLeft : points.dartBottomLeft
  const right = front ? points.waistDartRight : points.dartBottomRight
  const hasDart = left && right && left.dist(right) > 0.5 &&
    baseHasPoint(paths.seam, left) && baseHasPoint(paths.seam, right)
  const hemCenter = new Point(center.x, center.y + length)
  const hemSide = new Point(side.x + flare, side.y + length)
  points.hipCenter = hemCenter
  points.hipSide = hemSide
  const base = paths.seam
  const upper = base.split(side)[1]
  // `dartTo` (mm below the waist): where the dart closes, if past the hem, it runs off a short hem open
  const open = hasDart && dartTo > length
  const lowerTip = hasDart ? new Point((left.x + right.x) / 2, (left.y + right.y) / 2 + (open ? dartTo : length * 0.7)) : null
  if (lowerTip) {
    points.hipDartTip = lowerTip
    const dart = base.split(left)[1].split(right)[0]
    if (open) {
      const onHem = (leg) => {
        const at = new Path().move(leg).line(lowerTip).intersects(new Path().move(hemCenter).line(hemSide))[0]
        if (!at) throw new Error('waist dart misses the hem')
        return at
      }
      ;[points.hemDartLeft, points.hemDartRight] = [onHem(left), onHem(right)]
      paths.waistDart = new Path().move(points.hemDartLeft).line(left).join(dart).line(points.hemDartRight).addClass('mark dashed')
    } else paths.waistDart = new Path().move(lowerTip).line(left).join(dart).line(lowerTip).close().addClass('mark dashed')
  }
  // The dart is an internal closed diamond. The outside runs straight through the waist.
  const outline = new Path().move(hemCenter).line(hemSide).line(side).join(upper).line(hemCenter).close().attr('class', 'fabric')
  paths.seam = outline
  allowanceOffFold(sh, outline)
  if (zip > 0) {
    if (front) throw new Error('the centre zip is on the back')
    if (!(zip < length - 10)) throw new Error(`zip ${zip.toFixed(0)} mm below the waist reaches the hem`)
    const y = center.y + zip
    const top = points.neckCb ?? points.cbNeck
    points.zipEnd = new Point(top.x + ((hemCenter.x - top.x) * (y - top.y)) / (hemCenter.y - top.y), y)
    snippets.zipEnd = new Snippet('notch', points.zipEnd)
  }
  store.set(`bodice.hip.${which}`, { side: side.dist(hemSide), hem: hemCenter.dist(hemSide), dart: hasDart ? left.dist(lowerTip) - right.dist(lowerTip) : 0, hemDart: open ? points.hemDartLeft.dist(points.hemDartRight) : 0, zip })
}

const baseHasPoint = (path, point) => path.divide().some((segment) => segment.end().sitsRoughlyOn(point))

/**
 * `sway` (mm, the back only): a hollow back, a wedge out across the waist, this deep at the centre back and nothing at
 * the side (negative: let in). What is below turns up about the side waist, so the centre back bends there and
 * can't be on a fold (`fold` false). The waist dart moves up with the waist at its place, upright, its sides equal.
 * Stores `bodice.sway` { centre, dart, angle }.
 */
function draftBodiceTunic(sh, { which, length, flare = 0, seat, hipDepth, dartLength, slit = 0, zip = 0, fold = false, sway = 0 }) {
  const { points, paths, Path, Point, sa, store, Snippet, snippets, macro } = sh
  const front = which === 'front'
  const other = front ? 'back' : 'front'
  const center = front ? points.cfHem : points.waistCenter
  const side = front ? points.sideHem : points.waistSide
  const left = front ? points.waistDartLeft : points.dartBottomLeft
  const right = front ? points.waistDartRight : points.dartBottomRight
  const hasDart = left && right && left.dist(right) > 0.5 &&
    baseHasPoint(paths.seam, left) && baseHasPoint(paths.seam, right)
  if (!(hipDepth > 20 && hipDepth < length - 50)) throw new Error(`hip line ${hipDepth.toFixed(0)} mm below the waist misses a ${length.toFixed(0)} mm body`)
  // Out to the seat's quarter at the hip line (never in: a waist bigger than the seat runs straight)
  const out = Math.max(0, seat / 4 - (side.x - center.x))
  let hipSide = new Point(side.x + out, side.y + hipDepth)
  const upperSide = side.dist(hipSide)
  // Below the hip: down to the hem, parallel to the waist line (Bella's waists slope: the back's rises
  // to the side, the front's dips), or to the other piece's side seam length where it's drafted
  const first = store.get(`bodice.tunic.${other}`, null)
  const lower = first ? first.side - upperSide : Math.hypot(flare, side.y + length - hipSide.y)
  if (!(lower > Math.abs(flare) + 10)) throw new Error(`side seam below the hip is ${lower.toFixed(0)} mm`)
  let hemSide = new Point(hipSide.x + flare, hipSide.y + Math.sqrt(lower ** 2 - flare ** 2))
  let hemCenter = new Point(center.x, center.y + length)
  const upper = paths.seam.split(side)[1]
  const hollow = !front && Math.abs(sway) > 0.01
  let dartUp = 0
  if (hollow) {
    if (fold) throw new Error('a sway back needs a centre back seam')
    // The centre back's own line, straight from the neck to the hem, at the waist
    const neck = points.neckCb
    const waist = new Point(neck.x + ((hemCenter.x - neck.x) * (center.y - neck.y)) / (hemCenter.y - neck.y), center.y)
    const angle = (Math.atan2(sway, side.x - waist.x) * 180) / Math.PI
    const up = (p) => p.rotate(-angle, side)
    points.swayWaist = up(waist)
    ;[hipSide, hemSide, hemCenter] = [hipSide, hemSide, hemCenter].map(up)
    if (hasDart) {
      const mid = new Point((left.x + right.x) / 2, (left.y + right.y) / 2)
      dartUp = mid.y - up(mid).y
    }
    store.set('bodice.sway', { centre: waist.y - points.swayWaist.y, dart: dartUp, angle })
  }
  Object.assign(points, { hipSide, hipCenter: hemCenter, hemSide })
  if (hasDart) {
    const mid = new Point((left.x + right.x) / 2, (left.y + right.y) / 2)
    const tip = new Point(mid.x, mid.y + Math.min(dartLength ?? hipDepth * 0.6, hipDepth - 10))
    points.hipDartTip = tip
    const dart = paths.seam.split(left)[1].split(right)[0]
    if (dartUp) {
      // Its upper half shortened evenly from its point, its lower half moved
      const top = points.dartTip.y
      const eased = (p) => p.shift(90, dartUp * Math.max(0, (p.y - top) / (mid.y - top)))
      for (const op of dart.ops) for (const k of ['cp1', 'cp2', 'to']) if (op[k]) op[k] = eased(op[k])
      ;[left, right, tip].forEach((p) => (p.y -= dartUp))
    }
    paths.waistDart = new Path().move(tip).line(left).join(dart).line(tip).close().addClass('mark dashed')
  }
  const outline = new Path().move(hemCenter).line(hemSide).line(hipSide).line(side).join(upper)
  if (hollow) outline.line(points.swayWaist)
  outline.line(hemCenter).close().attr('class', 'fabric')
  paths.seam = outline
  if (fold) {
    // Bella's back is cut in two; here its centre, one straight line from the neck to the hem, is the fold
    macro('rmgrainline')
    macro('cutonfold', { from: points.neckCb, to: hemCenter, grainline: true })
  }
  allowanceOffFold(sh, outline)
  // Notches on the side seam: the slit's top, the zip's end (a waist to hem path either way)
  const down = new Path().move(side).line(hipSide).line(hemSide)
  const sideLength = down.length()
  if (slit > 0) {
    if (!(slit < sideLength - 20)) throw new Error(`side slit ${slit.toFixed(0)} mm reaches the waist`)
    snippets.slitTop = new Snippet('notch', down.shiftAlong(sideLength - slit))
  }
  if (zip > 0) {
    if (!(zip < sideLength - slit - 20)) throw new Error(`zip ${zip.toFixed(0)} mm below the waist meets the slit`)
    snippets.zipEnd = new Snippet('notch', down.shiftAlong(zip))
  }
  store.set(`bodice.tunic.${which}`, { side: sideLength, upper: upperSide, out, hem: hemCenter.dist(hemSide), slit, zip })
  store.set(`bodice.hip.${which}`, { side: sideLength, hem: hemCenter.dist(hemSide), dart: hasDart ? left.dist(points.hipDartTip) - right.dist(points.hipDartTip) : 0 })
}

/**
 * Bella's sleeve cut across `length` (mm) below the cap's top, never into the cap; a long sleeve
 * (`length` 0) keeps its wrist. The hem's allowance is `hem` times the seam's, for turning up.
 * Stores `bodice.sleeve` { cap, underarm: [back, front], hem }
 */
export function draftBodiceSleeve(sh, { length = 0, hem = 2.5 }) {
  const { points, paths, Path, Point, sa, store, macro } = sh
  if (length > 0) {
    const y = Math.min(points.wristLeft.y, Math.max(points.sleeveTip.y + length, points.bicepsLeft.y + 30))
    const at = (a, b) => new Point(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y), y)
    points.wristLeft = at(points.bicepsLeft, points.wristLeft)
    points.wristRight = at(points.bicepsRight, points.wristRight)
    // The block's grain line runs on to the wrist: draw it again on what is left
    sleeveGrain({ macro, Point, cap: paths.sleevecap, from: points.sleeveTip, side: points.bicepsLeft, hem: y })
    // For the title, which a design's `brand` puts on after this (the long sleeve's place is off the piece)
    points.title = new Point(points.sleeveTip.x, points.sleeveTip.y + (y - points.sleeveTip.y) * 0.4)
  }
  const cap = paths.sleevecap
  const hemBase = new Path().move(points.wristLeft).line(points.wristRight)
  const saBase = new Path().move(points.wristRight).line(points.bicepsRight).join(cap).line(points.wristLeft)
  paths.seam = hemBase.join(saBase).close().attr('class', 'fabric')
  if (sa) {
    const off = saBase.offset(sa)
    const h = hemBase.offset(sa * hem)
    paths.sa = h.line(off.start()).join(off).line(h.start()).attr('class', 'fabric sa')
  } else delete paths.sa
  store.set('bodice.sleeve', {
    cap: cap.length(),
    underarm: [points.wristLeft.dist(points.bicepsLeft), points.wristRight.dist(points.bicepsRight)],
    hem: points.wristLeft.dist(points.wristRight),
  })
}

/**
 * Bella's sleeve with a darted head (lib/sleeve-shapes.mjs, `dartedHead`): `fullness` (x the cap) more cap, taken in by
 * `count` darts `length` deep over the crown. Before `elbowSleeve`, which keeps the cap it's given. The sleeve's
 * length is still measured from the block's own cap. Stores `bodice.sleeveHead` { intake, raise, spacing, legs }.
 */
export function draftSleeveHead(sh, { fullness, count, length }) {
  const { points, paths, snippets, Path, Point, store, macro } = sh
  const intake = paths.sleevecap.length() * fullness
  // No deeper than the cap above its notches allows
  const deep = Math.min(length, 0.75 * (Math.max(snippets.frontNotch.anchor.y, snippets.backNotch.anchor.y) - points.sleeveTip.y))
  const head = dartedHead(paths.sleevecap, { right: snippets.frontNotch.anchor, left: snippets.backNotch.anchor, tip: points.sleeveTip, intake, count, length: deep }, { Path, Point })
  paths.sleevecap = head.cap
  draftBodiceSleeve(sh, { hem: 1 })
  head.darts.forEach((d, i) => {
    points[`headDart${i}Right`] = d.right
    points[`headDart${i}Left`] = d.left
    points[`headDart${i}Tip`] = d.tip
    paths[`headDart${i}`] = new Path().move(d.right).line(d.tip).line(d.left).attr('class', 'fabric help')
  })
  macro('rmvd', 'hFull') // measured to the block's own cap
  store.set('bodice.sleeveHead', { intake, raise: head.raise, spacing: head.spacing, length: head.length, legs: head.darts.map((d) => [d.right.dist(d.tip), d.left.dist(d.tip)]) })
}

/**
 * Bella's long sleeve shaped to the arm's bend. The forearm turns `bend` degrees toward the front about
 * the front edge at the elbow; the wedge this opens at the back edge is a dart there, `dart` (0-1) of the
 * sleeve's width long, pointing at the elbow. So the back is longer than the front down the middle of
 * the arm, the two underarm edges still sew together, and the cap and the wrist keep their sizes.
 * The elbow is at the wearer's `shoulderToElbow`, or without it `elbowAt` x the sleeve's length down.
 * The hem's allowance is `hem` times the seam's, for turning up.
 * Stores `bodice.sleeve` { cap, underarm: [back, front], hem, dart: { width, legs, length }, elbowY }
 */
export function draftElbowSleeve(sh, { bend, dart, elbowAt, hem = 2.5 }) {
  const { points, paths, snippets, Snippet, Path, Point, utils, sa, store, macro, measurements } = sh
  const { bicepsLeft: BL, bicepsRight: BR, sleeveTip } = points
  const length = points.wristLeft.y - sleeveTip.y
  // Clear of the underarm and the wrist, whatever the measurements
  const own = 'shoulderToElbow' in measurements ? measurements.shoulderToElbow : 0
  const under = points.wristLeft.y - BL.y
  const y = Math.min(Math.max(sleeveTip.y + (own > 0 ? own : length * elbowAt), BL.y + under * 0.25), BL.y + under * 0.75)
  const at = (a, b) => new Point(a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y), y)
  const width = at(BL, points.wristLeft).dist(at(BR, points.wristRight))
  points.elbowFront = at(BR, points.wristRight)
  points.elbowDartTop = at(BL, points.wristLeft)
  const turn = (p) => p.rotate(bend, points.elbowFront)
  points.elbowDartBottom = turn(points.elbowDartTop)
  for (const k of ['wristLeft', 'wristRight', 'centerWrist']) points[k] = turn(points[k])
  points.elbowDartMid = points.elbowDartTop.shiftFractionTowards(points.elbowDartBottom, 0.5)
  points.elbowDartTip = points.elbowDartMid.shiftTowards(points.elbowFront, width * dart)
  points.elbowDartLegMid = points.elbowDartTop.shiftFractionTowards(points.elbowDartTip, 0.5)
  // Folded toward the hem, the dart's mouth meets the seam: its edge follows the forearm's, mirrored in the lower leg
  const leg = points.elbowDartBottom.angle(points.elbowDartTip)
  const down = points.elbowDartBottom.angle(points.wristLeft)
  points.elbowDartEdge = utils.beamsIntersect(points.elbowDartTip, points.elbowDartMid, points.elbowDartBottom, points.elbowDartBottom.shift(2 * leg - down, 100))

  // The front edge bends in one smooth curve
  const reach = Math.min(40, points.elbowFront.dist(BR) * 0.4, points.elbowFront.dist(points.wristRight) * 0.4)
  const above = points.elbowFront.shiftTowards(BR, reach)
  const below = points.elbowFront.shiftTowards(points.wristRight, reach)
  const front = new Path()
    .move(points.wristRight)
    .line(below)
    .curve(below.shiftFractionTowards(points.elbowFront, 2 / 3), above.shiftFractionTowards(points.elbowFront, 2 / 3), above)
    .line(BR)
  const cap = paths.sleevecap
  const back = new Path().move(BL).line(points.elbowDartTop).line(points.elbowDartEdge).line(points.elbowDartBottom).line(points.wristLeft)
  const hemBase = new Path().move(points.wristLeft).line(points.wristRight)
  const saBase = front.clone().join(cap).join(back)
  paths.seam = hemBase.join(saBase).close().attr('class', 'fabric')
  paths.elbowDart = new Path().move(points.elbowDartTop).line(points.elbowDartTip).line(points.elbowDartBottom).attr('class', 'fabric help')
  if (sa) {
    const off = saBase.offset(sa)
    const h = hemBase.offset(sa * hem)
    paths.sa = h.line(off.start()).join(off).line(h.start()).attr('class', 'fabric sa')
  } else delete paths.sa
  delete snippets.logo
  // The front edge's notch meets the sewn dart
  points.elbowNotch = front.shiftAlong(points.elbowFront.dist(points.wristRight))
  snippets.elbowNotch = new Snippet('notch', points.elbowNotch)

  // The block's dimensions were measured on the straight sleeve
  for (const id of ['hCuffToArmhole', 'hFull']) macro('rmvd', id)
  macro('rmhd', 'wCuff')
  macro('ld', { id: 'wCuff', from: points.wristLeft, to: points.wristRight, d: -(sa || 0) - 30 })
  macro('ld', { id: 'lForearm', from: points.wristLeft, to: points.elbowDartBottom, d: (sa || 0) + 15 })
  macro('ld', { id: 'lUpperArm', from: points.elbowDartTop, to: BL, d: (sa || 0) + 15 })

  // The grain runs with the upper arm
  macro('rmgrainline')
  sleeveGrain({ macro, Point, cap, from: sleeveTip, side: BL, hem: y })
  points.title = new Point(sleeveTip.x + width * 0.08, BL.y + (y - BL.y) * 0.4)
  store.set('bodice.sleeve', {
    cap: cap.length(),
    underarm: [BL.dist(points.elbowDartTop) + points.elbowDartBottom.dist(points.wristLeft), front.length()],
    hem: points.wristLeft.dist(points.wristRight),
    dart: { width: points.elbowDartTop.dist(points.elbowDartBottom), legs: [points.elbowDartTop.dist(points.elbowDartTip), points.elbowDartBottom.dist(points.elbowDartTip)], length: points.elbowDartMid.dist(points.elbowDartTip) },
    elbowY: y,
  })
}

/**
 * A dress skirt, front or back (`which`), sewn to the bodice's waist (`bodice.waist.<which>`):
 * `style` gathered (a rectangle `gathers` times the waist, never narrower than the seat), straight
 * or aline (the seat's quarter plus `seatEase` at the hip line, `flare` mm more at the hem; the waist taken in to the bodice's by a dart under the bodice's and a little at the side
 * seam). `length` from the waist. Front on the fold; back cut 2, centre back seamed for the zip,
 * notched `zip` below the waist. Stores `bodice.skirt.<which>` { waist, side, top, dartLegs }
 */
export function dressSkirtPart({ name, after, nr, label, which, enabled, shape, wrapCut = false }) {
  return polygonPart({
    name,
    after,
    nr,
    label,
    cut: which === 'front' && !wrapCut ? 1 : 2,
    enabled,
    shape: (sh) => {
      const { style, gathers, seat, waistToSeat, seatEase, flare, length: L, zip = 0, dartDepth, wrap = 0 } = shape(sh)
      const w = sh.store.get(`bodice.waist.${which}`)
      const back = which === 'back'
      const sewnWaist = w.seam - (back ? 0 : wrap)
      const Hq = (seat / 4) * (1 + seatEase)
      let pts
      let top
      let dartLegs = null
      if (style === 'gathered') {
        // (onto a loose, blousing bodice: at least as wide as its edge)
        top = Math.max(sewnWaist * gathers, Hq * 1.1, w.loose ?? 0)
        pts = [[0, 0], [top, 0], [top, L], [0, L]]
      } else {
        top = Math.max(Hq, sewnWaist)
        const D = top - sewnWaist
        const s = Math.min(D / 3, 20)
        const d = D - s
        const hem = top + (style === 'aline' ? flare : 0)
        // Its leg nearer the centre as far along as the bodice dart's, so that the two darts meet once closed
        const at = w.dart ? w.dartX - w.dart / 2 + d / 2 : w.dartX
        const x = Math.min(Math.max(at, d / 2 + 20), top - s - d / 2 - 20)
        const tipY = waistToSeat * dartDepth
        pts = [[0, 0]]
        if (d > 1) {
          pts.push([x - d / 2, 0], [x, tipY], [x + d / 2, 0])
          dartLegs = [Math.hypot(d / 2, tipY), Math.hypot(d / 2, tipY)]
        }
        // The side: in to the waist above the hip line, then straight or flared to the hem
        pts.push([top - s, 0], [top, waistToSeat], [hem, L], [0, L])
      }
      const n = pts.length
      // Allowance: the hem deep; centre front on the fold, centre back seamed
      const allowance = pts.map((_, i) => (i === n - 2 ? 3 : 1))
      // The waist edge sewn to the bodice (gathered: before gathering), and the side seam's length
      const waistEdge = (style === 'gathered' ? top : sewnWaist) + (back ? 0 : wrap)
      const side =
        style === 'gathered'
          ? L
          : Math.hypot(pts[n - 3][0] - pts[n - 4][0], pts[n - 3][1] - pts[n - 4][1]) + Math.hypot(pts[n - 2][0] - pts[n - 3][0], pts[n - 2][1] - pts[n - 3][1])
      if (wrap && !back) {
        pts[0][0] = -wrap
        pts[n - 1][0] = -wrap
      }
      sh.store.set(`bodice.skirt.${which}`, { waist: waistEdge, side, top, dartLegs })
      // Named corners for the pattern map, whatever the style adds (c0.. numbers shift with a dart)
      const P = (p) => new sh.Point(...p)
      sh.points.waistCentre = P(pts[0])
      sh.points.waistSide = P(pts[dartLegs ? 4 : 1])
      sh.points.hemSide = P(pts[n - 2])
      sh.points.hemCentre = P(pts[n - 1])
      if (dartLegs) {
        sh.points.dartTip = P(pts[2])
        sh.points.dartLegMid = P([(pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2])
      }
      return {
        points: pts,
        allowance,
        fold: back || wrap ? -1 : n - 1,
        notches: back && zip > 0 ? [[0, zip]] : [],
      }
    },
  })
}

/** A slit down centre front from the reshaped neck (after bodiceNeck), `length` mm, faced or bound
 * when sewn: marked on the piece, its end notched. Stores `bodice.neckSlit` { length } */
export function draftBodiceSlit(sh, { length }) {
  const { points, paths, Path, Snippet, snippets, store } = sh
  if (!(length > 0)) return
  const top = points.neckCf
  if (!(top.y + length < points.cfHem.y - 30)) throw new Error(`neck slit ${length.toFixed(0)} mm reaches the waist`)
  points.neckSlitEnd = top.shift(-90, length)
  paths.neckSlit = new Path().move(top).line(points.neckSlitEnd).addClass('mark')
  snippets.neckSlitEnd = new Snippet('notch', points.neckSlitEnd)
  store.set('bodice.neckSlit', { length })
}

const mirrorX = (p) => p.flipX()

/** A path's ops through `f`, in order, or from its end back to its start (`back`) */
function redrawn(Path, path, f, back = false) {
  const ops = path.ops.filter((op) => op.type !== 'close')
  const out = new Path().move(f(back ? ops.at(-1).to : ops[0].to))
  if (!back) {
    for (const op of ops.slice(1)) op.type === 'curve' ? out.curve(f(op.cp1), f(op.cp2), f(op.to)) : out.line(f(op.to))
    return out
  }
  for (let i = ops.length - 1; i > 0; i--) {
    const to = f(ops[i - 1].to)
    ops[i].type === 'curve' ? out.curve(f(ops[i].cp2), f(ops[i].cp1), to) : out.line(to)
  }
  return out
}

/** A closed outline from corner `a` round to corner `b`, the way it's drawn */
function outlineRun(Path, outline, a, b) {
  const ops = outline.ops.filter((op) => op.type !== 'close')
  if (!ops.at(-1).to.sitsOn(ops[0].to)) ops.push({ type: 'line', to: ops[0].to })
  const n = ops.length - 1 // the ops 1..n are its edges, n ending where it began
  const i = ops.findIndex((op) => op.to.sitsOn(a))
  if (i < 0) throw new Error('one shoulder: a corner is off the outline')
  const out = new Path().move(ops[i].to)
  for (let k = 1; k <= n; k++) {
    const op = ops[((i + k - 1) % n) + 1]
    op.type === 'curve' ? out.curve(op.cp1, op.cp2, op.to) : out.line(op.to)
    if (op.to.sitsOn(b)) return out
  }
  throw new Error('one shoulder: a corner is off the outline')
}

/**
 * One shoulder (after `bodiceNeck` and `dressWaist`; the back drafted first): a single edge over the front, and one over
 * the back, from the shoulder kept down to the side seam under the other arm, in place of the neck. The front becomes one
 * whole piece, seen from its right side, so the shoulder kept is the wearer's right. The back stays two halves, for the
 * zip between them, but they differ: `side` 'kept' has the shoulder, 'bare' (the wearer's left) doesn't, and is drawn mirrored.
 * `strap`: the shoulder's width there, x the back's shoulder. `drop` (mm): how far below the armhole, or the wearer's `armpit` where that's higher, the edge ends;
 * `snug` (mm): how far the bare side comes in there. `curve` (x the edge's length): how much the edge is hollowed.
 * Stores `bodice.oneShoulder.<which>` { edge, strap, side }.
 */
export function draftOneShoulder(sh, { which, side = 'kept', strap, drop, snug, curve, armpit = Infinity }) {
  const { points: p, paths, snippets, store, Path, Point, Snippet, macro } = sh
  const front = which === 'front'
  const outline = paths.seam
  const run = (a, b) => outlineRun(Path, outline, a, b)
  const onOutline = (q) => q && outline.ops.some((op) => op.to?.sitsOn(q))
  const centre = [p.joinCenter, front ? p.cfHem : p.waistCenter].find(onOutline)
  const earlier = front ? store.get('bodice.oneShoulder.back') : null
  // The edge, drawn with the bare side to the right (x more than 0) and the shoulder kept to the left
  const width = front ? earlier.strap : strap * p.hps.dist(p.shoulder)
  const inner = p.shoulder.shiftTowards(p.hps, width) // the shoulder's inner end, on the half as drafted
  let top // the edge's lower end, on the bare side seam
  let bareSide // the bare side, centre to `top`
  let sideLength // its side seam above the waist (or a raised join), the bust dart sewn
  if (front) {
    // As long as the back's, the bust dart sewn
    const lower = run(centre, p.bustDartTop)
    const below = run([p.sideHem, p.joinSide].find(onOutline), p.bustDartBottom).length()
    const left = earlier.side - below
    if (!(left > 4)) throw new Error('one shoulder: the edge reaches the bust dart')
    top = p.bustDartTop.shiftTowards(p.armhole.shift(180, snug), left)
    bareSide = lower.line(top)
    sideLength = earlier.side
  } else {
    const foot = [p.waistSide, p.joinSide].find(onOutline)
    const at = run(foot, p.armhole)
    // Below the wearer's own armpit (`armpit`, its height on the block): on sloping shoulders the block's armhole is lower
    // than that, and an edge measured from it ends at the bust, where nothing holds it up (a 3D drape showed it)
    const rise = Math.max(0, p.armhole.y - armpit)
    const line = foot.dist(p.armhole)
    top = rise > drop ? foot.shiftOutwards(p.armhole, rise - drop).shift(180, snug) : at.shiftAlong(at.length() - (drop - rise)).shift(180, snug)
    bareSide = run(centre, foot).line(top)
    sideLength = foot.dist(top)
  }
  const start = inner.flipX()
  const u = { x: (p.shoulder.x - p.hps.x) / p.shoulder.dist(p.hps), y: (p.shoulder.y - p.hps.y) / p.shoulder.dist(p.hps) }
  const k = start.dist(top) * curve
  // It leaves the shoulder square, and nears the side seam almost level, so that front and back run on into each other
  const edge = new Path().move(start).curve(new Point(start.x + u.y * k, start.y + u.x * k), top.shift(168, k), top)
  const middle = edge.intersectsX(0)[0]
  let length
  // The points of the half as drafted belong to the shoulder kept; the bare side's get names of their own
  if (front) {
    const kept = run(centre, p.shoulder).line(inner)
    paths.seam = bareSide.join(redrawn(Path, edge, (q) => q, true)).join(redrawn(Path, kept, mirrorX, true)).close().attr('class', 'fabric')
    length = edge.length()
    for (const [name, from] of Object.entries({ bareDartTop: 'bustDartTop', bareDartBottom: 'bustDartBottom', bareDartTip: 'bustDartTip', bareSide: 'sideHem', bareWaistDart: 'waistDartLeftMid', bareBust: 'bust' })) if (p[from]) p[name] = p[from].clone()
    if (onOutline(p.joinSide)) p.bareSide = p.joinSide.clone()
    // (`waistDart`: a dropped join's, drawn inside the piece)
    for (const [name, bare] of [['armhole'], ['dart', 'bareDart'], ['waistDart', 'bareWaistDart']]) {
      if (!paths[name]) continue
      const [cls, hidden] = [paths[name].attributes.get('class'), paths[name].hidden]
      if (bare) paths[bare] = paths[name].clone()
      paths[name] = redrawn(Path, paths[name], mirrorX)
      if (cls) paths[name].attr('class', cls)
      if (hidden) paths[name].hide()
    }
    for (const name of Object.keys(p)) if (!name.startsWith('bare') && !name.startsWith('__')) p[name] = p[name].flipX()
    for (const [name, s] of Object.entries(snippets)) {
      if (/bust-notch/i.test(name) && s.anchor.x > 1) snippets.bareBust = new Snippet('notch', p.bareBust)
      s.anchor = s.anchor.flipX()
    }
    delete snippets['cfBust-notch']
    p.edgeTop = start
    p.edgeCentre = middle
    p.bareTop = top
    delete p.neckCf
    delete p.neckPoint
  } else {
    // Each half meets the other on the centre back seam, where the edge crosses it
    const seam = run(p.neckCb, centre)
    const cb = seam.intersectsY(middle.y)[0]
    if (!cb) throw new Error('one shoulder: the edge misses the centre back')
    const lower = seam.split(cb)[1]
    const [onKept, onBare] = edge.split(middle)
    const ends = (path, from, to) => {
      path.ops[0].to = from
      path.ops.at(-1).to = to
      return path
    }
    if (side === 'kept') {
      const part = ends(redrawn(Path, onKept, mirrorX), inner, cb)
      paths.seam = lower.join(run(centre, p.shoulder)).line(inner).join(part).close().attr('class', 'fabric')
      length = part.length()
      p.edgeTop = inner
      delete p.neckPoint
      p.edgeCentre = cb
    } else {
      // The waist dart ends short of the edge
      const across = p.dartTip ? edge.intersectsX(p.dartTip.x)[0] : null
      const low = across ? across.y + Math.min(30, (p.dartBottomLeft.y - across.y) * 0.25) : 0
      const inside = paths.waistDart?.ops.some((op) => op.to?.sitsOn(p.dartTip)) // a dropped join's dart, drawn inside the piece
      if ((inside || onOutline(p.dartTip)) && p.dartTip.y < low) {
        const old = p.dartTip
        const foot = p.dartBottomLeft.y
        const drawIn = (q) => new Point(q.x, foot - ((foot - q.y) * (foot - low)) / (foot - old.y))
        const ops = inside ? paths.waistDart.ops : bareSide.ops
        const i = ops.findIndex((op) => op.to.sitsOn(old))
        for (const op of [ops[i], ops[i + 1]]) if (op.type === 'curve') Object.assign(op, { cp1: drawIn(op.cp1), cp2: drawIn(op.cp2) })
        ops[i].to = new Point(old.x, low)
        p.dartTip = ops[i].to.clone()
      }
      const part = ends(onBare, cb, top)
      length = part.length()
      const half = lower.join(bareSide).join(redrawn(Path, part, (q) => q, true))
      paths.seam = redrawn(Path, half, mirrorX, true).close().attr('class', 'fabric')
      p.edgeCentre = cb
      p.bareTop = top
      p.bareSide = [p.waistSide, p.joinSide].find(onOutline).clone()
      for (const k_ of Object.keys(snippets)) if (/pitch/i.test(k_)) delete snippets[k_]
      for (const name of ['armhole', 'armholeToPitch']) delete paths[name]
      if (paths.waistDart) paths.waistDart = redrawn(Path, paths.waistDart, mirrorX).close().addClass('mark dashed')
      for (const name of ['shoulder', 'neckPoint', 'armhole']) delete p[name]
      for (const name of Object.keys(p)) if (!name.startsWith('__')) p[name] = p[name].flipX()
      for (const s of Object.values(snippets)) s.anchor = s.anchor.flipX()
    }
    delete p.neckCb
  }
  macro('rmscalebox')
  macro('rmcutonfold')
  allowanceOffFold(sh, paths.seam)
  store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: false })
  const foot = centre.y
  const x = front ? 0 : p.edgeCentre.x + Math.sign(paths.seam.bbox().topLeft.x + paths.seam.bbox().bottomRight.x) * 22
  macro('rmgrainline')
  macro('grainline', { from: new Point(x, foot - 15), to: new Point(x, p.edgeCentre.y + (foot - p.edgeCentre.y) * 0.15) })
  const box = paths.seam.bbox()
  // The title and the note clear of the darts: on the front above them, on a back beside its one dart
  const tall = foot - middle.y
  p.title = front ? new Point(box.topLeft.x * 0.5, middle.y + tall * 0.2) : new Point((box.topLeft.x + box.bottomRight.x) / 2 - (box.bottomRight.x - box.topLeft.x) * 0.12, middle.y + tall * 0.62)
  const [from, to] = front ? [box.topLeft.x * 0.5, box.bottomRight.x * 0.5] : [p.edgeCentre.x, p.dartTip?.x ?? (box.topLeft.x + box.bottomRight.x) / 2]
  const noteY = front ? middle.y + tall * 0.12 : foot - 30
  paths.rightSideUp = new Path().move(new Point(Math.min(from, to), noteY)).line(new Point(Math.max(from, to), noteY)).addClass('hidden').addText('cut one, right side up', 'center text-sm')
  store.set(`bodice.oneShoulder.${front ? 'front' : side === 'kept' ? 'back' : 'bare'}`, { edge: length, strap: width, side: sideLength })
}
