import assert from 'node:assert/strict'
import { JerseyPyjamas } from '../jersey-pyjamas/src/index.mjs'
import { near } from './coat-checks.mjs'
import { testKnit } from './knit-checks.mjs'

const variants = {
  default: {},
  short: { sleeveLength: 0.24, useCuffRibbing: false, legLength: 0.46 },
  close: { chestEase: 0.04, hipsEase: 0.04, seatEase: 0.06, bicepsEase: 0.08, kneeEase: 0.12, leggingAnkleEase: 0.15, waistEase: 0, necklineWidth: 0.2, necklineDepth: 0.25, neckStretch: 0.45, bandStretch: 0.25 },
  roomy: { chestEase: 0.25, hipsEase: 0.4, seatEase: 0.35, bicepsEase: 0.5, kneeEase: 0.6, leggingAnkleEase: 0.9, waistEase: 0.4, necklineWidth: 0.45, necklineDepth: 0.5, neckStretch: 0.1, legLength: 1.04 },
  shortest: { sleeveLength: 0.15, useCuffRibbing: false, legLength: 0.38, neckStretch: 0.2 },
}

testKnit('jersey pyjamas', JerseyPyjamas, 'jersey-pyjamas', variants, (pattern) => {
  const store = pattern.setStores[0]
  const o = pattern.settings[0].options
  const m = pattern.settings[0].measurements
  const part = (k) => pattern.parts[0][`jersey-pyjamas.${k}`]

  // Over the head: the neckline, as drawn on the pieces, and the band sewn to it
  const neck = 2 * (part('front').paths.frontNeck.length() + part('back').paths.backNeck.length())
  const band = store.get('rib.neckBand')
  near(band.edge, neck, 0.5, 'neckband sewn to the whole neckline')
  assert.ok(m.head / neck - 1 <= o.neckStretch + 0.005, `neckline stretches ${(100 * (m.head / neck - 1)).toFixed(0)}% over the head`)
  assert.ok(m.head / band.length - 1 <= 0.95, `neckband stretches ${(100 * (m.head / band.length - 1)).toFixed(0)}%`)
  // Its front neck stays well above the underarm, and the fold starts at it
  const f = part('front')
  assert.ok(f.points.cfNeck.y < f.points.armhole.y - 15, 'front neck above the underarm')
  near(f.paths.frontNeck.end().y, f.points.cfNeck.y, 0.01, 'neckline ends at the fold')
  assert.equal(part('cuff').hidden, !o.useCuffRibbing, 'rib cuffs only when chosen')

  // The trouser leg, as drawn: each piece goes right round one leg, and the two round the seat
  const leg = part('leg')
  const p = leg.points
  const wide = (y) => {
    const xs = leg.paths.seam.intersectsY(y).map((q) => q.x)
    return Math.max(...xs) - Math.min(...xs)
  }
  near(2 * wide(p.frontHip.y + 0.2), m.seat * (1 + o.seatEase), m.seat * 0.02, 'round the seat')
  const casing = p.frontWaist.y
  const kneeY = casing + m.waistToKnee
  const hemY = Math.min(p.frontHem.y, p.backHem.y)
  if (hemY > kneeY + 5) {
    assert.ok(wide(kneeY + 0.5) >= m.knee * (1 + o.kneeEase) - 2, `knee ${wide(kneeY + 0.5).toFixed(0)} on ${m.knee}`)
    assert.ok(wide(hemY - 0.5) >= m.ankle * (1 + o.leggingAnkleEase) - 2, `ankle ${wide(hemY - 0.5).toFixed(0)} on ${m.ankle}`)
    // The foot goes through: the hem stretches over the heel by no more than a jersey can
    assert.ok(m.heel / wide(hemY - 0.5) - 1 <= 0.4, `hem stretches ${(100 * (m.heel / wide(hemY - 0.5) - 1)).toFixed(0)}% over the heel`)
  } else assert.ok(wide(hemY - 0.5) >= m.knee * (1 + o.kneeEase) - 2, 'short leg wider than the knee')
  // The top of the thigh
  assert.ok(p.backFork.x - p.frontFork.x > (m.upperLeg ?? m.seat * 0.55) * 1.02, `thigh ${(p.backFork.x - p.frontFork.x).toFixed(0)}`)
  // Seams: both inseams, drawn; the waist passes the seat within a jersey's stretch
  const run = (...pts) => pts.slice(1).reduce((t, q, i) => t + pts[i].dist(q), 0)
  near(run(p.frontFork, p.frontKnee, p.frontHem), run(p.backFork, p.backKnee, p.backHem), 3, 'inseams')
  assert.ok(m.seat / (2 * wide(casing - 1)) - 1 <= 0.5, 'waist stretches over the seat')
  near(hemY - casing, m.waistToFloor * o.legLength, 12, 'leg length')
})
