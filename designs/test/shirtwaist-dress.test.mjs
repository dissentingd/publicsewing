import assert from 'node:assert/strict'
import { ShirtwaistDress } from '../shirtwaist-dress/src/index.mjs'
import { testYoke } from './yoke-checks.mjs'

testYoke('shirtwaist dress', ShirtwaistDress, {
  default: {},
  shortSleeves: { sleeves: 'short' },
  variant: { neckFinish: 'band', sleeves: 'short', opening: 'back', gathers: 1.2, skirtLength: 0.9 },
}, (pattern) => {
  // The bodice, as drawn, goes round the wearer's waist (half widths from the centre, without the lap)
  const parts = pattern.parts[0]
  const body = pattern.settings[0].measurements.waist
  const half = (k) => Math.max(...parts[`shirtwaistdress.${k}`].paths.seam.intersectsY(pattern.setStores[0].get('yoke.back').waistY - 1).map((p) => p.x))
  const waist = 2 * (half('frontBodice') + half('backBodice'))
  assert.ok(waist > body * 1.03, `finished waist ${waist.toFixed(0)} on a body of ${body}`)
})
