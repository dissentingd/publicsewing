// No piece's outline crosses itself: where it does, the same cloth is needed twice and the piece
// can't be cut, though its seams may still be the right lengths. Known faults are listed, and the
// test says so when one is fixed, so that the list stays true.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadDesign, measurementSet } from '../tools/render.mjs'
import { pieces } from '../lib/export/pieces.mjs'

const known = {
  'skirt-coat': ['frontSkirt'], // the hip dart is opened by turning the side over the front
  pinafore: ['frontYoke'], // at the smallest children's sizes
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

/** Where a closed outline crosses itself */
export function crossings(pts) {
  const out = []
  const n = pts.length
  for (let i = 0; i < n; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue
      const [a, b, c, d] = [pts[i], pts[i + 1], pts[j], pts[(j + 1) % n]]
      if (side(a, b, c) * side(a, b, d) < -1e-3 && side(c, d, a) * side(c, d, b) < -1e-3) out.push(a.map(Math.round))
    }
  return out
}

test('a bow-tie outline is seen to cross itself, a square is not', () => {
  assert.equal(crossings([[0, 0], [10, 10], [10, 0], [0, 10]]).length, 1)
  assert.equal(crossings([[0, 0], [10, 0], [10, 10], [0, 10]]).length, 0)
})

for (const name of readdirSync(root).filter((d) => existsSync(join(root, d, 'spec.yaml')))) {
  test(`outlines don't cross: ${name}`, async () => {
    const Design = await loadDesign(name)
    const found = new Set()
    for (const size of ['cisFemaleAdult34', 'cisMaleAdult42', 'stoutMale48', 'usdaGirlC5'])
      for (const p of pieces(new Design({ measurements: measurementSet(size), sa: 10 }).draft())) {
        const at = crossings(p.seam)
        if (at.length) found.add(p.name)
        if (!known[name]?.includes(p.name)) assert.equal(at.length, 0, `${size}: ${p.name} crosses itself at ${at.join(' and ')}`)
      }
    for (const k of known[name] ?? []) assert.ok(found.has(k), `${k} no longer crosses itself: take it off the known list`)
  })
}
