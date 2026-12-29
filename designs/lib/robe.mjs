// A wrapped robe with its sleeves cut in one with the body, no block: a back (cut in pairs, seamed down
// the centre) and a front with a roll collar in one with it, worn lapped and tied. Back and front share
// one line over the shoulder and arm and one under it and down the side, so those seams match by
// construction; they differ at the neck, the front edge and the hem.
//
// x runs from the centre to the side, y down from the neck point. Store: `coat.robe` (what the pieces
// agree on, and each one's lengths as drawn), `coat.collar`.
import { title } from './coat.mjs'
import { drawGussetSlit, gussetSizes, gussetSlits } from './gusset.mjs'
import { trimmedOffset } from './outline.mjs'

const unit = (deg) => ({ x: Math.cos((deg * Math.PI) / 180), y: Math.sin((deg * Math.PI) / 180) })

/**
 * The shared lines. `args`, mm unless said: `neckW` (half the neck's width), `backNeck` (its depth
 * behind), `tipX` (half the shoulders), `slope` (the shoulder's, degrees), `lift` (room over the
 * shoulder), `angle` (the sleeve's, degrees below level), `sleeve` (past the shoulder point), `cuff` (half
 * the sleeve's width at its end), `arm` (half its width at the body, at least), `half` (a quarter of the
 * body round), `armpit` (the underarm's level, at least), `round` (the underarm's curve), `waistY`,
 * `length` (waist to hem), `flare` (out at the hem), `gusset` ({ size, open }: a slit for an underarm gusset, lib/gusset.mjs,
 * at a corner in place of the curve).
 */
function lines({ Path, Point }, a) {
  const go = (p, d, k) => new Point(p.x + d.x * k, p.y + d.y * k)
  const N = new Point(a.neckW, 0)
  const s = unit(a.slope)
  const T = new Point(a.tipX, ((a.tipX - a.neckW) * s.y) / s.x - a.lift)
  const d = unit(a.angle)
  const down = { x: -d.y, y: d.x } // square to the sleeve, toward its underside
  const shoulder = N.dist(T)
  const [Q, E] = [N.shiftFractionTowards(T, 0.55), go(T, d, shoulder * 0.45)]
  const Over = go(T, d, a.sleeve)
  const over = new Path().move(N).line(Q).curve(Q.shiftFractionTowards(T, 0.7), E.shiftFractionTowards(T, 0.7), E).line(Over)
  const Hu = go(Over, down, a.cuff)
  // Under the arm: as low as the armpit asks, and lower where the sleeve would be tight on the arm
  const needed = T.y + (a.arm + (a.half - T.x) * d.y) / d.x
  const C = new Point(a.half, Math.max(a.armpit, needed))
  const curve = Math.min(a.round, C.dist(Hu) * 0.45, (a.waistY - C.y) * 0.8)
  if (!(curve > 5)) throw new Error(`robe: the underarm (${C.y.toFixed(0)}) reaches the waist (${a.waistY.toFixed(0)})`)
  const r = a.gusset ? 0 : curve
  const [U, V] = [new Point(a.half, C.y + r), C.shiftTowards(Hu, r)]
  if (!(Hu.x > a.half + 15)) throw new Error('robe: the sleeve is too short to clear the body')
  const below = a.waistY + a.length - U.y
  const f = Math.min(a.flare, below * 0.4)
  const Hs = new Point(a.half + f, U.y + Math.sqrt(below ** 2 - f ** 2))
  // From the hem up the side, round the underarm and out to the sleeve's end
  const under = a.gusset ? new Path().move(Hs).line(C).line(Hu) : new Path().move(Hs).line(U).curve(U.shiftFractionTowards(C, 0.6), V.shiftFractionTowards(C, 0.6), V).line(Hu)
  const cut = a.gusset ? gussetSlits([{ U: C, up: new Path().move(Hs).line(C), wrist: Hu, clear: [over] }], a.gusset.size, a.gusset.size * 0.2) : null
  const gusset = cut && { slit: cut.slits[0], ...gussetSizes(cut.size, a.gusset.open) }
  const back = new Path().move(N).curve(new Point(a.neckW * 0.93, a.backNeck * 0.55), new Point(a.neckW * 0.55, a.backNeck), new Point(0, a.backNeck))
  return { N, T, C, U, V, Over, Hu, Hs, over, under, back, d, gusset }
}

