// A swing coat, no block: a wide coat flared from the raglan seams, whose one-piece sleeves run up to the neck.
// Back and front are drawn flat with the sleeve, on one line from the neck point over the shoulder and arm.
// The sleeve is cut off along a raglan line, its two halves joined on that line so that there is no seam over the
// arm, and the body is divided by a panel seam under the raglan and flared at each edge. Each pair of
// seams is one line, cut twice. The idea is the source's; the lines, the flare and the way the sleeve is
// lengthened under the arm are ours.
//
// x runs from the centre to the side, y down from the neck point. Store: `coat.swing`.
import { title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'

const search = (lo, hi, big) => {
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2
    if (big(mid)) hi = mid
    else lo = mid
  }
  return (lo + hi) / 2
}
const mapped = (Path, path, f) => {
  const out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out.move(f(op.to))
    else if (op.type === 'line') out.line(f(op.to))
    else if (op.type === 'curve') out.curve(f(op.cp1), f(op.cp2), f(op.to))
  }
  return out
}

/**
 * The coat's lines. `a`, mm unless said: `neckW` (half the neck's width), `backNeck`, `frontNeck` (its depths),
 * `slope` (the shoulder's, degrees), `reach` (neck point to wrist), `cuff` and `arm` (half the sleeve's width at its end,
 * and at least at the body), `half` (a quarter of the body round), `armpit` (the underarm's level, at least), `round`
 * (its curve), `waistY`, `length` (below the waist), `flare` (x each seam's length, out at the hem), `raglanBack`,
 * `raglanFront` (where the raglan leaves the neck, 0-1 from the neck point), `panel` (the panel seam's place down the raglan, 0-1),
 * `lift` (more in the sleeve's underarm), `ext` (the button stand).
 */
