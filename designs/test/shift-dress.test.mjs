import assert from 'node:assert/strict'
import { ShiftDress } from '../shift-dress/src/index.mjs'
import { testYoke } from './yoke-checks.mjs'

testYoke(
  'shift-dress',
  ShiftDress,
  {
    default: {},
    half: { neckFinish: 'half' },
    halfSquare: { neckFinish: 'half', neckline: 'square', neckWiden: 0.1, neckDrop: 0.4 },
    halfV: { neckFinish: 'half', neckline: 'v', neckWiden: 0.04, neckDrop: 0.6, halfCollarWidth: 0.3 },
    withCollar: { neckFinish: 'collar', opening: 'front' },
    sleeveless: { sleeves: 'none' },
    scoop: { neckWiden: 0.08, neckDrop: 0.45 },
    square: { neckline: 'square', neckWiden: 0.1, neckDrop: 0.4 },
    boat: { neckline: 'boat', neckWiden: 0.2 },
    vNeck: { neckline: 'v', neckWiden: 0.04, neckDrop: 0.6 },
    variant: { sleeves: 'none', neckFinish: 'collar', opening: 'front', hemFlare: 0.1, sideSlit: 0.2 },
  },
  (pattern) => {
    // No yokes: back and front are each one piece, neck to hem
    const store = pattern.setStores[0]
    const half = store.get('yoke.halfCollar', null)
    assert.equal(Boolean(half), pattern.settings[0].options.neckFinish === 'half', 'half collar when chosen')
    if (half) {
      assert.ok(Math.abs(half.neck - half.target) < 0.5, 'half collar vs the front neckline')
      assert.ok(half.shoulder < store.get('yoke.front').shoulder, 'it ends on the shoulder')
      assert.ok(half.least > 0.6, `never pinched: ${half.least.toFixed(2)} of its width`)
    }
    for (const side of ['back', 'front']) assert.ok(store.get(`yoke.${side}`).whole && !store.get(`yoke.${side}`).yoke, `${side} in one piece`)
  },
)
