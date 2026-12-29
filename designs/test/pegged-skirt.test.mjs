import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PeggedSkirt } from '../pegged-skirt/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = JSON.parse(readFileSync(new URL('../tools/variants.json', import.meta.url)))['pegged-skirt']

for (const [v, options] of Object.entries(variants)) {
  for (const [name, m] of Object.entries(sets)) {
    test(`pegged-skirt (${v}): ${name}`, () => {
      const pattern = new PeggedSkirt({ measurements: m, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const o = pattern.settings[0].options
      const [front, back, band] = ['front', 'back', 'waistband'].map((k) => pattern.parts[0][`pegged-skirt.${k}`])
      const p = front.points
      // A length along a drawn outline, which runs from the waist's side end to the centre, down it, along the hem and up the side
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
      const n = o.pleats
      assert.ok(p[`pleat${n - 1}A`] && !p[`pleat${n}A`], `${n} pleats`)

      // Folding: each pleat's two lines are as long from its hinge, and its edge turns at the middle, so its underside
      // lies along the waist: turned over on the fold line, the edge runs on along the section before it
      let sewn = 0
      let from = 'waistLeft'
      for (let i = 0; i < n; i++) {
        const [A, B, peak, h] = ['A', 'B', 'Peak', 'Hinge'].map((k) => p[`pleat${i}${k}`])
        near(A.dist(h), B.dist(h), 0.1, `pleat ${i} lines`)
        near(A.dist(peak), peak.dist(B), 0.1, `pleat ${i} edge`)
        assert.ok(A.dist(B) > m.waist * o.pleatOpening * 0.95, `pleat ${i} opens ${A.dist(B).toFixed(0)}`)
        const turned = 2 * h.angle(A) - h.angle(peak)
        const under = h.shift(turned, h.dist(peak)) // the middle of the pleat, once folded
        const before = front.paths.seam.divide().find((s) => s.start().sitsRoughlyOn(A) || s.end().sitsRoughlyOn(A) && !s.start().sitsRoughlyOn(peak))
        assert.ok(before, 'a waist section before the pleat')
        const direction = Math.abs(((A.angle(under) - A.angle(p[from]) + 540) % 360) - 180)
        assert.ok(direction < 14, `pleat ${i}, folded, follows the waist within ${direction.toFixed(1)} degrees`)
        sewn += along(front, `pleat${i}A`, from)
        from = `pleat${i}B`
        // Its lines slant down and out, end on the side seam below the hip, and each pleat's hinge is above the last one's
        assert.ok(h.y > m.waistToSeat * 1.05 || i === n - 1, `pleat ${i} reaches below the hip`)
        if (i) assert.ok(h.y < p[`pleat${i - 1}Hinge`].y, 'pleats fan out')
      }
      sewn += along(front, 'waistRight', from)

      // Folded and darted, it goes round the wearer's own waist, with its ease and little more
      const darts = Object.entries(back.paths).filter(([k]) => /^dart\d$/.test(k)).map(([, d]) => d)
      const backWaist = along(back, 'waistRight', 'waistLeft') - darts.reduce((t, d) => t + d.start().dist(d.end()), 0)
      const waist = 2 * (sewn + backWaist)
      assert.ok(waist >= m.waist * (1 + o.waistEase) - 1.5 && waist < m.waist * (1 + o.waistEase) * 1.025, `finished waist ${waist.toFixed(0)} on a body of ${m.waist}`)
      const x = (k) => band.snippets[k].anchor.x
      near(x('notch3'), waist, 1, 'waistband')
      near(x('notch2') - x('notch0'), 2 * sewn, 1, 'waistband across the front')

      // The sides sew together, and the outline never doubles back over itself
      near(along(front, 'hemRight', 'waistRight'), along(back, 'hemRight', 'waistRight'), 0.5, 'side seams')
      for (let y = p.waistRight.y + 30; y < p.hemRight.y - 40; y += 20) {
        const hits = front.paths.seam.intersectsY(y + 0.37).filter((q) => q.x > 1)
        assert.ok(y < p.pleat0A.y + 5 || hits.length === 1, `one side edge at ${y.toFixed(0)}: ${hits.length}`)
      }
      assert.ok(front.paths.sa.length() > 0 && front.paths.sa.bbox().bottomRight.x > front.paths.seam.bbox().bottomRight.x + 5, 'allowance outside')

      // Round the hips it has the seat and its ease before the pleats add theirs; the hem is narrower, but not a hobble
      const across = (part, y) => Math.max(...part.paths.seam.intersectsY(y).map((q) => q.x))
      const hips = 2 * (across(front, m.waistToSeat + 0.3) + across(back, m.waistToSeat + 0.3))
      assert.ok(hips >= m.seat * (1 + o.seatEase) + 2, `hips ${hips.toFixed(0)} on ${m.seat}`)
      const hem = 2 * (p.hemRight.x + back.points.hemRight.x)
      assert.ok(hem <= Math.max(m.seat, m.waist) * 1.18 && hem > m.seat * 0.78, `hem ${hem.toFixed(0)} on a seat of ${m.seat}`)
      assert.ok(back.points.zipEnd.y < back.points.hemLeft.y - 60, 'the zip ends above the hem')
      if (o.vent && back.points.hemLeft.y - back.points.zipEnd.y - 30 > m.seat * 0.14) assert.ok(back.points.ventTop.y >= back.points.zipEnd.y + 29, 'a vent below the zip')
    })
  }
}
