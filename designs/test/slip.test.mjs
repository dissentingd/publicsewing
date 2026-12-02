import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Slip } from '../slip/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  plain: { biasStretch: 0, hemFlare: 0 },
  dress: { slipLength: 0.62, hemFlare: 0.12 },
  apart: { biasStretch: 0.3, chestEase: 0.15, waistEase: 0.18, seatEase: 0.18, slipLength: 0.7, hemFlare: 0.15, strapWidth: 0.025 },
}

for (const [variant, options] of Object.entries(variants)) {
  for (const [name, measurements] of Object.entries(sets)) {
    test(`slip ${variant}: ${name}`, () => {
      const pattern = new Slip({ measurements, options, sa: 10 }).draft()
      const store = checkClean(pattern)
      const front = store.get('polygon.front')
      const back = store.get('polygon.back')
      near(front.edges[4] + front.edges[5] + front.edges[6], back.edges[4] + back.edges[5] + back.edges[6], 0.1, 'side seams')
      near(front.edges[7], back.edges[7], 0.1, 'hems')
      assert.ok(pattern.parts[0]['slip.front'].paths.fold, 'front cut on fold')
      assert.ok(pattern.parts[0]['slip.back'].paths.fold, 'back cut on fold')
      const stretch = options.biasStretch ?? 0.1
      const ease = options.seatEase ?? 0.09
      assert.ok(4 * (store.get('polygon.front').edges[7] - measurements.seat * (options.hemFlare ?? 0.08)) * (1 + stretch) >= measurements.seat * (1 + ease) * 0.98, 'hip width includes bias allowance')
    })
  }
}
