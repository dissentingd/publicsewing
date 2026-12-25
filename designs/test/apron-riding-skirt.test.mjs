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
      for (const piece of ['partI', 'partII', 'longStrap', 'shortTab', 'waistband', 'openingStand', 'openingFacing']) assert.ok(!parts[`apron-riding-skirt.${piece}`].hidden, piece)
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
      // Both side seams match, front and back, and the hem still runs down from their feet
      near(line('partI', 10, 11, 12), line('partII', 0, 14, 13), 0.5, 'long side seam')
      near(line('partI', 2, 3, 4, 5, 6, 7), line('partI', 8, 7), 0.5, 'knee dart edges')
      near(line('partI', 1, 0), line('partII', 2, 3, 4), 0.5, 'short side seam')
      const corner = parts['apron-riding-skirt.partI'].points
      assert.ok(corner.c12.y < corner.c13.y && corner.c12.x > corner.c13.x + 20, 'hem runs on from the long side seam')
      assert.ok(corner.c0.x < corner.c1.x - 40 && corner.c0.y > corner.c1.y && corner.c0.y < corner.r1.y - 100, 'free edge below the short side seam')
      // The darts' width on both sides
      if (darts) near(marks.mark0.start().dist(marks.mark1.start()), marks.mark2.start().dist(marks.mark3.start()), 0.1, 'back darts alike')
      near(store.get('polygon.longStrap').width, measurements.knee * (options.legStrapLength ?? 1.25), 0.5, 'leg strap length')
      const at = (k, name) => parts[`apron-riding-skirt.${k}`].snippets[name].anchor
      const { points: I } = parts['apron-riding-skirt.partI']
      const { points: II } = parts['apron-riding-skirt.partII']
      // The tab reaches from its seam at point 15 up to the button on the back, with some over, and its
      // leg-strap button sits clear of both ends
      const drop = at('partI', 'notch1').y - at('partII', 'button0').y
      const hole = at('shortTab', 'buttonhole0').x
      assert.ok(hole >= drop * 1.05, `tab buttonhole at ${hole.toFixed(0)}, button ${drop.toFixed(0)} away`)
      assert.ok(at('shortTab', 'button0').x > 10 && at('shortTab', 'button0').x < hole - 15, 'strap button on the tab')
      assert.ok(hole + 8 < store.get('polygon.shortTab').width, 'cloth past the tab buttonhole')
      // The opening ends as far down both edges of the long side seam, on the cut edge, and the stand and
      // facing are marked to the same length
      const run = (top, bend, end) => top.dist(bend) + bend.dist(end)
      const [openI, openII] = [at('partI', 'notch2'), at('partII', 'notch0')]
      near(run(I.c10, I.c11, openI), run(II.c0, II.c14, openII), 0.5, 'opening on both edges')
      near(I.c11.dist(openI) + openI.dist(I.c12), I.c11.dist(I.c12), 0.1, 'its end on the front edge')
      near(II.c14.dist(openII) + openII.dist(II.c13), II.c14.dist(II.c13), 0.1, 'its end on the back edge')
      for (const k of ['openingStand', 'openingFacing']) near(at(k, 'notch0').x, run(II.c0, II.c14, openII), 0.5, `${k} length`)
      for (const i of [0, 1, 2]) near(at('openingStand', `button${i}`).x, at('openingFacing', `buttonhole${i}`).x, 0.1, 'opening buttons meet')
      // Open, the waist and the opening let the hips through
      assert.ok(waist + 2 * run(II.c0, II.c14, openII) > measurements.hips, 'opening passes the hips')
      // The band is the drawn waist and the stand's width over; closed, its button meets its buttonhole
      const lap = store.get('polygon.waistband').width - at('waistband', 'notch2').x
      near(at('waistband', 'notch2').x, waist, 1, 'waistband vs waist')
      near(at('waistband', 'notch0').x, line('partI', 8, 9, 10), 0.5, 'waistband to the knee dart')
      near(at('waistband', 'button0').x - at('waistband', 'buttonhole0').x, waist, 1, 'waistband closes at the waist')
      near(lap, store.get('polygon.openingStand').height / 2, 0.1, 'waistband runs on over the stand')
    })
  }
}
