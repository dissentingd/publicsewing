// The wearer can get into it, as put-on.test.mjs, for the woven garments on lib/yoke.mjs. In its own
// file so the two run side by side.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean } from './coat-checks.mjs'
import variants from '../tools/variants.json' with { type: 'json' }
import { only } from './only.mjs'

// Yoke garments that open part way down the front or back: the neck and both edges of the opening
for (const name of only(['anorak', 'childrens-smock', 'frock', 'kameez', 'kimono-dress', 'middy-blouse', 'nightgown', 'nightshirt', 'pinafore', 'shift-dress', 'shirtwaist-dress', 'work-shirt'])) {
  const Design = await loadDesign(name)
  for (const [variant, options] of Object.entries(variants[name] ?? { default: {} })) for (const [set, measurements] of Object.entries(sets)) {
    test(`${name} ${variant} goes over the head: ${set}`, () => {
      const store = checkClean(new Design({ measurements, options, sa: 10 }).draft())
      const [back, front] = [store.get('yoke.back'), store.get('yoke.front')]
      const round = 2 * (back.neck + front.neck + back.opening + front.opening)
      assert.ok(round >= measurements.head * 1.05, `${round.toFixed(0)} mm round the open neck, head ${measurements.head}`)
    })
  }
}