/** Offsets each stretch of an outline by its own allowance and joins them (a stretch with an inside corner comes offset already, the corner trimmed) */
function allowances(parts) {
  let out = null
  for (const [path, by] of parts) {
    const p = by ? path.offset(by) : path.clone()
    out = out ? out.line(p.start()).join(p) : p
  }
  return out.close().addClass('fabric sa')
}

/** The hem from the centre's or front edge's foot to the side's: level, then square to the side */
function hemLine(Path, Point, from, to, U) {
  const w = (to.x - from.x) / 3
  const k = U.dist(to)
  const s = { x: (to.x - U.x) / k, y: (to.y - U.y) / k }
  return new Path().move(from).curve(new Point(from.x + w * 1.4, from.y), new Point(to.x - s.y * w, to.y + s.x * w), to)
}

export function robeBackPart({ name, after, nr, label, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, Snippet, snippets, store, sa, macro, part } = sh
      const a = args(sh)
      const g = lines(sh, a)
      const { hemSa = 3 } = a
      const cbHem = new Point(0, a.waistY + a.length)
      const cb = new Path().move(g.back.end()).line(cbHem)
      const hem = hemLine(Path, Point, cbHem, g.Hs, g.U)
      const cuff = new Path().move(g.Hu).line(g.Over)
      paths.seam = g.back.clone().join(cb).join(hem).join(g.under).join(cuff).join(g.over.reverse()).close().addClass('fabric')
      if (sa) paths.sa = allowances([[g.back, sa], [cb, sa], [hem, sa * hemSa], [trimmedOffset(g.under, sa), 0], [cuff, sa * hemSa], [g.over.reverse(), sa]])
      Object.assign(points, { neckPoint: g.N, cbNeck: g.back.end(), cbHem, sideHem: g.Hs, underarm: g.U, underSleeve: g.V, cuffUnder: g.Hu, cuffOver: g.Over, shoulderTip: g.T, sideWaist: sideAt(g, a.waistY), cbWaist: new Point(0, a.waistY) })
      snippets.waist = new Snippet('bnotch', points.sideWaist)
      if (g.gusset) {
        drawGussetSlit(sh, g.gusset.slit)
        const { size, open, across } = g.gusset
        store.set('coat.gusset', { size, open, across })
      }
      macro('grainline', { from: new Point(a.half * 0.45, cbHem.y - 60), to: new Point(a.half * 0.45, a.backNeck + 60) })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      store.set('coat.robe', { backNeck: g.back.length(), over: g.over.length(), under: g.under.length(), half: a.half, cuff: a.cuff, arm: armWidth(g), waistY: a.waistY })
      title(macro, { at: new Point(a.half * 0.55, a.waistY * 0.75), nr, title: label })
      return part
    },
  }
}

/** The side seam's point at height y */
const sideAt = (g, y) => g.U.shiftFractionTowards(g.Hs, Math.max(0, Math.min(1, (y - g.U.y) / (g.Hs.y - g.U.y))))
/** Half the sleeve's width square across at the underarm's corner */
const armWidth = (g) => (g.C.x - g.T.x) * -g.d.y + (g.C.y - g.T.y) * g.d.x

/** The front's edge, from the collar's centre back down to the hem, and the neck edge up to it */
function frontEdge({ Path, Point }, g, a, backNeck) {
  const go = (p, d, k) => new Point(p.x + d.x * k, p.y + d.y * k)
  const B = new Point(-a.lap, a.breakY)
  const R = new Point(g.N.x - a.stand, 0)
  const len = B.dist(R)
  const u = { x: (R.x - B.x) / len, y: (R.y - B.y) / len } // up the roll line
  const n = { x: u.y, y: -u.x } // out, away from the body
  const t = (a.lean * Math.PI) / 180
  const ub = { x: u.x * Math.cos(t) - n.x * Math.sin(t), y: u.y * Math.cos(t) - n.y * Math.sin(t) } // leaning back over the shoulder
  const pb = { x: n.x * Math.cos(t) + u.x * Math.sin(t), y: n.y * Math.cos(t) + u.y * Math.sin(t) }
  const neck = go(g.N, ub, backNeck)
  const outer = go(neck, pb, a.collar)
  const lapel = go(go(B, u, len * 0.5), n, a.lapel)
  const foot = new Point(-a.lap, a.waistY + a.length + a.frontDrop)
  const [k1, k2] = [B.dist(lapel) * 0.35, lapel.dist(outer) * 0.35]
  const edge = new Path().move(outer).curve(go(outer, ub, -k2), go(lapel, u, k2), lapel).curve(go(lapel, u, -k1), new Point(B.x, B.y - k1), B).line(foot)
  return { B, R, neck, outer, lapel, foot, edge, rise: new Path().move(g.N).line(neck).line(outer) }
}

