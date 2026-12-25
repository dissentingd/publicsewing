import assert from 'node:assert/strict'
import { MiddyBlouse } from '../middy-blouse/src/index.mjs'
import { testYoke } from './yoke-checks.mjs'
import { near } from './coat-checks.mjs'

testYoke(
  'middy-blouse',
  MiddyBlouse,
  {
    default: {},
    shortSleeves: { sleeves: 'short' },
    variant: { sleeves: 'short', shield: false, vNeck: 0.7, collarDepth: 0.18 },
  },
  (pattern) => {
    const store = pattern.setStores[0]
    // The sailor collar's neck edge is the whole neckline, back neck and V
    const c = store.get('yoke.sailorCollar')
    near(c.neck, c.target, 1, 'collar neck edge vs neckline')
    // The V goes below the front neck; a slit and its binding only where the V won't pass the head
    const f = store.get('yoke.front')
    assert.ok(f.neckY > f.marks.body.hps.y + 20, 'V neck')
    const { head } = pattern.settings[0].measurements
    const neck = 2 * (store.get('yoke.back').neck + f.neck)
    assert.equal(f.slit > 0, neck < head * 1.055, 'a slit where the neck needs one')
    assert.equal(Boolean(pattern.parts[0]['middy-blouse.placket'].hidden), f.slit === 0, 'a binding for a slit')
    // The shield covers the V's width at the neck points
    const shield = store.get('polygon.shieldPiece', null)
    if (shield) assert.ok(shield.width > 2 * f.marks.body.hps.x, 'shield spans the V')
    if (shield && f.slit) assert.ok(shield.height > f.neckY - f.marks.body.hps.y + f.slit, 'shield backs the slit')
  },
)
