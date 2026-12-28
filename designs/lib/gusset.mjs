// An underarm gusset for a sleeve cut in one with the body: a diamond, so that a close sleeve still has cloth to lift with
// (Pivnick 1949, the fitted kimono sleeve; also the kimono jacket's, lib/jacket.mjs). The front and the back are each slit
// from the underarm's corner up into the body, and the slits' four edges are sewn to the diamond's four sides.

/**
 * The slits for a kimono sleeve's underarm gusset, one in each of `halves` ({ U: the underarm's corner, up: the side seam
 * to it, wrist: the sleeve seam's other end, clear: paths the slit keeps off }). On both, the side and sleeve seams stop
 * a little short of the corner (`body`, `sleeve`), and the slit's `tip` is `size` from each, so the diamond's four sides
 * are equal. The allowance runs from that little at the corner to nothing at the tip.
 */
export function gussetSlits(halves, size, room) {
  const build = (L) => halves.map(({ U, up, wrist }) => {
    const short = L * 0.12
    const body = up.shiftAlong(up.length() - short)
    const sleeve = U.shiftTowards(wrist, short)
    const mid = body.shiftFractionTowards(sleeve, 0.5)
    return { U: U.clone(), body, sleeve, tip: mid.shiftTowards(U, Math.sqrt(L ** 2 - (body.dist(sleeve) / 2) ** 2)) }
  })
  const fits = (slits) => slits.every(({ tip }, i) => halves[i].clear.every((path) => {
    const n = Math.ceil(path.length() / 5)
    return Array.from({ length: n + 1 }, (_, j) => path.shiftFractionAlong(Math.min(j / n, 0.999))).every((p) => !p || p.dist(tip) >= room)
  }))
  let L = size
  while (!fits(build(L)) && L > size * 0.4) L *= 0.97
  return { size: L, slits: build(L) }
}

/** The diamond's sizes (mm): each side, `open` x that between the side seam and the sleeve's, and `across`, front to back */
export const gussetSizes = (size, open) => ({ size, open: size * open, across: size * Math.sqrt(4 - open ** 2) })

/** Mark one of `gussetSlits`' slits on its piece: points gussetTip, gussetBody and gussetSleeve, paths gussetSlit and gussetSeam */
export function drawGussetSlit({ points, paths, Path, snippets, Snippet, sa }, slit) {
  // The gusset's slit: cut from the corner's allowance to the tip, sewn along the dotted lines
  for (const [k, q] of Object.entries({ gussetTip: 'tip', gussetBody: 'body', gussetSleeve: 'sleeve' })) points[k] = slit[q].clone()
  const { U } = slit
  const half = Math.abs(((U.angle(slit.body) - U.angle(slit.sleeve) + 540) % 360) - 180) / 2
  const edge = sa ? U.shift(points.gussetTip.angle(U), sa / Math.sin((half * Math.PI) / 180)) : U
  paths.gussetSlit = new Path().move(edge).line(points.gussetTip).addClass('mark').addText('cut for the gusset', 'text-xs center')
  paths.gussetSeam = new Path().move(points.gussetBody).line(points.gussetTip).line(points.gussetSleeve).addClass('mark dotted')
  snippets.gussetBody = new Snippet('notch', points.gussetBody)
  snippets.gussetSleeve = new Snippet('notch', points.gussetSleeve)
}
