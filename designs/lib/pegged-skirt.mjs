// The front of a pegged skirt: full over the hips and narrow at the hem. A straight skirt's front quarter
// (lib/straight-skirt.mjs), its side drawn in to the hem, is cut along slanting lines from the waist down to the side
// seam. Each cut stays joined at the side seam, where it turns, and opens at the waist into a pleat. The shaping a dart
// would take goes into the pleats as well. The opening's edge at the waist is shaped so that, folded, it lies
// along the waist. The back is the straight skirt's own.
//
// Drawn from centre front (x = 0) to the side. Store: `skirt.straight.front` and `skirt.band.front`, as the straight
// skirt's front keeps them for its back and band, and `skirt.pegged` { pleats: [{ fold, angle }], opened }.
import { title } from './coat.mjs'
import { straightQuarter, straightSide } from './straight-skirt.mjs'

const mapped = (Path, path, f) => {
  const out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out.move(f(op.to))
    else if (op.type === 'line') out.line(f(op.to))
    else if (op.type === 'curve') out.curve(f(op.cp1), f(op.cp2), f(op.to))
  }
  return out
}

/**
 * A quarter's waist opened into pleats that fan to its side seam. `waist` (from its inner end to the side) and `side`
 * (from the waist down) are the edges as they lie flat; `cuts`, from the inner end out, each { s (mm along the waist),
 * hinge (where it meets the side seam, each higher than the last) }. The cut stays joined at the hinge and opens at the waist by `opening`, besides
 * `taken`, the width of a dart's share that goes into each. Returns the opened `edge` (waist, inner end to side),
 * `folds` [{ A, B, peak, h, angle }] (each pleat's two ends on the waist, the point between them, its hinge), the `seam` (the
 * side, waist to hem, its bends rounded) and `finished`, the waist's length once
 * folded, and `outer`, which moves a point of the outermost section with it.
 */
export function fanPleats(sh, { waist, side, cuts: given, taken, opening, hipDepth }) {
  const { Path, Point } = sh
  const n = given.length
  const cuts = given.map((c) => ({ ...c, a: waist.shiftAlong(c.s), b: taken > 0.01 ? waist.shiftAlong(c.s + taken) : waist.shiftAlong(c.s) }))

  // The pieces between the cuts, from the centre out, each turned with those inside it and then about its own hinge
  let turn = (p) => p.clone()
  const placed = [{ turn }]
  for (const c of cuts) {
    const [before, h] = [turn, turn(c.hinge)]
    const angle = (2 * Math.asin(Math.min(0.5, opening / 2 / c.b.dist(c.hinge))) * 180) / Math.PI
    turn = (p) => before(p).rotate(-angle, h)
    placed.push({ turn, angle })
  }
  const cutWaist = (s0, s1) => {
    let path = waist
    if (s1 < waist.length() - 0.01) path = path.split(waist.shiftAlong(s1))[0]
    return s0 > 0.01 ? path.split(waist.shiftAlong(s0))[1] : path
  }
  // The waist of each section, where it lies on the piece. A cut slants, so the dart's share leaves its two sides unequal:
  // past a pleat the waist starts as far from the hinge as the side it folds onto, and comes back to its own line
  // by the section's other end. So the folded waist runs on without a step
  const own = placed.map(({ turn: here }, i) => {
    const path = mapped(Path, cutWaist(i ? cuts[i - 1].s + taken : 0, i < n ? cuts[i].s : waist.length()), here)
    if (!i) return path
    const [p0, p1, h] = [path.start(), path.end(), here(cuts[i - 1].hinge)]
    const to_ = h.shiftTowards(p0, cuts[i - 1].hinge.dist(cuts[i - 1].a))
    const len = p0.dist(p1) ** 2
    return mapped(Path, path, (p) => {
      const left = 1 - Math.max(0, Math.min(1, ((p.x - p0.x) * (p1.x - p0.x) + (p.y - p0.y) * (p1.y - p0.y)) / len))
      return new Point(p.x + (to_.x - p0.x) * left, p.y + (to_.y - p0.y) * left)
    })
  })
  const finished = own.reduce((t, p) => t + p.length(), 0)
  const top = [own[0]]
  const folds = cuts.map((c, i) => {
    const [A, B, h] = [own[i].end(), own[i + 1].start(), placed[i].turn(c.hinge)]
    // Folded, the pleat's underside lies toward the centre behind this section: the waist turned over on the fold line
    // gives the opening's edge as far as its middle, and the same mirrored gives the rest
    const folded = over(own[i].reverse().shiftAlong(1), A, h, Point)
    const middle = h.shift((h.angle(A) + h.angle(B)) / 2, 1000)
    const peak = sh.utils.beamsIntersect(A, folded, h, middle)
    if (!peak) throw new Error('fanned pleats: a pleat has no middle')
    top.push(new Path().move(A).line(peak).line(B), own[i + 1])
    return { A, B, peak, h, angle: placed[i + 1].angle }
  })
  const edge = top.reduce((all, p) => (all ? all.join(p) : p), null) // the waist, centre to side

  // The side seam, hem to waist: bent a little at each hinge, and the bends rounded off
  const runs = []
  let rest_ = side
  for (let i = n - 1; i >= 0; i--) {
    const [upper, lower] = rest_.split(cuts[i].hinge)
    runs.push(mapped(Path, upper, placed[i + 1].turn))
    rest_ = lower
  }
  runs.push(rest_)
  const soft = Math.min(35, hipDepth * 0.16, ...runs.slice(1, -1).map((r) => r.length() * 0.45), runs.at(-1).length() * 0.8)
  let seam = null // waist to hem
  runs.forEach((run, i) => {
    let r = run
    if (i > 0) r = r.split(r.shiftAlong(soft))[1]
    if (i < runs.length - 1) r = r.split(r.shiftAlong(r.length() - soft))[0]
    if (seam) {
      const [p0, p1, h] = [seam.end(), r.start(), run.start()]
      seam.curve(p0.shiftFractionTowards(h, 2 / 3), p1.shiftFractionTowards(h, 2 / 3), p1)
      seam = seam.join(r)
    } else seam = r
  })
  return { edge, folds, seam, finished, outer: placed.at(-1).turn }
}

