// Every pair of trousers that offers a leg stance: the hem moves on both legs alike, the seams keep their
// lengths, and nothing above the fork changes. A few sizes; suit-trousers.test.mjs goes over them all
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
for (const id of only(readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root))))) {
  const Design = await loadDesign(id)
  if (!Design.patternConfig.options.legStance?.menu) continue // held at 0, it's off the menu
  test(`${id}: the leg stance keeps the seams`, () => {
    for (const name of ['cisMaleAdult34', 'cisFemaleAdult36', 'stoutMale48', 'usdaBoyC4', 'usdaGirlC12']) {
      const measurements = sets[name]
      const draft = (legStance) => {
        const pattern = new Design({ measurements, sa: 10, options: { legStance } }).draft()
        const store = checkClean(pattern)
        const legs = Object.values(pattern.parts[0]).filter((p) => !p.hidden && p.points.fork && p.points.hemIn && p.paths.seam)
        assert.equal(legs.length, 2, 'a front and a back leg')
        return { legs: legs.map((p) => p.points), front: store.get('trousers.front'), back: store.get('trousers.back') }
      }
      const plain = draft(0)
      for (const legStance of [-0.03, 0.03]) {
        const d = draft(legStance)
        const at = (msg) => `${name} at ${legStance}: ${msg}`
        for (const side of ['front', 'back'])
          for (const seam of ['outseam', 'inseam', 'crotch', 'waist']) near(d[side][seam], plain[side][seam], 0.1, at(`${side} ${seam}`))
        d.legs.forEach((p, i) => {
          const was = plain.legs[i]
          const out = Math.sign(was.kneeOut.x - was.kneeIn.x)
          const centre = (q) => (q.hemIn.x + q.hemOut.x) / 2
          // In full at the floor; a hem that ends above it moves a little less
          const full = out * legStance * measurements.waistToFloor
          near(centre(p) - centre(was), full, Math.abs(full) * 0.25, at('hem'))
          near(p.kneeIn.dist(p.kneeOut), was.kneeIn.dist(was.kneeOut), 0.01, at('knee width'))
          for (const k of ['fork', 'wIn', 'wOut', 'seatOut']) near(p[k].dist(was[k]), 0, 0.05, at(`${k} stays`))
        })
      }
    }
  })
}

// The tailored leg is drawn with Titan's fitted knee; without it Titan matches the two inseams along another shape
for (const id of only(readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root))))) {
  const Design = await loadDesign(id)
  const { fitKnee } = Design.patternConfig.options
  if (!fitKnee) continue
  const store = new Design({ measurements: sets.cisMaleAdult38, sa: 10 }).draft().setStores[0]
  if (!store.get('trousers.outline.front', null) && !store.get('trousers.front', null)?.crotch) continue // a gathered leg
  test(`${id}: the fitted knee stays on, and the inseams match`, () => {
    assert.deepEqual([fitKnee.bool, fitKnee.menu], [true, false])
    const { front, back } = store.get('trousers')
    near(front.inseam, back.inseam, 1.5, 'inseams')
  })
}
