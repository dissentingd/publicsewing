// A piece cut on the fold has no seam allowance along its fold: the cut line meets the fold and
// runs along it, rather than 10 mm beyond it (which cuts the piece twice an allowance too wide
// once it is opened out). Checked on every design's pieces at four sizes, by the exported pieces
// (lib/export/pieces.mjs): their cut line, the fold the cutlist records, and the seam allowance.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadDesign, measurementSet } from '../tools/render.mjs'
import { pieces } from '../lib/export/pieces.mjs'
import { readSpec } from '../lib/load-spec.mjs'
import { only } from './only.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const designs = readdirSync(root).filter((d) => existsSync(join(root, d, 'spec.yaml')))
const sizes = ['cisFemaleAdult34', 'cisMaleAdult42', 'stoutMale48', 'usdaGirlC5']
const SA = 10

const mid = (q, r) => [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]
/** How far a point is from a closed outline, mm */
const toLine = (t, line) =>
  Math.min(
    ...line.map((q, k) => {
      const r = line[(k + 1) % line.length]
      const [dx, dy] = [r[0] - q[0], r[1] - q[1]]
      const s = Math.max(0, Math.min(1, ((t[0] - q[0]) * dx + (t[1] - q[1]) * dy) / (dx * dx + dy * dy || 1)))
      return Math.hypot(t[0] - q[0] - dx * s, t[1] - q[1] - dy * s)
    }),
  )

for (const name of only(designs)) {
  test(`no seam allowance along a fold: ${name}`, async () => {
    const Design = await loadDesign(name)
    for (const size of sizes) {
      const ps = pieces(new Design({ measurements: measurementSet(size), sa: SA }).draft())
      for (const p of ps) {
        if (!p.onFold || !p.cut) continue
        // The fold is one of the piece's own edges: the cut line runs along that edge, with no allowance
        const edges = p.seam.map((q, k) => [q, p.seam[(k + 1) % p.seam.length]]).filter(([q, r]) => Math.hypot(q[0] - r[0], q[1] - r[1]) > 15)
        assert.ok(edges.some(([q, r]) => [q, mid(q, r), r].every((t) => toLine(t, p.cut) < 1)), `${size} ${p.name}: cut on the fold, but with allowance on every side`)
        if (!p.fold) continue
        const [a, b] = p.fold
        if (Math.abs(a[0] - b[0]) > 0.01) continue // the rest is for an upright fold
        const x = a[0]
        // The piece lies on one side of the fold; no stretch of the cut line may run along it
        // more than 2 mm beyond (a sloped hem or neckline's allowance meets it at a point)
        const side = Math.sign(p.seam.reduce((s, q) => s + q[0], 0) / p.seam.length - x) || 1
        const past = (q) => (x - q[0]) * side > 2
        let along = 0
        let at = null
        p.cut.forEach((q, k) => {
          const r = p.cut[(k + 1) % p.cut.length]
          if (past(q) && past(r) && Math.abs(q[0] - r[0]) < 0.5) {
            along += Math.abs(r[1] - q[1])
            at ??= q
          }
        })
        assert.ok(along < 1, `${size} ${p.name}: ${along.toFixed(0)} mm of cut line runs ${at ? ((x - at[0]) * side).toFixed(1) : 0} mm beyond the fold`)
      }
    }
  })
}

// A piece cut on the fold says which edge that is, and a piece cut flat has no fold mark: as designed, in each
// variant, and at a small child's and a stout man's size
for (const name of only(designs)) {
  test(`the fold is marked where a piece has one: ${name}`, async () => {
    const Design = await loadDesign(name)
    const variants = readSpec(join(root, name, 'spec.yaml')).variants ?? {}
    const wrong = []
    for (const [label, options, size] of [['', {}], ...Object.entries(variants).map(([k, v]) => [`${k}: `, v.options]), ['usdaGirlC4: ', {}, 'usdaGirlC4'], ['stoutMale48: ', {}, 'stoutMale48']]) {
      const pattern = new Design({ measurements: measurementSet(size ?? Design.designConfig.data?.preview ?? 'cisFemaleAdult34'), options, sa: SA }).draft()
      const cutlist = pattern.setStores[0].get('cutlist') ?? {}
      for (const [id, part] of Object.entries(pattern.parts[0])) {
        if (part.hidden || !part.paths.seam || !cutlist[id]?.materials) continue
        const mark = Object.entries(part.paths).find(([k, p]) => k.includes('cutonfold') && !p.hidden)?.[1]
        const onFold = Object.values(cutlist[id].materials).flat().some((c) => c.onFold)
        if (onFold !== Boolean(mark)) wrong.push(`${label}${id} is cut ${onFold ? 'on the fold, with no mark' : 'flat, with a fold mark'}`)
        if (!onFold || !mark) continue
        // On the piece's own edge, its bracket within the piece's box or just outside it
        const seam = pieces(pattern).find((p) => p.id === id)?.seam
        const [a, b] = cutlist[id].cutOnFold
        const m = mid([a.x, a.y], [b.x, b.y])
        if (seam && toLine(m, seam) > 1) wrong.push(`${label}${id}'s fold is ${toLine(m, seam).toFixed(0)} mm off its edge`)
      }
    }
    assert.deepEqual(wrong, [])
  })
}
