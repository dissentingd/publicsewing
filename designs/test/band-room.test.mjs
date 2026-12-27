// The waistband's own depth is left for it above the leg (`bandRoom`, blocks/titan.mjs): its top is at the wearer's
// waist, and its room doesn't jump from one size to the next.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { only } from './only.mjs'

const draft = (Design, measurements, options = {}) => {
  const pattern = new Design({ measurements, options, sa: 10 }).draft()
  const store = checkClean(pattern)
  const { front, back } = store.get('trousers')
  return {
    pattern,
    // How far below the waist the leg starts: what its two crotch seams lack of the body's
    room: (measurements.crossSeam - front.crotch - back.crotch) / 2,
    band: measurements.waistToFloor * pattern.settings[0].options.waistbandHeight,
  }
}

const root = new URL('../', import.meta.url)
const chosen = only(readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root))))
for (const id of chosen) {
  const Design = await loadDesign(id)
  const { bandRoom, continuousBand } = Design.patternConfig.options
  if (!bandRoom?.bool || continuousBand?.bool) continue
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${id}: the leg leaves the band's depth: ${set}`, () => {
      const { room, band } = draft(Design, measurements)
      near(room, band, 3, 'room for the band')
    })
  }
}

const Slacks = chosen.includes('slacks') && (await loadDesign('slacks'))
if (Slacks) for (const [set, measurements] of Object.entries(sets)) {
  test(`slacks: a separate band has its room, a cut-on one stands above the waist: ${set}`, () => {
    const separate = draft(Slacks, measurements, { continuousBand: false })
    near(separate.room, separate.band, 3, 'room for the band')
    const cutOn = draft(Slacks, measurements)
    assert.ok(cutOn.room < cutOn.band, 'the cut-on band rises above the waist')
  })
}

const SuitTrousers = chosen.includes('suit-trousers') && (await loadDesign('suit-trousers'))
if (SuitTrousers) test('the room grows evenly with the leg', () => {
  const m = sets.cisMaleAdult38
  const rooms = [1155, 1160, 1165, 1170, 1175, 1180].map((waistToFloor) => draft(SuitTrousers, { ...m, waistToFloor }).room)
  for (let i = 1; i < rooms.length; i++) assert.ok(Math.abs(rooms[i] - rooms[i - 1]) < 1.5, `a step of ${(rooms[i] - rooms[i - 1]).toFixed(1)} mm`)
})

if (SuitTrousers) test('a deeper band leaves the fly, darts and side zip ending where they did', () => {
  const m = sets.cisMaleAdult38
  const at = (waistbandHeight) => {
    const { points } = draft(SuitTrousers, m, { waistbandHeight }).pattern.parts[0]['trousers.front']
    return { fly: points.flyBottom.y, dart: points.dartTip.y }
  }
  const [low, high] = [at(0.03), at(0.055)]
  near(low.fly, high.fly, 3, 'fly')
  near(low.dart, high.dart, 3, 'dart')
})