/**
 * `args(sh)`: straightQuarter's sizes (its one dart's width goes into the pleats), and `pleats` (how many a side), `opening` (mm,
 * how far each opens at the waist, besides its share of the dart), `from` and `to` (the first and last pleat's place, x the
 * finished half front from its centre), `reach` (where the first one's cut meets the side seam, x the length; the last's
 * meets it just under the hip) and `hemSa` (x the allowance).
 */
export function peggedFrontPart({ name, after, nr, label, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, Snippet, snippets, store, sa, macro, part } = sh
      const { pleats: n, opening, from, to, reach, hemSa = 3, ...rest } = args(sh)
      const q = straightQuarter({ ...rest, darts: [{ at: 0.5, depth: 0.5 }] })
      const L = q.length
      const P = ({ x, y }) => new Point(x, y)
      const waist = quarterWaist(sh, q)
      const side = straightSide(sh, q) // from the waist down
      const taken = q.darts[0].width / n // each pleat's share of the dart
      const sewn = waist.length() - q.darts[0].width // the finished half front, about

      // Each cut: its two ends on the waist (the dart's share between them) and its hinge on the side seam. Those nearer
      // the centre reach lower, so no two cross
      const high = q.hipDepth * 1.2
      const low = Math.max(L * reach, high + (n - 1) * 25)
      const cuts = Array.from({ length: n }, (_, i) => {
        const t = n > 1 ? i / (n - 1) : 0
        const s = sewn * (from + (to - from) * t) + taken * i
        const y = Math.min(low + (high - low) * t, L - 20)
        const hinge = side.intersectsY(y)[0]
        if (!hinge) throw new Error('pegged skirt: a pleat misses the side seam')
        return { s, hinge }
      })

      const { edge, folds, seam, finished, outer } = fanPleats(sh, { waist, side, cuts, taken, opening, hipDepth: q.hipDepth })
      const hr = seam.end()
      const { S, H } = q.side
      const d = Math.hypot(H.x - S.x, H.y - S.y)
      const down = { x: (H.x - S.x) / d, y: (H.y - S.y) / d }
      const hl = new Point(0, L)
      const k = hr.x / 3
      const hem = new Path().move(hl).curve(new Point(k, L), new Point(hr.x - down.y * k, hr.y + down.x * k), hr)
      const centre = new Path().move(edge.start()).line(hl)

      const up = seam.reverse()
      const over_ = edge.reverse()
      paths.seam = over_.clone().join(centre).join(hem).join(up).close().addClass('fabric')
      if (sa) {
        let out = null
        for (const p of [over_.offset(sa), centre, hem.offset(sa * hemSa), up.offset(sa)]) out = out ? out.line(p.start()).join(p) : p.clone()
        paths.sa = out.close().addClass('fabric sa')
      }
      markPleats(sh, folds, q.hipDepth * 0.5)
      Object.assign(points, { waistLeft: edge.start(), waistRight: edge.end(), hemLeft: hl, hemRight: hr })
      points.hipSide = outer(P(S))
      snippets.hip = new Snippet('notch', points.hipSide)
      macro('cutonfold', { from: new Point(0, 25), to: new Point(0, L - 25), grainline: true })
      store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
      store.set('skirt.straight', { ...(store.get('skirt.straight', null) ?? {}), front: { waist: finished, left: L, right: seam.length(), hem: hr.x, hip: q.side.S.x } })
      store.set('skirt.band', { ...store.get('skirt.band', { front: 0, back: 0 }), front: finished })
      store.set('skirt.pegged', { pleats: folds.map(({ A, B, angle }) => ({ fold: A.dist(B), angle })), opened: edge.length() })
      title(macro, { at: new Point(q.X * 0.2, q.hipDepth + (L - q.hipDepth) * 0.45), nr, title: label, scale: 0.45 })
      return part
    },
  }
}

