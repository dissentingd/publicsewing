// Ease in the lining (`liningEase`, lib/lining-ease.mjs) on the jackets and coats that offer it: every size on one of each
// construction, a spread on the rest. Higher under the arm on the body and the sleeve alike, wider at the sides. Its
// pieces still sew to each other, its sleeve still fits its armhole, and the outer cloth doesn't change.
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
// One of each: side seams, a side body (and one ending at the waist), an under-arm panel (and one ending at the waist),
// a side panel, one-piece sleeves, more gores, a front cut at the waist
const full = ['tailored-jacket', 'suit-jacket', 'surtout', 'fitted-jacket', 'prince-albert-jacket', 'collarless-jacket', 'overcoat', 'corset-coat', 'service-frock']
const spread = ['cisFemaleAdult28', 'cisFemaleAdult36', 'cisFemaleAdult46', 'cisMaleAdult38', 'cisMaleAdult46', 'stoutMale48', 'usdaGirlC5', 'usdaBoyC12']

for (const id of only(designs)) {
  const Design = await loadDesign(id)
  const { options } = Design.patternConfig
  test(`${id}: the lining ease is a setting, on by default`, () => assert.equal(options.liningEase?.pct, 1))
  const draft = (measurements, chosen, sa = 10) => {
    const pattern = new Design({ measurements, sa, options: { lining: true, ...chosen } }).draft()
    return { store: checkClean(pattern), parts: Object.fromEntries(Object.entries(pattern.parts[0]).filter(([, p]) => !p.hidden)) }
  }
  for (const set of full.includes(id) ? Object.keys(sets) : spread) {
    test(`${id}: lining ease at ${set}`, () => {
      const measurements = sets[set]
      for (const sleeveCut of options.sleeveCut?.list ?? [null]) {
        const style = sleeveCut ? { sleeveCut } : {}
        const plain = draft(measurements, { ...style, liningEase: 0 })
        assert.ok(!Object.values(plain.parts).some((p) => p.paths.liningCut), 'no line at 0')
        for (const liningEase of [undefined, 0.02]) {
          const d = draft(measurements, { ...style, ...(liningEase ? { liningEase } : {}) })
          const raise = measurements.chest * (liningEase ?? 0.01)
          const at = (msg) => `${sleeveCut ?? 'its own sleeve'}, ${liningEase ?? 'default'}: ${msg}`
          const L = (k) => d.store.get(`lining.${k}`, null)
          const bare = draft(measurements, { ...style, ...(liningEase ? { liningEase } : {}) }, 0)
          // Every body or sleeve piece cut again from lining carries the line; no outer piece changes
          let lines = 0
          for (const [k, p] of Object.entries(d.parts)) {
            const cuts = d.store.cutlist[k]?.materials ?? {}
            const shared = cuts.lining && cuts.fabric && !/[fF]lap|middleFront|outerMiddle|strap/i.test(k)
            assert.equal(Boolean(p.paths.liningCut), Boolean(shared), at(`${k}: ${shared ? 'a line for the lining' : 'no line'}`))
            if (!/Lining$/.test(k) && p.paths.seam) assert.equal(p.paths.seam.asPathstring(), plain.parts[k].paths.seam.asPathstring(), at(`${k} is the same`))
            if (!shared) continue
            lines++
            // Its edge, without the allowance, against the piece's own (an under-arm panel's front edge slants on a large
            // figure, so there the rise is partly sideways)
            const [a, b] = [bare.parts[k].paths.liningCut.bbox(), bare.parts[k].paths.seam.bbox()]
            assert.ok(a.topLeft.y > b.topLeft.y - raise * 1.3 - 1 && a.bottomRight.x < b.bottomRight.x + raise * 1.05 + 1 && a.topLeft.x > b.topLeft.x - raise * 1.05 - 1, at(`${k}: the line stays close`))
          }
          assert.ok(lines > 0, at('a line somewhere'))
          // Lining to lining
          // Within 1% of a long seam (the side body's leans out a little where its width fades to a waist seam)
          const by = Math.max(liningEase ? 1.3 : 0.8, 0.01 * (L('back')?.seam ?? 0))
          if (L('sideBody')) {
            near(L('back').seam, L('sideBody').backSeam, by, at('back seam'))
            near(L('front').seam, L('sideBody').frontSeam, by, at('front seam'))
          } else if (L('underArm')) {
            near(L('back').seam, L('underArm').back, by, at('back under-arm seam'))
            near(L('front').seam, L('underArm').front, by, at('front under-arm seam'))
          } else if (L('back')) near(L('back').side, L('front').side, by, at('side seams'))
          // The sleeve's cap changes as the armhole does, so its ease is the outer sleeve's
          if (L('topsleeve')) {
            near(L('topsleeve').inner, L('undersleeve').inner, 0.2, at('inner sleeve seams'))
            const e = d.store.get(['sleeve', 'edges'])
            const cap = L('topsleeve').cap + L('undersleeve').cap - e.capFront.length() - e.capBack.length() - e.capUnder.length()
            const arm = ['back', 'front'].reduce((sum, h) => sum + d.store.get(['sleeveArmhole', h]).length(), 0)
            const change = L('sideBody') ? L('back').armhole + L('front').armhole + L('sideBody').armhole - arm : L('change')
            assert.ok(change < -raise * 0.5, at('the armhole is higher'))
            near(cap, change, 0.5, at('the cap changes with the armhole'))
          } else {
            const { cap, was, change } = L('sleeve')
            assert.ok(change < -raise * 0.5, at('the armhole is higher'))
            near(cap - was, change, 0.5, at('the cap changes with the armhole'))
          }
        }
      }
      const unlined = draft(measurements, { lining: false })
      assert.ok(!Object.values(unlined.parts).some((p) => p.paths.liningCut), 'no line when unlined')
    })
  }
}

test('the lining ease is on every lined jacket and coat with set-in sleeves', () => {
  for (const id of [...full, 'womens-peacoat', 'frock-coat', 'ulster', 'smoking-jacket']) assert.ok(designs.includes(id), id)
  for (const id of ['kimono-jacket', 'balmacaan', 'military-tunic', 'winter-coat']) assert.ok(!designs.includes(id), id)
})
