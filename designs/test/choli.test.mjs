import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Choli } from '../choli/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { along, onSeam, checkWaist, checkBentSleeve } from './bodice-checks.mjs'

const variants = {
  default: {},
  square: { neckShape: 'square', neckWiden: 0.1, neckDepth: 0.3 },
  sleeveless: { sleeves: 'none' },
  apart: { waistEase: 0.2, neckShape: 'v', neckDepth: 0.45, backNeckDepth: 0.25, hipLength: 0.4, hipFlare: 0.1, sleeves: 'long' },
  bent: { sleeves: 'long', sleeveShape: 'elbow' },
  shortNotBent: { sleeveShape: 'elbow' },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, measurements] of Object.entries(sets)) {
  test(`choli ${variant}: ${set}`, () => {
    const pattern = new Choli({ measurements, options, sa: 10 }).draft()
    const store = checkClean(pattern)
    checkWaist(pattern, 'choli.back', 'choli.front')
    const b = pattern.parts[0]['choli.back']
    const f = pattern.parts[0]['choli.front']
    near(store.get('bodice.hip.front').side, store.get('bodice.hip.back').side, 0.5, 'side seams below waist')
    near(along(b, 'waistSide', 'armhole'), along(f, 'sideHem', 'bustDartBottom') + along(f, 'bustSide', 'armhole'), 0.5, 'upper side seams')
    near(along(f, 'bustDartBottom', 'bustDartTip'), along(f, 'bustDartTip', 'bustSide'), 0.5, 'bust dart legs')
    for (const part of [b, f]) {
      assert.ok(onSeam(part, 'hipCenter') && onSeam(part, 'hipSide'))
      if (part.points.hipDartTip) assert.ok(part.paths.waistDart?.length() > 0)
    }
    const sleeve = pattern.parts[0]['choli.sleeve']
    if (options.sleeves === 'none') assert.ok(sleeve.hidden)
    else {
      checkBentSleeve(pattern, 'choli.sleeve')
      near(...store.get('bodice.sleeve').underarm, 1, 'sleeve underarms')
      const cap = store.get('bodice.sleeve').cap
      const armhole = b.paths.armhole.length() + f.paths.armhole.length()
      assert.ok(cap >= armhole - 2 && cap <= armhole * 1.05 + 2)
    }
  })
}
