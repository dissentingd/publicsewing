// On a front that laps, the other front covers the lap past the centre: a pocket sewn to both
// fronts has to start clear of it, or the front edge lies over the one underneath. A single pocket
// is sewn to the front that lies on top, so it isn't checked.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadSpec, readSpec } from '../lib/load-spec.mjs'
import { sets } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const clearance = 0.01 // x chest

for (const d of only(readdirSync(root).filter((n) => existsSync(new URL(`${n}/spec.yaml`, root))))) {
  test(`${d}: pockets clear of the lap`, () => {
    const file = fileURLToPath(new URL(`${d}/spec.yaml`, root))
    const { Design } = loadSpec(file)
    const spec = readSpec(file)
    const drafts = { default: {}, ...Object.fromEntries(Object.entries(spec.variants ?? {}).map(([k, v]) => [k, v.options ?? {}])) }
    for (const [variant, options] of Object.entries(drafts)) {
      for (const size of ['cisFemaleAdult34', 'cisMaleAdult38', 'stoutMale48', 'usdaGirlC5']) {
        const pattern = new Design({ measurements: sets[size], options, sa: 10 }).draft()
        const store = pattern.setStores[0]
        const jacket = store.get('jacket.front', null)
        const lap = jacket ? jacket.cfx + jacket.lap : store.get('coat.frontEdge', null)?.ext
        const suit = store.get('suit.pieces', null)
        if (suit?.pockets.breast) {
          const room = suit.pockets.breast.x - suit.band.ext
          assert.ok(room >= sets[size].chest * clearance, `${variant}, ${size}: the breast pocket starts ${room.toFixed(0)} mm past the other front's edge`)
        }
        if (lap === undefined) continue
        const drawn = Object.values(pattern.parts[0]).filter((p) => !p.hidden)
        const placed = { ...store.get('coat.pockets', null), ...store.get('jacket.pockets', null) }
        for (const [key, q] of Object.entries(placed)) {
          const piece = Object.entries(spec.pieces).find(([, p]) => ['pocket', 'flap', 'setInPocket'].includes(p?.part) && p.key === key && p.cut !== 1)
          if (!piece || !drawn.some((p) => p.paths[`${key}Pocket`] || p.paths[`${key}Mouth`])) continue
          const room = q.cf === undefined ? q.x - lap : q.cf - jacket.lap
          assert.ok(room >= sets[size].chest * clearance, `${variant}, ${size}: the ${key} pocket starts ${room.toFixed(0)} mm past the other front's edge`)
        }
      }
    }
  })
}
