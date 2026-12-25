// Every coat, waistcoat and cape that offers the settings: the seams that join front to back still match, with each of its collars and
// sleeves. A few sizes, the measured front shorter, longer and at the limit, and each setting at its limits; each
// design's own tests cover the rest
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { MEASURED_LIMIT } from '../blocks/fit.mjs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { only } from './only.mjs'

const settings = [{ fitStance: 0.04 }, { fitStance: -0.04 }, { fitBack: 0.05, fitChest: -0.05 }, { fitBack: -0.05, fitChest: 0.05 }]

const root = new URL('../', import.meta.url)
for (const id of only(readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root))))) {
  const Design = await loadDesign(id)
  const offered = Design.patternConfig.options
  if (!offered.fitMeasured?.bool) continue
  const styles = [{}]
  if (offered.collarStyle?.list.includes('shawl')) styles.push({ collarStyle: 'shawl' })
  if (offered.capePieces?.list) styles.push({ capePieces: 'one' })
  if (offered.sleeveStyle?.list.includes('raglan')) styles.push({ sleeveStyle: 'raglan', collarStyle: 'military', buttonTop: -4 })
  test(`${id}: the figure settings keep the seams`, () => {
    assert.ok(Design.patternConfig.optionalMeasurements.includes('hpsToWaistFront'), 'the front measurement is asked for')
    for (const k of ['fitStance', 'fitBack', 'fitChest']) assert.ok(offered[k]?.max > 0, `${k} is offered`)
    const lengths = [[], [1 - MEASURED_LIMIT], [1 + MEASURED_LIMIT]]
    const figures = settings.map((o) => [null, o])
    for (const [set, cases] of [['cisMaleAdult34', lengths], ['cisMaleAdult46', [...lengths, ...figures]], ['cisFemaleAdult36', lengths], ['usdaBoyC12', figures]]) {
      for (const style of styles) for (const [share, figure] of cases) {
        const measurements = share ? { ...sets[set], hpsToWaistFront: sets[set].hpsToWaistBack * share } : sets[set]
        const store = checkClean(new Design({ measurements, sa: 10, options: { ...style, ...figure } }).draft())
        const at = `${set} ${JSON.stringify({ ...style, ...figure, share })}`
        const cape = store.get('cape.seams', null)
        if (cape) {
          // No body: the shoulders sew together, and the length goes on the hem at CF or CB
          near(cape.shoulder[0], cape.shoulder[1], 0.5, `${at}: shoulder seams`)
          near(cape.side[0], cape.side[1], 1, `${at}: side seams`)
          const plain = checkClean(new Design({ measurements, sa: 10, options: { ...style, fitMeasured: false } }).draft()).get('cape.seams')
          const scale = measurements.hpsToWaistBack
          const { fitStance = 0, fitBack = 0, fitChest = 0 } = figure ?? {}
          const measured = measurements.hpsToWaistFront - scale
          near(cape.hemCf - plain.hemCf, measured + scale * (fitChest + Math.max(0, -fitStance)), 2, `${at}: front length`)
          near(cape.hemCb - plain.hemCb, scale * (fitBack + Math.max(0, fitStance)), 2, `${at}: back length`)
          const c = store.get('coat.collar')
          near(c.neck, c.target, 1, `${at}: collar`)
          continue
        }
        near(store.get('coat.front').shoulder, store.get('coat.back').shoulder, 0.5, `${at}: shoulder seams`)
        const [f, b] = ['front', 'back'].map((s) => store.get(`raglan.sleeve.${s}`, null))
        if (f && b) near(f.overarm, b.overarm, store.get(['fit', 'moved'], false) ? 0.5 : f.overarm * 0.01, `${at}: over-arm seam`)
        // A collar cut on the front is as long as the back neck it's sewn to
        const collar = store.get('coat.collar', null)
        if (collar?.shawl) near(collar.neck, store.get('coat.back').neck, 0.5, `${at}: shawl collar`)
        const sleeve = store.get('coat.sleeve', null)
        if (sleeve) near(sleeve.cap, sleeve.armhole, 3, `${at}: sleeve cap`)
      }
    }
  })
}
