import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FittedDress } from '../fitted-dress/src/index.mjs'
import { testDress, along, onSeam } from './bodice-checks.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

// The zip notch sits on centre back below the waist, above the skirt's hem
const zip = (pattern) => {
  const back = pattern.parts[0]['fitted-dress.skirtBack']
  const notch = Object.values(back.snippets).find((s) => s.def === 'notch')
  assert.ok(notch && notch.anchor.x === 0 && notch.anchor.y > 0, 'zip notch on centre back')
  assert.ok(notch.anchor.y < back.paths.seam.bbox().bottomRight.y - 50, 'zip ends above the hem')
}

testDress(
  'fitted dress',
  FittedDress,
  'fitted-dress',
  {
    default: {},
    sundress: { neckShape: 'square', neckWiden: 0.12, neckDepth: 0.32, backNeckDepth: 0.25, skirtStyle: 'gathered', skirtLength: 0.5 },
    sheath: { neckDepth: 0.17, skirtStyle: 'straight', skirtLength: 0.4 },
    sleeved: { sleeves: true, neckShape: 'v', neckDepth: 0.4 },
    apart: { neckShape: 'square', neckWiden: 0.15, neckDepth: 0.6, backNeckDepth: 0.4, hemFlare: 0.2, skirtLength: 0.85, seatEase: 0.15, zipLength: 1, gathers: 3 },
  },
  zip
)

for (const [name, dressJoinShift] of [['empire', -0.12], ['dropped', 0.65]]) {
  for (const [set, measurements] of Object.entries(sets)) {
    test(`fitted dress ${name}: ${set}`, () => {
      const pattern = new FittedDress({ measurements, options: { dressJoinShift, skirtStyle: 'gathered', skirtLength: 0.5 }, sa: 10 }).draft()
      const store = checkClean(pattern)
      const parts = pattern.parts[0]
      const b = parts['fitted-dress.back']
      const f = parts['fitted-dress.front']
      assert.ok(onSeam(b, 'joinSide') && onSeam(f, 'joinSide'), 'joining points are on the cut edges')
      const backSide = along(b, 'joinSide', 'armhole')
      const frontSide = along(f, 'joinSide', 'bustDartBottom') + along(f, 'bustSide', 'armhole')
      near(backSide, frontSide, 0.5, 'side seams above skirt join')
      for (const which of ['front', 'back']) {
        const w = store.get(`bodice.waist.${which}`)
        const k = store.get(`bodice.skirt.${which}`)
        assert.ok(k.waist >= w.seam * 1.2 - 0.01, `${which} skirt gathers to join`)
        assert.ok(k.side > 0 && w.seam > 0, `${which} positive seams`)
      }
      near(store.get('bodice.skirt.front').side, store.get('bodice.skirt.back').side, 1, 'skirt side seams')
      zip(pattern)
    })
  }
}
