// The tiled PDF (A4 and Letter) of every design, read back from the file: it's at 1:1, nothing drawn
// is left off the sheets, each sheet shows its own part of the pattern, and the file is well formed.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadDesign, measurementSet } from '../tools/render.mjs'
import { pieces } from '../lib/export/pieces.mjs'
import { toTiledPdf, papers } from '../lib/export/pdf.mjs'
import { mapData } from '../lib/pattern-map.mjs'
import { only } from './only.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const designs = readdirSync(root).filter((d) => existsSync(join(root, d, 'spec.yaml')))
const MM = 25.4 / 72
const EDGE = 12
const length = (pts) => pts.reduce((sum, p, i) => sum + Math.hypot(p[0] - pts[(i + 1) % pts.length][0], p[1] - pts[(i + 1) % pts.length][1]), 0)

for (const name of only(designs)) {
  test(`tiled PDF ${name}`, async () => {
    const Design = await loadDesign(name)
    for (const [size, paper] of [['cisFemaleAdult34', 'a4'], ['stoutMale48', 'letter'], ['usdaGirlC5', 'letter']]) {
      const tag = `${size} ${paper}`
      const pattern = new Design({ measurements: measurementSet(size), sa: 10, complete: true }).draft()
      const ps = pieces(pattern)
      const map = mapData(Design, pattern)
      const pdf = toTiledPdf(ps, { title: name, size, map, paper })
      assert.ok(!/NaN|undefined|Infinity/.test(pdf), `${tag}: no NaN`)

      const xref = Number(/startxref\n(\d+)/.exec(pdf)[1])
      assert.ok(pdf.startsWith('xref', xref), `${tag}: startxref`)
      ;[...pdf.slice(xref).matchAll(/^(\d{10}) 00000 n $/gm)].forEach((m, i) => assert.ok(pdf.startsWith(`${i + 1} 0 obj`, Number(m[1])), `${tag}: object ${i + 1} offset`))
      for (const m of pdf.matchAll(/\/Length (\d+) >>\nstream\n/g)) assert.ok(pdf.startsWith('\nendstream', m.index + m[0].length + Number(m[1])), `${tag}: stream length`)

      const { w, h } = papers[paper]
      const [tw, th] = [w - 2 * EDGE, h - 2 * EDGE]
      const boxes = [...pdf.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)]
      assert.equal(boxes.length, Number(/\/Count (\d+)/.exec(pdf)[1]), `${tag}: page count`)
      for (const b of boxes) assert.ok(Math.abs(b[1] * MM - w) < 0.01 && Math.abs(b[2] * MM - h) < 0.01, `${tag}: paper size`)

      // The whole pattern, in mm from its top left
      const form = /\/BBox \[0 0 ([\d.]+) ([\d.]+)\][^\n]*\nstream\n([\s\S]*?)\nendstream/.exec(pdf)
      const H = form[2] * MM
      const runs = form[3].split('\n').filter((l) => / m .* l( h)? S$/.test(l)).map((l) => [...l.matchAll(/(-?[\d.]+) (-?[\d.]+) [ml]/g)].map((m) => [m[1] * MM, H - m[2] * MM]))
      for (const p of ps) {
        const want = length(p.cut ?? p.seam)
        assert.ok(runs.some((r) => Math.abs(length(r) - want) < Math.max(0.5, want * 0.0005)), `${tag}: ${p.name} is at 1:1`)
      }

      // Every sheet is moved to the place its label gives, and between them they hold every point
      const sheets = new Set()
      for (const m of pdf.matchAll(/1 0 0 1 (-?[\d.]+) (-?[\d.]+) cm \/S Do Q[\s\S]*?row (\d+), column (\d+)/g)) {
        const [r, c] = [m[3] - 1, m[4] - 1]
        assert.ok(Math.abs(m[1] * MM - (EDGE - c * tw)) < 0.01, `${tag}: column ${c + 1} offset`)
        assert.ok(Math.abs(m[2] * MM - (EDGE + (r + 1) * th - H)) < 0.01, `${tag}: row ${r + 1} offset`)
        sheets.add(`${r},${c}`)
      }
      assert.ok(sheets.size > 0, `${tag}: sheets`)
      for (const run of runs) for (const [x, y] of run) {
        assert.ok(x >= 0 && y >= 0, `${tag}: drawn off the table`)
        // A point on a frame may belong to either side
        const near = [-0.02, 0.02].flatMap((d) => [-0.02, 0.02].map((g) => `${Math.floor((y + d) / th)},${Math.floor((x + g) / tw)}`))
        assert.ok(near.some((s) => sheets.has(s)), `${tag}: ${x.toFixed(0)},${y.toFixed(0)} is on no sheet`)
      }
      if (map) assert.ok(pdf.includes('Seam and stitch key'), `${tag}: key`)
    }
  })
}
