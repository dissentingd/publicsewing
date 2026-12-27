// The figure settings (blocks/fit.mjs) on the dresses cut from Noble that offer them, at every size and at their
// limits: made on Bella before Noble cuts its panels, so the princess seams still match, the necks move by what was
// asked, the shoulders keep their length, and nothing from the waist down moves.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { readSpec } from '../lib/load-spec.mjs'
import { loadDesign } from '../tools/render.mjs'
import { sets, near } from './coat-checks.mjs'
import { checkPrincess } from './bodice-checks.mjs'
import { only } from './only.mjs'

const settings = {
  stooped: { fitStance: 0.04 },
  upright: { fitStance: -0.04 },
  longBack: { fitBack: 0.05 },
  shortBack: { fitBack: -0.05 },
  longChest: { fitChest: 0.05 },
  shortChest: { fitChest: -0.05 },
  together: { fitStance: 0.04, fitBack: 0.05, fitChest: -0.05, fitSway: 0.03 },
}

const root = new URL('../', import.meta.url)
const spec = (d) => readSpec(new URL(`${d}/spec.yaml`, root))
const offers = (d) => existsSync(new URL(`${d}/spec.yaml`, root)) && spec(d).block === 'noble' && spec(d).options?.fitStance?.menu

for (const id of only(readdirSync(root).filter(offers))) {
  const Design = await loadDesign(id)
  const read = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options }).draft()
    checkPrincess(pattern, id)
    const [bi, bo, fi, fo] = ['backInside', 'backOutside', 'frontInside', 'frontOutside'].map((p) => pattern.parts[0][`${id}.${p}`].points)
    const whole = options.dartPosition === 'armhole'
    return {
      bi, bo, fi, fo,
      shoulders: whole
        ? [bi.hps.dist(bi.shoulder), fi.hps.dist(pattern.parts[0][`${id}.frontInside`].paths.armholeInside.end())]
        : [bi.hps.dist(bi.shoulderDart) + bo.shoulderDart.dist(bo.shoulder), fi.hps.dist(fi.shoulderDartInside) + fo.shoulderDartOutside.dist(fo.shoulder)],
    }
  }
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${id}: figure settings at ${set}`, () => {
      const scale = measurements.hpsToWaistBack
      for (const dartPosition of ['shoulder', 'armhole']) {
        const plain = read(measurements, { dartPosition })
        for (const [name, options] of Object.entries(settings)) {
          const d = read(measurements, { dartPosition, ...options })
          const { fitStance = 0, fitBack = 0, fitChest = 0, fitSway = 0 } = options
          const at = (msg) => `${dartPosition}, ${name}: ${msg}`
          near(d.bi.cbNeck.x, plain.bi.cbNeck.x, 0.1, at('CB'))
          near(d.fi.cfNeck.x, plain.fi.cfNeck.x, 0.1, at('CF'))
          near(plain.bi.cbNeck.y - d.bi.cbNeck.y, scale * (fitBack + Math.max(0, fitStance)), scale * 0.004, at('CB neck'))
          near(plain.fi.cfNeck.y - d.fi.cfNeck.y, scale * (fitChest + Math.max(0, -fitStance)), scale * 0.004, at('CF neck'))
          d.shoulders.forEach((s, i) => near(s, plain.shoulders[i], 0.5, at(`${i ? 'front' : 'back'} shoulder`)))
          const still = { bo: ['armhole', 'waistSide'], fi: ['cfHem', 'waistDartLeft', 'princessHip', 'outerHip'], fo: ['armhole', 'sideHem', 'outerHip'] }
          if (!fitSway) Object.assign(still, { bi: ['waistCenter', 'dartBottomLeft', 'princessHip', 'outerHip'], bo: [...still.bo, 'outerHip'] })
          for (const [p, ids] of Object.entries(still)) for (const k of ids) near(d[p][k].dist(plain[p][k]), 0, 0.01, at(`${p} ${k}`))
          // Noble turns the outside panels' waist corner a little to match its seam's length
          near(d.fo.waistDartRight.dist(plain.fo.waistDartRight), 0, 1.5, at('front waist corner'))
          if (!fitSway) near(d.bo.dartBottomRight.dist(plain.bo.dartBottomRight), 0, 1.5, at('back waist corner'))
        }
      }
    })
  }
}

// Everything the settings change is cut away above a strapless top edge
for (const id of only(['strapless-dress'])) {
  const Design = await loadDesign(id)
  test(`${id}: no figure settings above its top edge`, () => {
    for (const k of ['fitStance', 'fitBack', 'fitChest']) assert.ok(!(k in Design.patternConfig.options), k)
  })
}

// FreeSewing finds no point a hair short of where the armhole's two curves meet (blocks/noble.mjs, `steady`)
test('noble: a seam that would start on the join of the armhole curves still drafts', async () => {
  const Design = await loadDesign('princess-dress')
  for (const dartPosition of ['shoulder', 'armhole']) {
    const pattern = new Design({ measurements: sets.usdaGirlB12, options: { fitStance: -0.04, dartPosition } }).draft()
    assert.deepEqual(pattern.setStores[0].logs.error, [])
  }
})
