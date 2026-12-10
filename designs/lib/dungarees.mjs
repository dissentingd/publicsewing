// Carry the back trouser leg up into a shaped, integral back for dungarees.
// This runs after trouserLeg with keepOutline enabled.
export function draftDungareeBack(sh, { height, topWidth, sideRise }) {
  const { points: p, paths, Path, Point, store, sa, snippets, Snippet } = sh
  const edge = store.get('trousers.outline.back')
  if (!edge) throw new Error('dungaree back needs the trouser outline')
  const q = (x, y) => new Point(x, y)
  const topIn = q(p.wIn.x, p.wIn.y - height)
  const topOut = q(topIn.x + topWidth, topIn.y)
  const sideTop = q(p.wOut.x, p.wOut.y - sideRise)
  const arm = new Path().move(sideTop).curve(
    q(sideTop.x - 8, sideTop.y - height * 0.25),
    q(topOut.x + topWidth * 0.5, topOut.y + height * 0.15), topOut)
  paths.seam = new Path().move(topIn).line(p.wIn).join(edge.crotch).join(edge.inseam)
    .join(edge.hem).join(edge.outseam.clone().reverse()).line(sideTop)
    .join(arm).line(topIn).close().addClass('fabric')
  if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
  paths.waistLine = new Path().move(p.wIn).line(p.wOut).addClass('mark dashed')
  paths.backArm = arm.addClass('mark dashed')
  p.dungareeTopIn = topIn
  p.dungareeTopOut = topOut
  p.dungareeSideTop = sideTop
  snippets.strap = new Snippet('notch', topOut)
  store.set('dungarees.back', { height, topWidth, sideRise, strapAt: topOut })
}
