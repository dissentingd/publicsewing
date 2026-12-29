// A straight skirt from the measurements, no block: a front on the fold with one dart, a back with two
// and a centre-back seam (zip above, vent below), side seams shaped from hip to waist. Or panelled: the
// front dart and the back's inner one run on to the hem as seams, and a godet fills the foot of every
// seam but the centre back's.
//
// Each quarter is drafted from its centre (x = 0) to its side. Store: `skirt.straight` { front, back }
// (each piece's lengths along what's drawn), `skirt.band` { front, back } (half the finished waist each), `skirt.godet`.
import { title } from './coat.mjs'

const dirOf = (a, b) => {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
  return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }
}

/**
 * A quarter's lines (mm): `waist`, `seat` whole girths with their ease; `hipDepth`, `length` down from
 * the waist; `sideShare` of the shaping goes to the side seam, the rest to `darts` ([{ at (x the waist from
 * the centre), depth (x hipDepth) }]), none narrower than 5 or, together on a quarter, wider than `most`;
 * `flare` out at the hem (negative: in); `rise`, how much the waist climbs to the side, x the side's
 * shaping (or `top`, that climb in mm). A waist as big as the seat goes straight down.
 */
export function straightQuarter({ waist, seat, hipDepth, length, sideShare, darts, most, flare, rise, top: given }) {
  const W = waist / 4
  const H = Math.max(seat / 4, W)
  const D = H - W
  let taken = Math.min(D * (1 - sideShare), most)
  if (taken / darts.length < 5) taken = 0
  const side = D - taken
  const X = H - side
  const top = given ?? side * rise
  const y = (x) => -top * (x / X) ** 2
  const width = taken / darts.length
  const list = darts.map(({ at, depth }) => {
    const c = X * at
    const [a, b] = [c - width / 2, c + width / 2].map((x) => ({ x, y: y(x) }))
    const u = dirOf(a, b)
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    const k = hipDepth * depth
    // Square to the waist, so its legs are the same length
    return { a, b, width, tip: { x: mid.x - u.y * k, y: mid.y + u.x * k } }
  })
  const below = length - hipDepth
  const f = Math.max(-0.5 * below, Math.min(0.5 * below, flare))
  return { W, H, X, y, top, hipDepth, length, darts: list, side: { W: { x: X, y: -top }, S: { x: H, y: hipDepth }, H: { x: H + f, y: hipDepth + Math.sqrt(below ** 2 - f ** 2) } } }
}

/** A quarter's side seam, from the waist over the hip to the hem */
export function straightSide({ Path, Point }, { side: { W, S, H } }) {
  const k = (S.y - W.y) / 3
  const pt = ({ x, y }) => new Point(x, y)
  return new Path().move(pt(W)).curve(new Point(W.x + (S.x - W.x) * 0.55, W.y + k), new Point(S.x, S.y - k * 1.1), pt(S)).line(pt(H))
}

/**
 * A piece of it: `which` front or back, `panel` whole, centre or side (split at the first dart).
 * `args(sh)`: straightQuarter's, with `zip` and `vent` { length, width } on a back's centre, `godet` (the
 * length of the godets, which notches where they start) and `hemSa` (the hem's allowance, in seam
 * allowances). `match` (mm): the side seam's length, met by letting the waist climb more or less there.
 */
