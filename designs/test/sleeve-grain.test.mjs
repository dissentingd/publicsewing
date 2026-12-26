// Every sleeve a design cuts says which way it lies on the cloth: an upright grain line inside the piece, or a
// fold mark carrying one. Drafted at each design's preview size; the smallest sizes are in the yoke checks.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign, measurementSet } from '../tools/render.mjs'

const root = new URL('../', import.meta.url)
for (const design of readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)))) {
  test(`${design}: sleeves have a grain line`, async () => {
    const Design = await loadDesign(design)
    const pattern = new Design({ measurements: measurementSet(Design.designConfig.data?.preview ?? 'cisMaleAdult38'), sa: 10 }).draft()
    for (const [name, part] of Object.entries(pattern.parts[0])) {
      if (part.hidden || !part.paths.seam || !/sleeve$/i.test(name)) continue
      const paths = Object.entries(part.paths)
      if (paths.some(([k]) => /cutonfold/i.test(k))) continue
      const grain = paths.find(([k]) => /grainline/i.test(k))?.[1]
      assert.ok(grain, `${name} has a grain line`)
      const [a, b] = [grain.start(), grain.end()]
      const box = part.paths.seam.bbox()
      assert.ok(a.dist(b) > 20, `${name}: long enough to measure from`)
      for (const p of [a, b]) assert.ok(p.x > box.topLeft.x && p.x < box.bottomRight.x && p.y > box.topLeft.y && p.y < box.bottomRight.y, `${name}: its grain line is on the piece`)
    }
  })
}
