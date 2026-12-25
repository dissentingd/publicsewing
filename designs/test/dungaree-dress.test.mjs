import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DungareeDress } from '../dungaree-dress/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  long: { skirtLength: 0.8, skirtFlare: 0.16, seatPockets: true },
  straight: { skirtLength: 0.42, skirtFlare: 0.04, waistEase: 0.1, seatEase: 0.1 },
  plain: { bibPocket: false, hipPockets: false, skirtFlare: 0 },
  apart: { waistEase: 0.05, seatEase: 0.35, skirtLength: 0.95, skirtFlare: 0.6, sideOpening: 1.2, bibHeight: 0.8, bibWidth: 0.35, backBibHeight: 0.8, backBibWidth: 0.28, bibSide: 0.18, braceWidth: 0.14, braceSpare: 0.15, seatPockets: true },
  short: { skirtLength: 0.3, sideOpening: 0.7, waistEase: 0.35, seatEase: 0.05, bibHeight: 0.45, bibWidth: 0.7, backBibHeight: 0.4, backBibWidth: 0.6, bibSide: 0.05, seatPockets: true },
}

for (const [v, options] of Object.entries(variants)) {
  for (const [name, m] of Object.entries(sets)) {
    test(`dungaree dress (${v}): ${name}`, () => {
      const pattern = new DungareeDress({ measurements: m, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const parts = pattern.parts[0]
      const opt = (k, d) => options[k] ?? d
      const front = store.get('skirt.dungaree.front')
      const back = store.get('skirt.dungaree.back')
      // The sides sew together, and each bib to its skirt piece
      near(front.side, back.side, 0.1, 'side seams')
      for (const [k, s] of [['front', front], ['back', back]]) near(store.get(`skirt.bib.${k}`).base, s.waist, 0.1, `${k} bib vs waist`)
      // Round the waist: the wearer's and the ease
      near(2 * (front.waist + back.waist), m.waist * (1 + opt('waistEase', 0.15)), 2, 'waist')
      // It goes over the seat: open at both sides, it is as wide as the seat at the openings' foot
      // (or, from a shorter opening, past the waist by as much as the open sides give)
      const girth = 4 * front.opening.half
      if (opt('sideOpening', 0.95) >= 0.9) assert.ok(girth >= m.seat, `${girth.toFixed(0)} at the foot of the openings passes the seat ${m.seat}`)
      assert.ok(front.opening.at < front.side * 0.95, 'the opening stops above the hem')
      assert.ok(front.hem >= front.waist, 'the hem is no narrower than the waist')
      // The braces fit on the bibs' tops, and reach over the shoulders with some to spare
      const brace = store.get('trousers.strips.brace')
      for (const k of ['front', 'back']) {
        const b = store.get(`skirt.bib.${k}`)
        assert.ok(b.top > m.hpsToWaistBack * opt('braceWidth', 0.09), `${k} bib is wide enough for the braces`)
        assert.ok(b.height < (k === 'front' ? m.hpsToWaistFront : m.hpsToWaistBack), `${k} bib stops below the shoulder`)
      }
      const over = m.hpsToWaistFront - store.get('skirt.bib.front').height + m.hpsToWaistBack - store.get('skirt.bib.back').height
      assert.ok(brace.length > over, 'the braces reach')
      // Pockets lie on their pieces, clear of the side opening and the hem
      for (const [k, s, on] of [['front', front, opt('hipPockets', true)], ['back', back, opt('seatPockets', false)]]) {
        assert.equal(parts[`dungaree-dress.${k === 'front' ? 'hipPocket' : 'seatPocket'}`].hidden, !on, `${k} pocket only when chosen`)
        if (!on) continue
        const p = s.pocket
        const P = parts[`dungaree-dress.${k}Skirt`].points
        assert.ok(p.x + p.w < P.waistSide.x, `${k} pocket clear of the side`)
        assert.ok(p.y + p.h < P.hemSide.y, `${k} pocket above the hem`)
      }
    })
  }
}