/**
 * The front, or (`facing: true`) its facing: the front edge and collar again, `facing` wide. `args`: the
 * shared lines' and `lap` (past the centre), `breakY` (where the collar starts to roll), `stand` (the roll
 * line inside the neck point), `lean` (degrees the collar leans back), `collar`, `lapel` (its widths behind
 * and in front), `frontDrop` (the hem lower at the front), `facing`, `pocket` { x, y, w, h } marked.
 */
export function robeFrontPart({ name, after, nr, label, facing = false, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, Snippet, snippets, store, sa, macro, part } = sh
      const a = args(sh)
      const g = lines(sh, a)
      const { hemSa = 3 } = a
      const e = frontEdge(sh, g, a, store.get('coat.robe').backNeck)
      const fx = -a.lap + a.facing
      const hem = hemLine(Path, Point, e.foot, g.Hs, g.U)
      Object.assign(points, { neckPoint: g.N, collarNeck: e.neck, collarOuter: e.outer, lapelPoint: e.lapel, breakPoint: e.B, edgeHem: e.foot })
      paths.roll = new Path().move(e.B).line(e.R).addClass('help dotted')
      snippets.break = new Snippet('notch', e.B)
      if (facing) {
        const [cut] = hem.split(hem.intersectsX(fx)[0])
        const S = g.N.shiftTowards(g.T, Math.min(g.N.dist(g.T) * 0.4, a.facing * 0.6))
        const mid = new Point(fx, a.breakY)
        const inner = new Path().move(cut.end()).line(mid).curve(new Point(fx, a.breakY * 0.55), new Point(S.x - (S.x - fx) * 0.12, a.breakY * 0.35), S)
        const shoulder = new Path().move(S).line(g.N)
        paths.seam = e.rise.clone().join(e.edge).join(cut).join(inner).join(shoulder).close().addClass('fabric')
        if (sa) paths.sa = allowances([[e.edge, sa], [cut, sa * hemSa], [inner, sa], [trimmedOffset(shoulder.clone().join(e.rise), sa), 0]])
        Object.assign(points, { facingHem: cut.end(), facingShoulder: S })
        macro('grainline', { from: new Point((fx - a.lap) / 2, e.foot.y - 60), to: new Point((fx - a.lap) / 2, a.breakY + 40) })
        store.set('coat.facing', { edge: e.edge.length() })
        title(macro, { at: new Point(-a.lap + a.facing * 0.2, a.breakY + a.length * 0.3), nr, title: label, scale: 0.5 })
      } else {
        const cuff = new Path().move(g.Hu).line(g.Over)
        paths.seam = e.rise.clone().join(e.edge).join(hem).join(g.under).join(cuff).join(g.over.reverse()).close().addClass('fabric')
        if (sa) paths.sa = allowances([[e.edge, sa], [hem, sa * hemSa], [trimmedOffset(g.under, sa), 0], [cuff, sa * hemSa], [trimmedOffset(g.over.reverse().join(e.rise), sa), 0]])
        Object.assign(points, { sideHem: g.Hs, underarm: g.U, underSleeve: g.V, cuffUnder: g.Hu, cuffOver: g.Over, shoulderTip: g.T, sideWaist: sideAt(g, a.waistY), cfWaist: new Point(0, a.waistY) })
        snippets.waist = new Snippet('notch', points.sideWaist)
        if (g.gusset) drawGussetSlit(sh, g.gusset.slit)
        paths.cf = new Path().move(new Point(0, a.breakY)).line(new Point(0, a.waistY + a.length)).addClass('help dashed')
        const p = a.pocket
        if (p) paths.pocket = new Path().move(new Point(p.x, p.y)).line(new Point(p.x, p.y + p.h)).line(new Point(p.x + p.w, p.y + p.h)).line(new Point(p.x + p.w, p.y)).addClass('mark dashed')
        macro('grainline', { from: new Point(a.half * 0.25, a.waistY + a.length - 60), to: new Point(a.half * 0.25, a.breakY + 30) })
        store.set('coat.collar', { neck: e.neck.dist(g.N), target: store.get('coat.robe').backNeck, shawl: true })
        store.set('coat.robe', { ...store.get('coat.robe'), frontOver: g.over.length(), frontUnder: g.under.length(), edge: e.edge.length(), lap: a.lap })
        title(macro, { at: new Point(a.half * 0.4, a.waistY * 0.8), nr, title: label })
      }
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      return part
    },
  }
}
