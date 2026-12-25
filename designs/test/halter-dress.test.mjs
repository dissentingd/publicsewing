import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HalterDress } from '../halter-dress/src/index.mjs'
import { along, checkWaist, drawnWaist } from './bodice-checks.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

for (const [variant, options] of Object.entries({
  default: {},
  plain: { skirtStyle: 'straight', hemFlare: 0 },
  apart: { neckDepth: 0.4, halterStrapWidth: 0.12, halterTieLength: 1.5, backTopDrop: 0.04, skirtLength: 0.8 },
})) {
  for (const [set, measurements] of Object.entries(sets)) {
    test(`halter dress ${variant}: ${set}`, () => {
      const pattern = new HalterDress({ measurements, options, sa: 10 }).draft()
      const store = checkClean(pattern)
      checkWaist(pattern, 'halter-dress.back', 'halter-dress.front')
      for (const k of ['back', 'front']) near(drawnWaist(pattern.parts[0][`halter-dress.${k}`]), store.get(`bodice.waist.${k}`).seam, 0.5, `${k} bodice waist as drawn`)
      const b = pattern.parts[0]['halter-dress.back']
      const f = pattern.parts[0]['halter-dress.front']
      const tie = pattern.parts[0]['halter-dress.neckTies']
      assert.ok(f.points.halterTip.x > f.points.neckPoint.x, 'front has narrow halter attachment')
      assert.ok(b.points.dartTip.y > b.points.halterBackSide.y, 'back dart ends below upper edge')
      assert.ok(tie.paths.seam.length() > 0, 'separate neck tie is cut')
      const sideBack = along(b, 'joinSide', 'halterBackSide')
      const sideFront = along(f, 'joinSide', 'bustDartBottom') + along(f, 'bustSide', 'halterUnderarm')
      near(sideBack, sideFront, 1, 'bodice side seams')
      near(store.get('bodice.skirt.front').side, store.get('bodice.skirt.back').side, 1, 'skirt side seams')
      for (const which of ['front', 'back']) {
        assert.ok(store.get(`bodice.waist.${which}`).seam > 0, `${which} join seam`)
      }
    })
  }
}