export function straightSkirtPart({ name, after, which, panel = 'whole', nr, label, enabled = () => true, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, Snippet, snippets, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { zip = 0, vent = null, godet = 0, hemSa = 3, match = 0, ...rest } = args(sh)
      const sideOf = (quarter) => straightSide(sh, quarter)
      let q = straightQuarter(rest)
      if (match > 0) {
        let [lo, hi] = [-30, 60]
        for (let i = 0; i < 40; i++) {
          const top = (lo + hi) / 2
          q = straightQuarter({ ...rest, top })
          if (sideOf(q).length() < match) lo = top
          else hi = top
        }
      }
      const P = ({ x, y }) => new Point(x, y)
      const front = which === 'front'
      const [cut, ...others] = q.darts
      const L = q.length

      // Edges, each from the waist down. The panel seam: a dart leg, then straight to the hem
      const seam = (leg) => {
        const k = Math.hypot(cut.tip.x - leg.x, cut.tip.y - leg.y) / 3
        const p = new Path().move(P(leg))
        if (cut.width > 0) p.curve(new Point(leg.x + (cut.tip.x - leg.x) * 0.45, leg.y + k * 1.3), new Point(cut.tip.x, cut.tip.y - k), P(cut.tip))
        return p.line(new Point(cut.width > 0 ? cut.tip.x : leg.x, L))
      }
      const { S, H } = q.side
      const sideEdge = sideOf(q)
      let left
      let right
      let x0 = 0
      let x1 = q.X
      if (panel !== 'side') {
        const edge = new Path().move(new Point(0, 0))
        // (its top stays below the zip; a skirt too short for one goes without)
        const t = vent ? Math.max(L - vent.length, zip + 30) : L
        if (vent && L - t > Math.max(90, vent.width * 1.7)) {
          // The extension folds back on one side and laps under on the other
          points.ventTop = new Point(0, t)
          points.ventOut = new Point(-vent.width, t + vent.width * 0.7)
          points.ventHem = new Point(-vent.width, L)
          points.ventFold = new Point(0, L)
          edge.line(points.ventTop).line(points.ventOut).line(points.ventHem)
          paths.vent = new Path().move(points.ventTop).line(points.ventFold).addClass('mark dashed')
          snippets.ventTop = new Snippet('notch', points.ventTop)
        } else edge.line(new Point(0, L))
        left = edge
      } else {
        left = seam(cut.b)
        x0 = cut.b.x
      }
      if (panel === 'centre') {
        right = seam(cut.a)
        x1 = cut.a.x
      } else right = sideEdge

      // The waist from x1 back to x0, on its curve
      const waist = new Path().move(new Point(x1, q.y(x1)))
      const slope = (x) => (-2 * q.top * x) / q.X ** 2
      const w = (x1 - x0) / 3
      waist.curve(new Point(x1 - w, q.y(x1) - slope(x1) * w), new Point(x0 + w, q.y(x0) + slope(x0) * w), new Point(x0, q.y(x0)))
      // The hem, level at the centre and square to a flared side
      const [hl, hr] = [left.end(), right.end()]
      const down = panel === 'centre' ? { x: 0, y: 1 } : dirOf(S, H)
      const h = (hr.x - hl.x) / 3
      const hem = new Path().move(hl).curve(new Point(hl.x + h, hl.y), new Point(hr.x - down.y * h, hr.y + down.x * h), hr)

      const fold = front && panel !== 'side'
      paths.seam = waist.clone().join(left).join(hem).join(right.reverse()).close().addClass('fabric')
      if (sa) {
        const parts = [waist.offset(sa), fold ? left : left.offset(sa), hem.offset(sa * hemSa), right.reverse().offset(sa)]
        let out = null
        for (const p of parts) out = out ? out.line(p.start()).join(p) : p.clone()
        paths.sa = out.close().addClass('fabric sa')
      }

      // Darts still in the piece
      const inside = (panel === 'whole' ? q.darts : panel === 'side' ? others : []).filter((d) => d.width > 0)
      inside.forEach((d, i) => {
        points[`dart${i}Tip`] = P(d.tip)
        paths[`dart${i}`] = new Path().move(P(d.a)).line(P(d.tip)).line(P(d.b)).addClass('mark dashed')
      })
      Object.assign(points, { waistLeft: left.start(), waistRight: right.start(), hemLeft: hl, hemRight: hr })
      if (panel !== 'centre') {
        points.hipSide = P(S)
        snippets.hip = new Snippet('notch', points.hipSide)
      }
      if (panel !== 'whole') {
        // The hip matched on the panel seam too
        const x = panel === 'centre' ? hr.x : hl.x
        points.hipPanel = new Point(x, q.hipDepth)
        snippets.hipPanel = new Snippet(front ? 'notch' : 'bnotch', points.hipPanel)
      }
      if (zip > 0) {
        points.zipEnd = new Point(0, zip)
        snippets.zipEnd = new Snippet('notch', points.zipEnd)
      }
      if (godet > 0) {
        for (const [key, e, on] of [['godetLeft', left, panel === 'side'], ['godetRight', right, true]]) {
          if (!on) continue
          points[key] = e.shiftAlong(e.length() - godet)
          snippets[key] = new Snippet('notch', points[key])
        }
      }

      const mid = (x0 + x1) / 2
      if (fold) {
        macro('cutonfold', { from: new Point(0, 25), to: new Point(0, L - 25), grainline: true })
        store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
      } else {
        macro('grainline', { from: new Point(mid, L - 40), to: new Point(mid, q.hipDepth + 30) })
        store.cutlist.setCut({ cut: 2, from: 'fabric' })
      }
      const taken = inside.reduce((t, d) => t + Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y), 0)
      const all = store.get('skirt.straight', null) ?? {}
      all[`${which}${panel === 'whole' ? '' : panel === 'centre' ? 'Panel' : 'Side'}`] = {
        waist: waist.length() - taken, left: left.length(), right: right.length(), hem: Math.abs(hr.x - Math.max(0, hl.x)), hip: panel === 'centre' ? hr.x : panel === 'side' ? S.x - hl.x : S.x,
      }
      store.set('skirt.straight', all)
      // The finished waist so far, each half of front and back, for the band
      const band = store.get('skirt.band', { front: 0, back: 0 })
      store.set('skirt.band', { ...band, [which]: band[which] + waist.length() - taken })
      title(macro, { at: new Point(x0 + (x1 - x0) * 0.2, q.hipDepth + (L - q.hipDepth) * 0.35), nr, title: label, scale: 0.45 })
      return part
    },
  }
}

