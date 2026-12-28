// Sleeve shapes cut from a fitted one-piece sleeve: the bell (spread evenly from the cap down) and the
// cap sleeve (a crescent over the shoulder). Both keep the edge sewn to the armhole at its own length. And the
// turn-back cuff, shaped to the sleeve it lies on.

/** A path's cubic curves and lines as a fine run of points, `steps` to each */
function sample(path, steps = 48) {
  const out = []
  let from
  for (const op of path.ops) {
    if (op.type === 'move') from = op.to
    if (op.type !== 'curve' && op.type !== 'line') continue
    for (let i = out.length ? 1 : 0; i <= steps; i++) {
      const t = i / steps
      const u = 1 - t
      const at = (k) => (op.type === 'line' ? u * from[k] + t * op.to[k] : u ** 3 * from[k] + 3 * u * u * t * op.cp1[k] + 3 * u * t * t * op.cp2[k] + t ** 3 * op.to[k])
      out.push({ x: at('x'), y: at('y') })
    }
    from = op.to
  }
  return out
}

/** Smooth cubic curves through every `step`th of a fine run of points, `dirs` its directions there */
function smooth(run, dirs, step, { Path, Point }) {
  const p = (q) => new Point(q.x, q.y)
  const path = new Path().move(p(run[0]))
  for (let i = 0; i < run.length - 1; i += step) {
    const j = Math.min(i + step, run.length - 1)
    let length = 0
    for (let k = i; k < j; k++) length += Math.hypot(run[k + 1].x - run[k].x, run[k + 1].y - run[k].y)
    const [a, b, s, e] = [run[i], run[j], dirs[i], dirs[j]]
    path.curve(new Point(a.x + (s.x * length) / 3, a.y + (s.y * length) / 3), new Point(b.x - (e.x * length) / 3, b.y - (e.y * length) / 3), p(b))
  }
  return path
}

const directions = (run) =>
  run.map((_, i) => {
    const [a, b] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]]
    const d = Math.hypot(b.x - a.x, b.y - a.y)
    return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }
  })

/**
 * A bell: the sleeve above a straight hem at `y`, cut into narrow upright strips that fan out from the
 * cap. Each strip turns by its distance from the middle, so the flare is even all round, the cap keeps its
 * length exactly and both underarm edges match. `flare`: the hem's extra width, x the sleeve's width
 * (less where a short sleeve would have to open past 75 degrees a side). `cap` runs edge to edge.
 * Returns { cap, hem (from the cap's end back to its start), turn(point), width, sweep }
 */
export function bellSleeve(cap, { y, flare }, { Path, Point }) {
  const run = sample(cap)
  const [start, end] = [run[0], run.at(-1)]
  const middle = (start.x + end.x) / 2
  const half = Math.abs(end.x - start.x) / 2
  // Mean depth of the strips: the hem grows by the whole angle times this
  let area = 0
  for (let i = 1; i < run.length; i++) area += Math.abs(run[i].x - run[i - 1].x) * (y - (run[i].y + run[i - 1].y) / 2)
  const spread = Math.min((flare * 2 * half) / ((2 * area) / (2 * half)), (75 * Math.PI) / 180)
  const angle = (x) => (spread * (x - middle)) / half
  const turned = [{ x: 0, y: 0 }]
  for (let i = 1; i < run.length; i++) {
    const [dx, dy] = [run[i].x - run[i - 1].x, run[i].y - run[i - 1].y]
    const a = angle((run[i].x + run[i - 1].x) / 2)
    turned.push({ x: turned[i - 1].x + dx * Math.cos(a) + dy * Math.sin(a), y: turned[i - 1].y - dx * Math.sin(a) + dy * Math.cos(a) })
  }
  // The cap's highest point stays where it was
  const top = run.reduce((m, q, i) => (q.y < run[m].y ? i : m), 0)
  const [ox, oy] = [run[top].x - turned[top].x, run[top].y - turned[top].y]
  for (const q of turned) {
    q.x += ox
    q.y += oy
  }
  const foot = turned.map((q, i) => {
    const a = angle(run[i].x)
    return { x: q.x + (y - run[i].y) * Math.sin(a), y: q.y + (y - run[i].y) * Math.cos(a) }
  })
  const back = foot.slice().reverse()
  const sign = Math.sign(start.x - end.x)
  const hemDirs = run.map((q) => ({ x: sign * Math.cos(angle(q.x)), y: -sign * Math.sin(angle(q.x)) })).reverse()
  const hem = smooth(back, hemDirs, 24, { Path, Point })
  return {
    cap: smooth(turned, directions(turned), 12, { Path, Point }),
    hem,
    // Where a point on the cap goes
    turn: (p) => {
      const i = run.reduce((m, q, k) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(run[m].x - p.x, run[m].y - p.y) ? k : m), 0)
      return new Point(turned[i].x, turned[i].y)
    },
    width: 2 * half,
    sweep: hem.length(),
    // How much wider the sleeve gets for each mm down, at the hem
    widening: 2 * spread,
  }
}

