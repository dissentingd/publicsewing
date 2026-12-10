import { test } from 'node:test'
import assert from 'node:assert/strict'
import { StraplessDress } from '../strapless-dress/src/index.mjs'
import { checkNobleClean } from './bodice-checks.mjs'
import { sets } from './coat-checks.mjs'

for (const [variant, options] of Object.entries({
  default: {},
  plain: { princessFlare: 0, sideFlare: 0 },
  apart: { bustTopRise: 0.05, backTopDrop: 0.05, dressLength: 0.8, sideFlare: 0.2 },
})) {
  for (const [set, measurements] of Object.entries(sets)) {
    test(`strapless dress ${variant}: ${set}`, () => {
      const pattern = new StraplessDress({ measurements, options, sa: 10 }).draft()
      const store = checkNobleClean(pattern)
      for (const name of ['backInside', 'backOutside', 'frontInside', 'frontOutside']) {
        const part = pattern.parts[0][`strapless-dress.${name}`]
        const seam = part.paths[name === 'backInside' ? 'insideSeam' : name === 'backOutside' ? 'outsideSeam' : 'seam']
        const top = store.get(`strapless.${name}`)
        assert.ok(top.top > 25, `${name} upper edge has width`)
        assert.ok(seam.bbox().topLeft.y >= top.y - 0.1, `${name} has no shoulder`)
        assert.ok(seam.bbox().bottomRight.y > top.y + 200, `${name} continues below the waist`)
        assert.ok(part.paths.boningChannel, `${name} has boning guide`)
        assert.ok(store.cutlist[`strapless-dress.${name}`].materials.lining, `${name} has lining cut`)
      }
    })
  }
}