/** A godet: a slice of a circle, `length` from its point to the hem, `width` across at the foot; `cut` of them */
export function godetPart({ name, after, nr, label, cut = 6, enabled = () => true, args }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, Snippet, snippets, store, sa, macro, options, part } = sh
      if (!enabled(options)) return part.hide()
      const { length: g, width, hemSa = 3 } = args(sh)
      const half = Math.asin(Math.min(0.95, width / 2 / g))
      const at = (t) => new Point(g * Math.sin(t), g * Math.cos(t))
      points.top = new Point(0, 0)
      points.hemLeft = at(-half)
      points.hemRight = at(half)
      const k = (4 / 3) * Math.tan(half / 2) * g
      const hem = new Path()
        .move(points.hemLeft)
        .curve(new Point(points.hemLeft.x + k * Math.cos(half), points.hemLeft.y + k * Math.sin(half)), new Point(points.hemRight.x - k * Math.cos(half), points.hemRight.y + k * Math.sin(half)), points.hemRight)
      const sides = new Path().move(points.hemRight).line(points.top).line(points.hemLeft)
      paths.seam = sides.clone().join(hem).close().addClass('fabric')
      if (sa) {
        const [s, h] = [sides.offset(sa), hem.offset(sa * hemSa)]
        paths.sa = s.line(h.start()).join(h).close().addClass('fabric sa')
      }
      snippets.top = new Snippet('notch', points.top)
      macro('grainline', { from: new Point(0, g - 20), to: new Point(0, g * 0.3) })
      store.cutlist.setCut({ cut, from: 'fabric' })
      store.set('skirt.godet', { length: points.top.dist(points.hemRight), width: points.hemLeft.dist(points.hemRight), hem: hem.length(), cut })
      title(macro, { at: new Point(-width * 0.15, g * 0.72), nr, title: label, scale: 0.3 })
      return part
    },
  }
}
