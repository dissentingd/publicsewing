// Every sleeve a design cuts can be cut from what is printed: it says which way it lies on the cloth, its title
// is on it, and its cutting line goes all the way round, but not along a fold. Drafted at each design's preview
// size, as designed and in each variant.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign, measurementSet } from '../tools/render.mjs'
import { readSpec } from '../lib/load-spec.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const designs = readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)))
const within = (box, p) => p.x > box.topLeft.x && p.x < box.bottomRight.x && p.y > box.topLeft.y && p.y < box.bottomRight.y

for (const design of only(designs)) {
  test(`${design}: sleeves can be cut as printed`, async () => {
    const Design = await loadDesign(design)
    const variants = readSpec(new URL(`${design}/spec.yaml`, root)).variants ?? {}
    for (const [variant, options] of [['', {}], ...Object.entries(variants).map(([k, v]) => [`${k}: `, v.options])]) {
      const pattern = new Design({ measurements: measurementSet(Design.designConfig.data?.preview ?? 'cisMaleAdult38'), options, sa: 10 }).draft()
      for (const [id, part] of Object.entries(pattern.parts[0])) {
        if (part.hidden || !part.paths.seam || !/sleeve$/i.test(id)) continue
        const name = variant + id
        const { seam, sa } = part.paths
        const box = seam.bbox()
        const number = Object.entries(part.points).find(([k]) => /title.*_nr$/i.test(k))?.[1]
        assert.ok(number && within(box, number), `${name}: its title is on the piece`)

        const paths = Object.entries(part.paths)
        const fold = paths.some(([k]) => /cutonfold/i.test(k))
        if (!fold) {
          const grain = paths.find(([k]) => /grainline/i.test(k))?.[1]
          assert.ok(grain, `${name}: it has a grain line`)
          assert.ok(grain.length() > 20, `${name}: its grain line is long enough to measure from`)
          for (const p of [grain.start(), grain.end()]) assert.ok(within(box, p), `${name}: its grain line is on the piece`)
        }
        if (!sa) continue
        const closed = sa.ops.at(-1).type === 'close' || sa.start().dist(sa.end()) < 1
        assert.ok(closed || fold, `${name}: its cutting line closes (${sa.start().dist(sa.end()).toFixed(0)} mm open)`)
        // Cut on the fold, one side of the piece is the fold itself: no allowance there
        const materials = pattern.setStores[0].get(['cutlist', id], {}).materials ?? {}
        if (Object.values(materials).flat().some((cut) => cut.onFold)) {
          const out = sa.bbox()
          const past = [box.topLeft.x - out.topLeft.x, out.bottomRight.x - box.bottomRight.x, box.topLeft.y - out.topLeft.y, out.bottomRight.y - box.bottomRight.y]
          assert.ok(past.some((mm) => mm < 1), `${name}: no allowance along its fold`)
        }
        // A wrist opening is for a cuff: a seam's allowance there, not a turned hem's
        if (part.paths.slit) assert.ok(sa.bbox().bottomRight.y - box.bottomRight.y < 11, `${name}: a plain allowance where its cuff is sewn`)
      }
    }
  })
}
