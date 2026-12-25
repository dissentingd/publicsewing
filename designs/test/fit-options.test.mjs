// The figure settings (blocks/fit.mjs) on the designs that offer them, at every size and at their limits: each
// changes its own half, above the armhole's middle, and leaves the seams that join the two halves alone.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ChoreCoat } from '../chore-coat/src/index.mjs'
import { Jacket } from '../suit-jacket/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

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
