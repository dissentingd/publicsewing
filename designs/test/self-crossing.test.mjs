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
import { crossings } from './outline-checks.mjs'
import { only } from './only.mjs'

const known = {
  pinafore: ['frontYoke'], // at the smallest children's sizes
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('a bow-tie outline is seen to cross itself, a square is not', () => {
  const outline = (pts) => ({ ops: [...pts.map(([x, y], k) => ({ type: k ? 'line' : 'move', to: { x, y } })), { type: 'close' }] })
  assert.equal(crossings(outline([[0, 0], [10, 10], [10, 0], [0, 10]])).length, 1)
  assert.equal(crossings(outline([[0, 0], [10, 0], [10, 10], [0, 10]])).length, 0)
})

for (const name of only(readdirSync(root).filter((d) => existsSync(join(root, d, 'spec.yaml'))))) {
  test(`outlines don't cross: ${name}`, async () => {
    const Design = await loadDesign(name)
    const found = new Set()
    for (const size of ['cisFemaleAdult34', 'cisMaleAdult42', 'stoutMale48', 'usdaGirlC5']) {
      const pattern = new Design({ measurements: measurementSet(size), sa: 10 }).draft()
      for (const p of pieces(pattern)) {
        const at = crossings(pattern.parts[0][p.id].paths.seam)
        if (at.length) found.add(p.name)
        if (!known[name]?.includes(p.name)) assert.equal(at.length, 0, `${size}: ${p.name} crosses itself at ${at.map((q) => q.map(Math.round)).join(' and ')}`)
      }
    }
    for (const k of known[name] ?? []) assert.ok(found.has(k), `${k} no longer crosses itself: take it off the known list`)
  })
}
