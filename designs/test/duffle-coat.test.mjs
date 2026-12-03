import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DuffleCoat } from '../duffle-coat/src/index.mjs'
import { sets, checkClean } from './coat-checks.mjs'

for (const [name, measurements] of Object.entries(sets)) {
  for (const [variant, options] of Object.entries({ default: {}, short: { lengthBelowWaist: 1.3 } })) {
    test(`duffle-coat ${variant}: ${name}`, () => {
      const pattern = new DuffleCoat({ measurements, options, sa: 10 }).draft()
      const store = checkClean(pattern)
      const parts = pattern.parts[0]
      assert.ok(parts['duffle-coat.front'].paths.seam)
      assert.ok(parts['duffle-coat.hood'].paths.neck)
      assert.ok(parts['duffle-coat.toggleTab'].paths.seam)
      assert.ok(parts['duffle-coat.toggleLoop'].paths.seam)
      assert.ok(Math.abs(store.get('coat.front').side - store.get('coat.back').side) < 1, 'side seams fit')
      assert.ok(!parts['duffle-coat.collar'].paths.seam, 'hood replaces collar')
    })
  }
}
