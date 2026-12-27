// Corsetry from the body's own girths: a bustier and a waist cincher, in shaped panels with a seam between
// each two, boning guides, and one centre laced through eyelets. There is no block: every block here carries
// wearing ease, and these fit without any.
//
// The half body, centre front to centre back, starts as one strip as wide as the figure's widest girth
// between the garment's edges. Wherever the body is narrower, the difference is taken in at the seams, half
// from each side of each seam in the same curve, so the two edges of a seam are always equally long.
import { title } from './coat.mjs'
import { smoothThrough } from './skirt.mjs'

const lerp = (a, b, t) => a + (b - a) * t

/** A monotone curve through [y, value] pairs (rising y), level beyond the ends (Fritsch-Carlson) */
export function monotone(pairs) {
  const n = pairs.length
  const h = pairs.slice(1).map((p, i) => p[0] - pairs[i][0])
  const d = pairs.slice(1).map((p, i) => (p[1] - pairs[i][1]) / h[i])
  const m = pairs.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])))
  return (y) => {
    if (y <= pairs[0][0]) return pairs[0][1]
    if (y >= pairs[n - 1][0]) return pairs[n - 1][1]
    const i = pairs.findIndex((p, k) => k < n - 1 && y <= pairs[k + 1][0])
    const t = (y - pairs[i][0]) / h[i]
    const [a, b] = [pairs[i][1], pairs[i + 1][1]]
    return a * (1 + 2 * t) * (1 - t) ** 2 + m[i] * h[i] * t * (1 - t) ** 2 + b * t * t * (3 - 2 * t) + m[i + 1] * h[i] * t * t * (t - 1)
  }
}

/**
 * Lay the panels out, into `corset` in the store. Heights are mm from the waist, up negative.
 * - `levels`: [{ y, girth, take }], from the top down: the whole girth there, and `take`, the share of what is
 *   taken in that each seam gets, from the front seam to the back one (any scale);
 * - `widths`: each panel's share of the half strip, from the centre front; `frontWidth` (mm) sets the first
 *   panel's width at the level `frontAt` (an index into `levels`) instead, the rest sharing what's left;
 * - `top` and `bottom`: the edges' heights at the centre front, at each seam and at the centre back;
 * - `lacing`: `back` or `front`, the centre that laces; `gap`: the space left between its two edges;
 * - `pointed`: the edges meet the centres at a slope, for a pointed centre, rather than level.
 */
export function draftCorsetLayout({ store, part }, { levels, widths, frontWidth = 0, frontAt = 0, top, bottom, lacing, gap, pointed = false }) {
  const half = levels.map((l) => l.girth / 2)
  const strip = Math.max(...half)
  // How far each side of each seam is taken in, at each level
  const seams = widths.slice(1).map((_, j) => {
    const at = levels.map((l, i) => [l.y, ((strip - half[i]) * l.take[j]) / l.take.reduce((a, b) => a + b, 0) / 2])
    return { at, take: monotone(at) }
  })
  // The laced centre's panel starts wider by its half of the gap, so what's left of it matches the others
  const spread = (list, width) => list.map((w) => (w / list.reduce((a, b) => a + b, 0)) * width)
  const inFront = lacing === 'front' ? gap / 2 : 0
  const behind = gap / 2 - inFront
  let share = spread(widths, strip - gap / 2)
  share[0] += inFront
  if (frontWidth > 0) {
    // never under 4 cm of cloth anywhere down it, so there's room for a bone and, laced, for the eyelets
    const least = 40 + inFront + Math.max(...seams[0].at.map(([, t]) => t))
    const first = Math.max(frontWidth + seams[0].at[frontAt][1], least)
    share = [first, ...spread(widths.slice(1), strip - first - behind)]
  }
  share[share.length - 1] += behind
  store.set('corset', { strip, seams, share, top, bottom, lacing, gap, pointed, levels })
  return part.hide()
}

/** The panel's shape: its edges as functions of the height, and its outline's points */
function panelShape(c, index) {
  const last = c.share.length - 1
  const w = c.share[index]
  const laced = c.lacing === 'front' ? index === 0 : index === last
  const folded = c.lacing === 'front' ? index === last : index === 0
  const left = index === 0 ? () => (laced ? c.gap / 2 : 0) : c.seams[index - 1].take
  const right = index === last ? () => w - (laced ? c.gap / 2 : 0) : (y) => w - c.seams[index].take(y)
  return { left, right, laced, folded, last: index === last, top: [c.top[index], c.top[index + 1]], bottom: [c.bottom[index], c.bottom[index + 1]] }
}

