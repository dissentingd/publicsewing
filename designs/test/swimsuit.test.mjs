import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Swimsuit } from '../swimsuit/src/index.mjs'
import { near, sets } from './coat-checks.mjs'
import { checkKnitClean } from './knit-checks.mjs'
import { testBodysuit, STRETCH } from './bodysuit-checks.mjs'

const variants = {
  default: {},
  full: { legCut: 0.62, frontNeckDepth: 0.6, backNeckDepth: 0.72, strapWidth: 0.14 },
  'low-back': { backNeckDepth: 1.25, strapWidth: 0.07, legCut: 0.3 },
  apart: { chestEase: -0.25, waistEase: -0.22, seatEase: -0.25, crotchEase: -0.16, bodyLength: -0.08, legCut: 0.15, frontLegCurve: 0.18, backCoverage: -0.08, crotchWidth: 0.026, neckWidth: 0.32, strapWidth: 0.04, frontNeckDepth: 1.05, backNeckDepth: 1.35, armholeDrop: 0.35, elasticStretch: 0.2 },
  loose: { chestEase: 0, waistEase: 0.05, seatEase: 0, crotchEase: 0.04, bodyLength: 0.08, legCut: 0.7, frontLegCurve: 0.03, backCoverage: 0.12, crotchWidth: 0.05, armholeDrop: 0, frontLining: false },
}

testBodysuit('swimsuit', Swimsuit, 'swimsuit', variants, ({ store, f, b, m, leg, parts }, options) => {
  // Stepped into through the neck, which stretches over the seat
  const neck = 2 * (f.neck + b.neck)
  assert.ok(m.seat / neck - 1 < STRETCH, `the neck, ${neck.toFixed(0)} round, stretches ${(100 * (m.seat / neck - 1)).toFixed(0)}% over a seat of ${m.seat}`)
  // Elastics: each edge's, shorter by the stretch
  const s = 1 - (options.elasticStretch ?? 0.1)
  for (const [k, edge] of [['neckElastic', neck], ['armElastic', f.armhole + b.armhole], ['legElastic', leg]]) near(store.get(`polygon.${k}`).width, edge * s, 0.5, k)
  // Lined in front, unless turned off, and always at the gusset
  const lining = (p) => Boolean(store.get(['cutlist', p, 'materials', 'lining'], null))
  assert.equal(lining('swimsuit.front'), options.frontLining !== false, 'front lining')
  assert.ok(lining('swimsuit.gusset') && !lining('swimsuit.back'), 'gusset lined, back not')
  assert.ok(!parts['swimsuit.front'].hidden)
})

