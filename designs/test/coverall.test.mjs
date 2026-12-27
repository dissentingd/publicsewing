import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Coverall } from '../coverall/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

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
    legSeams(store)
  })
}

function legSeams(store) {
  const [front, back] = ['front', 'back'].map((k) => store.get(`trousers.${k}`))
  near(front.inseam, back.inseam, 1.5, 'inseams')
  near(front.outseam, back.outseam, 0.5, 'outseams')
}

// Figures the size sets don't have, on which the inseams once differed by up to 15 mm
const figures = {
  'large seat': { seat: 1.14, seatBack: 1.22, crossSeam: 1.08 },
  'flat seat': { seat: 0.93, seatBack: 0.87, crossSeam: 0.94 },
  'short legs': { waistToFloor: 0.92, waistToKnee: 0.92 },
}
for (const set of ['cisMaleAdult34', 'cisMaleAdult46', 'stoutMale48', 'cisFemaleAdult36']) for (const [name, f] of Object.entries(figures)) {
  test(`coverall: ${name}, ${set}`, () => {
    const measurements = Object.fromEntries(Object.entries(sets[set]).map(([k, v]) => [k, v * (f[k] ?? 1)]))
    legSeams(checkClean(new Coverall({ measurements, sa: 10 }).draft()))
  })
}