/** A quarter's waist, from its centre to its side */
function quarterWaist({ Path, Point }, q) {
  const w = q.X / 3
  const slope = (-2 * q.top) / q.X
  return new Path().move(new Point(0, 0)).curve(new Point(w, 0), new Point(q.X - w, -q.top - slope * w), new Point(q.X, -q.top))
}

/** Each pleat's fold line (solid) and the line it meets (dashed), `far` mm down at most, with its notches and named points */
function markPleats({ points, paths, Path, Snippet, snippets }, folds, far) {
  folds.forEach(({ A, B, peak, h }, i) => {
    points[`pleat${i}A`] = A
    points[`pleat${i}B`] = B
    points[`pleat${i}Peak`] = peak
    points[`pleat${i}Hinge`] = h
    const down = Math.min(far, A.dist(h) * 0.6)
    paths[`pleat${i}Fold`] = new Path().move(A).line(A.shiftTowards(h, down)).addClass('mark')
    paths[`pleat${i}Meet`] = new Path().move(B).line(B.shiftTowards(h, down)).addClass('mark dashed')
    snippets[`pleat${i}A`] = new Snippet('notch', A)
    snippets[`pleat${i}B`] = new Snippet('notch', B)
  })
}

/**
 * The draped front of a wrap skirt, laid over a plain one: one whole piece, seen from its right side. It's sewn into one side
 * seam (drawn on the right, the wearer's left), crosses the front and stops partway along the other half of the waist, where a
 * cascade hangs free. Its pleats fan from there to that side seam, as a pegged skirt's do, and take the dart's share.
 *
 * `args(sh)`: straightQuarter's sizes, and `pleats`, `opening` as `peggedFrontPart`'s; `wrapTo` (where it stops, x the other finished half
 * front), `cascade` (mm of waist past there, to gather), `reach` (where the lowest pleat meets the side seam, x the length), `curveFrom` (where
 * the free edge leaves the hem, x a quarter from the centre toward the cascade). Store: `skirt.draped` { side, wrap (mm past the centre), cascade, finished }.
 */
