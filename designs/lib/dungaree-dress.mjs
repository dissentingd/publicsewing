// A dungaree dress: a flared skirt, front and back alike, each on the fold at the centre, with a
// bib joined to each at the waist. No block: every piece comes from the measurements.
// Store: `skirt.dungaree.<which>` { waist, side, hem, opening: { at, half } } and
// `skirt.bib.<which>` { base, height, top }.
import { title } from './coat.mjs'

/**
 * A skirt quarter, `which: front` or `back`, on the fold at the centre. It is `waist` wide at the top,
 * the piece spread by the angle `flare` (radians) as if slashed from the hem and opened, so the waist
 * and the hem curve and the side is as long as the centre; let out to `seat` wide at `seatDepth`.
 * `opening`: the buttoned side opening's length, notched at its foot; `buttonInset`: its buttonhole's
 * distance in from the front's side. `pocket`: { x, y, w, h }, a patch pocket's place.
 */
export function dungareeSkirtPart({ name, after, which, nr, label, size }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
      const { waist, seat, seatDepth, length, flare = 0, opening, buttonInset = 15, pocket } = size(sh)
      const a = Math.max(flare, 1e-4)
      const R = waist / a
      const down = { x: Math.sin(a), y: Math.cos(a) } // along the side, toward the hem
      const out = { x: Math.cos(a), y: -Math.sin(a) } // square to it, away from the centre
      const from = (p, d, k) => new Point(p.x + d.x * k, p.y + d.y * k)
      points.waistCentre = new Point(0, 0)
      points.hemCentre = new Point(0, length)
      points.waistSide = new Point(R * down.x, R * down.y - R)
      const room = Math.max(0, seat - waist - seatDepth * a) // past what the spread gives at the seat
      points.seatSide = from(from(points.waistSide, down, seatDepth), out, room)
      points.hemSide = from(points.seatSide, down, length - seatDepth)
      const waistP = new Path()
        .move(points.waistSide)
        .curve(from(points.waistSide, out, -waist / 3), new Point(waist / 3, 0), points.waistCentre)
      const side = new Path()
        .move(points.hemSide)
        .line(points.seatSide)
        .curve(from(points.seatSide, down, -seatDepth / 3), from(points.waistSide, down, seatDepth / 3), points.waistSide)
      const w = points.hemSide.x
      const hem = new Path().move(points.hemCentre).curve(new Point(w / 3, length), from(points.hemSide, out, -w / 3), points.hemSide)
      paths.seam = waistP.clone().line(points.hemCentre).join(hem).join(side).close().addClass('fabric')
      if (sa) {
        const h = hem.offset(sa * 3)
        const s = side.offset(sa)
        const t = waistP.offset(sa)
        paths.sa = new Path().move(points.hemCentre).line(h.start()).join(h).line(s.start()).join(s).line(t.start()).join(t).line(points.waistCentre).addClass('fabric sa')
      }
      const down1 = side.reverse()
      points.openingFoot = down1.shiftAlong(opening)
      snippets.openingFoot = new Snippet('notch', points.openingFoot)
      snippets.seat = new Snippet('notch', points.seatSide)
      if (which === 'front') {
        const p = down1.shiftAlong(opening * 0.75)
        points.button = from(p, out, -buttonInset)
        snippets.buttonhole = new Snippet('buttonhole', points.button)
      }
      if (pocket) {
        const { x, y, w: pw, h: ph } = pocket
        paths.pocket = new Path()
          .move(new Point(x, y))
          .line(new Point(x, y + ph))
          .line(new Point(x + pw, y + ph))
          .line(new Point(x + pw, y))
          .close()
          .addClass('mark dashed')
      }
      macro('cutonfold', { from: new Point(0, 20), to: new Point(0, length - 20), grainline: true })
      store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
      store.set(`skirt.dungaree.${which}`, {
        waist: waistP.length(),
        side: side.length(),
        hem: hem.length(),
        // How far the side is from the centre at the opening's foot
        opening: { at: opening, half: points.openingFoot.x },
        ...(pocket ? { pocket } : {}),
      })
      title(macro, { at: new Point(waist * 0.25, length * 0.72), nr, title: label, scale: 0.5 })
      return part
    },
  }
}

/**
 * A bib, `which: front` or `back`, on the fold at the centre, cut twice (one is its facing). Its foot
 * is as long as that skirt piece's waist; the side goes straight up `side`, then curves in to a top
 * `top` x the foot wide (never less than the brace needs), `height` above the waist. `button` marks: the front's side buttonhole, and
 * where the brace goes, `strap` wide, at the top's outer end.
 */
export function dungareeBibPart({ name, after, which, nr, label, size }) {
  return {
    name,
    after,
    draft: (sh) => {
      const { points, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
      const { height, side, top, strap, buttonInset = 15, pocket } = size(sh)
      const base = store.get(`skirt.dungaree.${which}`).waist
      const t = Math.min(base, Math.max(base * top, strap * 1.15)) // room for the brace
      points.footCentre = new Point(0, 0)
      points.footSide = new Point(base, 0)
      points.sideTop = new Point(base, -side)
      points.topSide = new Point(t, -height)
      points.topCentre = new Point(0, -height)
      const rise = height - side
      // Clockwise from the top at the fold round to the foot, reversed for the allowance
      const open = new Path()
        .move(points.footCentre)
        .line(points.footSide)
        .line(points.sideTop)
        .curve(new Point(t + (base - t) * 0.35, -side - rise * 0.18), new Point(t, -height + rise * 0.5), points.topSide)
        .line(points.topCentre)
      paths.seam = open.clone().close().addClass('fabric')
      if (sa) {
        const o = open.offset(sa)
        paths.sa = new Path().move(points.footCentre).line(o.start()).join(o).line(points.topCentre).addClass('fabric sa')
      }
      points.strapIn = new Point(t - strap, -height)
      snippets.strap = new Snippet('notch', points.strapIn)
      if (which === 'front') snippets.buttonhole = new Snippet('buttonhole', new Point(base - buttonInset, -side / 2))
      if (pocket) {
        paths.pocket = new Path()
          .move(new Point(0, pocket.y))
          .line(new Point(pocket.w / 2, pocket.y))
          .line(new Point(pocket.w / 2, pocket.y + pocket.h))
          .line(new Point(0, pocket.y + pocket.h))
          .addClass('mark dashed')
      }
      macro('cutonfold', { from: new Point(0, -height + 10), to: new Point(0, -10), grainline: true })
      store.cutlist.setCut({ cut: 2, from: 'fabric', onFold: true })
      store.set(`skirt.bib.${which}`, { base, height, top: t, side })
      title(macro, { at: new Point(t * 0.2, -height * 0.3), nr, title: label, scale: 0.4 })
      return part
    },
  }
}
