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
    if (variant === 'default') assert.ok(leg.seat < measurements.seat, 'negative seat ease')
  })
}
