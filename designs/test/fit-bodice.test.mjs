// The figure settings (blocks/fit.mjs) on the designs cut from Bella that offer them, at every size and at their
// limits: each changes its own half above the armhole's middle. The darts, the side seams and the waist stay as
// drafted, the shoulders still match, and the sleeve follows the armhole.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { readSpec } from '../lib/load-spec.mjs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { checkBodice } from './bodice-checks.mjs'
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

const root = new URL('../', import.meta.url)
const spec = (d) => readSpec(new URL(`${d}/spec.yaml`, root))
const offers = (d) => existsSync(new URL(`${d}/spec.yaml`, root)) && spec(d).block === 'bella' && spec(d).options?.fitStance?.menu

for (const id of only(readdirSync(root).filter(offers))) {
  const Design = await loadDesign(id)
  const sleeved = 'sleeves' in Design.patternConfig.options ? { sleeves: Design.patternConfig.options.sleeves.list ? 'long' : true } : {}
  const read = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options: { ...sleeved, ...options } }).draft()
    const parts = pattern.parts[0]
    const named = (end) => Object.keys(parts).find((k) => k.endsWith(end) && !parts[k].hidden)
    const names = { back: named('.back'), front: named('.front'), sleeve: named('.sleeve') }
    const store = checkClean(pattern)
    // A front cut over a midriff has given it the side seam's foot, and its darts to the gathers: its own test checks
    // the seams with these settings (the wrap top's)
    const midriff = Boolean(named('.midriff'))
    if (!midriff) checkBodice(pattern, names)
    return { b: parts[names.back], f: parts[names.front], store, midriff }
  }
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${id}: figure settings at ${set}`, () => {
      const plain = read(measurements, {})
      const scale = measurements.hpsToWaistBack
      for (const [name, options] of Object.entries(settings)) {
        const d = read(measurements, options)
        const { fitStance = 0, fitBack = 0, fitChest = 0 } = options
        const at = (msg) => `${name}: ${msg}`
        // The centres stay straight, and move by what was asked
        near(d.b.points.cbNeck.x, plain.b.points.cbNeck.x, 0.1, at('CB'))
        near(d.f.points.cfNeck.x, plain.f.points.cfNeck.x, 0.1, at('CF'))
        near(plain.b.points.cbNeck.y - d.b.points.cbNeck.y, scale * (fitBack + Math.max(0, fitStance)), scale * 0.004, at('CB neck'))
        near(plain.f.points.cfNeck.y - d.f.points.cfNeck.y, scale * (fitChest + Math.max(0, -fitStance)), scale * 0.004, at('CF neck'))
        // Below the armhole's middle nothing moves
        for (const p of ['armhole', 'armholePitch', 'dartTip', 'waistSide', 'waistCenter']) near(d.b.points[p].dist(plain.b.points[p]), 0, 0.01, at(`back ${p}`))
        for (const p of ['armhole', 'armholePitch', 'bust', ...(d.midriff ? ['midriffSide'] : ['bustDartTop', 'bustDartBottom', 'sideHem'])]) near(d.f.points[p].dist(plain.f.points[p]), 0, 0.01, at(`front ${p}`))
        // The armhole runs smoothly through its middle
        for (const { points: q } of [d.b, d.f]) near(Math.abs(((q.armholePitchCp1.angle(q.armholePitch) - q.armholePitch.angle(q.armholePitchCp2) + 540) % 360) - 180), 0, 0.5, at('armhole curve'))
        for (const which of ['back', 'front']) {
          const [now, was] = [d, plain].map((r) => r.store.get(`bodice.${which}`, null))
          if (!now) continue
          near(now.shoulder, was.shoulder, 0.5, at(`${which} shoulder`))
          near(now.neck, was.neck, was.neck * 0.05, at(`${which} neck`)) // bound or faced, not sewn to a piece of a set length
        }
      }
    })
  }
}

test('a design on Bella that offers the figure settings is checked here', () => assert.ok(readdirSync(root).some(offers)))
