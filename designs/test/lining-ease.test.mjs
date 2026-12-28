// Ease in the lining (`liningEase`, lib/lining-ease.mjs) on the jackets that offer it, at every size: higher under the
// arm on the body and the sleeve alike, wider at the sides. Its pieces still sew to each other, its sleeve still fits
// its armhole, and the outer cloth doesn't change.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { readSpec } from '../lib/load-spec.mjs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const offers = (d) => existsSync(new URL(`${d}/spec.yaml`, root)) && Boolean(readSpec(new URL(`${d}/spec.yaml`, root)).options?.liningEase?.menu)
const designs = readdirSync(root).filter(offers)

for (const id of only(designs)) {
  const Design = await loadDesign(id)
  test(`${id}: the lining ease is a setting, on by default`, () => assert.equal(Design.patternConfig.options.liningEase?.pct, 1))
  const draft = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options }).draft()
    return { store: checkClean(pattern), parts: Object.entries(pattern.parts[0]).filter(([, p]) => !p.hidden) }
  }
  const piece = (d, name) => d.parts.find(([k]) => k.endsWith(`.${name}`))[1]
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${id}: lining ease at ${set}`, () => {
      for (const sleeveCut of ['simple', 'tailored']) {
        const plain = draft(measurements, { sleeveCut, liningEase: 0 })
        assert.ok(!plain.parts.some(([, p]) => p.paths.liningCut), 'no line at 0')
        for (const liningEase of [undefined, 0.02]) {
          const d = draft(measurements, { sleeveCut, ...(liningEase ? { liningEase } : {}) })
          const raise = measurements.chest * (liningEase ?? 0.01)
          const at = (msg) => `${sleeveCut}, ${liningEase ?? 'default'}: ${msg}`
          const L = (k) => d.store.get(`lining.${k}`)
          // The shared pieces carry the line; none of their outlines, nor any other outer piece, changes
          const shared = id === 'suit-jacket' ? ['sideBody', 'topsleeve', 'undersleeve'] : ['sideBack', 'sideFront', 'topsleeve', 'undersleeve']
          for (const name of shared) {
            const [now, was] = [piece(d, name), piece(plain, name)]
            assert.ok(now.paths.liningCut, at(`${name} has the lining's line`))
            const [a, b] = [now.paths.liningCut.bbox(), was.paths.sa.bbox()]
            assert.ok(a.topLeft.y > b.topLeft.y - raise - 1 && a.bottomRight.x < b.bottomRight.x + raise * 0.3 + 1 && a.topLeft.x > b.topLeft.x - raise * 0.3 - 1, at(`${name}'s line stays close to it`))
          }
          for (const [k, p] of d.parts) if (p.paths.seam && !/Lining$/.test(k)) assert.equal(p.paths.seam.asPathstring(), plain.parts.find(([n]) => n === k)[1].paths.seam.asPathstring(), at(`${k} is the same`))
          // Lining to lining
          if (id === 'suit-jacket') {
            near(L('back').seam, L('sideBody').backSeam, 0.5, at('back seam'))
            near(L('front').seam, L('sideBody').frontSeam, 0.5, at('front seam'))
          } else near(L('back').side, L('front').side, liningEase ? 1.2 : 0.7, at('side seams'))
          near(L('topsleeve').inner, L('undersleeve').inner, 0.2, at('inner sleeve seams'))
          // The cap's ease in the armhole, as the outer sleeve's within 0.8% of the armhole, and never short
          const shell = d.store.get(['sleeve', 'edges'])
          const armhole = ['back', 'front'].reduce((s, h) => s + d.store.get(['sleeveArmhole', h]).length(), 0)
          const cap = shell.capFront.length() + shell.capBack.length() + shell.capUnder.length()
          const lined = L('back').armhole + L('front').armhole + (id === 'suit-jacket' ? L('sideBody').armhole : 0)
          assert.ok(lined < armhole - raise, at('the armhole is higher'))
          near(L('topsleeve').cap + L('undersleeve').cap - lined, cap - armhole, armhole * 0.008, at('ease in the cap'))
          assert.ok(L('topsleeve').cap + L('undersleeve').cap > lined - 2, at('the cap is not short'))
        }
      }
      const unlined = draft(measurements, { lining: false })
      assert.ok(!unlined.parts.some(([, p]) => p.paths.liningCut), 'no line when unlined')
    })
  }
}

test('the lining ease is on the tailored and suit jackets', () => assert.deepEqual(designs, ['suit-jacket', 'tailored-jacket']))
