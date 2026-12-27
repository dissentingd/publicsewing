import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Leggings } from '../leggings/src/index.mjs'
import { sets } from './coat-checks.mjs'
import { checkKnitClean } from './knit-checks.mjs'

for (const [variant, options] of Object.entries({
  default: {},
  capri: { legLength: 0.72 },
  roomier: { seatEase: -0.02, kneeEase: 0, leggingAnkleEase: 0 },
  close: { seatEase: -0.14, kneeEase: -0.12, leggingAnkleEase: -0.1 },
  tightest: { seatEase: -0.2, waistEase: -0.15, kneeEase: -0.2, leggingAnkleEase: -0.2, legLength: 0.7 },
  loosest: { seatEase: 0.05, waistEase: 0.1, kneeEase: 0.1, leggingAnkleEase: 0.1, legLength: 1.05 },
})) for (const [set, measurements] of Object.entries(sets)) {
  test(`leggings ${variant}: ${set}`, () => {
    const pattern = new Leggings({ measurements, options, sa: 10 }).draft()
    const store = checkKnitClean(pattern)
    const leg = store.get('knitLeg')
    assert.ok(pattern.parts[0]['leggings.leg'].paths.seam, 'one-piece leg')
    assert.ok(Math.abs(leg.frontInseam - leg.backInseam) <= 1, 'inseams match')
    assert.ok(leg.waist >= leg.seat / 1.5, 'waist opens over the seat')
    assert.ok(leg.knee > leg.ankle, 'leg tapers to the ankle')
    assert.ok(leg.casing > 0 && leg.hemDepth > 0)

    // The piece as drawn: cut once a side with no outseam, it goes right round one leg, and the two round the seat
    const m = measurements
    const o = pattern.settings[0].options
    const { points: p, paths } = pattern.parts[0]['leggings.leg']
    const wide = (y) => {
      const xs = paths.seam.intersectsY(y).map((q) => q.x)
      return Math.max(...xs) - Math.min(...xs)
    }
    const near = (a, b, t, what) => assert.ok(Math.abs(a - b) <= t, `${what}: ${a.toFixed(0)}, not ${b.toFixed(0)}`)
    const casing = p.frontWaist.y
    const hem = wide(p.frontHem.y - 0.5)
    near(2 * wide(p.frontHip.y + 0.2), m.seat * (1 + o.seatEase), m.seat * 0.02, 'round the seat')
    // The waist pulls on over the wearer's own seat, not the smaller one the leggings are cut to
    const waist = 2 * p.frontWaist.dist(p.backWaist)
    assert.ok(m.seat / waist - 1 <= 0.501, `waist stretches ${(100 * (m.seat / waist - 1)).toFixed(0)}% over the seat`)
    near(p.frontTop.dist(p.backTop), p.frontWaist.dist(p.backWaist), 0.1, 'casing as wide as the waist it folds to')
    near(wide(casing + m.waistToKnee + 0.5), m.knee * (1 + o.kneeEase), 2, 'round the knee')
    assert.ok(m.upperLeg / (p.backFork.x - p.frontFork.x) - 1 <= 0.35, `thigh stretches ${(100 * (m.upperLeg / (p.backFork.x - p.frontFork.x) - 1)).toFixed(0)}%`)
    assert.ok(m.heel / hem - 1 <= 0.71, `hem stretches ${(100 * (m.heel / hem - 1)).toFixed(0)}% over the heel`)
    if (o.legLength >= 0.95) assert.ok(hem >= m.ankle * (1 + o.leggingAnkleEase) - 1, `round the ankle: ${hem.toFixed(0)}`)
    // Cropped on the calf, the hem is as much wider than the ankle as the leg is there
    else assert.ok(hem >= m.ankle * (1 + o.leggingAnkleEase) + 0.3 * (m.knee * (1 + o.kneeEase) - m.ankle * (1 + o.leggingAnkleEase)), `cropped hem ${hem.toFixed(0)}`)
    const run = (...pts) => pts.slice(1).reduce((t, q, i) => t + pts[i].dist(q), 0)
    near(run(p.frontFork, p.frontKnee, p.frontHem), run(p.backFork, p.backKnee, p.backHem), 1, 'drawn inseams')
    if (variant === 'default') assert.ok(leg.seat < measurements.seat, 'negative seat ease')
  })
}
