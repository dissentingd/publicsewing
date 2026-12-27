// The figure settings (blocks/fit.mjs) on the women's jackets and coats cut from Breanna, at their limits: every
// size on those cut straight from the block, a spread of sizes on those built on them. The jackets' own checks
// (seams, sleeve, collar, pockets) still pass, the necks move by what was asked, and the rest of the body stays.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync, readFileSync } from 'node:fs'
import { readSpec } from '../lib/load-spec.mjs'
import { loadDesign } from '../tools/render.mjs'
import { sets, near } from './coat-checks.mjs'
import { checkJacket } from './jacket-checks.mjs'
import { only } from './only.mjs'

const settings = {
  stooped: { fitStance: 0.04 },
  upright: { fitStance: -0.04 },
  longBack: { fitBack: 0.05 },
  shortBack: { fitBack: -0.05 },
  longChest: { fitChest: 0.05 },
  shortChest: { fitChest: -0.05 },
  together: { fitStance: 0.04, fitBack: 0.05, fitChest: -0.05 },
}
const spread = ['cisFemaleAdult28', 'cisFemaleAdult36', 'cisFemaleAdult46', 'cisMaleAdult42', 'stoutMale48', 'usdaGirlC5', 'usdaGirlC12']

const root = new URL('../', import.meta.url)
const file = (d) => new URL(`${d}/spec.yaml`, root)
const offers = (d) => {
  if (!existsSync(file(d))) return false
  const spec = readSpec(file(d))
  return spec.block === 'breanna' && Boolean(spec.options?.fitStance?.menu)
}
const jackets = readdirSync(root).filter(offers)

for (const id of only(jackets)) {
  const Design = await loadDesign(id)
  const read = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options }).draft()
    checkJacket(pattern)
    const store = pattern.setStores[0]
    return { back: store.get('jacket.raw.back'), front: store.get('jacket.raw.front'), store }
  }
  const base = !/^extends:/m.test(readFileSync(file(id), 'utf8'))
  for (const set of base ? Object.keys(sets) : spread) {
    test(`${id}: figure settings at ${set}`, () => {
      const measurements = sets[set]
      const scale = measurements.hpsToWaistBack
      const plain = read(measurements, {})
      for (const [name, options] of Object.entries(settings)) {
        const d = read(measurements, options)
        const { fitStance = 0, fitBack = 0, fitChest = 0 } = options
        const at = (msg) => `${name}: ${msg}`
        const asked = { back: fitBack + Math.max(0, fitStance), front: fitChest + Math.max(0, -fitStance) }
        for (const side of ['back', 'front']) {
          const [now, was] = [d[side], plain[side]]
          near(now.centerNeck.x, was.centerNeck.x, 0.1, at(`${side} centre`))
          near(was.centerNeck.y - now.centerNeck.y, scale * asked[side], scale * 0.004, at(`${side} neck`))
          near(now.neck.length(), was.neck.length(), was.neck.length() * 0.05, at(`${side} neckline`))
          for (const p of ['armhole', 'waist', 'centerWaist']) near(now[p].dist(was[p]), 0, 0.01, at(`${side} ${p}`))
          if (!now.upper) continue
          // The shoulder either side of its dart or seam, and a dart's two legs
          near(now.hps.dist(now.upper.c), was.hps.dist(was.upper.c), 0.1, at(`${side} shoulder, neck end`))
          near(now.upper.s.dist(now.shoulder), was.upper.s.dist(was.shoulder), 0.1, at(`${side} shoulder, armhole end`))
          if (side === 'front') near(now.upper.c.dist(now.upper.tip) - now.upper.s.dist(now.upper.tip), was.upper.c.dist(was.upper.tip) - was.upper.s.dist(was.upper.tip), 0.1, at('shoulder dart'))
        }
      }
    })
  }
}

test('the women’s jackets that offer the figure settings are checked here', () => assert.ok(jackets.length > 10))
