import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WrapTop } from '../wrap-top/src/index.mjs'
import { checkClean, near, sets } from './coat-checks.mjs'
import { along, drawnWaist, onSeam } from './bodice-checks.mjs'

const variants = {
  default: {},
  cropped: { peplum: false },
  sleeveless: { sleeves: false },
  // The figure settings at their limits (test/fit-bodice.test.mjs checks what they move)
  stooped: { fitStance: 0.04, fitBack: 0.05, fitChest: -0.05 },
  upright: { fitStance: -0.04, fitBack: -0.05, fitChest: 0.05 },
  tall: { midriffHeight: 0.7, midriffSide: 1, neckSnug: 0.06, wrapOverlap: 0.4, neckWiden: 0.12, peplumLength: 0.6, peplumFlare: 0.5 },
  low: { midriffHeight: 0.35, midriffSide: 0.4, neckSnug: 0, wrapOverlap: 0.15, neckWiden: 0, backNeckDepth: 0.25, peplumLength: 0.05, peplumFlare: 0 },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, m] of Object.entries(sets)) {
  test(`wrap top ${variant}: ${set}`, () => {
    const pattern = new WrapTop({ measurements: m, options, sa: 10 }).draft()
    checkClean(pattern)
    const o = pattern.settings[0].options
    const parts = pattern.parts[0]
    const [front, midriff, pf, pb] = ['front', 'midriff', 'skirtFront', 'skirtBack'].map((k) => parts[`wrap-top.${k}`])
    const [back, sleeve] = ['back', 'sleeve'].map((k) => parts[`wrap-dress.${k}`])
    const f = front.points
    const c = midriff.points
    const overlap = m.waist * o.wrapOverlap

    // The darts are gone from the front, which is longer at the gathers than the midriff it's sewn to
    const [g, top] = [front.paths.gathers.length(), midriff.paths.top.length()]
    assert.ok(g > top * 1.02 && g < top * 1.6, `gathers ${g.toFixed(0)} into ${top.toFixed(0)}`)
    // Flat outside the notches: as far from each end on both pieces, with most of the seam left to gather into
    const flat = [[f.gatherFront, front.paths.gathers], [c.gatherFront, midriff.paths.top.reverse()], [f.gatherSide, front.paths.gathers.reverse()], [c.gatherSide, midriff.paths.top]]
      .map(([p, path]) => path.split(p)[0].length())
    for (const x of flat.slice(1)) near(x, flat[0], 0.5, 'gathering notches')
    assert.ok(top - 2 * flat[0] > top * 0.4, 'room for the gathers')
    // A smooth lower edge: it never climbs above the line between its ends
    const line = front.paths.gathers.bbox()
    assert.ok(line.bottomRight.y >= Math.max(f.midriffFront.y, f.midriffSide.y) - 0.01, 'the gathered edge hangs down')

    // Side seam, front and midriff to back; shoulders, the back eased on
    near(front.paths.sideSeam.length() + c.midriffTop.dist(c.midriffSide), along(back, 'waistSide', 'armhole'), 1, 'side seams')
    const [sf, sb] = [front, back].map((p) => p.points.neckPoint.dist(p.points.shoulder))
    assert.ok(sb >= sf - 0.5 && sb <= Math.max(sf * 1.05, sf + 6), `shoulders ${sb.toFixed(1)} vs ${sf.toFixed(1)}`)
    // The sleeve still fits the armhole, which the front kept
    assert.ok(onSeam(front, 'shoulder') && onSeam(front, 'armhole'), 'armhole on the front')
    assert.equal(sleeve.hidden, !o.sleeves, 'sleeves only when chosen')
    if (o.sleeves) {
      const [cap, hole] = [sleeve.paths.sleevecap.length(), along(front, 'armhole', 'shoulder') + along(back, 'armhole', 'shoulder')]
      assert.ok(cap >= hole - 2 && cap <= hole * 1.05 + 2, `sleeve cap ${cap.toFixed(0)} vs armhole ${hole.toFixed(0)}`)
    }

    // The front edge is one line: the front's end and the midriff's are the same distance from the waist's point,
    // less what was folded out of it
    near(f.neckPoint.dist(f.midriffFront), front.paths.frontEdge.length(), 0.01, 'front edge')
    assert.ok(c.midriffTip.x <= c.midriffCf.x - overlap + 0.5, 'crosses past the centre')
    assert.ok(c.midriffFront.x < c.midriffCf.x, `the fronts cross above the midriff (${c.midriffFront.x.toFixed(0)})`)

    // The waist, as drawn, goes round the wearer
    const foot = midriff.paths.foot.length()
    const waist = 2 * (foot - overlap + drawnWaist(back))
    assert.ok(waist > m.waist && waist < m.waist * 1.15, `waist ${waist.toFixed(0)} on ${m.waist}`)

    assert.equal(pf.hidden, !o.peplum, 'peplum only when chosen')
    if (!o.peplum) return
    // The peplum: its waist, its darts closed, on the midriff's and the back's; its sides alike; and room for the seat
    const edge = (p) => {
      const q = p.points
      const whole = q.waistCentre.dist(q.waistSide)
      if (!q.dartTip) return whole
      const mouth = p.paths.seam.divide().filter((s) => s.start().sitsRoughlyOn(q.dartTip) || s.end().sitsRoughlyOn(q.dartTip)).map((s) => (s.start().sitsRoughlyOn(q.dartTip) ? s.end() : s.start()))
      return whole - mouth[0].dist(mouth[1])
    }
    // (a dart under 1 mm wide isn't drawn)
    near(edge(pf), foot, 1, 'peplum to midriff')
    near(edge(pb), drawnWaist(back), 1, 'peplum to back')
    const side = (p) => along(p, 'waistSide', 'hemSide')
    near(side(pf), side(pb), 1, 'peplum side seams')
    const wide = (p) => {
      const xs = p.paths.seam.intersectsY(m.waistToSeat).map((q) => q.x)
      return Math.max(...xs)
    }
    assert.ok(2 * (wide(pf) + wide(pb)) >= m.seat * (1 + o.seatEase) - 2, 'peplum round the seat')
  })
}
