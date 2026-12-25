// Bibi's front and back (blocks/bibi.mjs) draw their outline as separate edges (neck, shoulder,
// armhole, side seam, hem, centre line) with no single `seam` path. The downloads (lib/export) and
// the pattern maps (lib/pattern-map.mjs) find a piece by its `seam`, so without one those pieces
// were left out of every download. joinOutline chains the visible outline edges (class `fabric`)
// into a closed `seam`, after the piece's operations have reshaped them, and hides the edges, which
// stay in place for the checks and operations that measure them. Noble's back panels (the princess
// and strapless dresses) have their outline whole, as one closed path named `insideSeam` or
// `outsideSeam`: that becomes the `seam`, the original kept hidden for the checks that name it.

const GAP = 0.5 // mm: edges whose ends are closer than this meet

/** Give a piece with no `seam` path one made from its outline edges; leaves it alone if they don't close */
export function joinOutline({ paths, Path }) {
  if (paths.seam && !paths.seam.hidden) return
  const edges = Object.entries(paths).filter(([, p]) => !p.hidden && String(p.attributes.get('class') || '').trim() === 'fabric')
  const closed = edges.filter(([, p]) => p.ops.at(-1)?.type === 'close')
  if (closed.length === 1) {
    const [name, p] = closed[0]
    paths.seam = p.clone().addClass('fabric')
    paths[name].hide()
    return
  }
  if (edges.length < 2) return
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < GAP
  const left = edges.map(([name, p]) => ({ name, p }))
  const chain = [left.shift()]
  let end = chain[0].p.end()
  while (left.length) {
    const i = left.findIndex(({ p }) => near(p.start(), end) || near(p.end(), end))
    if (i < 0) return // the edges don't join up: keep the piece as it was
    const [e] = left.splice(i, 1)
    if (!near(e.p.start(), end)) e.p = e.p.reverse()
    chain.push(e)
    end = e.p.end()
  }
  if (!near(end, chain[0].p.start())) return
  const seam = new Path().move(chain[0].p.start())
  for (const { p } of chain) for (const op of p.ops) {
    if (op.type === 'line') seam.line(op.to)
    else if (op.type === 'curve') seam.curve(op.cp1, op.cp2, op.to)
  }
  paths.seam = seam.close().addClass('fabric')
  for (const { name } of chain) paths[name].hide()
}

/**
 * `path` offset by `d`, its inside corners trimmed: each op is offset on its own, and two that cross
 * are cut where they do (Path.offset leaves a loop there). `closed` trims the last against the first.
 */
export function trimmedOffset(path, d, closed = false) {
  const parts = path.divide().filter((p) => p.length() > 0.01)
  const segs = parts.map((p) => p.offset(d))
  const isLine = (p) => p.ops.length === 2 && p.ops[1].type === 'line'
  const trim = (i, j) => {
    const hit = segs[i].intersects(segs[j])[0]
    if (!hit) {
      // An inside corner with a line too short to reach the other's offset: carry the line on to meet it
      const [out, on] = [parts[i].end(), parts[j].end()]
      const e = segs[i].end()
      if ((e.x - out.x) * (on.x - out.x) + (e.y - out.y) * (on.y - out.y) <= 0) return
      for (const [n, m] of [[j, i], [i, j]]) {
        if (!isLine(parts[n])) continue
        const [p, q] = [segs[n].start(), segs[n].end()]
        const far = Math.abs(d) * 1.5
        const meets = segs[m].intersects(path.clone().move(p.shiftTowards(q, -far)).line(q.shiftTowards(p, -far)).divide().at(-1))[0]
        if (!meets) continue
        // Past the line's other end, nothing of it is left
        const [near, end] = n === j ? [p, q] : [q, p]
        const used = near.dist(meets) >= near.dist(end)
        segs[n].ops[n === j ? 0 : 1].to = meets.clone()
        if (used) segs[n].ops[n === j ? 1 : 0].to = meets.clone()
        segs[m] = segs[m].split(meets)[n === j ? 0 : 1] ?? segs[m]
        return
      }
      return
    }
    const a = segs[i].split(hit)[0]
    const b = segs[j].split(hit)[1]
    if (a && b) [segs[i], segs[j]] = [a, b]
  }
  for (let i = 0; i + 1 < segs.length; i++) trim(i, i + 1)
  if (closed && segs.length > 2) trim(segs.length - 1, 0)
  return segs.reduce((o, s) => (o.end().dist(s.start()) < 0.01 ? o.join(s) : o.line(s.start()).join(s)))
}