export function drapedFrontPart({ name, after, nr, label, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, Snippet, snippets, store, sa, macro, part } = sh
      const { pleats: n, opening, wrapTo, cascade, reach, curveFrom, ...rest } = args(sh)
      const q = straightQuarter({ ...rest, darts: [{ at: 0.5, depth: 0.5 }] })
      const L = q.length
      const half = quarterWaist(sh, q)
      const dart = q.darts[0].width
      const wrap = (half.length() - dart) * wrapTo // short of the other half's dart
      // The waist from where the wrap stops, over the centre, to the side
      const other = mapped(Path, half, (p) => new Point(-p.x, p.y))
      const waist = other.split(other.shiftAlong(wrap))[0].reverse().join(half)
      const side = straightSide(sh, q)
      const high = q.hipDepth * 1.1
      const low = Math.max(L * reach, high + (n - 1) * 20)
      const [first, last] = [wrap * 0.12, wrap + (half.length() - dart) * 0.14] // the pleats' places, folded
      const cutsFor = (taken) => Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1)
        const hinge = side.intersectsY(Math.min(low + (high - low) * t, L - 15))[0]
        if (!hinge) throw new Error('draped front: a pleat misses the side seam')
        return { s: first + (last - first) * t + taken * i, hinge }
      })
      // Cuts this slanted take less out of the waist than their own width: widen them until the folded waist fits
      const target = wrap + half.length() - dart
      const fan = (taken) => fanPleats(sh, { waist, side, cuts: cutsFor(taken), taken, opening, hipDepth: q.hipDepth })
      let taken = dart / n
      let fanned = fan(taken)
      for (let i = 0; i < 8 && dart > 0 && Math.abs(fanned.finished - target) > 0.05; i++) {
        taken += (fanned.finished - target) / n
        fanned = fan(taken)
      }
      const { edge, folds, seam, finished, outer } = fanned

      // The cascade: the waist run on level, then one curve from its end down to the hem
      const stop = edge.start()
      const end = new Point(stop.x - cascade, stop.y)
      const foot = new Point(-q.X * curveFrom, L)
      const free = new Path().move(end).curve(new Point(end.x, end.y + (L - end.y) * 0.55), new Point(foot.x - (foot.x - end.x) * 0.55, L), foot)
      const hr = seam.end()
      const { S, H } = q.side
      const d = Math.hypot(H.x - S.x, H.y - S.y)
      const k = (hr.x - foot.x) / 3
      const hem = new Path().move(foot).curve(new Point(foot.x + k, L), new Point(hr.x - ((H.y - S.y) / d) * k, hr.y + ((H.x - S.x) / d) * k), hr)
      paths.seam = edge.reverse().line(end).join(free).join(hem).join(seam.reverse()).close().addClass('fabric')
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')

      markPleats(sh, folds, q.hipDepth * 0.5)
      Object.assign(points, { waistRight: edge.end(), wrapStop: stop, cascadeEnd: end, hemLeft: foot, hemRight: hr, hipSide: outer(new Point(S.x, S.y)), waistCentre: new Point(0, 0) })
      snippets.hip = new Snippet('notch', points.hipSide)
      snippets.wrapStop = new Snippet('notch', stop)
      paths.gathers = new Path().move(end.shift(-90, 6)).line(stop.shift(-90, 6)).addClass('mark dotted').addText('gathers', 'center text-xs')
      const x = q.X * 0.12
      macro('grainline', { from: new Point(x, L - 40), to: new Point(x, q.hipDepth * 1.2) })
      paths.rightSideUp = new Path().move(new Point(end.x * 0.5, q.hipDepth * 1.15)).line(new Point(q.X * 0.6, q.hipDepth * 1.15)).addClass('hidden').addText('cut one, right side up', 'center text-sm')
      store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: false })
      store.set('skirt.draped', { side: seam.length(), wrap, cascade, finished, free: free.length(), pleats: folds.map(({ A, B, angle }) => ({ fold: A.dist(B), angle })) })
      title(macro, { at: new Point(x + 20, q.hipDepth * 1.35), nr, title: label, scale: 0.45 })
      return part
    },
  }
}

/** `p` turned over on the line through `a` and `b` */
function over(p, a, b, Point) {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)
  return new Point(2 * (a.x + t * dx) - p.x, 2 * (a.y + t * dy) - p.y)
}
