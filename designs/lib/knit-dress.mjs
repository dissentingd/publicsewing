// A close dress in stretch knit, shaped by its seams, with no darts and no block: half a back (a seam down
// its middle), a centre front on the fold and a side front panel. The back and front share their shoulder,
// armhole and side seam. What the waist takes in beyond the side seam comes out of the back's middle seam and,
// by the same amount, the seam between the front and its panel.
// Store: `suit.back`, `suit.front` (the front's armhole whole, for lib/bodysuit.mjs's sleeve), `knit.dress`.
import { title } from './coat.mjs'
import { knitArmhole, knitNeck } from './bodysuit.mjs'

/**
 * One piece, `which`: back, front (the centre) or side (the front's panel). `args(sh)`, in mm unless said:
 * - from the neck point down: `armY` (the underarm), `waistY`, `seatY`; `length`, the hem below the waist;
 * - widths, a quarter of the round: `chestW`, `waistW`, `seatW`, and `hemW` at the hem;
 * - `neckW`, `tipW` (the shoulder's outer end), `fullTip` and `slope` (the shoulder's drop at it), `armIn`;
 * - `neckY`, the neck's depth at the centre; `neckMin` (front), the least half the whole neck may measure;
 * - `inner`: the inner seam's share of the waist's shaping; `place`: the panel seam at the waist, x the way
 *   from the centre to the side; `start`: where it leaves the armhole, x its length from the underarm.
 * The back is drafted first. Every seam below the waist is `length` long, so the hem curves up to each.
 */
