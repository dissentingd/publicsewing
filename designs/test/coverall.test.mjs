import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Coverall } from '../coverall/src/index.mjs'
import { sets, checkClean } from './coat-checks.mjs'

for (const [name, measurements] of Object.entries(sets)) {
  test(`coverall: ${name}`, () => {
    const pattern = new Coverall({ measurements, sa: 10 }).draft()
    const store = checkClean(pattern)
    const parts = pattern.parts[0]
    for (const key of ['barberscoat.front', 'service-shirt.backYoke', 'service-shirt.backBody', 'coverall.trouserFront', 'coverall.trouserBack', 'coverall.cuff'])
      assert.ok(parts[key].paths.seam, `${key} cut`)
    const body = parts['barberscoat.front'].points.hem.x + parts['barberscoat.back'].points.hem.x
    const trouser = store.get('trousers.front').waist + store.get('trousers.back').waist
    assert.ok(body / trouser >= 1 && body / trouser <= 1.15, 'body lower edge can ease into trouser waist')
    assert.ok(parts['coverall.trouserFront'].paths.fly, 'front trouser opening')
  })
}
