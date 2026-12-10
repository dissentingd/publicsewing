import assert from 'node:assert/strict'
import { Undershirt } from '../undershirt/src/index.mjs'
import { testKnit } from './knit-checks.mjs'

testKnit('undershirt', Undershirt, 'undershirt', {
  default: {},
  camisole: { necklineWidth: 0.75, necklineDepth: 0.7, strapWidth: 0.15 },
  plain: { necklineWidth: 0.18, necklineDepth: 0.3 },
  minimalStretch: { chestEase: 0.08, seatEase: 0.1 },
  apart: { length: 'seat', necklineWidth: 0.4, necklineDepth: 0.55, chestEase: -0.03 },
}, (pattern) => {
  const parts = pattern.parts[0]
  assert.equal(parts['undershirt.sleeve'].hidden, true)
  assert.ok(parts['undershirt.armholeBinding'].paths.seam, 'bound armhole')
})
