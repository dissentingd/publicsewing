import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxerShorts } from '../boxer-shorts/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  plain: { boxerPocket: false, boxerHemDip: 0 },
  long: { shortsInseam: 0.3, legFlare: 0.04 },
  apart: { seatEase: 0.2, shortsInseam: 0.35, legFlare: 0.08, casingDepth: 0.07, hemDepth: 0.06, boxerHemDip: 0.03, boxerPocketWidth: 0.13, boxerPocketHeight: 0.14, boxerPocketDrop: 0.18 },
}

for (const [variant, options] of Object.entries(variants)) {
  for (const [name, measurements] of Object.entries(sets)) {
    test(`boxer shorts ${variant}: ${name}`, () => {
      const pattern = new BoxerShorts({ measurements, options, sa: 10 }).draft()
      const store = checkClean(pattern)
      const b = store.get('knickers.back')
      const f = store.get('knickers.front')
      near(f.outseam, b.outseam, b.outseam * 0.01, 'outseams')
      near(f.inseam, b.inseam, b.inseam * 0.01, 'inseams')
      assert.ok(f.waist >= f.seat && b.waist >= b.seat, 'pull-on waist passes the seat')
      assert.ok(f.hem > 30 && b.hem > 30, 'leg openings stay usable')
      const parts = pattern.parts[0]
      assert.ok(parts['boxer-shorts.band'].hidden, 'no leg band')
      const front = parts['boxer-shorts.front']
      const pocket = parts['boxer-shorts.patchPocket']
      if (options.boxerPocket === false) {
        assert.ok(pocket.hidden && !front.paths.patchPocket, 'plain variant has no pockets')
      } else {
        assert.ok(!pocket.hidden && front.paths.patchPocket, 'patch pocket and placement are present')
        const p = front.paths.patchPocket.bbox()
        const body = front.paths.seam.bbox()
        assert.ok(p.topLeft.x > body.topLeft.x && p.bottomRight.x < body.bottomRight.x, 'pocket inside front width')
        assert.ok(p.topLeft.y > body.topLeft.y && p.bottomRight.y < body.bottomRight.y, 'pocket inside front height')
      }
    })
  }
}
