// Seam allowance on pieces cut on the fold: none along the fold itself.

/**
 * Seam allowance round a closed `outline`, or, when the piece is cut on the fold, round all of it
 * but its centre line: the run of straight edges along the fold mark's line, upright or nearly. The
 * fold mark then covers that whole line (Bella's and Noble's run neck to waist only, and a
 * lengthened or reshaped piece's centre runs further). Leaves `paths.saBase` the allowance's base:
 * the outline opened at the centre on a fold piece, else the outline. `cls`: the allowance's class.
 */
export function allowanceOffFold(sh, outline, cls = 'fabric sa') {
  const { paths, sa, store, macro, Path } = sh
  const plain = () => {
    paths.saBase = outline.clone().hide()
    if (sa) paths.sa = paths.saBase.offset(sa).attr('class', cls)
    else delete paths.sa
  }
  const fold = store.get(['cutlist', store.get('activePart'), 'cutOnFold'], null)
  // The fold can lean a little (a back whose centre line does): how far off its line a point is
  const length = fold ? fold[0].dist(fold[1]) : 0
  if (!(length > 1) || Math.abs(fold[0].x - fold[1].x) > length * 0.1) return plain()
  const off = (p) => Math.abs((fold[1].x - fold[0].x) * (p.y - fold[0].y) - (fold[1].y - fold[0].y) * (p.x - fold[0].x)) / length
  // Vertices v[0..n] (v[n] back at v[0]) and the ops reaching v[1..n]
  const ops = outline.ops.filter((op) => op.type !== 'close')
  const v = ops.map((op) => op.to)
  if (!v.at(-1).sitsRoughlyOn(v[0])) {
    ops.push({ type: 'line', to: v[0] })
    v.push(v[0])
  }
  const n = v.length - 1
  const onLine = (k) => ops[k].type === 'line' && off(v[k - 1]) < 0.01 && off(v[k]) < 0.01
  // The longest run of edges k = a+1..b along the centre, cyclically (edge k runs v[k-1] -> v[k])
  let best = null
  for (let start = 1; start <= n; start++) {
    if (!onLine(start) || onLine(start === 1 ? n : start - 1)) continue
    let len = 0
    while (len < n && onLine(((start - 1 + len) % n) + 1)) len++
    if (!best || len > best.len) best = { start, len }
  }
  if (!best || best.len === n) return plain()
  const a = best.start - 1
  const b = ((a + best.len - 1) % n) + 1 // 1..n: v[n] is v[0]
  // Open from v[b] round to v[a]: edges b+1..n, then 1..a
  const open = new Path().move(v[b])
  open.ops.push(...ops.slice(b + 1, n + 1), ...ops.slice(1, a + 1))
  paths.saBase = open.hide()
  if (sa) {
    const edge = open.offset(sa)
    paths.sa = edge.clone().line(v[a]).move(v[b]).line(edge.start()).attr('class', cls)
  } else delete paths.sa
  // The new mark keeps the old one's order (it sets the side its bracket is drawn on) and reversal
  const [top, bottom] = v[a].y < v[b].y ? [v[a], v[b]] : [v[b], v[a]]
  const [from, to] = fold[0].y <= fold[1].y ? [top, bottom] : [bottom, top]
  const drawn = Object.entries(paths).find(([k]) => k.includes('cutonfold') && paths[k].ops?.length)?.[1]
  const reverse = drawn ? drawn.ops[0].to.dist(fold[1]) < drawn.ops[0].to.dist(fold[0]) : false
  // and its grain: the fold's own, or (a belt) whatever grain was set apart from it
  const grainline = store.cutlist.getGrainOrigin() === 'cutonfold'
  macro('rmcutonfold')
  macro('cutonfold', { from, to, grainline, reverse })
}
