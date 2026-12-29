// A three-piece body's front (lib/body3.mjs) cut through at the waist, as an officer's service frock is: above the seam,
// two short darts under the breast pocket; below it a skirt whose top is hollowed, so that it springs out over the
// hips. Both are cut from the whole front, drafted and hidden, and so is the lining; the back and side bodies
// stay whole. Each part is turned as one, so its body seam and armhole keep their lengths.
// Also the service frock's pockets: a bellows patch and a flap with three points.
// Store: `coat.serviceFront` { top, waist, dart, hinge, hem, seamAbove, seamBelow }, `coat.pockets`.
import { cleanup, title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'
import { markPocket } from './pockets.mjs'

const turned = (path, Path, deg, about) => {
  const f = (q) => q.rotate(deg, about)
  const out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out.move(f(op.to))
    else if (op.type === 'line') out.line(f(op.to))
    else if (op.type === 'curve') out.curve(f(op.cp1), f(op.cp2), f(op.to))
  }
  return out
}

/**
 * Where a path crosses the height `y`, left to right. FreeSewing's `intersectsY` can miss a joint between two curves that
 * is on the line itself, as the body seam's is at the waist, a rounding error off the end of each
 */
export function crossings(path, y) {
  const joints = path.ops.filter((op) => op.to && Math.abs(op.to.y - y) < 0.01).map((op) => op.to)
  return [...path.intersectsY(y), ...joints].sort((a, b) => a.x - b.x)
}

/**
 * A path in two at `at`, a point on it. FreeSewing's `split` can lose the rest of a path cut at, or a rounding error
 * from, a joint between two of its curves, as a waist often is: here a joint within 0.1 mm is where it's cut
 */
export function partAt(path, at, Path) {
  const steps = []
  let from
  for (const op of path.ops) {
    if (op.type === 'line' || op.type === 'curve') steps.push({ from, op })
    from = op.to ?? from
  }
  const draw = (list) => {
    const out = new Path().move(list[0].from)
    for (const { op } of list) op.type === 'line' ? out.line(op.to) : out.curve(op.cp1, op.cp2, op.to)
    return out
  }
  const joint = steps.findIndex((s, i) => i < steps.length - 1 && s.op.to.dist(at) < 0.1)
  if (joint >= 0) return [draw(steps.slice(0, joint + 1)), draw(steps.slice(joint + 1))]
  // The step it lies on: the one it adds least length to
  const off = ({ from: a, op }) => {
    if (op.type === 'line') return a.dist(at) + at.dist(op.to) - a.dist(op.to)
    const near = draw([{ from: a, op }]).intersectsY(at.y).map((p) => p.dist(at))
    return near.length ? Math.min(...near) : Infinity
  }
  const [least, k] = steps.map((s, i) => [off(s), i]).sort((p, q) => p[0] - q[0])[0]
  if (!(least < 0.5)) throw new Error('service front: no such point on the path')
  const { from: a, op } = steps[k]
  const [first, second] = op.type === 'line' ? [new Path().move(a).line(at), new Path().move(at).line(op.to)] : draw([steps[k]]).split(at)
  return [k ? draw(steps.slice(0, k)).join(first) : first, k < steps.length - 1 ? second.join(draw(steps.slice(k + 1))) : second]
}

/**
 * The skirt below the waist, from the edges of a whole front or its lining: `edge` runs down from the waist to the
 * hem, `seam` up from the hem to the waist. The part beyond `x` is turned `spring` degrees about the waist there.
 */
function skirtOf({ Path, Point }, { edge, seam, hem, x, spring }) {
  const L = edge.start()
  const K = new Point(x, L.y)
  const side = turned(seam, Path, spring, K)
  const R = side.end()
  const a = (spring * Math.PI) / 180
  const top = new Path().move(L).curve(new Point(L.x + (K.x - L.x) * 0.7, L.y), new Point(R.x - (R.x - K.x) * 0.7 * Math.cos(a), R.y + (R.x - K.x) * 0.7 * Math.tan(a)), R)
  // The hem in one sweep: level from the front, and square to the seam
  const [h0, h1] = [edge.end(), side.start()]
  const w = h1.x - h0.x
  const up = side.shiftAlong(Math.min(30, side.length() * 0.3))
  const n = { x: -(h1.y - up.y), y: h1.x - up.x } // along the hem, back toward the front
  const l = Math.hypot(n.x, n.y) || 1
  const s = Math.sign(n.x) < 0 ? 1 : -1
  const sweep = hem ?? new Path().move(h0).curve(new Point(h0.x + w * 0.4, h0.y), new Point(h1.x + (s * n.x * w * 0.35) / l, h1.y + (s * n.y * w * 0.35) / l), h1)
  return { L, R, K, side, top, sweep }
}

