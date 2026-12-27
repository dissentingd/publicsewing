// Room for a large thigh (`fitThigh`, lib/trousers.mjs) on every pair of trousers that offers it: only what's missing
// is added, the seams still match, and a leg that stays tight raises a note
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const flagged = (store) => Boolean(store.plugins?.['plugin-annotations']?.flags?.warn?.thighTight)

for (const id of only(readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root))))) {
  const Design = await loadDesign(id)
  const { fitThigh, thighEase, shortsInseam } = Design.patternConfig.options
  if (!fitThigh?.menu) continue
  const least = thighEase.pct / 100
  const draft = (measurements, options = {}) => {
    const pattern = new Design({ measurements, options, sa: 10 }).draft()
    const store = checkClean(pattern)
    const legs = Object.values(pattern.parts[0]).filter((p) => !p.hidden && p.points.fork && p.points.hemIn && p.paths.seam)
    assert.equal(legs.length, 2, 'a front and a back leg')
    // Round the thigh, level with the crotch point, on the drawn pieces
    const round = legs.reduce((sum, { points, paths }) => {
      const xs = paths.seam.intersectsY(points.fork.y + 0.5).map((p) => p.x)
      return sum + Math.max(...xs) - Math.min(...xs)
    }, 0)
    return { store, legs: legs.map((l) => l.points), round, ...store.get('trousers') }
  }

  for (const [set, base] of Object.entries(sets)) {
    test(`${id}: room for the thigh: ${set}`, () => {
      const plain = draft(base)
      assert.equal(plain.thigh.added, 0, 'off, nothing is added')
      assert.ok(!flagged(plain.store), 'no note on our own sizes')
      for (const larger of [1, 1.1, 1.2, 1.35]) {
        const measurements = { ...base, upperLeg: base.upperLeg * larger }
        const { upperLeg } = measurements
        const off = draft(measurements)
        const on = draft(measurements, { fitThigh: true })
        near(off.round, plain.round, 0.01, 'off, the thigh changes nothing')
        const { room, added } = on.thigh
        near(on.round - upperLeg, room, 3, 'the room is as stored')
        near(on.round - off.round, added, 1.5, 'as much is added as said')
        if (off.thigh.room >= upperLeg * least) assert.equal(added, 0, 'enough room already')
        else assert.ok(room >= upperLeg * least - 0.01 || Math.abs(added - upperLeg * 0.1) < 0.01, 'the least room, or all it can add')
        for (const d of [off, on]) assert.equal(flagged(d.store), d.thigh.room < upperLeg * 0.05, 'a note when tight')
        near(on.front.inseam, on.back.inseam, 1.5, 'inseams')
        near(on.front.outseam, on.back.outseam, 0.5, 'outseams')
        near(on.front.waist + on.back.waist, off.front.waist + off.back.waist, 1, 'waist')
        on.legs.forEach((p, i) => {
          // (shorts are cut off above the knee, where the leg may be wider)
          for (const k of shortsInseam ? ['kneeIn', 'kneeOut'] : ['kneeIn', 'kneeOut', 'hemIn', 'hemOut']) near(p[k].dist(off.legs[i][k]), 0, 0.01, `${k} stays`)
        })
        const grown = on.front.crotch + on.back.crotch - off.front.crotch - off.back.crotch
        assert.ok(grown <= upperLeg * 0.045, `the seat seam grows by ${grown.toFixed(1)}`)
      }
    })
  }

  test(`${id}: without a thigh measurement nothing changes`, () => {
    const { upperLeg, ...rest } = sets.cisMaleAdult38
    const without = draft(rest, { fitThigh: true })
    assert.ok(upperLeg > 0 && !flagged(without.store))
    near(without.round, draft(sets.cisMaleAdult38).round, 0.01, 'the leg')
  })

  test(`${id}: leg stance and a large thigh together`, () => {
    const measurements = { ...sets.cisMaleAdult46, upperLeg: sets.cisMaleAdult46.upperLeg * 1.2 }
    for (const legStance of Design.patternConfig.options.legStance?.menu ? [-0.03, 0.03] : [0]) {
      const { front, back } = draft(measurements, { fitThigh: true, legStance })
      near(front.inseam, back.inseam, 1.5, 'inseams')
      near(front.outseam, back.outseam, 0.5, 'outseams')
    }
  })
}
