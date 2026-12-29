import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DrapedWrapSkirt } from '../draped-wrap-skirt/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = JSON.parse(readFileSync(new URL('../tools/variants.json', import.meta.url)))['draped-wrap-skirt']

for (const [v, options] of Object.entries(variants)) {
  for (const [name, m] of Object.entries(sets)) {
    test(`draped-wrap-skirt (${v}): ${name}`, () => {
      const pattern = new DrapedWrapSkirt({ measurements: m, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const o = pattern.settings[0].options
      const [over, front, back, band] = ['draped', 'front', 'back', 'waistband'].map((k) => pattern.parts[0][`draped-wrap-skirt.${k}`])
      const p = over.points
      // A length along a drawn outline, which runs from the waist's side end inward, down to the hem and up the side
      const along = (part, a, b) => {
        const segs = part.paths.seam.divide()
        const i = segs.findIndex((s) => s.start().sitsRoughlyOn(part.points[a]))
        assert.ok(i >= 0, `${a} on the outline`)
        let sum = 0
        for (let n = 0; n < segs.length; n++) {
          const s = segs[(i + n) % segs.length]
          sum += s.length()
          if (s.end().sitsRoughlyOn(part.points[b])) return sum
        }
        assert.fail(`${a} to ${b}`)
      }
      const n = o.drapePleats
      assert.ok(p[`pleat${n - 1}A`] && !p[`pleat${n}A`], `${n} pleats`)

      // Each pleat closes: its lines are as long from its hinge, its edge turns at the middle, and it opens as asked
      let sewn = 0
      let from = 'wrapStop'
      for (let i = 0; i < n; i++) {
        const [A, B, peak, h] = ['A', 'B', 'Peak', 'Hinge'].map((k) => p[`pleat${i}${k}`])
        near(A.dist(h), B.dist(h), 0.1, `pleat ${i} lines`)
        near(A.dist(peak), peak.dist(B), 0.1, `pleat ${i} edge`)
        assert.ok(A.dist(B) > m.waist * o.pleatOpening * 0.95, `pleat ${i} opens ${A.dist(B).toFixed(0)}`)
        assert.ok(h.y > m.waistToSeat && h.x > 0, `pleat ${i} ends on the side seam below the hip`)
        if (i) assert.ok(h.y < p[`pleat${i - 1}Hinge`].y, 'pleats fan out')
        sewn += along(over, `pleat${i}A`, from)
        from = `pleat${i}B`
      }
      sewn += along(over, 'waistRight', from)

      // Folded, it lies along the skirt beneath: half its front waist, and as far past the centre as the band's notches say
      const darts = (part) => Object.entries(part.paths).filter(([k]) => /^dart\d$/.test(k)).reduce((t, [, d]) => t + d.start().dist(d.end()), 0)
      const waistOf = (part) => along(part, 'waistRight', 'waistLeft') - darts(part)
      const [f, b] = [waistOf(front), waistOf(back)]
      const x = (k) => band.snippets[k].anchor.x
      near(sewn, f + x('notch6') - x('notch1'), 1, 'the draped front on the front waist')
      near(x('notch1') - x('notch4'), x('notch6') - x('notch1'), 0.1, 'the same on either side')
      assert.ok(x('notch7') < x('notch2') - 3 && x('notch5') > x('notch0') + 3, 'the cascade ends before the side seam')
      // The cascade gathers up to about a third
      near(p.wrapStop.dist(p.cascadeEnd) * 0.3, x('notch7') - x('notch6'), 0.5, 'gathers')

      // The skirt beneath: the wearer's waist and seat, with their ease
      const waist = 2 * (f + b)
      assert.ok(waist >= m.waist * (1 + o.waistEase) - 1 && waist < m.waist * (1 + o.waistEase) * 1.02, `finished waist ${waist.toFixed(0)} on a body of ${m.waist}`)
      near(x('notch3'), waist, 1, 'waistband')
      const across = (part) => Math.max(...part.paths.seam.intersectsY(m.waistToSeat + 0.3).map((q) => q.x))
      assert.ok(2 * (across(front) + across(back)) >= m.seat * (1 + o.seatEase) - 1, 'round the seat')

      // All three layers of the side seam match
      near(along(over, 'hemRight', 'waistRight'), along(front, 'hemRight', 'waistRight'), 1, 'the drape in the side seam')
      near(along(front, 'hemRight', 'waistRight'), along(back, 'hemRight', 'waistRight'), 0.5, 'side seams')

      // One whole piece cut once, its outline never crossing itself, the free edge falling from the waist to the hem
      const cut = store.cutlist['draped-wrap-skirt.draped'].materials.fabric
      assert.ok(cut.length === 1 && cut[0].cut === 1 && !cut[0].onFold, 'cut once, not on a fold')
      assert.ok(p.cascadeEnd.x < p.wrapStop.x - 20 && p.hemLeft.x > p.cascadeEnd.x, 'a cascade')
      near(p.hemLeft.y, front.points.hemLeft.y, 0.1, 'as long as the skirt beneath')
      const lowest = Math.max(p.waistRight.y, p.wrapStop.y) + 25
      for (let y = lowest; y < p.hemRight.y - 40; y += 20) assert.equal(over.paths.seam.intersectsY(y + 0.37).length, 2, `two edges at ${y.toFixed(0)}`)
      const [seam, sa] = [over.paths.seam.bbox(), over.paths.sa.bbox()]
      assert.ok(sa.topLeft.x < seam.topLeft.x - 9 && sa.bottomRight.x > seam.bottomRight.x + 5 && sa.bottomRight.y > seam.bottomRight.y + 9, 'allowance outside')
      assert.ok(back.points.zipEnd.y < back.points.hemLeft.y - 60, 'the zip ends above the hem')
    })
  }
}
