// The waistband's own depth is left for it above the leg (`bandRoom`, blocks/titan.mjs): its top is at the wearer's
// waist, and its room doesn't jump from one size to the next.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Trousers as SuitTrousers } from '../suit-trousers/src/index.mjs'
import { WorkPants } from '../work-pants/src/index.mjs'
import { FieldTrousers } from '../field-trousers/src/index.mjs'
import { WomensTrousers } from '../womens-trousers/src/index.mjs'
import { Breeches } from '../breeches/src/index.mjs'
import { Jodhpurs } from '../jodhpurs/src/index.mjs'
import { KneePants } from '../knee-pants/src/index.mjs'
import { Shorts } from '../shorts/src/index.mjs'
import { Slacks } from '../slacks/src/index.mjs'
import { SailorPants } from '../sailor-pants/src/index.mjs'
import { Jeans } from '../jeans/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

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

const banded = { SuitTrousers, WorkPants, FieldTrousers, WomensTrousers, Breeches, Jodhpurs, KneePants, Shorts, SailorPants }
for (const [name, Design] of Object.entries(banded)) for (const [set, measurements] of Object.entries(sets)) {
  test(`${name} leave the band's depth: ${set}`, () => {
    const { room, band } = draft(Design, measurements)
    near(room, band, 3, 'room for the band')
  })
}

for (const [set, measurements] of Object.entries(sets)) {
  test(`slacks: a separate band has its room, a cut-on one stands above the waist: ${set}`, () => {
    const separate = draft(Slacks, measurements, { continuousBand: false })
    near(separate.room, separate.band, 3, 'room for the band')
    const cutOn = draft(Slacks, measurements)
    assert.ok(cutOn.room < cutOn.band, 'the cut-on band rises above the waist')
  })
}

test('the room grows evenly with the leg', () => {
  const m = sets.cisMaleAdult38
  const rooms = [1155, 1160, 1165, 1170, 1175, 1180].map((waistToFloor) => draft(SuitTrousers, { ...m, waistToFloor }).room)
  for (let i = 1; i < rooms.length; i++) assert.ok(Math.abs(rooms[i] - rooms[i - 1]) < 1.5, `a step of ${(rooms[i] - rooms[i - 1]).toFixed(1)} mm`)
})

test('a deeper band leaves the fly, darts and side zip ending where they did', () => {
  const m = sets.cisMaleAdult38
  const at = (waistbandHeight) => {
    const { points } = draft(SuitTrousers, m, { waistbandHeight }).pattern.parts[0]['trousers.front']
    return { fly: points.flyBottom.y, dart: points.dartTip.y }
  }
  const [low, high] = [at(0.03), at(0.055)]
  near(low.fly, high.fly, 3, 'fly')
  near(low.dart, high.dart, 3, 'dart')
})

test("jeans: the band is cut from the leg's own top, which Titan places", () => {
  const { pattern } = draft(Jeans, sets.cisMaleAdult38)
  assert.equal(pattern.settings[0].options.bandRoom, false)
})
