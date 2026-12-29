// A flared knit skirt, no block: a quarter of a ring, so that the waist and hem are even arcs square to the fold and the
// side seam. One piece, cut twice on the fold, is the front and the back.
import { title } from './coat.mjs'

/** An arc about `o`, `r` from it, from angle `a` to `b` (radians from straight down, toward the side) */
const arc = ({ Path, Point }, o, r, a, b) => {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / 0.6))
  const at = (t) => new Point(o.x + r * Math.sin(t), o.y + r * Math.cos(t))
  const path = new Path().move(at(a))
  const step = (b - a) / n
  const k = (4 / 3) * Math.tan(step / 4) * r
  for (let i = 0; i < n; i++) {
    const [s, e] = [a + i * step, a + (i + 1) * step]
    path.curve(at(s).translate(k * Math.cos(s), -k * Math.sin(s)), at(e).translate(-k * Math.cos(e), k * Math.sin(e)), at(e))
  }
  return path
}

/**
 * The piece. `size(sh)`, mm, a quarter of the round each: `waist` (the edge sewn to the band), `seat` (at least, `depth` below
 * the waist), `hem` (at least), and `length`. The flare is whichever asks for more, the seat or the hem.
 * Store `knit.skirt`: { waist, seat, hem (as drawn, a quarter), length, turn (degrees) }
 */
export const knitSkirtPart = ({ name, after, nr, label, size, hem: hemSa = 2.5, enabled = () => true }) => ({
  name,
  after,
  draft: (sh) => {
    const { points: p, paths, snippets, Snippet, Path, Point, store, sa, macro, options, part } = sh
    if (!enabled(options)) return part.hide()
    const { waist, seat, depth, hem, length } = size(sh)
    // Every mm down adds `t` mm of width
    const t = Math.max((hem - waist) / length, (seat - waist) / depth, 0.02)
    const r = waist / t
    const o = new Point(0, -r)
    const top = arc(sh, o, r, 0, t)
    const foot = arc(sh, o, r + length, 0, t)
    Object.assign(p, { waistFold: top.start(), waistSide: top.end(), hemFold: foot.start(), hemSide: foot.end() })
    p.seatSide = p.waistSide.shiftTowards(p.hemSide, Math.min(depth, length))
    paths.waist = top.clone().hide()
    paths.hem = foot.clone().hide()
    const edge = new Path().move(p.hemSide).line(p.waistSide).join(top.reverse())
    paths.seam = foot.clone().join(edge).line(p.hemFold).close().addClass('fabric')
    if (sa) {
      const h = foot.offset(sa * hemSa)
      const e = edge.offset(sa)
      paths.sa = new Path().move(p.hemFold).line(h.start()).join(h).line(e.start()).join(e).line(p.waistFold).addClass('fabric sa')
    }
    if (depth < length - 10) snippets.seat = new Snippet('notch', p.seatSide)
    macro('cutonfold', { from: p.waistFold, to: p.hemFold, grainline: true })
    store.cutlist.setCut({ cut: 2, from: 'fabric', onFold: true })
    title(macro, { at: new Point(waist * 0.35, length * 0.45), nr, title: label, scale: 0.7 })
    store.set(['knit', 'skirt'], { waist: top.length(), seat: waist + t * Math.min(depth, length), hem: foot.length(), length, turn: (t * 180) / Math.PI })
    return part
  },
})
