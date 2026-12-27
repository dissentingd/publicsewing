// A knit top gathered into a square-necked yoke (the tunic top), on FreeSewing's Bibi: one body piece, the same
// front and back, two yokes, and a short sleeve gathered at its head. The idea of a jersey body gathered below a
// yoke, with elastic below the waist or a flared hem, is the source's; the lines and amounts are ours.
import { title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'

const FLAT = 0.2 // of the yoke's half width, by the armhole: sewn flat, not gathered

/** Halve in on the number between `lo` and `hi` where `big(x)` turns true */
const search = (lo, hi, big) => {
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (big(mid)) hi = mid
    else lo = mid
  }
  return (lo + hi) / 2
}

/**
 * Bibi's back made into the body of a yoked top, cut twice on the fold for the front and the back. The yoke's
 * lower edge lies level, `yokeDepth` of the way from the shoulder's end down to the underarm, and ends `inset` mm inside
 * Bibi's armhole; from there the armhole curves to the underarm. The neck is square: `neckWidth` of the way
 * along the shoulder, `frontDepth` and `backDepth` of the way down to the yoke's edge, all opened further where the
 * `head` would have to stretch it by more than `stretch`. `gather` (x the yoke's width) is added at the fold,
 * `length` mm of body below the waist, and `flare` (x the side seam's length) at the hem. `casing`: { drop, height }
 * marks a casing for elastic that far below the waist. Store `knit.tunic`, which the yokes and sleeve are drawn from.
 */
export function draftTunicBody(sh, { yokeDepth, inset, neckWidth, frontDepth, backDepth, snug, gather, length, flare, hem = 3, casingDrop = 0, casingHeight = 0, head, stretch }) {
  const { points: p, paths, snippets, Snippet, Path, Point, store, sa, macro } = sh
  const { hps, shoulder, armhole: B } = p
  const waistY = p.cbWaist.y

  // The yoke: its lower corner C, and the shoulder seam from the neck N to E, straight above C
  const y = shoulder.y + (B.y - shoulder.y) * yokeDepth
  const C = new Point(Math.min(paths.armhole.intersectsY(y)[0]?.x ?? shoulder.x, shoulder.x, B.x) - inset, y)
  const onShoulder = (x) => new Point(x, hps.y + ((shoulder.y - hps.y) * (x - hps.x)) / (shoulder.x - hps.x))
  const E = onShoulder(C.x)
  const strap = Math.max(18, (E.x - hps.x) * 0.3) // the least shoulder left
  const least = Math.max(15, y * 0.16) // the least yoke left below the neck
  // `open` 0: the neck as chosen; 1: as far as it goes
  const neckAt = (open) => {
    const x = hps.x + (E.x - hps.x) * neckWidth
    const N = onShoulder(x + Math.max(0, E.x - strap - x) * open)
    N.y += snug // the neck edge is drawn in a little, so that it lies on the body
    const depth = (d) => {
      const own = N.y + (y - N.y) * d
      return own + Math.max(0, y - least - own) * open
    }
    const [front, back] = [depth(frontDepth), depth(backDepth)]
    return { N, front, back, round: 4 * N.x + 2 * (front - N.y + back - N.y) }
  }
  const need = head / (1 + stretch)
  const open = neckAt(0).round >= need ? 0 : search(0, 1, (o) => neckAt(o).round >= need)
  const neck = neckAt(open)

  // The body, its fold moved out by the gathers
  const g = C.x * gather
  const long = waistY + length - B.y
  const out = Math.max(0, p.hem.x - B.x) * Math.min(1, long / (p.hem.y - B.y)) + long * flare
  const under = B.clone()
  const side = new Point(B.x + out, B.y + Math.sqrt(long ** 2 - out ** 2))
  const top = new Point(-g, y)
  const foot = new Point(-g, B.y + long)
  const hole = new Path().move(under).curve(new Point(C.x + (B.x - C.x) * 0.35, B.y), new Point(C.x, B.y - (B.y - y) * 0.45), C)
  // The hem meets the fold and the side seam square
  const reach = (side.x - foot.x) * 0.35
  const down = { x: out / long, y: (side.y - B.y) / long }
  const hemLine = new Path().move(foot).curve(foot.translate(reach, 0), side.translate(-reach * down.y, reach * down.x), side)
  for (const k of Object.keys(paths)) if (!k.startsWith('__')) delete paths[k]
  for (const k of Object.keys(snippets)) delete snippets[k]
  Object.assign(p, { yokeCorner: C, yokeFold: top, hemFold: foot, hemSide: side, underarm: under })
  paths.hem = hemLine.clone().hide()
  paths.sideSeam = new Path().move(side).line(under).hide()
  paths.armhole = hole.clone().hide()
  paths.gathers = new Path().move(C).line(top).hide()
  const edge = new Path().move(side).line(under).join(hole).line(top)
  paths.seam = hemLine.clone().join(edge).line(foot).close().attr('class', 'fabric')
  if (sa) {
    const h = hemLine.offset(sa * hem)
    const e = trimmedOffset(edge, sa)
    paths.sa = new Path().move(foot).line(h.start()).join(h).line(e.start()).join(e).line(top).attr('class', 'fabric sa')
  }
  const flat = C.x * FLAT
  snippets.gather = new Snippet('notch', new Point(C.x - flat, y))
  macro('rmcutonfold')
  macro('rmtitle')
  macro('cutonfold', { from: top, to: foot, grainline: true })
  store.cutlist.setCut({ cut: 2, from: 'fabric', onFold: true })
  // The casing's two lines of stitching, and half the body's width there
  let casing = null
  if (casingHeight > 0) {
    const at = (yy) => new Point(B.x + (out * (yy - B.y)) / (side.y - B.y), yy)
    const y0 = waistY + casingDrop
    const y1 = y0 + casingHeight
    if (!(y1 < side.y - 15)) throw new Error('the waist casing runs off the hem')
    for (const [k, yy] of [['casingTop', y0], ['casingFoot', y1]]) paths[k] = new Path().move(new Point(-g, yy)).line(at(yy)).attr('class', 'mark dashed')
    casing = { width: 2 * (at((y0 + y1) / 2).x + g), height: casingHeight }
  }
  p.title = new Point(-g + (B.x + g) * 0.35, B.y + (waistY - B.y) * 0.4)
  store.set(['knit', 'tunic'], {
    C: { x: C.x, y }, E: { x: E.x, y: E.y }, N: { x: neck.N.x, y: neck.N.y }, front: neck.front, back: neck.back,
    neck: neck.round, open, flat, gathers: C.x + g, yoke: C.x,
    armhole: { body: hole.length(), yoke: y - E.y, whole: 2 * (hole.length() + y - E.y) },
    side: long, hem: 4 * hemLine.length(), casing,
  })
}

