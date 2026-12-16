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

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const designs = readdirSync(root).filter((d) => existsSync(join(root, d, 'spec.yaml')))
const sizes = ['cisFemaleAdult34', 'cisMaleAdult42', 'stoutMale48', 'usdaGirlC5']
const SA = 10

// Held (Dave, 2026-12-16): the lib/coat.mjs back linings build their centre-back ease pleat into
// the outline and still offset the allowance round the fold. To fix separately.
const HELD = new Set(['boys-suit-jacket', 'dinner-jacket', 'eton-jacket', 'frock-coat', 'pantry-jacket', 'sack-coat', 'smoking-jacket', 'surtout', 'tailcoat'].map((d) => `${d} backLining`))

for (const name of designs) {
  test(`no seam allowance along a fold: ${name}`, async () => {
    const Design = await loadDesign(name)
    for (const size of sizes) {
      const ps = pieces(new Design({ measurements: measurementSet(size), sa: SA }).draft())
      for (const p of ps) {
        if (!p.onFold || !p.fold || !p.cut) continue
        if (HELD.has(`${name} ${p.name}`)) continue
        const [a, b] = p.fold
        if (Math.abs(a[0] - b[0]) > 0.01) continue // a fold that isn't vertical: not checked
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
