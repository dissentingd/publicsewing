// Checks for the laced, boned designs on lib/corset.mjs (the bustier, the waist cincher), at the adult sizes: they
// aren't offered to children.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sets, checkClean, near } from './coat-checks.mjs'

const all = JSON.parse(readFileSync(new URL('../tools/variants.json', import.meta.url)))
export const adults = Object.fromEntries(Object.entries(sets).filter(([k]) => !k.startsWith('usda')))

export function testCorset(id, Design, names) {

  for (const [v, options] of Object.entries(all[id])) {
    for (const [name, m] of Object.entries(adults)) {
      test(`${id} (${v}): ${name}`, () => {
        const pattern = new Design({ measurements: m, sa: 10, options }).draft()
        const store = checkClean(pattern)
        const o = pattern.settings[0].options
        const c = store.get('corset')
        const parts = pattern.parts[0]
        const panels = names.map((_, i) => c[`panel${i}`])
        panels.slice(1).forEach((p, i) => near(p.left, panels[i].right, 0.2, `seam ${i + 1}`))
        // Round the body: the panels and the gap between the laced edges make up the waist
        near(2 * panels.reduce((t, p) => t + p.waist, 0) + c.gap, m.waist * (1 - o.waistReduction), 0.5, 'waist')
        // Every panel stays wide enough to sew and to hold a bone, everywhere
        names.forEach((n, i) => {
          const last = names.length - 1
          for (const l of c.levels) {
            const lace = i === (o.lacing === 'front' ? 0 : last) ? c.gap / 2 : 0
            const w = c.share[i] - lace - (i ? c.seams[i - 1].take(l.y) : 0) - (i < last ? c.seams[i].take(l.y) : 0)
            assert.ok(w > 34, `${n} is ${w.toFixed(0)} mm wide at ${l.y.toFixed(0)}`)
          }
          const p = parts[`${id}.${n}`].points
          assert.ok(p.topLeft.y < -10 && p.topRight.y < -10 && p.bottomLeft.y > 10 && p.bottomRight.y > 10, `${n} runs above and below the waist`)
        })
        // Eyelets: matched on the panel and its facing, not too far apart
        const n = c.eyelets
        const laced = parts[`${id}.${o.lacing === 'front' ? 'front' : 'back'}`]
        const eyes = (part) => Object.values(part.snippets).filter((s) => s.def === 'eyelet').length
        assert.equal(eyes(laced), n, 'eyelets on the panel')
        assert.equal(eyes(parts[`${id}.lacingFacing`]), n, 'eyelets on the facing')
        near(c.facingEdge, c.lacedEdge, 0.5, 'facing to the laced edge')
        assert.ok((c.lacedEdge - 30) / (n - 1) < 60, 'eyelets close enough')
        assert.ok(laced.paths.laceBone0 && laced.paths.laceBone1, 'bones either side of the eyelets')
        for (const k of names) assert.ok(store.cutlist[`${id}.${k}`].materials.lining, `${k} has a lining`)
        if (id === 'bustier') {
          const front = parts['bustier.front'].points
          const bust = m.hpsToWaistFront - m.hpsToBust
          assert.ok(-front.topRight.y > bust + 10, 'covers the bust point')
          assert.ok(-parts['bustier.sideFront'].points.topRight.y < m.waistToArmpit - 8, 'clear of the armpit')
          assert.equal(Boolean(parts['bustier.strap'].hidden), !o.straps, 'straps')
        }
      })
    }
  }
}
