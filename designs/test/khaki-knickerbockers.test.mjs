import { test } from 'node:test'
import assert from 'node:assert/strict'
import { KhakiKnickerbockers } from '../khaki-knickerbockers/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  'side-seam': { seamForward: 0 },
  'narrow-band': { bandDepth: 0.11, bandButtons: 1, bandCalf: 0.87, knickerDrop: 0.24 },
  // Every new setting at one end, then at the other
  least: { seatEase: 0.06, kneeEase: 0.15, thighFlare: 0, knickerFullness: 1.02, knickerDrop: 0.18, openingLength: 0.14, bandTop: 0.74, bandCalf: 0.78, bandDepth: 0.1, bandStand: 0.045, bandVee: 0, bandButtons: 1, sidePockets: false },
  most: { seatEase: 0.18, kneeEase: 0.45, thighFlare: 0.05, knickerFullness: 1.4, knickerDrop: 0.45, seamForward: 0.2, openingLength: 0.32, bandTop: 0.92, bandCalf: 1.08, bandDepth: 0.26, bandStand: 0.09, bandVee: 0.05, bandButtons: 3, backPocket: true },
  // The least leg into the largest band
  close: { knickerFullness: 1.02, bandTop: 0.92 },
  thigh: { fitThigh: true, thighEase: 0.2 },
}
const draft = (measurements, options = {}) => new KhakiKnickerbockers({ measurements, sa: 10, options }).draft()

for (const [v, options] of Object.entries(variants)) for (const [name, m] of Object.entries(sets)) {
  test(`khaki knickerbockers (${v}): ${name}`, () => {
    const pattern = draft(m, options)
    const store = checkClean(pattern)
    const o = pattern.settings[0].options
    const [front, back, band] = ['trousers.front', 'trousers.back', 'khaki-knickerbockers.kneeBand'].map((k) => pattern.parts[0][k])
    const [f, b] = [store.get('trousers.front'), store.get('trousers.back')]
    near(f.outseam, b.outseam, 1, 'side seam')
    near(f.inseam, b.inseam, 3, 'inseam')
    near(f.opening, b.opening, m.knee * 0.03, 'side opening')
    near(store.get('trousers.strips.waistband').length - f.flyWidth * 1.2, f.waist + b.waist, 0.5, 'waistband')
    for (const k of ['openingStand', 'openingFacing']) assert.ok(store.get(`trousers.strips.${k}`).length >= Math.max(f.opening, b.opening), k)

    // The side seam moved forward: what the front loses the back gains, half as much at the knee as at the bottom
    const [p, q] = [front.points, back.points]
    const still = o.seamForward > 0 ? draft(m, { ...options, seamForward: 0 }) : pattern
    const [p0, q0] = ['trousers.front', 'trousers.back'].map((k) => still.parts[0][k].points)
    const by = m.knee * o.seamForward
    for (const [k, share] of [['kneeOut', 0.5], ['calfOut', 0.75], ['hemOut', 1]]) {
      near(p[k].x - p0[k].x, by * share, 0.5, `front ${k}`)
      near(q[k].x - q0[k].x, by * share, 0.5, `back ${k}`)
    }
    near(f.hem + b.hem, m.knee * o.knickerFullness, 0.5, 'round the bottom')
    assert.ok(f.hem > m.knee * 0.2, 'the front keeps some width')
    assert.ok(front.paths.gathers && back.paths.gathers, 'easing lines')

    // The band, as drawn: its edges to measure once the vee is closed, the legs eased into it
    const [s, w] = [band.points, store.get('knickers.kneeBand')]
    near(band.paths.top.length() - s.veeIn.dist(s.veeOut), m.knee * o.bandTop, 0.5, 'band below the knee')
    near(band.paths.bottom.length(), m.knee * o.bandCalf, 0.5, 'band on the calf')
    near(s.lineTop.dist(s.lineFoot), s.holeTop.dist(s.holeFoot), 0.1, 'as deep at both ends')
    near(s.holeTop.dist(s.holeFoot), (m.waistToFloor - m.waistToKnee) * o.bandDepth, 0.1, 'band depth')
    assert.ok(f.hem + b.hem >= w.sewn, `legs ${(f.hem + b.hem).toFixed(0)} eased into ${w.sewn.toFixed(0)}`)
    for (const [a, c] of [['lineTop', 'standTop'], ['lineFoot', 'standFoot']]) near(s[a].dist(s[c]), m.knee * o.bandStand, 0.1, 'stand')
    // The vee at the middle of the top, inside the band
    near(s.veeIn.dist(s.veeTip), s.veeOut.dist(s.veeTip), 0.1, 'vee legs')
    assert.ok(s.veeTip.y > s.veeIn.y + 5 && s.veeTip.y < Math.min(...band.paths.bottom.intersectsX(s.veeTip.x).map((c) => c.y)) - 5, 'vee inside the band')
    // The button end: the edges leave it square
    const square = (corner, to, along) => Math.abs((((corner.angle(to) - corner.angle(along)) % 180) + 180) % 180 - 90)
    assert.ok(square(s.lineTop, s.lineFoot, band.paths.top.shiftFractionAlong(0.98)) < 3, 'top square to the button line')
    // Buttons in the upper half, a hole for each
    const at = (def) => Object.values(band.snippets).filter((x) => x.def === def).map((x) => x.anchor)
    assert.equal(at('button').length, o.bandButtons, 'buttons')
    assert.equal(at('buttonhole').length, o.bandButtons, 'buttonholes')
    // It buttons at the size asked for: the holes stand on the line the edges are measured from, clear of the end
    for (const c of at('buttonhole')) near(c.x, s.holeTop.x, 0.1, 'hole on its line')
    near(s.holeTop.x - s.endTop.x, 12, 0.1, 'past the holes')
    const depth = s.holeTop.dist(s.holeFoot)
    at('button').forEach((c, i) => {
      near(s.lineTop.dist(c), at('buttonhole')[i].y, 0.1, 'a hole for each button')
      assert.ok(s.lineTop.dist(c) <= depth * 0.51, 'above the lower half')
    })
  })
}

test("khaki knickerbockers: Vincent's measures at the nearest size", () => {
  const pattern = draft(sets.cisMaleAdult34)
  const store = checkClean(pattern)
  const inch = (x) => x / 25.4
  const w = store.get('knickers.kneeBand')
  near(inch(w.top), 12.5, 0.2, 'small')
  near(inch(w.bottom), 13.5, 0.2, 'calf')
  near(inch(w.stand), 1, 0.05, 'stand')
  near(inch(w.vee), 0.5, 0.05, 'vee')
  near(inch(store.get('trousers.front.hem') + store.get('trousers.back.hem')), 16, 0.2, 'bottom before easing')
  const [f, b] = ['front', 'back'].map((k) => pattern.parts[0][`trousers.${k}`].points)
  near(inch(Math.abs(f.kneeOut.x - f.kneeIn.x) + Math.abs(b.kneeOut.x - b.kneeIn.x)), 19, 0.3, 'knee')
  const band = pattern.parts[0]['khaki-knickerbockers.kneeBand'].points
  near(inch(band.holeTop.dist(band.holeFoot)), 4, 0.1, 'band depth')
})