/** What both panels are cut from: the whole front's edge, body seam and the rest, split at the waist */
function split(sh) {
  const { points, paths } = sh
  const y = points.cfWaist.y
  const L = crossings(paths.edge, y)[0]
  const [edgeAbove, edgeBelow] = partAt(paths.edge, L, sh.Path)
  const R = crossings(paths.saBase, y).at(-1)
  const [seamBelow, rest] = partAt(paths.saBase, R, sh.Path)
  return { y, L, R, edgeAbove, edgeBelow, seamBelow, rest }
}

/**
 * A panel of the front, `panel` (body, skirt), on a part from the hidden whole front. `args(sh)`, in mm unless said:
 * `dart`: how much each of the two darts takes in; `dartTop`: how far they reach up from the waist; `dartAt`: their
 * middle, x the waist from the front edge, and `dartApart`; `spring`: degrees the skirt is opened. Patch pockets marked:
 * `breast`, `hip` (lib/pockets.mjs's), kept clear of the seams.
 */
export const serviceFrontPart = ({ name, from, after, panel, nr, label, args }) => ({
  name,
  from,
  after,
  hide: { inherited: true },
  draft: (sh) => {
    const buttons = Object.keys(sh.snippets).filter((k) => /^button/.test(k))
    const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
    const s = split(sh)
    const a = args(sh)
    const roll = paths.roll?.clone()
    const sleeveMark = sh.snippets.armhole?.anchor.clone()
    cleanup(sh, ['edge', 'hemBase', 'saBase'])
    for (const k of ['edge', 'hemBase', 'saBase']) paths[k].hide()
    const at = { x: s.L.x + (s.R.x - s.L.x) * a.dartAt }
    const skirt = skirtOf(sh, { edge: s.edgeBelow, seam: s.seamBelow, x: at.x, spring: a.spring })
    const waist = skirt.top.length()

    if (panel === 'skirt') {
      paths.edge = s.edgeBelow.clone().hide()
      paths.hemBase = skirt.sweep.clone().hide()
      paths.bodySeam = skirt.side.clone().hide()
      paths.waistSeam = skirt.top.clone().hide()
      Object.assign(points, { waistEdge: skirt.L, waistSide: skirt.R, hemSide: skirt.side.start(), hemEdge: s.edgeBelow.end() })
      const round = paths.edge.join(paths.hemBase).join(paths.bodySeam).join(skirt.top.reverse())
      paths.seam = round.close().unhide().addClass('fabric')
      if (sa) {
        const [e, h, b, t] = [[paths.edge, 1], [paths.hemBase, 3], [paths.bodySeam, 1], [skirt.top.reverse(), 1]].map(([p, k]) => p.offset(sa * k))
        paths.sa = e.line(h.start()).join(h).line(b.start()).join(b).line(t.start()).join(t).close().unhide().addClass('fabric sa')
      }
      if (a.hip?.w > 0) {
        // On the skirt as it now lies: clear of the button edge and the body seam, down its whole depth
        const p = { ...a.hip }
        const seamAt = (y) => skirt.side.intersectsY(Math.min(y, points.hemSide.y - 1))[0]?.x ?? points.hemSide.x
        p.y = Math.max(...skirt.top.intersectsX(p.x).map((q) => q.y)) + p.below
        const room = Math.min(seamAt(p.y), seamAt(p.y + p.h)) - p.side - p.x
        p.w = Math.min(p.w, room - p.wider / 2)
        p.x += p.wider / 2
        const low = paths.hemBase.intersectsX(p.x + p.w / 2)[0]?.y ?? points.hemSide.y
        p.h = Math.min(p.h, low - p.above - p.y)
        paths.hipPocket = new Path().move(new Point(p.x, p.y)).line(new Point(p.x - p.wider / 2, p.y + p.h)).line(new Point(p.x + p.w + p.wider / 2, p.y + p.h)).line(new Point(p.x + p.w, p.y)).close().addClass('mark dashed')
        paths.hipFlap = new Path().move(new Point(p.x - 3, p.y - p.gap)).line(new Point(p.x + p.w + 3, p.y - p.gap)).addClass('mark')
        store.set('coat.pockets', { ...(store.get('coat.pockets', null) ?? {}), hip: p })
      }
      store.set('coat.serviceFront', { ...store.get('coat.serviceFront'), hem: paths.hemBase.length(), seamBelow: paths.bodySeam.length() })
      macro('grainline', { from: new Point(s.L.x + (s.R.x - s.L.x) * 0.15, points.hemEdge.y - 50), to: new Point(s.L.x + (s.R.x - s.L.x) * 0.15, s.y + 25) })
      title(macro, { at: new Point(at.x, s.y + (points.hemSide.y - s.y) * 0.8), nr, title: label, scale: 0.5 })
    } else {
      // Turned about a point on the armhole until the waist has the darts' cloth in it
      const rest = s.rest // up the seam, round the armhole, over the shoulder and down the lapel to the break
      const armStart = points.seamStart
      const upperArm = rest.split(armStart)[1].split(points.s3ArmholeSplit)[0]
      const H = upperArm.shiftAlong(upperArm.length() * 0.3)
      points.hinge = H
      const total = 2 * a.dart
      const deg = (Math.asin(Math.min(0.4, total / (s.y - H.y))) * 180) / Math.PI
      const [below, above] = rest.split(H)
      const outer = turned(below, Path, deg, H)
      const R = outer.start()
      const line = new Path().move(s.L).curve(new Point(s.L.x + (R.x - s.L.x) * 0.4, s.y), R.shiftFractionTowards(new Point(at.x, s.y), 0.4), R)
      // What's left over once the skirt is on is what the darts take, half each
      const each = (line.length() - waist) / 2
      const middle = line.length() * a.dartAt
      const reach = Math.min(a.dartTop, (s.y - points.armhole.y) * 0.8)
      for (const [k, off] of [[1, -a.dartApart / 2], [2, a.dartApart / 2]]) {
        const [p, q] = [line.shiftAlong(middle + off - each / 2), line.shiftAlong(middle + off + each / 2)]
        const mid = p.shiftFractionTowards(q, 0.5)
        const top = mid.shift(p.angle(q) + 90, reach)
        Object.assign(points, { [`dart${k}In`]: p, [`dart${k}Out`]: q, [`dart${k}Top`]: top })
        paths[`dart${k}`] = new Path().move(p).line(top).line(q).addClass('mark')
        for (const [e, pt] of [['In', p], ['Out', q]]) snippets[`dart${k}${e}`] = new Snippet('notch', pt)
      }
      paths.edge = s.edgeAbove.clone().hide()
      paths.waistSeam = line.clone().hide()
      Object.assign(points, { waistEdge: s.L, waistSide: R, seamStart: armStart.rotate(deg, H) })
      const [bodySeam, lowArm] = outer.split(points.seamStart)
      paths.bodySeam = bodySeam.clone().hide()
      paths.armhole = lowArm.clone().join(above.split(points.s3ArmholeSplit)[0]).hide()
      const lapel = above
      paths.neckline = above.split(points.s3CollarSplit)[1].clone().hide()
      paths.seam = outer.clone().join(lapel).join(paths.edge).join(line).close().unhide().addClass('fabric')
      if (sa) paths.sa = trimmedOffset(paths.seam, sa, true).close().addClass('fabric sa')
      if (roll) paths.roll = roll.unhide().addClass('help dotted')
      snippets.gorge = new Snippet('notch', points.gorge)
      snippets.seamStart = new Snippet('notch', points.seamStart)
      // The sleeve's mark, turned with the armhole if it lies on that part of it
      if (sleeveMark) snippets.armhole = new Snippet('notch', sleeveMark.y > H.y ? sleeveMark.rotate(deg, H) : sleeveMark)
      if (a.breast?.w > 0) {
        const p = { ...a.breast }
        // Clear of the armhole and seam as they now lie, and of the waist
        const edgeAt = (y) => Math.min(...[...paths.armhole.intersectsY(y), ...paths.bodySeam.intersectsY(y)].map((q) => q.x), points.waistSide.x)
        p.w = Math.min(p.w, Math.min(edgeAt(p.y - p.gap) + p.side * 0.4, edgeAt(p.y), edgeAt(p.y + p.h)) - p.side - p.x)
        store.set('coat.pockets', { ...(store.get('coat.pockets', null) ?? {}), breast: p })
        markPocket(sh, 'breastPocket', p)
        paths.breastFlapLine = new Path().move(new Point(p.x - 3, p.y - p.gap)).line(new Point(p.x + p.w + 3, p.y - p.gap)).addClass('mark')
      }
      store.set('coat.serviceFront', { top: waist, waist: line.length(), dart: each, hinge: H.y, seamAbove: bodySeam.length(), armhole: paths.armhole.length() })
      macro('grainline', { from: new Point(points.cfNeck.x + 12, s.y - 15), to: new Point(points.cfNeck.x + 12, points.lapelBreak.y + 12) })
      title(macro, { at: new Point(at.x * 0.9, points.s3CollarSplit.y + (points.armhole.y - points.s3CollarSplit.y) * 0.62), nr, title: label, scale: 0.5 })
    }
    for (const b of buttons) if (points[b] && points[b].y < s.y === (panel === 'body')) snippets[b] = new Snippet(/hole/.test(b) ? 'buttonhole' : 'button', points[b])
    snippets.waistEdge = new Snippet('notch', points.waistEdge)
    snippets.waistSide = new Snippet('notch', points.waistSide)
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
    return part
  },
})