/** A side edge from the top to the bottom, smooth through 12 points (a straight centre stays a line) */
function sideEdge(Path, Point, x, y0, y1, straight) {
  if (straight) return new Path().move(new Point(x(y0), y0)).line(new Point(x(y1), y1))
  return smoothThrough(Path, Point, Array.from({ length: 13 }, (_, i) => lerp(y0, y1, i / 12)).map((y) => ({ x: x(y), y })))
}

/** A top or bottom edge from (x0, y0) to (x1, y1), level at both ends unless `slope` says otherwise */
function acrossEdge(Path, Point, a, b, slopeA, slopeB) {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  return new Path().move(new Point(a.x, a.y)).curve(
    new Point(a.x + dx * 0.38, a.y + (slopeA ? dy * 0.38 : 0)),
    new Point(b.x - dx * 0.38, b.y - (slopeB ? dy * 0.38 : 0)),
    new Point(b.x, b.y),
  )
}

/**
 * One panel of the layout, `index` from the centre front: cut in a pair, or once on the fold at the centre that
 * doesn't lace. It's cut again in lining. A boning guide runs down its middle; a laced centre has two more either side of its row
 * of eyelets, about `spacing` (mm) apart. Store: `corset.panel<index>`, its edges' lengths.
 */
export function corsetPanelPart({ name, after, index, nr, label, spacing }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
      const c = store.get('corset')
      const { left, right, laced, folded, last, top, bottom } = panelShape(c, index)
      const centreLeft = index === 0
      const pt = (x, y) => new Point(x, y)
      Object.assign(points, {
        topLeft: pt(left(top[0]), top[0]), topRight: pt(right(top[1]), top[1]),
        bottomLeft: pt(left(bottom[0]), bottom[0]), bottomRight: pt(right(bottom[1]), bottom[1]),
        waistLeft: pt(left(0), 0), waistRight: pt(right(0), 0),
      })
      const p = points
      // Round from the top right: along the top, down the left, along the bottom, up the right
      const L = sideEdge(Path, Point, left, top[0], bottom[0], centreLeft)
      const R = sideEdge(Path, Point, right, top[1], bottom[1], last)
      const T = acrossEdge(Path, Point, p.topRight, p.topLeft, c.pointed && last, c.pointed && centreLeft)
      const B = acrossEdge(Path, Point, p.bottomLeft, p.bottomRight, c.pointed && centreLeft, c.pointed && last)
      paths.seam = T.join(L).join(B).join(R.reverse()).close().addClass('fabric')
      if (sa) {
        const foldLeft = folded && centreLeft
        const foldRight = folded && last
        const parts = [T.offset(sa), foldLeft ? L : L.offset(sa), B.offset(sa), foldRight ? R.reverse() : R.reverse().offset(sa)]
        let out = null
        for (const q of parts) out = out ? out.line(q.start()).join(q) : q
        paths.sa = out.close().addClass('fabric sa')
        // A sloped edge's allowance stops at the fold, not past it
        const x = foldLeft ? p.topLeft.x : p.topRight.x
        const past = (q) => (foldLeft ? q.x < x : q.x > x)
        if (foldLeft || foldRight) for (const op of paths.sa.ops) for (const k of ['to', 'cp1', 'cp2']) if (op[k] && past(op[k])) op[k] = pt(x, op[k].y)
      }
      paths.waist = new Path().move(p.waistLeft).line(p.waistRight).addClass('help dashed')
      if (!centreLeft) snippets.waistLeft = new Snippet('notch', p.waistLeft)
      if (!last) snippets.waistRight = new Snippet('notch', p.waistRight)
      // The boning guide: upright, down the middle of the panel at the waist, clear of both edges
      const edgeAt = (path, x) => path.intersectsX(x)[0]?.y
      const guide = (key, x) => {
        const [a, b] = [edgeAt(T, x), edgeAt(B, x)]
        if (a !== undefined && b !== undefined) paths[key] = new Path().move(pt(x, a + 10)).line(pt(x, b - 10)).addClass('help')
      }
      const inner = laced ? (centreLeft ? p.waistLeft.x + 45 : p.waistRight.x - 45) : null
      const mid = laced ? (centreLeft ? (inner + p.waistRight.x) / 2 : (p.waistLeft.x + inner) / 2) : folded && centreLeft ? p.waistRight.x * 0.5 : (p.waistLeft.x + p.waistRight.x) / 2
      if (!laced || Math.abs(p.waistRight.x - p.waistLeft.x) > 70) guide('boningChannel', mid)
      if (laced) {
        const x = centreLeft ? p.topLeft.x : p.topRight.x
        const into = centreLeft ? 1 : -1
        guide('laceBone0', x + 5 * into)
        guide('laceBone1', x + 24 * into)
        const [a, b] = centreLeft ? [top[0], bottom[0]] : [top[1], bottom[1]]
        const n = Math.max(3, Math.ceil((b - a - 30) / spacing(sh)) + 1)
        for (let i = 0; i < n; i++) {
          points[`eyelet${i}`] = pt(x + 14 * into, lerp(a + 15, b - 15, i / (n - 1)))
          snippets[`eyelet${i}`] = new Snippet('eyelet', points[`eyelet${i}`])
        }
        store.set('corset.eyelets', n)
        store.set('corset.lacedEdge', b - a)
        // The strip its facing covers, cut from the same edges
        // (5.5 cm wide, or most of a narrower panel)
        const narrow = Math.min(p.topRight.x - p.topLeft.x, p.waistRight.x - p.waistLeft.x, p.bottomRight.x - p.bottomLeft.x)
        const xf = x + Math.min(55, narrow * 0.9) * into
        const n_ = 8
        const run = (path) => Array.from({ length: n_ + 1 }, (_, i) => lerp(x, xf, i / n_)).map((q, i) => ({ x: (q - x) * into, y: i === 0 ? (path === T ? a : b) : edgeAt(path, q) }))
        store.set('corset.facing', { top: run(T), bottom: run(B) })
      }
      const cx = (p.waistLeft.x + p.waistRight.x) / 2
      if (folded) {
        const x = centreLeft ? p.topLeft.x : p.topRight.x
        const [a, b] = centreLeft ? [top[0], bottom[0]] : [top[1], bottom[1]]
        macro('cutonfold', centreLeft ? { from: pt(x, b - 15), to: pt(x, a + 15), grainline: true } : { from: pt(x, a + 15), to: pt(x, b - 15), grainline: true })
        store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
        store.cutlist.addCut({ cut: 1, from: 'lining', onFold: true })
      } else {
        const gx = cx + (p.waistRight.x - p.waistLeft.x) * 0.22 * (laced && last ? -1 : 1)
        macro('grainline', { from: pt(gx, Math.min(...bottom) - 15), to: pt(gx, Math.max(...top) + 15) })
        store.cutlist.setCut({ cut: 2, from: 'fabric' })
        store.cutlist.addCut({ cut: 2, from: 'lining' })
      }
      store.set(`corset.panel${index}`, { left: L.length(), right: R.length(), top: T.length(), bottom: B.length(), waist: p.waistRight.x - p.waistLeft.x })
      title(macro, { at: pt(p.waistLeft.x + (p.waistRight.x - p.waistLeft.x) * 0.12, Math.max(...top) * 0.45), nr, title: label ?? name.split('.').pop(), scale: 0.25 })
      return part
    },
  }
}

