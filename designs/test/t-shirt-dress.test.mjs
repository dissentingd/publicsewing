import assert from 'node:assert/strict'
import { TShirtDress } from '../t-shirt-dress/src/index.mjs'
import { testKnit } from './knit-checks.mjs'

testKnit('t-shirt dress', TShirtDress, 't-shirt-dress', {
  default: {},
  straight: { flare: 0 },
  sleeveless: { sleeves: false },
  minimalStretch: { chestEase: 0.08, seatEase: 0.1 },
  superStretch: { chestEase: -0.03, seatEase: 0 },
  apart: { length: 'floor', flare: 0.35, sleeveLength: 0.8, necklineWidth: 0.3 },
}, (pattern) => {
  const parts = pattern.parts[0]
  const sleeveless = pattern.settings[0].options?.sleeves === false
  assert.equal(Boolean(parts['t-shirt-dress.armholeBinding']?.hidden), !sleeveless)
  assert.equal(Boolean(parts['t-shirt-dress.sleeve']?.hidden), sleeveless)
})