/**
 * The front's lining, `panel` (body, skirt), cut at the waist as the front is, on a part from the whole lining (hidden):
 * the body plain, with no darts, and the skirt with the same spring. `args` as the front's.
 */
export const serviceLiningPart = ({ name, from, after, panel, nr, label, enabled = () => true, args }) => ({
  name,
  from,
  after,
  hide: { inherited: true },
  draft: (sh) => {
    const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, options, part } = sh
    if (!enabled(options)) return part.hide()
    const whole = new Path()
    for (const op of paths.seam.ops) {
      if (op.type === 'move') whole.move(op.to)
      else if (op.type === 'line') whole.line(op.to)
      else if (op.type === 'curve') whole.curve(op.cp1, op.cp2, op.to)
    }
    const mark = panel === 'body' ? paths.insideWelt?.clone() : null
    const y = points.cfWaist.y
    const a = args(sh)
    cleanup(sh, [])
    // The whole lining runs from the facing's foot round the hem, up the seam and back down the facing's inner edge
    const hits = crossings(whole, y)
    const [L, R] = [hits[0], hits.at(-1)]
    const [round, after1] = partAt(whole, R, Path)
    const [over, down] = partAt(after1, L, Path)
    const foot = points.hem
    const seam = partAt(round, foot, Path)[1]
    const front = store.get('coat.frontEdge')
    const x = -front.ext + (R.x + front.ext) * a.dartAt
    if (panel === 'skirt') {
      const k = skirtOf(sh, { edge: down, seam, x: Math.max(x, L.x + 10), spring: a.spring })
      paths.seam = down.clone().join(k.sweep).join(k.side).join(k.top.reverse()).close().unhide().addClass('lining')
      Object.assign(points, { waistEdge: k.L, waistSide: k.R, hemSide: k.side.start() })
      paths.waistSeam = k.top.clone().hide()
    } else {
      paths.seam = over.clone().line(R).close().unhide().addClass('lining')
      Object.assign(points, { waistEdge: L, waistSide: R })
      paths.waistSeam = new Path().move(L).line(R).hide()
      if (mark) paths.insideWelt = mark.unhide().addClass('mark')
    }
    if (sa) paths.sa = trimmedOffset(paths.seam, sa, true).close().addClass('lining sa')
    for (const q of ['waistEdge', 'waistSide']) snippets[q] = new Snippet('notch', points[q])
    store.set(['coat', 'serviceLining', panel], { waist: paths.waistSeam.length() })
    const gx = L.x + (R.x - L.x) * 0.5
    macro('grainline', panel === 'skirt' ? { from: new Point(gx, foot.y - 30), to: new Point(gx, y + 25) } : { from: new Point(gx, y - 20), to: new Point(gx, points.armhole.y + 10) })
    store.cutlist.setCut({ cut: 2, from: 'lining' })
    title(macro, { at: new Point(gx, panel === 'skirt' ? y + (foot.y - y) * 0.45 : y - (y - points.armhole.y) * 0.4), nr, title: label, scale: 0.4 })
    return part
  },
})

