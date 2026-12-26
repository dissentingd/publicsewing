import { test } from 'node:test'
import assert from 'node:assert/strict'
import { StraightSkirt } from '../straight-skirt/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  godet: { godets: true, skirtLength: 0.74 },
  pegged: { hemFlare: -0.03, vent: true, ventLength: 0.5, ventWidth: 0.08, sideShaping: 0.25, waistEase: 0, seatEase: 0.01 },
  flared: { hemFlare: 0.06, vent: false, sideShaping: 0.8, frontDart: 0.75, backDart: 0.85, seatEase: 0.15 },
  mini: { skirtLength: 0.34, zipLength: 1.1 },
  wideGodets: { godets: true, skirtLength: 0.95, godetLength: 0.55, godetWidth: 0.4, hemFlare: 0.03 },
}

for (const [v, options] of Object.entries(variants)) {
  for (const [name, m] of Object.entries(sets)) {
    test(`straight-skirt (${v}): ${name}`, () => {
      const pattern = new StraightSkirt({ measurements: m, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const o = pattern.settings[0].options
      const part = (k) => pattern.parts[0][`straight-skirt.${k}`]
      const shown = o.godets ? ['frontPanel', 'sideFront', 'backPanel', 'sideBack', 'godet', 'waistband'] : ['front', 'back', 'waistband']
      for (const k of ['front', 'back', 'frontPanel', 'sideFront', 'backPanel', 'sideBack', 'godet', 'waistband']) assert.equal(!part(k).hidden, shown.includes(k), `${k} drawn`)

      // Lengths along the outlines as drawn, between named corners (each piece runs waist right to left,
      // down its left edge, along the hem and up its right)
      const along = (k, a, b) => {
        const segs = part(k).paths.seam.divide()
        const p = part(k).points
        const i = segs.findIndex((s) => s.start().sitsRoughlyOn(p[a]))
        assert.ok(i >= 0, `${k}: ${a} on the outline`)
        let sum = 0
        for (let n = 0; n < segs.length; n++) {
          const s = segs[(i + n) % segs.length]
          sum += s.length()
          if (s.end().sitsRoughlyOn(p[b])) return sum
        }
        assert.fail(`${k}: ${a} to ${b}`)
      }
      const darts = (k) => Object.entries(part(k).paths).filter(([n]) => /^dart\d$/.test(n)).map(([, d]) => d)
      const waistOf = (k) => along(k, 'waistRight', 'waistLeft') - darts(k).reduce((t, d) => t + d.start().dist(d.end()), 0)
      const pieces = shown.filter((k) => !['godet', 'waistband'].includes(k))

      // Closed, it goes round the wearer's own waist, with its ease and little more
      const waist = 2 * pieces.reduce((t, k) => t + waistOf(k), 0)
      assert.ok(waist >= m.waist * (1 + o.waistEase) - 0.5 && waist < m.waist * (1 + o.waistEase) * 1.02, `finished waist ${waist.toFixed(0)} on a body of ${m.waist}`)
      // and round the seat, at its own level
      const across = (k) => {
        const xs = part(k).paths.seam.intersectsY(m.waistToSeat + 0.3).map((q) => q.x)
        return Math.max(...xs) - Math.max(0, Math.min(...xs))
      }
      const seat = 2 * pieces.reduce((t, k) => t + across(k), 0)
      assert.ok(seat >= m.seat * (1 + o.seatEase) - 1, `seat ${seat.toFixed(0)} on a body of ${m.seat}`)

      // Seams: the same length on both pieces
      const [f, b] = o.godets ? ['sideFront', 'sideBack'] : ['front', 'back']
      near(along(f, 'hemRight', 'waistRight'), along(b, 'hemRight', 'waistRight'), 0.5, 'side seams')
      if (o.godets) {
        near(along('frontPanel', 'hemRight', 'waistRight'), along('sideFront', 'waistLeft', 'hemLeft'), 0.5, 'front panel seams')
        near(along('backPanel', 'hemRight', 'waistRight'), along('sideBack', 'waistLeft', 'hemLeft'), 0.5, 'back panel seams')
        // Each godet's side is as long as the seam it opens, on every edge it joins
        const g = part('godet').points
        near(g.top.dist(g.hemLeft), g.top.dist(g.hemRight), 0.1, 'godet sides')
        for (const [k, notch, hem] of [['frontPanel', 'godetRight', 'hemRight'], ['sideFront', 'godetLeft', 'hemLeft'], ['sideFront', 'godetRight', 'hemRight'], ['sideBack', 'godetLeft', 'hemLeft'], ['sideBack', 'godetRight', 'hemRight'], ['backPanel', 'godetRight', 'hemRight']]) {
          near(part(k).points[notch].dist(part(k).points[hem]), g.top.dist(g.hemLeft), 0.5, `${k} ${notch} opening`)
          assert.ok(part(k).points[notch].y > m.waistToSeat, `${k} godet starts below the hips`)
        }
        assert.deepEqual(store.get(['cutlist', 'straight-skirt.godet', 'materials']).fabric.map((c) => c.cut), [6], 'six godets')
      }

      // Darts: legs alike, wide enough to sew, not so wide they poke, ending above the hips
      for (const k of pieces) {
        for (const d of darts(k)) {
          const [s, t] = d.divide().map((x) => x.length())
          near(s, t, 0.1, `${k} dart legs`)
          assert.ok(d.start().dist(d.end()) >= 4.9 && d.start().dist(d.end()) < 48, `${k} dart ${d.start().dist(d.end()).toFixed(0)} wide`)
          assert.ok(d.divide()[0].end().y < m.waistToSeat, `${k} dart ends above the hips`)
        }
      }

      // The zip, then the vent below it, and room to walk
      const cb = part(o.godets ? 'backPanel' : 'back')
      assert.ok(cb.points.zipEnd.y > 60 && cb.points.zipEnd.y < cb.points.hemLeft.y - 60, 'zip above the hem')
      // (a skirt with under 9 cm below the zip goes without)
      const room = cb.points.hemLeft.y - cb.points.zipEnd.y - 30
      const wanted = o.vent && !o.godets
      if (!wanted || room < 85) assert.ok(!cb.points.ventTop, 'no vent')
      else if (room > m.seat * 0.14) assert.ok(cb.points.ventTop, 'vent')
      if (cb.points.ventTop) {
        const p = cb.points
        assert.ok(p.ventTop.y >= p.zipEnd.y + 29, 'vent below the zip')
        assert.ok(p.ventOut.y < p.ventHem.y - 30 && p.ventHem.x < -20, 'vent has a lap')
      }

      // The band: the drawn waist and an underlap, its notches at the seams, its button at its hole
      const band = part('waistband')
      const x = (n) => band.snippets[n].anchor.x
      near(x('notch3'), waist, 1, 'waistband')
      near(x('notch2') - x('notch0'), 2 * pieces.filter((k) => /front/i.test(k)).reduce((t, k) => t + waistOf(k), 0), 1, 'waistband across the front')
      near(x('button0') - x('buttonhole0'), waist, 1, 'waistband closes at the waist')
    })
  }
}
