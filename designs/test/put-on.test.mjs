// The wearer can get into it. A garment pulled on over the head needs a neck that passes the head,
// and a woven one must also pass the bust (or the seat, stepped into) where its opening ends.
// FreeSewing's sets, the stout figures and the children's: a child's head is big for the neck.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean } from './coat-checks.mjs'
import variants from '../tools/variants.json' with { type: 'json' }
import { only } from './only.mjs'

const draft = (Design, measurements, options) => {
  const pattern = new Design({ measurements, options, sa: 10 }).draft()
  return { store: checkClean(pattern), parts: pattern.parts[0] }
}

/** Across a closed outline at height y (mm): the sum of the pieces of cloth on that line */
function across(path, y) {
  const xs = path.intersectsY(y).map((p) => p.x).sort((a, b) => a - b)
  const crossings = xs.filter((x, i) => i === 0 || x - xs[i - 1] > 0.01)
  assert.equal(crossings.length, 2, `the outline crosses y=${y.toFixed(0)} twice`)
  return crossings[1] - crossings[0]
}

const TShirt = await loadDesign('t-shirt')
if (only(['t-shirt']).length) for (const [variant, options] of Object.entries({ default: {}, firm: { neckStretch: 0.05 }, soft: { neckStretch: 0.4 } })) {
  for (const [set, measurements] of Object.entries(sets)) {
    test(`t-shirt ${variant} goes over the head: ${set}`, () => {
      const { store } = draft(TShirt, measurements, options)
      const { edge, length } = store.get('rib.neckBand')
      const { head } = measurements
      const stretch = options.neckStretch ?? 0.25
      assert.ok(head / edge - 1 <= stretch + 0.001, `neck edge stretches ${(100 * (head / edge - 1)).toFixed(0)}%`)
      assert.ok(head / length - 1 <= 0.75, `rib band stretches ${(100 * (head / length - 1)).toFixed(0)}%`)
    })
  }
}

// Bella's woven tops: a centre-back zip from the neck; what stays closed below it must pass the body
for (const name of only(['shell-top', 'cowl-top'])) {
  const Design = await loadDesign(name)
  const cases = { ...(variants[name] ?? { default: {} }), short: { hipLength: 0.55 }, 'short zip': { zipLength: 0.4 } }
  for (const [variant, options] of Object.entries(cases)) for (const [set, measurements] of Object.entries(sets)) {
    test(`${name} ${variant} goes on with the zip open: ${set}`, () => {
      const { store, parts } = draft(Design, measurements, options)
      // The cowl top inherits the shell top's body pieces, under either name
      const named = (which) => Object.keys(parts).find((k) => !parts[k].hidden && k.endsWith(`-top.${which}`))
      const back = parts[named('back')]
      const front = parts[named('front')]
      const cut = store.get(['cutlist', named('back'), 'materials', 'fabric'])[0]
      assert.deepEqual([cut.cut, cut.onFold], [2, false], 'the back is cut in two for the zip')
      const { zip } = store.get('bodice.hip.back')
      const { zipEnd, neckCb, waistCenter } = back.points
      assert.ok(zip > 0 && back.snippets.zipEnd, 'the zip has an end notch')
      const neck = 2 * (store.get('bodice.front').neck + store.get('bodice.back').neck)
      assert.ok(neck + 2 * neckCb.dist(zipEnd) >= measurements.head * 1.05, 'over the head')
      // Round the body at the zip's end, less what the darts still take up there
      const dart = (part, y) => {
        const at = part.paths.waistDart?.intersectsY(y).map((p) => p.x) ?? []
        return at.length > 1 ? Math.max(...at) - Math.min(...at) : 0
      }
      const yBack = zipEnd.y
      const yFront = front.points.cfHem.y + (yBack - waistCenter.y)
      const ring = 2 * (across(back.paths.seam, yBack) - dart(back, yBack) + across(front.paths.seam, yFront) - dart(front, yFront))
      const { chest, seat } = measurements
      assert.ok(ring >= Math.min(chest, seat), `${ring.toFixed(0)} mm round where the zip ends, chest ${chest}, seat ${seat}`)
    })
  }
}