/**
 * A bellows patch for pocket `key` of `coat.pockets` ({ w, h, wider, topHem, bellows }): `wider` at its foot than at its
 * mouth, with `bellows` mm more cloth down both sides and across the foot, folded under, and its corners cut away.
 */
export const bellowsPocketPart = ({ name, after, key, nr, label, cut = 2, enabled = () => true }) => ({
  name,
  after,
  draft: ({ points, paths, Path, Point, snippets, Snippet, store, sa, macro, options, part }) => {
    const p = store.get('coat.pockets', null)?.[key]
    if (!enabled(options) || !(p?.w > 0)) return part.hide()
    const P = (x, y) => new Point(x, y)
    const { w, h, wider, bellows: b, topHem } = p
    const lean = wider / 2 / h
    const x = (y) => -lean * y // the finished left side at depth y
    paths.seam = new Path()
      .move(P(-b, -topHem))
      .line(P(x(h) - b, h))
      .line(P(x(h), h))
      .line(P(x(h), h + b))
      .line(P(w - x(h), h + b))
      .line(P(w - x(h), h))
      .line(P(w - x(h) + b, h))
      .line(P(w + b, -topHem))
      .close()
      .addClass('fabric')
    if (sa) paths.sa = trimmedOffset(paths.seam, sa, true).close().addClass('fabric sa')
    paths.finished = new Path().move(P(0, 0)).line(P(x(h), h)).line(P(w - x(h), h)).line(P(w, 0)).addClass('mark dashed').addText('fold under: the finished pocket', 'center text-sm')
    paths.fold = new Path().move(P(-b, 0)).line(P(w + b, 0)).addClass('help dashed')
    Object.assign(points, { mouthLeft: P(0, 0), mouthRight: P(w, 0), footLeft: P(x(h), h), footRight: P(w - x(h), h) })
    points.button = P(w / 2, h * 0.12)
    snippets.button = new Snippet('button', points.button)
    store.cutlist.setCut({ cut, from: 'fabric' })
    macro('grainline', { from: P(w * 0.2, h * 0.85), to: P(w * 0.2, h * 0.15) })
    title(macro, { at: P(w * 0.4, h * 0.5), nr, title: label, scale: 0.4 })
    return part
  },
})

