import assert from 'node:assert/strict'
import { ShiftDress } from '../shift-dress/src/index.mjs'
import { testYoke } from './yoke-checks.mjs'

// Cap and bell sleeves (lib/sleeve-shapes.mjs)
function shapedSleeve(pattern, store) {
  const { sleeves } = pattern.settings[0].options
  if (sleeves !== 'cap' && sleeves !== 'bell') return
  const parts = pattern.parts[0]
  const sleeve = parts['shift-dress.sleeve']
  const s = store.get('yoke.sleeve')
  assert.ok(parts['shift-dress.sleeveBand'].hidden, 'no sleeve band')
  assert.ok(sleeve.paths.sa.length() > sleeve.paths.seam.length(), 'allowance outside the seam')
  const { cap, hem } = { cap: sleeve.paths.sleevecap, hem: sleeve.paths.hemBase }
  // The hem stays clear of the cap between their shared ends (a cap sleeve's run to points)
  for (let i = 1; i < 20; i++) {
    const h = hem.shiftFractionAlong(i / 20)
    for (const q of cap.intersectsX(h.x)) assert.ok(h.y > q.y + (i < 3 || i > 17 ? 0.5 : 2), `hem below the cap at ${i}/20: ${(h.y - q.y).toFixed(1)} mm`)
  }
  if (sleeves === 'bell') {
    assert.ok(s.hem > s.width * 1.15, `the hem flares: ${s.hem.toFixed(0)} on ${s.width.toFixed(0)}`)
    assert.ok(s.underarm[0] > 10, 'an underarm seam')
    return
  }
  // The notches on back and front sit where the sleeve starts, the same distance from the underarm
  for (const side of ['frontBody', 'backBody']) {
    const p = parts[`shift-dress.${side}`]
    const from = p.paths.seam.split(p.points.sideTop)[1].split(p.points.capSleeveStart)[0]
    assert.ok(Math.abs(from.length() - s.start) < 0.5, `${side} notch at the sleeve's start`)
  }
}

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
    cap: { sleeves: 'cap' },
    capShort: { sleeves: 'cap', capSleeveLength: 0.09, capSleeveStart: 0.2 },
    capLong: { sleeves: 'cap', capSleeveLength: 0.24, capSleeveStart: 0.5 },
    bell: { sleeves: 'bell' },
    bellShort: { sleeves: 'bell', bellLength: 0.3, bellFlare: 1.6 },
    bellLong: { sleeves: 'bell', bellLength: 1.05, bellFlare: 0.2 },
    scoop: { neckWiden: 0.08, neckDrop: 0.45 },
    square: { neckline: 'square', neckWiden: 0.1, neckDrop: 0.4 },
    boat: { neckline: 'boat', neckWiden: 0.2 },
    vNeck: { neckline: 'v', neckWiden: 0.04, neckDrop: 0.6 },
    variant: { sleeves: 'none', neckFinish: 'collar', opening: 'front', hemFlare: 0.1, sideSlit: 0.2 },
  },
  (pattern) => {
    // No yokes: back and front are each one piece, neck to hem
    const store = pattern.setStores[0]
    shapedSleeve(pattern, store)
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
