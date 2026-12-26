// Brimmed hat: an oval head opening, two shaped half brims, an oval tip and two crown bands.
// The head length and width options control oval shape; the ellipse is scaled so its seam
// circumference equals head plus the chosen ease. All geometry is in millimetres.
import { title } from './coat.mjs'

const K = 0.5522847498307936
const P = (Point, x, y) => new Point(x, y)

function ellipse(Path, Point, rx, ry) {
  return new Path().move(P(Point, 0, -ry))
    .curve(P(Point, K * rx, -ry), P(Point, rx, -K * ry), P(Point, rx, 0))
    .curve(P(Point, rx, K * ry), P(Point, K * rx, ry), P(Point, 0, ry))
    .curve(P(Point, -K * rx, ry), P(Point, -rx, K * ry), P(Point, -rx, 0))
    .curve(P(Point, -rx, -K * ry), P(Point, -K * rx, -ry), P(Point, 0, -ry)).close()
}

function halfBrim(Path, Point, innerX, innerY, front, back, side) {
  // The right and left halves are mirrored at cutting. Front is at the top of the sheet.
  const top = P(Point, 0, -innerY - front)
  const outerSide = P(Point, innerX + side, 0)
  const bottom = P(Point, 0, innerY + back)
  const inBack = P(Point, 0, innerY)
  const inSide = P(Point, innerX, 0)
  const inFront = P(Point, 0, -innerY)
  const outer = new Path().move(top)
    .curve(P(Point, K * (innerX + side), top.y), P(Point, outerSide.x, -K * (innerY + front)), outerSide)
    .curve(P(Point, outerSide.x, K * (innerY + back)), P(Point, K * (innerX + side), bottom.y), bottom)
  const inner = new Path().move(inBack)
    .curve(P(Point, K * innerX, inBack.y), P(Point, inSide.x, K * innerY), inSide)
    .curve(P(Point, inSide.x, -K * innerY), P(Point, K * innerX, inFront.y), inFront)
  return { seam: outer.line(inBack).join(inner).line(top).close(), inner: inner.length(), outer: outer.length() }
}

export const hatPart = ({ name, after, nr, label, kind, options }) => ({
  name, after, options, measurements: ['head'],
  draft: (sh) => {
    const { paths, points, snippets, Snippet, Path, Point, macro, store, sa, part, options: o, measurements } = sh
    const head = measurements.head
    if (!(head > 150)) throw new Error('head measurement must exceed 150 mm')
    const wanted = head * (1 + o.headEase)
    let rx = head * o.headLength / 2
    let ry = head * o.headWidth / 2
    if (!(rx > ry * 0.8 && rx < ry * 1.6)) throw new Error('head oval proportions are outside the supported range')
    const raw = ellipse(Path, Point, rx, ry).length()
    const scale = wanted / raw
    rx *= scale
    ry *= scale
    const tipScale = o.tipSize
    const topRx = rx * tipScale
    const topRy = ry * tipScale
    if (kind === 'brim') {
      const front = head * o.brimFront
      const back = head * o.brimBack
      const side = head * o.brimSide
      if (Math.min(front, back, side) < 15) throw new Error('brim depth must be at least 15 mm')
      const b = halfBrim(Path, Point, rx, ry, front, back, side)
      // The cutout outline must run in the direction that offsets outward.
      paths.seam = b.seam.reverse().addClass('fabric')
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      // Named for pattern-map anchors: the head opening's and outer edge's front, side and back
      Object.assign(points, {
        frontIn: P(Point, 0, -ry), sideIn: P(Point, rx, 0), backIn: P(Point, 0, ry),
        frontOut: P(Point, 0, -ry - front), sideOut: P(Point, rx + side, 0), backOut: P(Point, 0, ry + back),
      })
      snippets.sideIn = new Snippet('notch', points.sideIn) // the band's joins go here
      paths.headline = new Path().move(P(Point, 0, -ry))
        .curve(P(Point, K * rx, -ry), P(Point, rx, -K * ry), P(Point, rx, 0))
        .curve(P(Point, rx, K * ry), P(Point, K * rx, ry), P(Point, 0, ry)).addClass('help dashed')
      store.set('hat.brim', { innerHalf: b.inner, outerHalf: b.outer, front, back, side, rx, ry })
      macro('grainline', { from: P(Point, rx * 0.55, ry * 0.7), to: P(Point, rx * 0.55, -ry * 0.7) })
      title(macro, { at: P(Point, rx * 0.4, 0), nr, title: label, scale: 0.35 })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
    } else if (kind === 'tip') {
      const e = ellipse(Path, Point, topRx, topRy)
      paths.seam = e.reverse().addClass('fabric')
      Object.assign(points, { front: P(Point, 0, -topRy), side: P(Point, topRx, 0) }) // for map anchors
      // The band's joins at the sides, its halves' middles at front and back
      for (const [k, x, y] of [['front', 0, -topRy], ['back', 0, topRy], ['sideR', topRx, 0], ['sideL', -topRx, 0]]) snippets[k] = new Snippet('notch', P(Point, x, y))
      if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
      store.set('hat.tip', { circumference: e.length(), rx: topRx, ry: topRy })
      macro('grainline', { from: P(Point, 0, topRy * 0.7), to: P(Point, 0, -topRy * 0.7) })
      title(macro, { at: P(Point, -topRx * 0.35, 0), nr, title: label, scale: 0.35 })
      store.cutlist.setCut({ cut: 1, from: 'fabric' })
    } else if (kind === 'band') {
      const brim = store.get('hat.brim')
      const tip = store.get('hat.tip')
      const lower = brim.innerHalf
      const upper = tip.circumference / 2
      const h = head * o.crownHeight
      const dx = (lower - upper) / 2
      const seam = new Path().move(P(Point, 0, 0)).line(P(Point, lower, 0))
        .line(P(Point, lower - dx, -h)).line(P(Point, dx, -h)).close()
      paths.seam = seam.addClass('fabric')
      if (sa) paths.sa = seam.offset(sa).addClass('fabric sa')
      // Corners for map anchors: the lower (brim) edge and upper (tip) edge, each end
      Object.assign(points, { lowerStart: P(Point, 0, 0), lowerEnd: P(Point, lower, 0), upperEnd: P(Point, lower - dx, -h), upperStart: P(Point, dx, -h) })
      // Each half's middle, for the front or back: its joined ends fall at the sides
      snippets.lowerMid = new Snippet('notch', P(Point, lower / 2, 0))
      snippets.upperMid = new Snippet('notch', P(Point, lower / 2, -h))
      store.set('hat.band', { lower, upper, height: h })
      macro('grainline', { from: P(Point, lower / 2, -h * 0.2), to: P(Point, lower / 2, -h * 0.8) })
      title(macro, { at: P(Point, lower * 0.25, -h * 0.5), nr, title: label, scale: 0.35 })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
    } else throw new Error(`unknown hat piece ${kind}`)
    return part
  },
})