/** A flap for pocket `key`: `points` 3 gives it a point at each corner and one in the middle, hollowed between; 0, square */
export const serviceFlapPart = ({ name, after, key, nr, label, cut = 2, pointed = false, enabled = () => true }) => ({
  name,
  after,
  draft: ({ points, paths, Path, Point, snippets, Snippet, store, sa, macro, options, part }) => {
    const p = store.get('coat.pockets', null)?.[key]
    if (!enabled(options) || !(p?.w > 0)) return part.hide()
    const P = (x, y) => new Point(x, y)
    const [w, h] = [p.w + 6, p.flapH]
    const dip = h * 0.24
    const foot = new Path().move(P(0, h - (pointed ? dip * 0.35 : 0)))
    if (pointed) {
      for (const [x0, x1, y0, y1] of [[0, w / 2, h - dip * 0.35, h], [w / 2, w, h, h - dip * 0.35]]) foot.curve(P(x0 + (x1 - x0) * 0.3, y0 - (x0 ? dip * 1.1 : dip)), P(x0 + (x1 - x0) * 0.7, y1 - (x0 ? dip : dip * 1.1)), P(x1, y1))
    } else foot.line(P(w, h))
    paths.foot = foot.clone().hide()
    paths.seam = foot.line(P(w, 0)).line(P(0, 0)).close().addClass('fabric')
    if (sa) paths.sa = trimmedOffset(paths.seam, sa, true).close().addClass('fabric sa')
    points.topLeft = P(0, 0)
    points.topRight = P(w, 0)
    points.buttonhole = P(w / 2, h - Math.max(14, h * 0.24))
    snippets.buttonhole = new Snippet('buttonhole', points.buttonhole)
    store.cutlist.setCut([{ cut, from: 'fabric' }, { cut, from: 'lining' }])
    macro('grainline', { from: P(w * 0.14, h * 0.6), to: P(w * 0.14, h * 0.12) })
    title(macro, { at: P(w * 0.32, h * 0.32), nr, title: label, scale: 0.28 })
    return part
  },
})