/** How far up each side of the armhole a cap sleeve starts, mm from the underarm: the same back and front */
export const capSleeveStart = (store, options) =>
  options.capSleeveStart * Math.min(store.get('library.sleeve.frontArmholeLength'), store.get('library.sleeve.backArmholeLength'))

/**
 * A cap sleeve: the top of the fitted cap, from `start` mm up each side, with a hem that dips to
 * `length` below its highest point. Returns { cap, hem (from the cap's end back to its start) }
 */
export function capSleeve(cap, { start, length, tip }, { Path, Point }) {
  const from = cap.shiftAlong(start)
  const to = cap.reverse().shiftAlong(start)
  const top = cap.split(from)[1].split(to)[0]
  const low = new Point(tip.x, tip.y + length)
  const side = (p) => [p.shiftFractionTowards(low, 0.35), new Point(low.x + (p.x - low.x) * 0.5, low.y)]
  const [a1, a2] = side(to)
  const [b1, b2] = side(from)
  return { cap: top, hem: new Path().move(to).curve(a1, a2, low).curve(b2, b1, from), from, to }
}

/**
 * A slice of a ring, square at its ends: one edge `sewn` long, the other `free`, `depth` apart. Straight if they're
 * equal. Sewn edge below, its middle at 0,0. Returns { outline, sewn, free (paths, left to right), angle }
 */
export function ringSlice({ sewn: length, free: other, depth }, { Path, Point }) {
  const angle = (other - length) / depth // radians, + when the free edge is the longer
  const edge = (up, own) => {
    if (Math.abs(angle) < 1e-3) return new Path().move(new Point(-own / 2, -up)).line(new Point(own / 2, -up))
    const r = length / angle
    const at = (t) => new Point((r + up) * Math.sin(t), r - (r + up) * Math.cos(t))
    const n = Math.ceil(Math.abs(angle) / 0.6)
    const step = angle / n
    const k = (4 / 3) * Math.tan(step / 4) * (r + up)
    const path = new Path().move(at(-angle / 2))
    for (let i = 0; i < n; i++) {
      const [a, b] = [-angle / 2 + i * step, -angle / 2 + (i + 1) * step]
      const [p, q] = [at(a), at(b)]
      path.curve(new Point(p.x + k * Math.cos(a), p.y + k * Math.sin(a)), new Point(q.x - k * Math.cos(b), q.y - k * Math.sin(b)), q)
    }
    return path
  }
  const [sewn, free] = [edge(0, length), edge(depth, other)]
  // The free edge back to its start, down the end, along the sewn edge, up the other end
  return { outline: free.reverse().line(sewn.start()).join(sewn).line(free.end()), sewn, free, angle }
}

/**
 * A turn-back cuff: turned up, it lies on the bottom of the sleeve, so it's cut to that band of it. A slice of a
 * ring: the sewn edge as long as the sleeve's hem (`hem`), the free edge as the sleeve is round there,
 * `hem - widening * depth`, and looser by `stand` (a share) to lie over the sleeve's own thickness. It bends one way
 * on a sleeve that tapers to its hem, the other on one that flares, and is a straight strip on neither. As
 * `ringSlice`, with `top` the free edge's length.
 */