/** The yoke, `which` front or back, cut twice on the fold: one outside, one to line it */
export const squareYokePart = ({ name, after, nr, label, which }) => ({
  name,
  after,
  draft: ({ points: p, paths, snippets, Snippet, Path, Point, store, sa, macro, part }) => {
    const t = store.get(['knit', 'tunic'])
    const at = (x, y) => new Point(x, y)
    p.neckFold = at(0, t[which])
    p.yokeFold = at(0, t.C.y)
    p.yokeCorner = at(t.C.x, t.C.y)
    p.shoulderEnd = at(t.E.x, t.E.y)
    p.neckPoint = at(t.N.x, t.N.y)
    p.neckCorner = at(t.N.x, t[which])
    const edge = new Path().move(p.yokeFold).line(p.yokeCorner).line(p.shoulderEnd).line(p.neckPoint).line(p.neckCorner).line(p.neckFold)
    paths.seam = edge.clone().line(p.yokeFold).close().attr('class', 'fabric')
    if (sa) {
      const e = trimmedOffset(edge, sa)
      paths.sa = new Path().move(p.yokeFold).line(e.start()).join(e).line(p.neckFold).attr('class', 'fabric sa')
    }
    snippets.gather = new Snippet('notch', at(t.C.x - t.flat, t.C.y))
    store.cutlist.setCut({ cut: 2, from: 'fabric', onFold: true })
    macro('cutonfold', { from: p.neckFold, to: p.yokeFold, grainline: true, offset: Math.min(15, (t.C.y - t[which]) * 0.3) })
    title(macro, { at: at(t.N.x * 0.3, t[which] + (t.C.y - t[which]) * 0.45), nr, title: label, scale: 0.35 })
    return part
  },
})

