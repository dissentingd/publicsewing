// Ease in a lining: a little more room than the outer cloth, where a lining pulls. It has to go up and over the armhole
// seam under the arm, so there it's cut `raise` higher, on the body and the sleeve alike, fading to nothing at the
// armhole's middle above and at the waist (or the elbow) below; and the body is `SIDE` of that wider at each side
// seam. The armhole and the cap change together, so the sleeve still fits. Pieces cut from both cloth and lining
// carry a dashed cutting line for the lining; the lining's own pieces are drafted with it.
// Ours, after Aldrich's point that a lining needs more room than the shell (tailored-jacket/BRIEF.md).

/** The widening at each side seam, x the raise under the arm: about 3 mm to 1 cm */
export const SIDE = 0.3

/** How much higher (mm) the lining is cut under the arm (`liningEase`, a design option, x the chest); 0 if unlined */
export const liningRaise = ({ options, measurements }) =>
  'liningEase' in options && options.lining !== false ? measurements.chest * options.liningEase : 0

/** How far up a point at height `y` goes, x the raise. `under`: the underarm; `pitch`: the armhole's middle; `foot`: the waist or elbow */
export const share = ({ under, pitch, foot }, y) => {
  if (y <= pitch || y >= foot) return 0
  if (y >= under) return foot === Infinity ? 1 : (foot - y) / (foot - under)
  const t = (y - pitch) / (under - pitch)
  return t * t * (3 - 2 * t)
}

/** A path moved up by the raise at each height, and across by `across(point)` (mm) */
export function eased(path, levels, raise, Path, across = () => 0) {
  const at = (p) => {
    const q = p.clone()
    q.x += across(p)
    q.y -= raise * share(levels, p.y)
    return q
  }
  const out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out.move(at(op.to))
    else if (op.type === 'line') out.line(at(op.to))
    else if (op.type === 'curve') out.curve(at(op.cp1), at(op.cp2), at(op.to))
  }
  return out
}

/** The levels of a half of an armhole given as a path from the underarm to the shoulder: eased from just below its middle */
export const levelsOf = (half, foot = Infinity) => ({ under: half.start().y, pitch: half.end().y + 0.45 * (half.start().y - half.end().y), foot })

/** The widening at a side seam and, fading to nothing at its middle, up the armhole above it */
export const sideways = (levels, raise) => (p) => raise * SIDE * Math.max(0, Math.min(1, (p.y - levels.pitch) / (levels.under - levels.pitch)))

const length = (paths) => paths.reduce((sum, p) => sum + p.length(), 0)

/**
 * How much the armhole changes in length (mm) in a lining cut `raise` higher. `arm`: its halves, underarm to shoulder.
 * `side`: a side body's part of each ({ ends: where its seams start, levels }), which alone is wider, at its seams
 */
export function armholeChange({ arm, raise, side = null }, Path) {
  const lined = arm.flatMap((half, i) => {
    const start = half.start().x
    if (side) {
      const [low, high] = half.split(side.ends[i])
      const wide = (p) => (-raise * SIDE * (start - p.x)) / Math.abs(start - side.ends[i].x)
      return [eased(low, side.levels, raise, Path, wide), eased(high, side.levels, raise, Path)]
    }
    const levels = levelsOf(half)
    const across = sideways(levels, raise)
    return [eased(half, levels, raise, Path, (p) => Math.sign(start - half.end().x) * across(p))]
  })
  return length(lined) - length(arm)
}

/**
 * How much higher the sleeve's lining is cut (mm) so that its cap changes in length by `change`, as the armhole does.
 * `raise`: the body's; `caps`: the cap's edges, `levels` the sleeve's
 */
export function sleeveRaise({ change, raise, caps, levels }, Path) {
  const was = length(caps)
  let [lo, hi] = [0, 2.5 * raise]
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (length(caps.map((p) => eased(p, levels, mid, Path))) - was > change) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** The dashed line to cut the lining by, on a piece cut from both: `edge` runs as the piece's own outline does */
export function liningLine({ paths, sa }, edge) {
  paths.liningCut = (sa ? edge.offset(sa) : edge.clone()).addClass('lining dashed').addText('cut the lining here', 'text-sm')
}