function layout({ Path, Point }, a) {
  const t = (a.slope * Math.PI) / 180
  const d = { x: Math.cos(t), y: Math.sin(t) }
  const down = { x: -d.y, y: d.x }
  const go = (p, u, k) => new Point(p.x + u.x * k, p.y + u.y * k)
  const N = new Point(a.neckW, 0)
  const O = go(N, d, a.reach)
  const H = go(O, down, a.cuff)
  const over = (x) => ((x - N.x) * d.y) / d.x
  const C = new Point(a.half, Math.max(a.armpit, over(a.half) + a.arm / d.x))
  const r = Math.min(a.round, C.dist(H) * 0.35, (a.waistY - C.y) * 0.7)
  if (!(r > 5)) throw new Error(`swing coat: the underarm (${C.y.toFixed(0)}) reaches the waist (${a.waistY.toFixed(0)})`)
  if (!(H.x > a.half + 20)) throw new Error('swing coat: the sleeve is too short to clear the body')
  const [U, V] = [new Point(a.half, C.y + r), C.shiftTowards(H, r)]
  const pit = new Path().move(U).curve(U.shiftFractionTowards(C, 0.6), V.shiftFractionTowards(C, 0.6), V)
  const M = pit.shiftFractionAlong(0.5)
  const pitBody = pit.split(M)[0]
  const hemY = a.waistY + a.length

  /** A seam from `from` to the hem, leaning out by the flare to the `side` (1 or -1): its foot, as far along as the hem is down */
  const lean = (from, side, share = 1) => {
    const long = hemY - from.y
    const out = long * a.flare * share
    return new Point(from.x + side * out, from.y + Math.sqrt(long ** 2 - out ** 2))
  }
  /** A hem from foot to foot, square to the seam at each end (`p`, `q`: the seams' tops; none at an upright edge) */
  const hem = (from, p, to, q) => {
    const w = Math.abs(to.x - from.x) * 0.35
    const square = (foot, top, way) => {
      if (!top) return foot.translate(way * w, 0)
      const k = foot.dist(top)
      const s = { x: (foot.x - top.x) / k, y: (foot.y - top.y) / k }
      return foot.translate(way * w * s.y, -way * w * s.x)
    }
    return new Path().move(from).curve(square(from, p, 1), square(to, q, -1), to)
  }

  const half = (which) => {
    const front = which === 'front'
    const deep = front ? a.frontNeck : a.backNeck
    const F = new Point(0, deep)
    // From the neck point to the centre
    const neck = front
      ? new Path().move(N).curve(new Point(a.neckW, deep * 0.55), new Point(a.neckW * 0.6, deep), F)
      : new Path().move(N).curve(new Point(a.neckW * 0.93, deep * 0.55), new Point(a.neckW * 0.55, deep), F)
    const R = neck.shiftFractionAlong(front ? a.raglanFront : a.raglanBack)
    const [neckSleeve, neckBody] = neck.split(R)
    // The raglan, bowed a little toward the arm
    const long = R.dist(M)
    const bow = { x: (M.y - R.y) / long, y: -(M.x - R.x) / long }
    const raglan = new Path().move(R).curve(go(R.shiftFractionTowards(M, 0.33), bow, long * 0.035), go(R.shiftFractionTowards(M, 0.67), bow, long * 0.035), M)
    const K = raglan.shiftFractionAlong(a.panel)
    const [upper, lower] = raglan.split(K)
    const [centreFoot, sideFoot] = [lean(K, 1), lean(K, -1)]
    const side = lean(U, 1)
    const E = new Point(front ? -a.ext : 0, hemY)
    return { front, F, R, K, neck, neckSleeve, neckBody, raglan, upper, lower, centreFoot, sideFoot, side, E, hemCentre: hem(E, null, centreFoot, K), hemSide: hem(sideFoot, K, side, U) }
  }

  /** The sleeve half: along the arm is y, out from its middle is x (the front to the right) */
  const sleeve = (h) => {
    const way = h.front ? 1 : -1
    const f = (p) => new Point(way * ((p.x - N.x) * down.x + (p.y - N.y) * down.y), (p.x - N.x) * d.x + (p.y - N.y) * d.y)
    const [Rs, Ms, Hs] = [f(h.R), f(M), f(H)]
    // More length under the arm: the raglan's lower third swings out until the underarm point is `lift` further from the wrist
    const Q = f(h.raglan.shiftFractionAlong(0.62))
    const want = Ms.dist(Hs) + a.lift
    const about = (x) => new Point(Q.x + (Ms.x - Q.x) * Math.cos(x) - (Ms.y - Q.y) * Math.sin(x), Q.y + (Ms.x - Q.x) * Math.sin(x) + (Ms.y - Q.y) * Math.cos(x))
    const tip = about(-way * search(0, 1.1, (x) => about(-way * x).dist(Hs) >= want))
    // The raglan again, bent to reach it and as long as the body's
    const target = h.raglan.length()
    const chord = Rs.dist(tip)
    const n = { x: (tip.y - Rs.y) / chord, y: -(tip.x - Rs.x) / chord }
    const bent = (b) => new Path().move(Rs).curve(go(Rs.shiftFractionTowards(tip, 0.36), n, b * 0.5 * -way), go(Rs.shiftFractionTowards(tip, 0.7), n, b * -way), tip)
    const raglan = bent(search(0, chord * 0.6, (b) => bent(b).length() >= target))
    // Under the arm to the wrist, hollowed
    const under = new Path().move(tip).curve(tip.shiftFractionTowards(Hs, 0.22).translate(-way * a.lift * 0.45, 0), Hs.shiftFractionTowards(tip, 0.4), Hs)
    return { Rs, Hs, tip, raglan, under, neck: mapped(Path, h.neckSleeve, f) }
  }
  return { N, O, H, C, U, V, M, pitBody, hemY, half, sleeve }
}

/** Offsets each stretch of an outline by its own allowance and joins them; `open` leaves a fold without */
function allowances(Path, sa, stretches, fold = null) {
  let out = fold ? new Path().move(fold[0]) : null
  for (const [path, by] of stretches) {
    const p = trimmedOffset(path, sa * by)
    out = out ? out.line(p.start()).join(p) : p
  }
  return (fold ? out.line(fold[1]) : out.close()).addClass('fabric sa')
}

const HEM = 3 // seam allowances at the hems

