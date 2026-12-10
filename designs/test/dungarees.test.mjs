import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Dungarees } from '../dungarees/src/index.mjs'
import { sets, checkClean } from './coat-checks.mjs'

for (const [name, measurements] of Object.entries(sets)) {
  test(`dungarees: ${name}`, () => {
    const pattern = new Dungarees({ measurements, sa: 10 }).draft()
    const store = checkClean(pattern)
    const back = pattern.parts[0]['trousers.back']
    const front = pattern.parts[0]['trousers.front']
    const bib = pattern.parts[0]['dungarees.bib']
    const strap = pattern.parts[0]['dungarees.strap']
    assert.ok(back.points.dungareeTopIn.y < back.points.wIn.y, 'back is integral and raised')
    assert.ok(front.paths.fly, 'front fly is drafted')
    assert.ok(bib.paths.seam && strap.paths.seam, 'bib and braces are cut')
    assert.ok(store.get('dungarees.back').height > 0)
  })
}