// Bust support, short legs and a skirt, alone and together, on the pieces as drawn
const offered = JSON.parse(readFileSync(new URL('../tools/variants.json', import.meta.url))).swimsuit
for (const v of ['supported', 'short-leg', 'skirted', 'allLeast', 'allMost']) {
  for (const [name, m] of Object.entries(sets)) {
    test(`swimsuit (${v}): ${name}`, () => {
      const pattern = new Swimsuit({ measurements: m, sa: 10, options: offered[v] }).draft()
      const store = checkKnitClean(pattern)
      const o = pattern.settings[0].options
      const part = (k) => pattern.parts[0][`swimsuit.${k}`]
      const [front, back] = [part('front'), part('back')]
      const short = o.swimLegs === 'short'
      const shown = { gusset: !short, legElastic: !short, shortLegElastic: short, shelf: o.bustSupport, shelfElastic: o.bustSupport, skirt: o.swimSkirt }
      for (const [k, on] of Object.entries(shown)) assert.equal(!part(k).hidden, on, `${k} drawn`)
      // A length along a drawn outline, from one named point to the next, the way it runs (centre, leg, side, armhole, neck)
      const along = (p, a, b) => {
        const segs = p.paths.seam.divide()
        const i = segs.findIndex((q) => q.start().sitsRoughlyOn(p.points[a]))
        assert.ok(i >= 0, `${p.name}: ${a} on the outline`)
        let sum = 0
        for (let n = 0; n < segs.length; n++) {
          const q = segs[(i + n) % segs.length]
          sum += q.length()
          if (q.end().sitsRoughlyOn(p.points[b])) return sum
        }
        assert.fail(`${p.name}: ${a} to ${b}`)
      }
      // The front is longer than the back by its bust room, all of it between the gathering notches
      const foot = short ? 'hemSide' : 'legSide'
      const room = o.bustSupport ? Math.max(0, m.chest - m.underbust) * o.bustRoom : 0
      const sides = [front, back].map((p) => along(p, foot, 'underarm'))
      assert.ok(Math.abs(sides[0] - sides[1] - room) < Math.max(1.5, room * 0.08), `front side ${(sides[0] - sides[1]).toFixed(1)} longer, for ${room.toFixed(1)} of room`)
      near(along(front, 'shoulder', 'neck'), along(back, 'shoulder', 'neck'), 0.01, 'shoulders')
      near(along(front, 'underarm', 'shoulder'), along(back, 'underarm', 'shoulder'), 0.5, 'armholes')
      if (o.bustSupport) {
        const notches = (p) => p.points.gatherTop.dist(p.points.underBust)
        near(front.points.gatherTop.dist(front.points.underarm), back.points.gatherTop.dist(back.points.underarm), 1.5, 'above the gathers')
        assert.ok(notches(front) >= notches(back) - 0.5 && notches(front) < notches(back) * 2.2, `gathers ${notches(front).toFixed(0)} into ${notches(back).toFixed(0)}`)
        // The shelf is the front's own top, down to the level under the bust
        const shelf = part('shelf')
        near(along(shelf, 'underarm', 'neckCentre'), along(front, 'underarm', 'neckCentre'), 0.5, "the shelf's armhole, strap and neck are the front's")
        const down = (p, a, b) => along(p, b, a) // from the underarm down is against the outline
        assert.ok(Math.abs(down(shelf, 'underarm', 'underSide') - front.points.underarm.dist(front.points.underBust)) < 3, 'its side reaches the notch under the bust')
        const elastic = store.get('polygon.shelfElastic').width
        const edge = 2 * shelf.points.underSide.x
        assert.ok(elastic <= edge + 0.1 && elastic >= edge * (1 - o.elasticStretch) - 0.1, 'elastic no longer than its edge')
        assert.ok(m.underbust / 2 / elastic - 1 < STRETCH, `it stretches ${(100 * (m.underbust / 2 / elastic - 1)).toFixed(0)}% round under the bust`)
        assert.ok(shelf.points.underCentre.y > front.points.neckCentre.y + 20, 'the shelf has depth below the neck')
      }
      if (short) {
        near(along(front, 'fork', 'hemInner'), along(back, 'fork', 'hemInner'), 0.1, 'inseams')
        near(along(front, 'waistCentre', 'fork') + along(back, 'waistCentre', 'fork'), m.crossSeam * (1 + o.crotchEase), 0.5, 'crotch length')
        for (const p of [front, back]) {
          assert.ok(p.points.fork.y > p.points.seatSide.y - m.waistToSeat * 0.5 && p.points.hemInner.y > p.points.fork.y + 10, `${p.name} has a leg`)
          assert.ok(p.points.hemSide.y > p.points.seatSide.y + 10, `${p.name} hem below the seat`)
          assert.ok(p.paths.sa.length() > p.paths.seam.length() + 40, 'allowance outside')
          const cut = store.get(['cutlist', p.name, 'materials']).fabric
          assert.ok(cut.length === 1 && cut[0].cut === 2 && !cut[0].onFold, `${p.name} cut twice, with a centre seam`)
        }
        const thigh = front.points.hemSide.x - front.points.hemInner.x + back.points.hemSide.x - back.points.hemInner.x
        assert.ok(m.upperLeg / thigh - 1 < STRETCH * 0.6 && thigh < m.upperLeg * 1.2, `short leg ${thigh.toFixed(0)} on a thigh of ${m.upperLeg}`)
        near(store.get('polygon.shortLegElastic').width, thigh * (1 - o.elasticStretch / 2), 0.5, 'leg elastic')
      }
      if (o.swimSkirt) {
        const skirt = part('skirt')
        // Sewn flat round its line, on both pieces, and long and wide enough to cover the seat
        near(front.points.skirtSide.x, back.points.skirtSide.x, 1, 'the line, front and back')
        near(along(skirt, 'waistSide', 'waistFold'), front.points.skirtSide.x, 0.5, 'skirt to its line')
        const line = back.points.skirtSide.y - back.points.waistSide.y
        assert.ok(line + skirt.points.hemFold.y - skirt.points.waistFold.y > m.waistToUpperLeg * 1.02, 'the skirt covers the top of the legs')
        const k = store.get(['knit', 'skirt'])
        assert.ok(4 * k.seat >= m.seat * 0.999 && 4 * k.hem >= m.seat * (1 + o.swimSkirtFlare) - 1, `skirt seat ${(4 * k.seat).toFixed(0)}, hem ${(4 * k.hem).toFixed(0)}`)
        assert.ok(back.points.skirtSide.y < (short ? back.points.seatSide.y : back.points.legSide.y), 'sewn on above the leg')
      }
      // Stepped into through the neck
      const neck = 2 * (along(front, 'neck', 'neckCentre') + along(back, 'neck', 'neckCentre'))
      assert.ok(m.seat / neck - 1 < STRETCH, `the neck stretches ${(100 * (m.seat / neck - 1)).toFixed(0)}% over the seat`)
    })
  }
}