/**
 * A piece of the swing coat: `piece` backCentre (on the fold), sideBack, frontCentre, sideFront, sleeve or facing.
 * `args(sh)`: the layout's, and `facing` (its width), `pocket` { top, long } (its opening down the panel seam, from the
 * waist; none without) and `buttons` { count, from, to } (down centre front).
 */
export function swingPiecePart({ name, after, nr, label, piece, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points: p, paths, snippets, Snippet, Path, Point, store, sa, macro, part } = sh
      const a = args(sh)
      const g = layout(sh, a)
      const [b, f] = [g.half('back'), g.half('front')]
      const h = /back/i.test(piece) ? b : f
      const notch = (k, at, def = 'notch') => (snippets[k] = new Snippet(def, (p[k] = at)))
      // The pocket's opening, as far down the panel seam on both pieces
      const pocket = (foot) => {
        if (!a.pocket || !h.front) return
        // (higher on a short coat, to stay clear of the hem)
        const from = Math.min(a.waistY + a.pocket.top - h.K.y, g.hemY - h.K.y - a.pocket.long - 45)
        notch('pocketTop', h.K.shiftTowards(foot, from))
        notch('pocketFoot', h.K.shiftTowards(foot, from + a.pocket.long))
      }
      const mark = h.front ? 'notch' : 'bnotch'
      let grain
      let at
      let scale = 1
      if (piece === 'backCentre' || piece === 'frontCentre') {
        const top = h.front ? new Point(-a.ext, h.F.y) : h.F
        const edge = new Path().move(top).line(h.E)
        const seam = new Path().move(h.centreFoot).line(h.K)
        const neck = h.front ? h.neckBody.clone().line(top) : h.neckBody
        Object.assign(p, { centreNeck: h.F, edgeNeck: top, centreHem: h.E, raglanNeck: h.R, panelTop: h.K, panelFoot: h.centreFoot })
        paths.raglan = h.upper.clone().hide()
        paths.neck = neck.clone().hide()
        paths.panel = seam.clone().hide()
        paths.hem = h.hemCentre.clone().hide()
        paths.seam = edge.clone().join(h.hemCentre).join(seam).join(h.upper.reverse()).join(neck).close().addClass('fabric')
        const rest = seam.clone().join(h.upper.reverse()).join(neck)
        if (h.front) {
          if (sa) paths.sa = allowances(Path, sa, [[edge, 1], [h.hemCentre, HEM], [rest, 1]])
          paths.centreFront = new Path().move(h.F).line(new Point(0, g.hemY)).addClass('help dashed')
          for (let i = 0; i < a.buttons.count; i++) {
            const y = a.buttons.from + ((a.buttons.to - a.buttons.from) * i) / Math.max(1, a.buttons.count - 1)
            p[`button${i}`] = new Point(0, y)
            snippets[`button${i}`] = new Snippet('button', p[`button${i}`])
            snippets[`buttonhole${i}`] = new Snippet('buttonhole', p[`button${i}`])
          }
          grain = [h.R.x * 0.7, g.hemY - 60, h.F.y + 60]
        } else {
          if (sa) paths.sa = allowances(Path, sa, [[h.hemCentre, HEM], [rest, 1]], [h.E, h.F])
          macro('cutonfold', { from: h.F, to: h.E, grainline: true })
        }
        pocket(h.centreFoot)
        at = new Point(h.R.x * 0.9, g.C.y + (a.waistY - g.C.y) * 0.5)
      } else if (piece === 'sideBack' || piece === 'sideFront') {
        const inner = new Path().move(h.K).line(h.sideFoot)
        const outer = new Path().move(h.side).line(g.U).join(g.pitBody)
        const top = h.lower.reverse()
        Object.assign(p, { panelTop: h.K, panelFoot: h.sideFoot, sideHem: h.side, underarm: g.U, raglanFoot: g.M })
        paths.raglan = h.lower.clone().hide()
        paths.panel = inner.clone().hide()
        paths.side = outer.clone().hide()
        paths.hem = h.hemSide.clone().hide()
        paths.seam = inner.clone().join(h.hemSide).join(outer).join(top).close().addClass('fabric')
        if (sa) paths.sa = allowances(Path, sa, [[inner, 1], [h.hemSide, HEM], [outer.clone().join(top), 1]])
        notch('waist', g.U.shiftTowards(h.side, a.waistY - g.U.y), mark)
        pocket(h.sideFoot)
        const x = (h.K.x + g.U.x) / 2
        grain = [x, g.hemY - 80, g.U.y + 30]
        at = new Point(x + 10, a.waistY)
        scale = 0.6
      } else if (piece === 'sleeve') {
        const [L, R] = [g.sleeve(b), g.sleeve(f)]
        const cuff = new Path().move(L.Hs).line(R.Hs)
        const rest = R.under.reverse().join(R.raglan.reverse()).join(R.neck.reverse()).join(L.neck).join(L.raglan).join(L.under)
        Object.assign(p, { wristBack: L.Hs, wristFront: R.Hs, underarmBack: L.tip, underarmFront: R.tip, neckBack: L.Rs, neckFront: R.Rs, neckPoint: new Point(0, 0) })
        paths.raglanFront = R.raglan.clone().hide()
        paths.raglanBack = L.raglan.clone().hide()
        paths.underFront = R.under.clone().hide()
        paths.underBack = L.under.clone().hide()
        paths.neck = R.neck.reverse().join(L.neck).hide()
        paths.hem = cuff.clone().hide()
        paths.seam = cuff.clone().join(rest).close().addClass('fabric')
        if (sa) paths.sa = allowances(Path, sa, [[cuff, HEM], [rest, 1]])
        // Where the panel seams meet the raglan, and the neck point
        notch('panelFront', R.raglan.shiftAlong(f.upper.length()))
        notch('panelBack', L.raglan.shiftAlong(b.upper.length()), 'bnotch')
        notch('shoulder', new Point(0, 0))
        grain = [0, L.Hs.y - 40, 40]
        at = new Point(15, a.reach * 0.35)
        store.set(['coat', 'swing'], {
          neck: b.neck.length() + f.neck.length() + a.ext, neckRound: 2 * (b.neck.length() + f.neck.length()),
          arm: 2 * ((g.C.y - ((g.C.x - g.N.x) * Math.tan((a.slope * Math.PI) / 180))) * Math.cos((a.slope * Math.PI) / 180)),
          hem: 2 * (b.hemCentre.length() + b.hemSide.length() + f.hemCentre.length() + f.hemSide.length() - a.ext), hemY: g.hemY,
        })
      } else {
        // The facing: the front edge and its neck, up to the raglan and a little way down it
        const top = new Point(-a.ext, h.F.y)
        const x = -a.ext + a.facing
        const S = h.raglan.shiftAlong(Math.min(a.facing * 0.55, h.upper.length() * 0.7))
        const foot = h.hemCentre.intersectsX(x)[0]
        const hem = h.hemCentre.split(foot)[0]
        const bend = new Point(x, g.C.y)
        const inner = new Path().move(foot).line(bend).curve(new Point(x, h.F.y + (g.C.y - h.F.y) * 0.45), S.shiftFractionTowards(bend, 0.3), S)
        const edge = new Path().move(top).line(h.E)
        const rest = inner.clone().join(h.raglan.split(S)[0].reverse()).join(h.neckBody).line(top)
        Object.assign(p, { edgeNeck: top, centreHem: h.E, raglanNeck: h.R, facingTop: S, facingFoot: foot })
        paths.edge = edge.clone().hide()
        paths.neck = h.neckBody.clone().line(top).hide()
        paths.seam = edge.clone().join(hem).join(rest).close().addClass('fabric')
        if (sa) paths.sa = allowances(Path, sa, [[edge, 1], [hem, HEM], [rest, 1]])
        grain = [x - a.facing * 0.45, g.hemY - 60, g.C.y]
        at = new Point(-a.ext + a.facing * 0.15, a.waistY)
        scale = 0.4
      }
      if (grain) macro('grainline', { from: new Point(grain[0], grain[1]), to: new Point(grain[0], grain[2]) })
      store.cutlist.setCut(piece === 'backCentre' ? { cut: 1, from: 'fabric', onFold: true } : { cut: 2, from: 'fabric' })
      title(macro, { at, nr, title: label, scale })
      return part
    },
  }
}