/** The laced edge's facing: a strip shaped as the panel's own top and bottom, that the eyelets go through too */
export function corsetFacingPart({ name, after, nr, label }) {
  return {
    name,
    after,
    draft: ({ points, paths, Path, Point, snippets, Snippet, store, sa, macro, part }) => {
      const { top, bottom } = store.get('corset.facing')
      const pts = [...top, ...bottom.slice().reverse()].map((q) => new Point(q.x, q.y))
      const outline = pts.slice(1).reduce((q, r) => q.line(r), new Path().move(pts[0]))
      paths.seam = outline.close().addClass('fabric')
      if (sa) paths.sa = paths.seam.offset(-sa).addClass('fabric sa')
      points.edgeTop = pts[0]
      points.edgeBottom = pts.at(-1)
      const n = store.get('corset.eyelets')
      for (let i = 0; i < n; i++) snippets[`eyelet${i}`] = new Snippet('eyelet', new Point(14, lerp(points.edgeTop.y + 15, points.edgeBottom.y - 15, i / (n - 1))))
      const gx = Math.max(...top.map((q) => q.x)) * 0.76
      macro('grainline', { from: new Point(gx, points.edgeBottom.y - 25), to: new Point(gx, points.edgeTop.y + 25) })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      store.set('corset.facingEdge', points.edgeTop.dist(points.edgeBottom))
      title(macro, { at: new Point(22, (points.edgeTop.y + points.edgeBottom.y) / 2), nr, title: label ?? name.split('.').pop(), scale: 0.2 })
      return part
    },
  }
}
