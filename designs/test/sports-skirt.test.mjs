import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SportsSkirt } from '../sports-skirt/src/index.mjs'
import { near, sets } from './coat-checks.mjs'
import { checkKnitClean } from './knit-checks.mjs'

const variants = {
  default: {},
  skater: { skirtFlare: 0.95 },
  'skirt-only': { shorts: false, skirtLength: 0.95 },
  // Every setting at one end, then at the other
  least: { waistEase: -0.12, bandDepth: 0.1, skirtEase: -0.06, skirtLength: 0.62, skirtFlare: 0.05, shortsInseam: 0.14, seatEase: -0.2, kneeEase: -0.1, leggingFrontExtension: 0.02, leggingBackExtension: 0.05, hemDepth: 0.01 },
  most: { waistEase: 0.15, bandDepth: 0.32, skirtEase: 0.2, skirtLength: 1.35, skirtFlare: 1.4, shortsInseam: 0.75, seatEase: 0.05, kneeEase: 0.15, leggingFrontExtension: 0.1, leggingBackExtension: 0.18, hemDepth: 0.04 },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, m] of Object.entries(sets)) {
  test(`sports skirt ${variant}: ${set}`, () => {
    const pattern = new SportsSkirt({ measurements: m, options, sa: 10 }).draft()
    checkKnitClean(pattern)
    const o = pattern.settings[0].options
    const [skirt, leg, band] = ['skirt', 'leg', 'waistband'].map((k) => pattern.parts[0][`sports-skirt.${k}`])
    const s = skirt.points

    // The waist, round, on every piece: enough to pull on over the seat, and on the wearer's own or bigger
    const waist = 4 * skirt.paths.waist.length()
    near(band.points.c0.dist(band.points.c1), waist, 0.5, 'waistband')
    assert.ok(m.seat / waist - 1 <= 0.501, `waist stretches ${(100 * (m.seat / waist - 1)).toFixed(0)}% over the seat`)
    assert.ok(waist >= m.waist * (1 + o.waistEase) - 0.5, `waist ${waist.toFixed(0)} on ${m.waist}`)

    // The skirt: its length alike down the fold and the side, its hem and its seat at least what was asked for.
    // Round the seat is an arc of the ring, `waistToSeat` down
    near(s.waistFold.dist(s.hemFold), m.waistToKnee * o.skirtLength, 0.1, 'skirt length')
    near(s.waistSide.dist(s.hemSide), s.waistFold.dist(s.hemFold), 0.1, 'side as long as the fold')
    const hem = 4 * skirt.paths.hem.length()
    assert.ok(hem >= m.seat * (1 + o.skirtFlare) - 1, `hem ${hem.toFixed(0)} on a seat of ${m.seat}`)
    const down = m.waistToSeat / (m.waistToKnee * o.skirtLength)
    if (down < 1) assert.ok(waist + (hem - waist) * down >= m.seat * (1 + o.skirtEase) - 1, 'skirt round the seat')
    // Never past flat: a quarter of it turns less than a quarter circle
    assert.ok(s.hemSide.y > 10 && s.hemSide.x > s.waistSide.x, 'hem below the waist, wider at the side')

    assert.equal(leg.hidden, !o.shorts, 'shorts only when chosen')
    if (!o.shorts) return
    const p = leg.points
    near(2 * p.frontWaist.dist(p.backWaist), waist, 0.5, 'shorts waist to skirt')
    const wide = (y) => {
      const xs = leg.paths.seam.intersectsY(y).map((q) => q.x)
      return Math.max(...xs) - Math.min(...xs)
    }
    near(2 * wide(p.frontHip.y + 0.2), m.seat * (1 + o.seatEase), m.seat * 0.02, 'shorts round the seat')
    // The thigh, and the hem on it, within a knit's stretch; the inseams alike, and long enough to sew
    const [thigh, foot] = [p.backFork.x - p.frontFork.x, p.frontHem.dist(p.backHem)]
    assert.ok(m.upperLeg / thigh - 1 <= 0.4, `thigh stretches ${(100 * (m.upperLeg / thigh - 1)).toFixed(0)}%`)
    assert.ok(m.upperLeg / foot - 1 <= 0.5, `leg hem stretches ${(100 * (m.upperLeg / foot - 1)).toFixed(0)}%`)
    const [front, back] = [p.frontFork.dist(p.frontHem), p.backFork.dist(p.backHem)]
    near(front, back, 1, 'inseams')
    assert.ok(front > 25, `inseam ${front.toFixed(0)}`)
    assert.ok(Math.max(p.frontHem.y, p.backHem.y) < m.waistToKnee - 20, 'shorts end above the knee')
    // As the design and its variants come, the skirt covers them
    if (['default', 'skater'].includes(variant)) assert.ok(m.waistToKnee * o.skirtLength > Math.max(p.frontHem.y, p.backHem.y) + 12, 'the skirt covers the shorts')
  })
}
