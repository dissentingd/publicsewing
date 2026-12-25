// The cutting line printed on every piece ("Cut 2 mirrored from fabric") says what the cut list says:
// how many, from what, on the fold or not; and so do the lines on the SVG and PDF downloads. Each design at its defaults and with each variant's options.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { readSpec } from '../lib/load-spec.mjs'
import { designFromSpec } from '../lib/spec.mjs'
import { cutLabel, cutText } from '../lib/cut-label.mjs'
import { pieces } from '../lib/export/pieces.mjs'
import { sets } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
for (const d of only(readdirSync(root))) {
  if (!existsSync(new URL(`${d}/spec.yaml`, root))) continue
  test(`${d}: printed cutting lines match the cut list`, () => {
    const spec = readSpec(new URL(`${d}/spec.yaml`, root))
    const { Design } = designFromSpec(spec)
    for (const [variant, options] of [['default', {}], ...Object.entries(spec.variants ?? {}).map(([k, v]) => [k, v.options])]) {
      const pattern = new Design({ measurements: sets.cisMaleAdult38, sa: 10, complete: true, options }).draft()
      for (const [name, part] of Object.entries(pattern.parts[0])) {
        const label = cutLabel(part)
        if (part.hidden || !label) continue
        const want = cutText(pattern.setStores[0].cutlist?.[name]?.materials)
        assert.ok(want.length, `${variant}: ${name} has a title but no cut set`)
        assert.deepEqual(label, want, `${variant}: ${name}`)
        const cuts = Object.entries(pattern.setStores[0].cutlist[name].materials).flatMap(([m, l]) => l.map((c) => `${m} ${c.onFold}`))
        assert.equal(new Set(cuts).size, cuts.length, `${variant}: ${name} lists a cut twice`)
        assert.ok(!(cuts.length > 1 && cuts.some((c) => c.startsWith('ribbing'))), `${variant}: ${name} is cut from rib and from cloth`)
      }
      for (const p of pieces(pattern)) {
        const cuts = Object.entries(pattern.setStores[0].cutlist?.[p.id]?.materials ?? {})
        for (const [material, list] of cuts)
          assert.equal(p.cutLines.filter((l) => l.split(/^cut \d+ |, on/)[1] === material).reduce((n, l) => n + parseInt(l.slice(4)), 0), list.reduce((n, c) => n + c.cut, 0), `${variant}: ${p.id}, ${material} on the downloads`)
        // A piece drawn as half, with a fold line, is never labelled as a whole one, nor the other way
        if (cuts.length) assert.equal(p.cutLines[0].endsWith('on the fold'), p.onFold, `${variant}: ${p.id}, fold on the downloads`)
      }
    }
  })
}
