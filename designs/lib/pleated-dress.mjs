// A dress pleated from a yoke to a band low on the hips, and pleated again below it, on the yoke garments'
// block (lib/yoke.mjs). The bodice runs from the yoke seam to the band and the skirt from the band to the hem,
// each a half on the fold with its pleats' cloth let in. The pleats stand on the same lines above and below
// the band, though the skirt's may be deeper. The front and back differ only in the armhole.
// Store: `yoke.<side>Pleats` { bodice, skirt }, each { lines, at, depth, top, foot, side }.
import { title } from './coat.mjs'

/**
 * One half panel, `panel` (bodice, skirt) of the `side` (front, back). `args(sh)`, in mm unless said:
 * - `hip`: a quarter of the round at the band; `bandTop`, `bandFoot`, `hem`: levels down from the neck point;
 * - `count` pleats, from `first` to `last` x the yoke seam's half width; `depth`: how far each one folds under;
 * - `flare`: out at the skirt's side hem.
 * Each pleat's outer line folds in to its inner one, so its spare cloth lies towards the side, no deeper than
 * the room it has there: up to the next pleat, or the armhole.
 */
export const pleatedPanelPart = ({ name, after, side, panel, nr, label, args }) => ({
  name,
  after,
  draft: (sh) => {
    const { points: p, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
    const a = args(sh)
    const y = store.get(`yoke.${side}`)
    const P = (x, yy) => new Point(x, yy)
    const bodice = panel === 'bodice'
    const seam = y.yokeSeam
    const n = Math.round(a.count)
    const at = Array.from({ length: n }, (_, i) => seam * (n > 1 ? a.first + ((a.last - a.first) * i) / (n - 1) : (a.first + a.last) / 2))
    const gap = n > 1 ? at[1] - at[0] : Infinity
    const depth = Math.min(a.depth, gap * 0.9, bodice ? seam - at.at(-1) - 5 : a.hip - at.at(-1) - 5)
    const lines = at.map((x, i) => [x + 2 * depth * i, x + 2 * depth * (i + 1)])
    const wide = 2 * depth * n

    const top = bodice ? y.yokeY : a.bandFoot
    p.topFold = P(0, top)
    let edge // from the foot's side corner up to the top's
    if (bodice) {
      // The yoke garments' own armhole below the yoke seam
      const under = y.marks.body.sideTop.translate(wide, 0)
      const hole = new Path().move(under)
      const from = y.body.ops.findIndex((op) => op.to && op.to.dist(y.marks.body.sideTop) < 0.01)
      for (const op of y.body.translate(wide, 0).ops.slice(from + 1)) {
        if (op.type === 'curve') hole.curve(op.cp1, op.cp2, op.to)
        else break
      }
      p.underarm = under
      p.topSide = hole.end()
      p.footSide = P(a.hip + wide, a.bandTop)
      p.footFold = P(0, a.bandTop)
      paths.armhole = hole.clone().hide()
      edge = new Path().move(p.footSide).line(under).join(hole)
    } else {
      const L = a.hem - a.bandFoot
      p.topSide = P(a.hip + wide, top)
      p.footSide = P(a.hip + wide + a.flare, top + Math.sqrt(L * L - a.flare * a.flare))
      p.footFold = P(0, a.hem)
      edge = new Path().move(p.footSide).line(p.topSide)
    }
    // The skirt's hem is square to the side seam, and level over the pleats
    const foot = new Path().move(p.footFold)
    if (bodice || a.flare < 1) foot.line(p.footSide)
    else {
      const flat = P(lines.at(-1)[1], a.hem)
      const k = (p.footSide.x - flat.x) / 3
      const lean = a.flare / (p.footSide.y - top)
      foot.line(flat).curve(flat.shift(0, k), P(p.footSide.x - k, Math.min(a.hem, p.footSide.y + lean * k)), p.footSide)
    }
    paths.foot = foot.clone().hide()
    paths.sideSeam = new Path().move(p.footSide).line(bodice ? p.underarm : p.topSide).hide()
    const rest = edge.line(p.topFold)
    paths.seam = foot.clone().join(rest).close().addClass('fabric')
    if (sa) {
      const [h, r] = [foot.offset(sa * (bodice ? 1 : 3)), rest.offset(sa)]
      paths.sa = new Path().move(p.footFold).line(h.start()).join(h).line(r.start()).join(r).line(p.topFold).addClass('fabric sa')
    }
    lines.forEach(([i, o], k) => {
      const down = (x) => P(x, foot.intersectsX(x)[0]?.y ?? p.footFold.y)
      paths[`pleatIn${k}`] = new Path().move(P(i, top)).line(down(i)).addClass('mark dashed')
      paths[`pleatOut${k}`] = new Path().move(P(o, top)).line(down(o)).addClass('mark')
      for (const [q, x] of [['in', i], ['out', o]]) {
        snippets[`${q}Top${k}`] = new Snippet('notch', P(x, top))
        snippets[`${q}Foot${k}`] = new Snippet('notch', down(x))
      }
    })
    const noteY = top + (p.footFold.y - top) * 0.25
    paths.pleatNote = new Path().move(P(lines[0][0], noteY)).line(P(lines.at(-1)[1], noteY)).addClass('hidden').addText('pleats: fold each solid line onto its dashed line', 'center text-sm')
    macro('cutonfold', { from: p.topFold, to: p.footFold, grainline: true })
    store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
    title(macro, { at: P(lines[0][0] * 0.3 + 8, top + (p.footFold.y - top) * 0.5), nr, title: label, scale: 0.5 })
    store.set(['yoke', `${side}Pleats`, panel], { lines, at, depth, top: p.topSide.x - wide, foot: p.footSide.x - wide, side: paths.sideSeam.length() })
    return part
  },
})
