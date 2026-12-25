import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ApronRidingSkirt } from '../apron-riding-skirt/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

for (const [variant, options] of Object.entries({ default: {}, plain: { apronSweep: 0.82 }, short: { apronLength: 0.75, openingLength: 0.23 }, wide: { apronSweep: 1.3, apronLength: 1, openingLength: 0.35 } })) {
  for (const [name, measurements] of Object.entries(sets)) {
    test(`apron-riding-skirt (${variant}): ${name}`, () => {
      const pattern = new ApronRidingSkirt({ measurements, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const parts = pattern.parts[0]
      for (const piece of ['partI', 'partII', 'longStrap', 'shortTab']) assert.ok(!parts[`apron-riding-skirt.${piece}`].hidden, piece)
      const front = store.get('polygon.partI')
      const back = store.get('polygon.partII')
      assert.ok(front.width > back.width, 'broad asymmetric front apron')
      assert.ok(front.height > back.height, 'front cutaway rises above the back waist')
      assert.ok(parts['apron-riding-skirt.partI'].snippets.notch0, 'long strap attachment')
      assert.ok(parts['apron-riding-skirt.partI'].snippets.notch1, 'short tab attachment')
      assert.ok(parts['apron-riding-skirt.partII'].snippets.button0, 'button on back apron')
      // As drawn, the finished waist goes round the wearer's (Part I from 8 through 3 to 11 and from 20 to 21,
      // Part II from 38 through 26 to 30, less its darts), and the pieces go round the hips 8 in down
      const seam = (k) => parts[`apron-riding-skirt.${k}`].paths.seam
      const line = (k, ...i) => i.slice(1).reduce((sum, j, n) => sum + parts[`apron-riding-skirt.${k}`].points[`c${i[n]}`].dist(parts[`apron-riding-skirt.${k}`].points[`c${j}`]), 0)
      const marks = parts['apron-riding-skirt.partII'].paths
      const darts = marks.mark0 ? marks.mark0.start().dist(marks.mark1.start()) + marks.mark2.start().dist(marks.mark3.start()) : 0
      const waist = line('partI', 8, 9, 10) + line('partI', 1, 2) + line('partII', 0, 1, 2) - darts
      assert.ok(waist > measurements.waist * 1.02 && waist < measurements.waist * 1.07, `finished waist ${waist.toFixed(0)} on a body of ${measurements.waist}`)
      const y = (8 * measurements.waistToFloor * (options.apronLength ?? 0.92)) / 39 + 0.3
      const xs = (k) => seam(k).intersectsY(y).map((p) => p.x).sort((a, b) => a - b)
      const [a, b] = [xs('partI'), xs('partII')]
      const hips = a[1] - a[0] + a[3] - a[2] + b.at(-1) - b[0]
      assert.ok(hips > measurements.hips * 1.05, `hips ${hips.toFixed(0)} on a body of ${measurements.hips}`)
      // The long side seam's two edges, and the darts' width on both sides
      near(line('partI', 10, 11, 12), line('partII', 0, 14, 13), line('partII', 0, 14, 13) * 0.07, 'long side seam')
      if (darts) near(marks.mark0.start().dist(marks.mark1.start()), marks.mark2.start().dist(marks.mark3.start()), 0.1, 'back darts alike')
      const strap = store.get('trousers.strips.longStrap')
      near(strap.length, measurements.knee * (options.legStrapLength ?? 1.25), 0.5, 'leg strap length')
    })
  }
}
