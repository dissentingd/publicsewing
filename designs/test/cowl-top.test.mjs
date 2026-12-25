import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CowlTop } from '../cowl-top/src/index.mjs'
import { sets, checkClean } from './coat-checks.mjs'
import { checkWaist } from './bodice-checks.mjs'

for (const [name, measurements] of Object.entries(sets)) {
  for (const [variant, options] of Object.entries({ default: {}, deeper: { cowlHeight: 0.75, cowlFullness: 0.45 } })) {
    test(`cowl-top ${variant}: ${name}`, () => {
      const pattern = new CowlTop({ measurements, options, sa: 10 }).draft()
      const store = checkClean(pattern)
      checkWaist(pattern, 'shell-top.back', 'shell-top.front')
      const neckline = 2 * (store.get('bodice.front').neck + store.get('bodice.back').neck)
      const cowl = store.get('polygon.cowl')
      assert.ok(Math.abs(cowl.edges[0] - neckline) < 0.1, 'inset seam matches neckline')
      assert.ok(cowl.edges[2] > cowl.edges[0], 'free edge adds drape')
      assert.ok(pattern.parts[0]['cowl-top.cowl'].paths.seam, 'cowl is cut')
    })
  }
}
