import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Sleepsuit } from '../sleepsuit/src/index.mjs'
import { babies } from '../sizes/babies.mjs'
import { checkKnitClean } from './knit-checks.mjs'

for (const [variant, options] of Object.entries({ default: {}, roomy: { seatEase: 0.1, babyLegLength: 0.95 } })) {
  for (const [set, measurements] of Object.entries(babies)) {
    test(`sleepsuit ${variant}: ${set}`, () => {
      const pattern = new Sleepsuit({ measurements, options, sa: 10 }).draft()
      const store = checkKnitClean(pattern)
      const f = store.get('babySuit.front')
      const b = store.get('babySuit.back')
      const s = store.get('babySuit.sleeve')
      const g = store.get('babySuit.gusset')
      const a = store.get('babySuit.cuff')
      const w = store.get('babySuit.wristCuff')
      assert.ok(Math.abs(f.side - b.side) < 0.1, 'side seams match')
      assert.ok(Math.abs(f.inseam - b.inseam) < 0.1, 'inseams match')
      assert.ok(Math.abs(s.cap * 2 - f.armhole - b.armhole) < 0.1, 'sleeve cap fits armhole')
      assert.ok(Math.abs(g.edge - f.crotch) < 0.1, 'gusset edge fits crotch seam')
      assert.ok(a.length >= measurements.ankle && a.length < f.hem + b.hem, 'ankle rib does not grip')
      assert.ok(w.length >= measurements.wrist && w.length < s.cuff, 'wrist rib does not grip')
      assert.ok(store.get('babySuit.frontOpening') > measurements.chest * 0.5, 'front opens below chest for dressing')
      assert.ok(store.get('babySuit.legOpening') > measurements.ankle * 0.3, 'inner-leg opening for changing')
      assert.ok(f.bodyW * 4 >= measurements.seat * 1.02, 'room over nappy')
      for (const name of ['front', 'back', 'sleeve', 'gusset', 'ankleCuff', 'wristCuff', 'frontFacing', 'legFacing'])
        assert.ok(pattern.parts[0][`sleepsuit.${name}`].paths.seam, `${name} cut`)
    })
  }
}
