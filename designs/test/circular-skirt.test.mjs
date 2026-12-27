import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CircularSkirt } from '../circular-skirt/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = JSON.parse(readFileSync(new URL('../tools/variants.json', import.meta.url)))['circular-skirt']

for (const [v, options] of Object.entries(variants)) {
  for (const [name, measurements] of Object.entries(sets)) {
    test(`circular-skirt (${v}): ${name}`, () => {
      const pattern = new CircularSkirt({ measurements, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const parts = pattern.parts[0]
      for (let i = 2; i <= 7; i++) assert.equal(parts[`gored-skirt.gore${i}`].hidden, true, `gore${i}`)
      const { front, back } = store.get('skirt.seams')
      // The two side edges sew together: the same line below the hinge, the dart's legs above
      near(front.side, back.side, 3, 'side seams')
      // The waist comes out at the waist; the waistband fits it
      near(store.get('skirt.waist'), measurements.waist, measurements.waist * 0.02, 'waist')
      const band = store.get('trousers.strips.waistband')
      near(band.length - band.width, store.get('skirt.waist'), 0.5, 'waistband')
      near(2 * (front.waist + back.waist), store.get('skirt.waist'), 0.5, 'waist of the pieces')
      // Spread, the back takes the most and the hem is far wider than the hip
      if (v !== 'plain' && v !== 'pointedMost') {
        assert.ok(back.hem > front.hem, 'back hem wider than the front')
        assert.ok(2 * (front.hem + back.hem) > measurements.seat * 1.5, 'a wide hem')
      }
      // Uneven hems, against the same skirt with a level one
      const style = pattern.settings[0].options.hemStyle
      if (style !== 'level') {
        const flat = new CircularSkirt({ measurements, sa: 10, options: { ...options, hemStyle: 'level' } }).draft()
        const was = flat.setStores[0].get('skirt.circular')
        const now = store.get('skirt.circular')
        const down = (a, b) => (b.y - a.y) // CF is upright on the front
        const floor = measurements.waistToFloor
        const long = store.get('sarah.length') + Math.max(0, down(was.front.right.H, now.front.right.H))
        if (style === 'pointed') {
          near(front.side, flat.setStores[0].get('skirt.seams').front.side, 0.01, 'the side seam is as long as a level one')
          for (const which of ['front', 'back']) {
            const [a, m, b] = now[which].shaped.pts
            const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
            assert.ok(Math.hypot(m.x - mid.x, m.y - mid.y) > 20, `${which} has a point`)
          }
        } else {
          assert.ok(down(was.front.right.H, now.front.right.H) < -20, 'shorter in front')
          const cb = Math.hypot(now.back.left.H.x - now.back.left.S.x, now.back.left.H.y - now.back.left.S.y)
          const cbWas = Math.hypot(was.back.left.H.x - was.back.left.S.x, was.back.left.H.y - was.back.left.S.y)
          assert.ok(cb > cbWas + 20, 'longer behind')
          assert.ok(store.get('sarah.length') + cb - cbWas < floor * 0.98, 'clear of the floor')
          near(front.side, back.side, 0.5 + 3, 'side seams still match')
        }
        assert.ok(long < floor, 'clear of the floor in front')
      }
    })
  }
}