export const knitDressPanelPart = ({ name, after, which, nr, label, args }) => ({
  name,
  after,
  draft: (sh) => {
    const { points: p, paths, Path, Point, snippets, Snippet, store, sa, macro, part } = sh
    const a = args(sh)
    const P = (x, y) => new Point(x, y)
    // Taken out at the waist by the inner seam (none on a figure with no waist to shape)
    const take = Math.max(0, (a.chestW + a.seatW) / 2 - a.waistW) * a.inner
    const side = { waist: a.waistW + take, seat: a.seatW, hem: a.seatW + (a.hemW - a.seatW) * 0.6 }
    const spread = (a.hemW - a.seatW) * 0.4 // the inner seam's part of the flare

    // A seam from the waist down: square to the waist there, straight from the seat to the hem, `length` long
    const down = (w, s, h) => {
      const [run, drop] = [a.seatY - a.waistY, a.length - (a.seatY - a.waistY)]
      const lean = (h - s) / drop
      const at = (y) =>
        new Path().move(w).curve(P(w.x, w.y + run * 0.4), P(s - lean * run * 0.35, a.seatY - run * 0.35), P(s, a.seatY)).line(P(s + lean * (y - a.seatY), y))
      let [lo, hi] = [a.seatY, a.seatY + drop + 1]
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2
        if (at(mid).length() < a.length) lo = mid
        else hi = mid
      }
      return at((lo + hi) / 2)
    }

    // What both halves share: shoulder, armhole and side seam
    p.neck = P(a.neckW, 0)
    p.shoulder = P(a.tipW, a.slope * ((a.tipW - a.neckW) / Math.max(1, a.fullTip - a.neckW)))
    p.underarm = P(a.chestW, a.armY)
    p.waistSide = P(side.waist, a.waistY)
    const { path: armhole, at: armIn } = knitArmhole(sh, p.underarm, p.shoulder, a.armIn)
    p.armIn = armIn
    const up = (a.waistY - a.armY) / 3
    const sideUp = new Path()
      .move(p.waistSide)
      .curve(P(side.waist, a.waistY - up), P(a.chestW - (a.chestW - side.waist) * 0.15, a.armY + up), p.underarm)
    const sideDown = down(p.waistSide, side.seat, side.hem)
    p.hemSide = sideDown.end()
    const sideSeam = sideDown.reverse().join(sideUp) // from the hem up

    /** The hem from b to c, square to the seams at both */
    const hemPath = (b, bLean, c, cLean) => {
      const k = (c.x - b.x) / 3
      return new Path().move(b).curve(P(b.x + k, b.y - bLean * k), P(c.x - k, c.y + cLean * k), c)
    }
    const drop = a.length - (a.seatY - a.waistY)
    const sideLean = (side.hem - side.seat) / drop

    let outline // a closed run, the hem first, from its inner end; `open` where it stops at a fold
    let hem
    if (which === 'back') {
      p.neckCentre = P(0, a.neckY)
      p.waistCentre = P(take, a.waistY)
      const rise = a.waistY - a.neckY
      const centreDown = down(p.waistCentre, 0, -spread)
      p.hemCentre = centreDown.end()
      const centre = new Path()
        .move(p.neckCentre)
        .curve(P(0, a.neckY + rise * 0.45), P(take, a.waistY - rise * 0.4), p.waistCentre)
        .join(centreDown)
      paths.centreSeam = centre.clone().hide()
      hem = hemPath(p.hemCentre, spread / drop, p.hemSide, sideLean)
      outline = hem.clone().join(sideSeam).join(armhole).line(p.neck).join(knitNeck(sh, p.neck, a.neckY)).join(centre)
      snippets.waistCentre = new Snippet('notch', p.waistCentre)
      store.set('suit.back', { armhole: armhole.length(), neck: knitNeck(sh, p.neck, a.neckY).length(), side: sideSeam.length(), shoulder: p.neck.dist(p.shoulder) })
    } else {
      // The panel's seam: down from the armhole, one line as far as `split`, two from there, `take` apart at the waist
      const [low, high] = armhole.split(armhole.shiftFractionAlong(a.start))
      p.panelTop = low.end()
      const mid = a.waistW * a.place + take / 2
      p.split = P(mid + (p.panelTop.x - mid) * 0.18, a.armY + (a.waistY - a.armY) * 0.25)
      const way = { x: (mid - p.panelTop.x) * 0.2, y: a.waistY - a.armY }
      const lead = (k) => P(p.split.x + way.x * k, p.split.y + way.y * k)
      const shared = new Path()
        .move(p.panelTop)
        .curve(P(p.panelTop.x + (mid - p.panelTop.x) * 0.3, p.panelTop.y + (p.split.y - p.panelTop.y) * 0.35), lead(-0.25), p.split)
      const s = which === 'front' ? -1 : 1
      p.waistPanel = P(mid + (s * take) / 2, a.waistY)
      const panelDown = down(p.waistPanel, mid, mid - (s * spread) / 2)
      p.hemPanel = panelDown.end()
      const panel = shared.join(new Path().move(p.split).curve(lead(0.2), P(p.waistPanel.x, a.waistY - (a.waistY - p.split.y) * 0.4), p.waistPanel)).join(panelDown)
      paths.panelSeam = panel.clone().hide()
      const lean = spread / 2 / drop
      if (which === 'front') {
        // The neck, deepened until half of it (with the back's) is long enough to go over the head
        let deep = a.neckY
        while (store.get('suit.back').neck + knitNeck(sh, p.neck, deep).length() < a.neckMin && deep < a.armY * 0.98) deep += 1
        p.neckCentre = P(0, deep)
        p.hemCentre = P(0, a.waistY + a.length)
        const neck = knitNeck(sh, p.neck, deep)
        hem = hemPath(p.hemCentre, 0, p.hemPanel, lean)
        outline = hem.clone().join(panel.reverse()).join(high).line(p.neck).join(neck)
        store.set('suit.front', { armhole: armhole.length(), neck: neck.length(), side: sideSeam.length(), shoulder: p.neck.dist(p.shoulder), setIn: Math.max(0, a.fullTip - a.tipW) })
      } else {
        hem = hemPath(p.hemPanel, lean, p.hemSide, sideLean)
        outline = hem.clone().join(sideSeam).join(low).join(panel)
      }
      store.set(['knit', 'dress', which], { panel: panel.length() })
      snippets.waistPanel = new Snippet('notch', p.waistPanel)
    }
    if (which !== 'front') snippets.waistSide = new Snippet('notch', p.waistSide)
    paths.hem = hem.clone().hide()
    if (which !== 'front') paths.sideSeam = sideSeam.clone().hide()
    paths.armhole = (which === 'back' ? armhole : armhole.split(p.panelTop)[which === 'side' ? 0 : 1]).clone().hide()
    const inner = which === 'side' ? p.waistPanel : P(which === 'back' ? p.waistCentre.x : 0, a.waistY)
    paths.waistLine = new Path().move(inner).line(which === 'front' ? p.waistPanel : p.waistSide).addClass('help dashed')

    paths.seam = outline.clone().close().addClass('fabric')
    if (sa) {
      const h = hem.offset(sa * 2.5)
      const body = outline.split(hem.end())[1].offset(sa)
      if (which === 'front') paths.sa = new Path().move(p.hemCentre).line(h.start()).join(h).line(body.start()).join(body).line(p.neckCentre).addClass('fabric sa')
      else paths.sa = h.clone().line(body.start()).join(body).close().addClass('fabric sa')
    }
    const gx = which === 'back' ? a.neckW * 0.9 + take : which === 'side' ? p.waistPanel.x + (p.waistSide.x - p.waistPanel.x) * 0.5 : 0
    if (which === 'front') {
      macro('cutonfold', { from: p.neckCentre, to: p.hemCentre, grainline: true })
      store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
    } else {
      macro('grainline', { from: P(gx, a.waistY + a.length * 0.85), to: P(gx, a.waistY + 10) })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
    }
    title(macro, { at: P(which === 'side' ? p.waistPanel.x + 12 : a.waistW * 0.2 + take, a.seatY), nr, title: label, scale: which === 'side' ? 0.35 : 0.6 })
    return part
  },
})
