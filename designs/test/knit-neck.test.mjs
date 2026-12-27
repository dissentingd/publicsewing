// A knit top on Bibi with a band or collar sewn to its neck needs seam allowance there. Bibi's own neck
// edge is bound, so has none, and a design that leaves out the binding (`neckBinding`, `if: false`) must
// add it (the `neckAllowance` operation, or an open front's own).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { readSpec, loadSpec } from '../lib/load-spec.mjs'
import { sets } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const designs = readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)))
const sa = 10

for (const d of only(designs)) {
  const file = new URL(`${d}/spec.yaml`, root)
  const spec = readSpec(file)
  if (spec.block !== 'bibi' || spec.pieces.neckBinding?.if !== false) continue
  // (a neck cut on yokes is its own test's: the tunic top's)
  if (Object.values(spec.pieces).some((p) => p?.part === 'squareYoke')) continue
  const { Design } = loadSpec(file)
  for (const [v, options] of [['default', {}], ...Object.entries(spec.variants ?? {}).map(([k, x]) => [k, x.options])]) {
    for (const [name, measurements] of Object.entries(sets)) {
      test(`${d} ${v}: allowance at the neck, ${name}`, () => {
        const parts = new Design({ measurements, sa, options }).draft().parts[0]
        for (const [side, edge] of [['back', 'backNeck'], ['front', 'frontNeck']]) {
          const { paths } = Object.values(parts).find((p) => p.name.endsWith(`.${side}`) && !p.hidden && p.paths[edge]) // (named for the design it extends)
          assert.ok(!paths.neckBinding, `${side}: no binding line`)
          // The allowance runs `sa` outside the neck: it passes the point that far out from its middle
          const out = paths[edge].offset(sa).shiftFractionAlong(0.5)
          const off = Math.min(...paths.sa.intersectsX(out.x).map((p) => Math.abs(p.y - out.y)))
          assert.ok(off < 0.5, `${side}: the allowance misses the neck's by ${off.toFixed(1)} mm`)
        }
      })
    }
  }
}
