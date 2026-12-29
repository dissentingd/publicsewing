// The band of a pair of knickerbockers, shaped to the leg from just below the knee, where it is narrowest, down
// on to the calf (Vincent, 1914): its top hollow, its button end slanting out, and a small vee taken out over the calf.
// Store: `knickers.kneeBand` { top, bottom, sewn (the end to the button line, which the leg is eased into), stand, vee, lap }.
import { title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'

/**
 * Cut 4, two layers for each leg, and 2 in interfacing. `args(sh)`, mm: `top` round the leg below the knee and `bottom`
 * round the calf, both as buttoned; `depth`; `vee`, taken out of the top at the middle; `stand`, past the button line;
 * `buttons`, all in the upper half; and `lap`, past the buttonholes at the other end. `top` and `bottom` run from the
 * buttonholes to the buttons.
 */
export const kneeBandPart = ({ name, after, nr, label, args }) => ({
  name,
  after,
  draft: (sh) => {
    const { points: p, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
    const { top, bottom, depth, vee, stand, buttons = 2, lap = 12 } = args(sh)
    const P = (x, y) => new Point(x, y)
    // The hole end stands upright. The button line leans out by what the calf is bigger, and starts higher by half of
    // that; both long edges are square to the two ends, so they bow
    const more = bottom - top
    const up = more / 2
    let lean = Math.max(-0.5, Math.min(0.5, more / depth)) // the button line's, across for each mm down
    let x = top + vee
    let upper, lower, out
    p.holeTop = P(0, 0)
    p.holeFoot = P(0, depth)
    // Each edge as long as it's asked to be, and the two ends as deep
    for (let i = 0; i < 25; i++) {
      out = { x: Math.sqrt(1 - lean ** 2), y: -lean } // past the button line, square to it
      const edge = (from, to) => {
        const k = (to.x - from.x) / 3
        return new Path().move(from).curve(P(from.x + k, from.y), P(to.x - out.x * k, to.y - out.y * k), to)
      }
      p.lineTop = P(x, -up)
      p.lineFoot = P(x + depth * lean, -up + depth * out.x)
      upper = edge(p.holeTop, p.lineTop)
      lower = edge(p.holeFoot, p.lineFoot)
      x += top + vee - upper.length()
      lean = Math.max(-0.6, Math.min(0.6, lean + (bottom - lower.length()) / depth))
    }
    const past = (q) => P(q.x + out.x * stand, q.y + out.y * stand)
    p.standTop = past(p.lineTop)
    p.standFoot = past(p.lineFoot)
    // The vee, at the middle of the top: over the calf at the back of the leg
    const mid = upper.length() / 2
    p.veeIn = upper.shiftAlong(mid - vee / 2)
    p.veeOut = upper.shiftAlong(mid + vee / 2)
    p.veeTip = p.veeIn.shiftFractionTowards(p.veeOut, 0.5).shift(p.veeIn.angle(p.veeOut) - 90, depth * 0.6)
    paths.top = upper.clone().hide()
    paths.bottom = lower.clone().hide()
    paths.vee = new Path().move(p.veeIn).line(p.veeTip).line(p.veeOut).addClass('mark')
    paths.buttonLine = new Path().move(p.lineTop).line(p.lineFoot).addClass('help dashed')
    p.endTop = P(-lap, 0)
    p.endFoot = P(-lap, depth)
    paths.holeLine = new Path().move(p.holeTop).line(p.holeFoot).addClass('help dashed')
    paths.seam = new Path().move(p.endTop).line(p.holeTop).join(upper).line(p.standTop).line(p.standFoot).line(p.lineFoot).join(lower.reverse()).line(p.endFoot).close().addClass('fabric')
    // (drawn clockwise: outside is to the left)
    if (sa) paths.sa = trimmedOffset(paths.seam, -sa, true).close().addClass('fabric sa')
    for (let i = 0; i < buttons; i++) {
      // Clear of the lower half, where the puttee's tapes tie
      const t = buttons > 1 ? 0.16 + (0.34 * i) / (buttons - 1) : 0.3
      snippets[`button${i}`] = new Snippet('button', p.lineTop.shiftFractionTowards(p.lineFoot, t))
      snippets[`hole${i}`] = new Snippet('buttonhole', P(0, depth * t)).attr('data-rotate', 90)
    }
    snippets.veeIn = new Snippet('notch', p.veeIn)
    snippets.veeOut = new Snippet('notch', p.veeOut)
    store.set('knickers.kneeBand', { top: upper.length() - vee, bottom: lower.length(), sewn: upper.length() - vee + lap, stand, vee, lap })
    macro('grainline', { from: P(x * 0.25, depth * 0.85), to: P(x * 0.25, depth * 0.12) })
    store.cutlist.setCut([{ cut: 4, from: 'fabric' }, { cut: 2, from: 'interfacing' }])
    title(macro, { at: P(x * 0.62, depth * 0.5), nr, title: label, scale: 0.35 })
    return part
  },
})