export function turnBackCuff({ hem, widening, depth, stand = 0 }, tools) {
  const top = (hem - widening * depth) * (1 + stand)
  return { ...ringSlice({ sewn: hem, free: top, depth }, tools), top }
}

/**
 * A darted sleeve head: the cap raised between its two notches (`right` and `left`, on the cap, which runs right to
 * left) until it's `intake` longer, and that length taken out again by `count` darts fanned over the crown. Sewn, the
 * cap is as long as it was, so it fits the same armhole and stands up at the shoulder. Below the notches nothing
 * moves. The middle of the fan is where `tip` was. Each dart runs square to the cap, up to `length` deep, its sides equal.
 * Returns { cap, darts: [{ right, left, mid, tip }], length, raise, spacing (between darts, sewn) }
 */
export function dartedHead(cap, { right, left, tip, intake, count, length }, { Path, Point }) {
  const run = sample(cap)
  const nearest = (p) => run.reduce((m, q, i) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(run[m].x - p.x, run[m].y - p.y) ? i : m), 0)
  const [from, to] = [nearest(right), nearest(left)]
  const measure = (pts, a = 0, b = pts.length - 1) => {
    let d = 0
    for (let i = a; i < b; i++) d += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y)
    return d
  }
  // The crown lifted level, which keeps it broad, and eased down to each notch in the cap's own direction
  const ramp = 0.45
  const lifted = (raise) =>
    run.map((q, i) => {
      if (i <= from || i >= to) return q
      const t = Math.min(1, Math.max(0, (run[from].x - q.x) / (run[from].x - run[to].x)))
      const u = Math.min(1, Math.min(t, 1 - t) / ramp)
      return { x: q.x, y: q.y - raise * u * u * (3 - 2 * u) }
    })
  const was = measure(run)
  let [lo, hi] = [0, 3 * intake + 50]
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (measure(lifted(mid)) - was < intake) lo = mid
    else hi = mid
  }
  const up = lifted(lo)
  const at = (d) => {
    for (let i = 0; i < up.length - 1; i++) {
      const s = Math.hypot(up[i + 1].x - up[i].x, up[i + 1].y - up[i].y)
      if (d <= s) return new Point(up[i].x + ((up[i + 1].x - up[i].x) * d) / s, up[i].y + ((up[i + 1].y - up[i].y) * d) / s)
      d -= s
    }
    return new Point(up.at(-1).x, up.at(-1).y)
  }
  // Placed along the sewn cap, then with the darts before each one opened
  const width = intake / count
  const crown = measure(run, from, to)
  const spacing = (0.42 * crown) / (count - 1)
  const middle = measure(run, 0, nearest(tip))
  const fan = (deep) => Array.from({ length: count }, (_, i) => {
    const start = middle + (i - (count - 1) / 2) * spacing + i * width
    const [r, l] = [at(start), at(start + width)]
    const mid = r.shiftFractionTowards(l, 0.5)
    return { right: r, left: l, mid, tip: mid.shift(r.angle(l) + 90, deep) }
  })
  // Shorter where their points would otherwise crowd together, or pass each other, on a round crown: each stays
  // ahead of the last, along the cap, by a good part of the space between the darts
  let deep = length
  let darts = fan(deep)
  const ahead = (a, b) => ((b.tip.x - a.tip.x) * (b.mid.x - a.mid.x) + (b.tip.y - a.tip.y) * (b.mid.y - a.mid.y)) / a.mid.dist(b.mid)
  const crowded = () => darts.some((d, i) => i && ahead(darts[i - 1], d) < 0.4 * spacing)
  while (crowded() && deep > 0.25 * length) darts = fan((deep *= 0.95))
  return { cap: smooth(up, directions(up), 6, { Path, Point }), darts, length: deep, raise: lo, spacing }
}
