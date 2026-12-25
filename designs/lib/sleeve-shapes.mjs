// Sleeve shapes cut from a fitted one-piece sleeve: the bell (spread evenly from the cap down) and the
// cap sleeve (a crescent over the shoulder). Both keep the edge sewn to the armhole at its own length.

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