/**
 * A short sleeve gathered at its head, for the yoked top's armhole. Its underarm curves are as long as the body's, and
 * between them the head rises until it is `gather` more than the yokes' edges it's gathered to. `width` round the arm,
 * `length` of the underarm seam, `flare` (x that length) out at each side of the hem. Store `knit.tunicSleeve`
 */
export const gatheredHeadSleevePart = ({ name, after, nr, label, enabled = () => true, size, hem = 2.5 }) => ({
  name,
  after,
  draft: (sh) => {
    const { points: p, paths, snippets, Snippet, Path, Point, store, sa, macro, options, part } = sh
    if (!enabled(options)) return part.hide()
    const t = store.get(['knit', 'tunic'])
    const { width, gather, length, flare } = size(sh)
    // From the underarm, hollowed, to the notch where the yoke begins; `w` is half the sleeve's width
    const lower = (d, w = 0) => new Path().move(new Point(w, 0)).curve(new Point(w - d * 0.4, 0), new Point(w - d * 0.62, -d * 0.36), new Point(w - d * 0.8, -d * 0.6))
    const d = search(0, t.armhole.body * 1.5, (x) => lower(x).length() >= t.armhole.body)
    const flip = (q) => new Point(-q.x, q.y)
    // The head, over the end of the shoulder: `h` high above the notches
    const head = (h, w) => {
      const F = lower(d, w).end()
      const T = new Point(0, F.y - h)
      return new Path().move(F).curve(F.translate(-h * 0.12, -h * 0.55), T.translate(F.x * 0.6, 0), T).curve(T.translate(-F.x * 0.6, 0), flip(F).translate(h * 0.12, -h * 0.55), flip(F))
    }
    // Its gathers come from a wider sleeve; or, on an arm so full that it's wide enough already, from a lower head
    const want = 2 * t.armhole.yoke * (1 + gather)
    const least = Math.max(width / 2, d * 0.8 + 15)
    const rise = t.armhole.yoke * 0.75
    const wide = head(rise, least).length() >= want
    const w = wide ? least : search(least, least + want, (x) => head(rise, x).length() >= want)
    const h = wide ? search(rise * 0.2, rise, (x) => head(x, w).length() >= want) : rise
    const right = lower(d, w)
    const F = right.end()
    const crown = head(h, w)
    const left = new Path().move(flip(F)).curve(flip(right.ops[1].cp2), flip(right.ops[1].cp1), new Point(-w, 0))
    const [R, L] = [new Point(w + length * flare, length), new Point(-w - length * flare, length)]
    Object.assign(p, { underarmFront: new Point(w, 0), underarmBack: new Point(-w, 0), hemFront: R, hemBack: L, headTop: new Point(0, F.y - h) })
    const edge = new Path().move(R).line(p.underarmFront).join(right).join(crown).join(left).line(L)
    const foot = new Path().move(L).line(R)
    paths.capFront = right.clone().hide()
    paths.crown = crown.clone().hide()
    paths.capBack = left.clone().hide()
    paths.seam = foot.clone().join(edge).close().attr('class', 'fabric')
    if (sa) {
      const e = trimmedOffset(edge, sa)
      const deep = foot.offset(sa * hem)
      paths.sa = deep.line(e.start()).join(e).line(deep.start()).attr('class', 'fabric sa')
    }
    for (const [k, at] of [['front', F], ['back', flip(F)], ['top', p.headTop]]) snippets[k] = new Snippet('notch', at)
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
    macro('grainline', { from: new Point(0, length - 8), to: new Point(0, p.headTop.y + 15) })
    title(macro, { at: new Point(w * 0.12, F.y * 0.6), nr, title: label, scale: 0.5 })
    store.set(['knit', 'tunicSleeve'], { cap: right.length(), crown: crown.length(), gathered: 2 * t.armhole.yoke, underarm: R.dist(p.underarmFront), hem: L.dist(R), width: 2 * w })
    return part
  },
})
