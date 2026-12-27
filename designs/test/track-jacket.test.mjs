import assert from 'node:assert/strict'
import { TrackJacket } from '../track-jacket/src/index.mjs'
import { near } from './coat-checks.mjs'
import { testKnit } from './knit-checks.mjs'

const variants = {
  default: {},
  'high-collar': { collarHeight: 0.2, chestEase: 0.24, bicepsEase: 0.32 },
  hemmed: { useCuffRibbing: false, useWaistRibbing: false, pockets: false },
  guard: { zipGuard: true },
  guardHemmed: { zipGuard: true, useWaistRibbing: false },
  apart: { chestEase: 0.08, hipsEase: 0.4, seatEase: 0.4, necklineWidth: 0.2, necklineDepth: 0.35, collarStretch: 0.3, collarHeight: 0.24, zipWidth: 0.03, facingWidth: 0.11, pocketSlant: 0.5, sleeveLength: 0.6 },
}

testKnit('track jacket', TrackJacket, 'track-jacket', variants, (pattern) => {
  const store = pattern.setStores[0]
  const o = pattern.settings[0].options
  const m = pattern.settings[0].measurements
  const { sa } = pattern.settings[0]
  const parts = pattern.parts[0]
  const front = parts['track-jacket.front']
  const back = parts['track-jacket.back']
  const f = store.get('knit.front')
  // Cut in two, each edge half the zip's width from the centre, with allowance there and at the neck
  near(f.gap, (m.chest * o.zipWidth) / 2, 0.01, 'half the zip')
  near(front.paths.seam.bbox().topLeft.x, f.gap, 0.05, 'front edge')
  near(front.paths.sa.bbox().topLeft.x, f.gap - sa, 0.05, 'allowance down the zip')
  const top = (part, x) => part.paths.sa.intersectsX(x).map((p) => p.y).sort((a, b) => a - b)[0]
  near(top(back, 3), back.points.cbNeck.y - sa, 1, 'allowance at the back neck')
  near(top(front, f.gap + 3), front.points.zipTop.y - sa, 1.5, 'allowance at the front neck')
  // The collar: a rib shorter than the neckline, ending at the zip on each side, not tighter than the neck can take
  const c = store.get('rib.collar')
  near(c.edge, 2 * (f.neck + store.get('neckSizeBack')), 0.01, 'collar sewn to the whole neckline')
  assert.ok(m.neck / c.length - 1 <= 0.5, `collar stretches ${(100 * (m.neck / c.length - 1)).toFixed(0)}% round the neck`)
  // A zip guard runs as far as the zip: hem band, front edge and collar
  assert.equal(!parts['track-jacket.zipGuard'].hidden, o.zipGuard, 'zip guard')
  if (o.zipGuard) near(store.get('trousers.strips.zipGuard').length, f.edge + c.height + (o.useWaistRibbing ? store.get('ribbingHeight') : 0), 0.5, 'the guard is as long as the zip')
  // The facing is the front's own edge and neck, and stays inside the armhole
  const g = store.get('knit.zipFacing')
  near(g.edge, f.edge, 0.01, 'facing as long as the front')
  near(g.neckLength, f.neck, 0.01, 'facing neck')
  assert.ok(g.hem.x < front.points.hem.x - 20 && g.shoulder.x < front.points.shoulder.x - 5, 'facing within the front')
  // Pockets: past the facing, inside the side seam, above the hem, as long as their welts
  assert.equal(parts['track-jacket.pocketBag'].hidden, !o.pockets, 'pockets only when chosen')
  if (o.pockets) {
    const p = store.get('knit.pocket')
    near(Math.hypot(p.x1 - p.x0, p.y1 - p.y0), p.len, 0.1, 'pocket mouth')
    assert.ok(p.x0 > g.hem.x, `pocket ${p.x0.toFixed(0)} clear of the facing ${g.hem.x.toFixed(0)}`)
    assert.ok(p.x1 < front.points.hem.x && p.y1 < front.points.zipFoot.y - 5, 'pocket on the front')
    assert.ok(p.y0 > front.points.armhole.y, 'pocket below the armhole')
    // The bag reaches from the mouth toward the zip without crossing it
    assert.ok(store.get('polygon.pocketBag').width < p.x0 - f.gap, 'bag stops short of the zip')
  }
})
