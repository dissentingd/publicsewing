// Does a piece's outline cross itself? A piece that does can't be cut from cloth.
// crossings(path): the points where it does, as [x, y]; curves are followed in short steps.
const steps = 24

export function polyline(path) {
  const out = []
  let last
  for (const o of path.ops) {
    if (o.type === 'close') continue
    if (o.type === 'curve') {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps
        const [a, b, c, d] = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3]
        out.push([a * last.x + b * o.cp1.x + c * o.cp2.x + d * o.to.x, a * last.y + b * o.cp1.y + c * o.cp2.y + d * o.to.y])
      }
    } else out.push([o.to.x, o.to.y])
    last = o.to
  }
  // Points on top of each other (where two paths were joined) make empty segments: leave them out
  const pts = out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 0.05)
  if (pts.length > 2 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) <= 0.05) pts.pop()
  return pts
}

export function crossings(path) {
  const p = polyline(path)
  const n = p.length
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  const found = []
  for (let i = 0; i < n; i++) {
    const [a, b] = [p[i], p[(i + 1) % n]]
    for (let j = i + 2; j < n; j++) {
      if ((j + 1) % n === i) continue
      const [c, d] = [p[j], p[(j + 1) % n]]
      const [s, t, u, v] = [side(a, b, c), side(a, b, d), side(c, d, a), side(c, d, b)]
      if (s * t >= 0 || u * v >= 0) continue
      const k = u / (u - v)
      found.push([a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])])
    }
  }
  return found
}
