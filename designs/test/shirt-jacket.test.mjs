import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ShirtJacket } from '../shirt-jacket/src/index.mjs'
import { near, sets, testCoat } from './coat-checks.mjs'

const id = 'shirt-jacket'

testCoat('shirt jacket', ShirtJacket, `${id}.frontBase`, {
  default: {},
  'hip-pockets': { chestPockets: false, hipPockets: true },
  // Both pockets on the shortest jacket, below the deepest yoke
  crowded: { hipPockets: true, frontYokeDepth: 0.7, yokeDepth: 0.65, lengthBelowWaist: 0.6, armLift: 0.14, pocketShape: 'square', buttons: 4 },
  plain: { chestPockets: false, armLift: 0, frontYokeDepth: 0.25, yokeDepth: 0.2, lengthBelowWaist: 2.2, buttons: 9, standCurve: 0, fallCurve: 0 },
}, (pattern) => {
  const store = pattern.setStores[0]
  const o = pattern.settings[0].options
  const m = pattern.settings[0].measurements
  const P = (k) => pattern.parts[0][`${id}.${k}`]
  const [front, yoke, back, backYoke, sleeve] = ['front', 'frontYoke', 'back', 'backYoke', 'sleeve'].map(P)

  // The yokes: each seam as long on both its pieces, level in front, and the armhole whole when they're joined
  for (const [a, b, from] of [[front, yoke, 'edgeYoke'], [back, backYoke, 'cbYoke']]) near(a.points[from].dist(a.points.armYoke), b.points[from].dist(b.points.armYoke), 0.1, 'yoke seam')
  // (its end moves up to 3 mm to meet a joint in the armhole)
  near(front.points.edgeYoke.y, front.points.armYoke.y, 3, 'level front yoke')
  const [bk, fr] = [store.get('coat.backArmhole'), store.get('coat.frontYoke')]
  near(bk.below + bk.above, store.get('library.sleeve.backArmholeLength'), 0.5, 'back armhole')
  near(fr.below + fr.above, store.get('library.sleeve.frontArmholeLength'), 0.5, 'front armhole')
  assert.ok(front.points.armYoke.y < front.points.armhole.y - 5, 'front yoke above the underarm')

  // The sleeve as drawn: its underarm seam alike on both sides, room round the arm, and the arm's length with the cuff
  const s = sleeve.points
  near(s.bicepsLeft.dist(s.wristLeft), s.bicepsRight.dist(s.wristRight), 0.5, 'underarm seam')
  assert.ok(s.bicepsRight.x - s.bicepsLeft.x >= m.biceps * (1 + o.bicepsEase) * 0.98, 'sleeve round the arm')
  const cuff = P('cuff').paths.seam.bbox()
  const long = (s.centerWrist.y - s.sleeveTip.y + cuff.bottomRight.y / 2) / m.shoulderToWrist
  assert.ok(long > 1 && long < 1.08, `sleeve and cuff ${(100 * long).toFixed(0)}% of the arm`)
  const c = store.get('coat.cuff')
  assert.ok(c.length >= m.wrist * 1.2 && store.get('coat.sleeve').hem >= c.length, 'the sleeve pleats into a cuff that goes round the wrist')

  // The collar: the stand on the whole neckline, front edge to front edge; the fall on the stand, CF to CF
  const stand = store.get('coat.collarStand')
  near(stand.neck, store.get('coat.back.neck') + store.get('coat.front.neck') + store.get('coat.frontEdge.ext'), 1, 'stand to neckline')
  near(store.get('coat.collar').neck, stand.outer - store.get('coat.frontEdge.ext'), 1, 'collar to stand')

  // Pockets: there when chosen; the flaps hang from the yoke seam, clear of the armhole; the hip ones below them
  assert.equal(P('breastPocket').hidden, !o.chestPockets, 'chest pockets')
  assert.equal(P('breastFlap').hidden, !o.chestPockets, 'flaps')
  assert.equal(P('hipPocket').hidden, !o.hipPockets, 'hip pockets')
  const p = store.get('coat.pockets', {})
  if (o.chestPockets) {
    const flap = front.paths.breastPocketFlap.bbox()
    near(flap.topLeft.y, front.points.edgeYoke.y, 0.01, 'flap in the yoke seam')
    assert.ok(flap.bottomRight.x < front.points.armYoke.x - 10, 'flap clear of the armhole')
    assert.ok(flap.topLeft.x > 5, 'flap clear of the buttons')
    assert.ok(flap.bottomRight.y > p.breast.y + 5 && flap.bottomRight.y < p.breast.y + p.breast.h, 'flap over the mouth')
  }
  if (o.hipPockets) {
    assert.ok(p.hip.h > 60, `hip pocket ${p.hip.h.toFixed(0)} deep`)
    assert.ok(p.hip.y + p.hip.h < front.points.cfHem.y - 15, 'hip pocket above the hem')
    if (o.chestPockets) assert.ok(p.hip.y > p.breast.y + p.breast.h + 5, 'hip pocket below the chest pocket')
  }
})

test('shirt jacket: arm lift lengthens the underarm seam and leaves the cap as long', () => {
  const at = (armLift) => new ShirtJacket({ measurements: sets.cisMaleAdult40, options: { armLift }, sa: 0 }).draft()
  const [a, b] = [at(0), at(0.08)].map((q) => ({ under: q.setStores[0].get('coat.sleeve').underarm[1], cap: q.parts[0][`${id}.sleeve`].paths.sleevecap.length() }))
  near(b.under - a.under, sets.cisMaleAdult40.biceps * 0.08, 2.5, 'underarm')
  near(a.cap, b.cap, 0.5, 'cap')
})
