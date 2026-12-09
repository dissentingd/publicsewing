// Bibi's front and back (blocks/bibi.mjs) draw their outline as separate edges (neck, shoulder,
// armhole, side seam, hem, centre line) with no single `seam` path. The downloads (lib/export) and
// the pattern maps (lib/pattern-map.mjs) find a piece by its `seam`, so without one those pieces
// were left out of every download. joinOutline chains the visible outline edges (class `fabric`)
// into a closed `seam`, after the piece's operations have reshaped them, and hides the edges, which
// stay in place for the checks and operations that measure them.

const GAP = 0.5 // mm: edges whose ends are closer than this meet

/** Give a piece with no `seam` path one made from its outline edges; leaves it alone if they don't close */
export function joinOutline({ paths, Path }) {
  if (paths.seam) return
  const edges = Object.entries(paths).filter(([, p]) => !p.hidden && (p.attributes.get('class') ?? '').trim() === 'fabric')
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
