// The figure settings (blocks/fit.mjs) on the designs that offer them, at every size and at their limits: each
// changes its own half, above the armhole's middle, and leaves the seams that join the two halves alone.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ChoreCoat } from '../chore-coat/src/index.mjs'
import { Jacket } from '../suit-jacket/src/index.mjs'
import { MEASURED_LIMIT } from '../blocks/fit.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign } from '../tools/render.mjs'

const settings = {
  stooped: { fitStance: 0.04 },
  upright: { fitStance: -0.04 },
  longBack: { fitBack: 0.05 },
  shortBack: { fitBack: -0.05 },
  longChest: { fitChest: 0.05 },
  shortChest: { fitChest: -0.05 },
  together: { fitStance: 0.04, fitBack: 0.05, fitChest: -0.05 },
}

const read = (Design, measurements, options) => {
  const pattern = new Design({ measurements, sa: 10, options }).draft()
  const store = checkClean(pattern)
  const piece = (end) => Object.entries(pattern.parts[0]).find(([k, v]) => k.endsWith(end) && !v.hidden && v.paths.seam)[1].points
  const [b, f] = [piece('.back'), piece('.front')]
  const coat = store.get('coat')
  const cap = store.get('coat.sleeve', null)?.cap ?? store.get('library.twoPartSleeve.sleevecapLength')
  return { b, f, coat, cap, arm: ['back', 'front'].map((s) => store.get(`library.sleeve.${s}ArmholeLength`)) }
}

for (const [name, Design] of [['chore coat', ChoreCoat], ['suit jacket', Jacket]]) {
  // The front's own length, when it's been measured (`fitMeasured`, on)
  test(`${name}: the measured front length`, () => {
    for (const [set, measurements] of Object.entries(sets)) {
      const { hpsToWaistFront, ...without } = measurements
      const off = read(Design, measurements, { fitMeasured: false })
      const on = read(Design, measurements, {})
      const most = measurements.hpsToWaistBack * MEASURED_LIMIT
      near(off.f.cfNeck.y - on.f.cfNeck.y, hpsToWaistFront - measurements.hpsToWaistBack, 0.1, `${set}: CF neck`)
      near(on.b.cbNeck.y, off.b.cbNeck.y, 0.01, `${set}: the back stays`)
      near(on.coat.back.shoulder, on.coat.front.shoulder, 0.5, `${set}: shoulder seams`)
      // Not entered: as long as the back. A slip: no further than the limit
      near(read(Design, without, {}).f.cfNeck.y, off.f.cfNeck.y, 0.01, `${set}: not measured`)
      for (const [slip, by] of [[hpsToWaistFront * 3, most], [hpsToWaistFront / 3, -most]]) {
        const pattern = new Design({ measurements: { ...measurements, hpsToWaistFront: slip }, sa: 10 }).draft()
        assert.deepEqual(pattern.setStores[0].logs.error, [], `${set}: drafts at ${slip}`)
        const f = Object.entries(pattern.parts[0]).find(([k, v]) => k.endsWith('.front') && !v.hidden)[1].points
        near(off.f.cfNeck.y - f.cfNeck.y, by, 0.1, `${set}: held to the limit`)
      }
    }
  })
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${name}: figure settings at ${set}`, () => {
      const plain = read(Design, measurements, {})
      const scale = measurements.hpsToWaistBack
      for (const [id, options] of Object.entries(settings)) {
        const d = read(Design, measurements, options)
        const { fitStance = 0, fitBack = 0, fitChest = 0 } = options
        const at = (msg) => `${id}: ${msg}`
        // The centres stay straight, and move by what was asked
        near(d.b.cbNeck.x, plain.b.cbNeck.x, 0.1, at('CB'))
        near(d.f.cfNeck.x, plain.f.cfNeck.x, 0.1, at('CF'))
        near(plain.b.cbNeck.y - d.b.cbNeck.y, scale * (fitBack + Math.max(0, fitStance)), scale * 0.004, at('CB neck'))
        near(plain.f.cfNeck.y - d.f.cfNeck.y, scale * (fitChest + Math.max(0, -fitStance)), scale * 0.004, at('CF neck'))
        // Below the armhole's middle nothing moves
        for (const p of ['armhole', 'armholePitch', 'armholeHollow']) {
          near(d.b[p].dist(plain.b[p]), 0, 0.01, at(`back ${p}`))
          near(d.f[p].dist(plain.f[p]), 0, 0.01, at(`front ${p}`))
        }
        near(d.coat.back.shoulder, d.coat.front.shoulder, 0.5, at('shoulder seams'))
        near(d.coat.back.shoulder, plain.coat.back.shoulder, 0.5, at('shoulder length'))
        near(d.coat.back.neck, plain.coat.back.neck, 3, at('back neck'))
        near(d.coat.front.neck, plain.coat.front.neck, 3, at('front neck'))
        // The sleeve follows the armhole
        const change = d.arm[0] + d.arm[1] - plain.arm[0] - plain.arm[1]
        near(d.cap - plain.cap, change, 5, at('sleeve cap follows the armhole'))
      }
    })
  }
}

// Every coat that takes the measured front length: the seams that join front to back still match. A few sizes, the
// front shorter, longer and at the limit; each design's own tests cover the rest
const root = new URL('../', import.meta.url)
for (const id of readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)))) {
  const Design = await loadDesign(id)
  if (!Design.patternConfig.options.fitMeasured?.bool) continue
  test(`${id}: the measured front length keeps the seams`, () => {
    assert.ok(Design.patternConfig.optionalMeasurements.includes('hpsToWaistFront'), 'the front measurement is asked for')
    for (const set of ['cisMaleAdult34', 'cisMaleAdult46', 'cisFemaleAdult36', 'usdaBoyC8']) {
      for (const share of [null, 1 - MEASURED_LIMIT, 1 + MEASURED_LIMIT]) {
        const measurements = share ? { ...sets[set], hpsToWaistFront: sets[set].hpsToWaistBack * share } : sets[set]
        const store = checkClean(new Design({ measurements, sa: 10 }).draft())
        const at = `${set}${share ? ` at x${share}` : ''}`
        near(store.get('coat.front').shoulder, store.get('coat.back').shoulder, 0.5, `${at}: shoulder seams`)
        const [f, b] = ['front', 'back'].map((s) => store.get(`raglan.sleeve.${s}`, null))
        if (f && b) near(f.overarm, b.overarm, f.overarm * 0.01, `${at}: over-arm seam`)
        const sleeve = store.get('coat.sleeve', null)
        if (sleeve) near(sleeve.cap, sleeve.armhole, 3, `${at}: sleeve cap`)
      }
    }
  })
}
