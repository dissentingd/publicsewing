import assert from 'node:assert/strict'
import { YokedDuster } from '../yoked-duster/src/index.mjs'
import { near, testCoat } from './coat-checks.mjs'

const id = 'yoked-duster'

testCoat('yoked duster', YokedDuster, `${id}.front`, {
  default: {},
  'mid-length': { lengthBelowWaist: 1.95, backFullness: 0.06, ventLength: 0.95, sleeveStraps: false, buttons: 5 },
  unbelted: { belt: false, backFullness: 0.11 },
  // The deepest back yoke under the shallowest over-yokes, on the shortest coat with the longest vent
  close: { yokeDepth: 0.5, overYokeDepth: 0.55, overYokePoint: 0.85, overYokeReach: 0.03, chestEase: 0.14, bicepsEase: 0.18, cuffEase: 0.6, seatEase: 0.08, lengthBelowWaist: 1.7, ventLength: 2.6, ventWidth: 0.06, hemFlare: 0, frontDrop: 0, backFullness: 0.03, strapWidth: 0.07, facingWidth: 0.07, buttons: 9, handPocketTop: 0.6, handPocketLength: 0.21, standCurve: 0, fallCurve: 0 },
  loose: { yokeDepth: 0.25, overYokeDepth: 0.78, overYokePoint: 1.25, overYokeReach: 0.14, chestEase: 0.4, bicepsEase: 0.6, cuffEase: 1.5, seatEase: 0.35, lengthBelowWaist: 3.9, ventLength: 0.8, hemFlare: 0.1, frontDrop: 0.15, backFullness: 0.16, strapWidth: 0.036, buttons: 4, handPocketTop: 0.12, handPocketLength: 0.13, strapSize: 0.3 },
}, (pattern) => {
  const store = pattern.setStores[0]
  const o = pattern.settings[0].options
  const m = pattern.settings[0].measurements
  const P = (k) => pattern.parts[0][`${id}.${k}`]
  const [front, back, yoke, backOver, frontOver, strap] = ['front', 'back', 'backYoke', 'backOverYoke', 'frontOverYoke', 'strap'].map(P)
  const [f, b, y, bo, fo] = [front, back, yoke, backOver, frontOver].map((p) => p.points)

  // The back: longer than its yoke by the gathers, and the armhole whole when they're joined
  near(b.cbYoke.dist(b.armYoke) - y.cbYoke.dist(y.armYoke), m.chest * o.backFullness, 0.1, 'gathers')
  const bk = store.get('coat.backArmhole')
  near(bk.below + bk.above, store.get('library.sleeve.backArmholeLength'), 0.5, 'back armhole')
  // Its vent: below the waist, above the hem, and all its own drawn side of the centre
  assert.ok(b.ventTop.y > b.cbWaist.y + 20 && b.cbHem.y - b.ventTop.y > m.waistToSeat * 0.7, 'vent between the waist and the hem')
  near(b.ventTop.x - b.ventHem.x, m.chest * o.ventWidth, 0.1, 'vent lap')
  assert.ok(back.paths.sa.bbox().topLeft.x < b.ventHem.x - 9, 'allowance down the vent')
  near(back.paths.sa.bbox().bottomRight.y, b.cbHem.y + 30, 0.5, 'deep hem on the back')

  // The over-yokes, joined at the shoulders, go round the coat's neck as far as the straps
  near(bo.hps.dist(bo.end), fo.hps.dist(fo.end), 1, 'over-yoke shoulders')
  for (const [q, coat] of [[bo, y], [fo, f]]) near(q.end.x - coat.s3ArmholeSplit.x, m.biceps * o.overYokeReach, 0.1, 'over-yoke past the shoulder')
  const { ext } = store.get('coat.frontEdge')
  const [bn, fn] = ['back', 'front'].map((k) => store.get(`coat.overYoke.${k}`).neck)
  near(bn, store.get('coat.back.neck'), 0.1, 'over-yoke to the back neck')
  near(fn + ext, store.get('coat.front.neck'), 1, 'over-yoke to the front neck, up to the strap')
  near(fo.foot.x, fo.top.x, 0.01, 'its front edge is straight')
  near(fo.foot.x, strap.points.facingNeck.x, 0.01, "at the strap's inner edge")
  // Loose past the armhole all the way down, over the yoke's seam, with a point below its corners
  for (const [over, coat] of [[backOver, yoke], [frontOver, front]]) {
    const at = (p, yy) => Math.max(...p.paths.seam.intersectsY(yy).map((q) => q.x))
    const [t, c] = [coat.points.s3ArmholeSplit.y, over.points.corner.y]
    for (const k of [0.15, 0.4]) assert.ok(at(over, t + (c - t) * k) > at(coat, t + (c - t) * k) + m.biceps * o.overYokeReach * 0.6, 'over the sleeve head')
    assert.ok(over.points.point.y > c + 5 && c > t + 25, 'a point below the corners')
    assert.ok(c < f.armhole.y, 'above the underarm')
    assert.ok(over.snippets.buttonhole.anchor.y < over.points.point.y - 15, 'a buttonhole above the point')
  }
  for (const k of [0, 0.25, 0.5, 0.75, 0.98]) {
    const x = Math.max(0.1, y.armYoke.x * k)
    const low = Math.max(...backOver.paths.seam.intersectsX(x).map((q) => q.y))
    assert.ok(low > y.armYoke.y + 8, `over-yoke covers the yoke seam: ${low.toFixed(0)} on ${y.armYoke.y.toFixed(0)}`)
  }
  assert.ok(fo.point.x > fo.foot.x + 20 && fo.point.x < fo.corner.x - 20, 'the front point between its corners')

  // Straps: down the whole front edge, CF along the middle, inside the facing; a buttonhole for every button
  near(strap.paths.edge.length(), front.paths.edge.length(), 0.1, 'strap to front edge')
  near(strap.points.facingNeck.x - strap.points.edgeNeck.x, m.chest * o.strapWidth, 0.1, 'strap width')
  assert.ok(store.get('coat.frontEdge').facing > 2 * ext - 0.1, 'the facing backs the strap')
  assert.equal(Object.values(strap.snippets).filter((s) => s.def.startsWith('buttonhole')).length, o.buttons, 'buttonholes')
  const n = store.get('coat.buttons')
  assert.ok(n.bottom < f.cfHem.y - 40, 'buttons end above the hem')

  // The collar: the stand on the whole neckline, front edge to front edge; the fall on the stand, CF to CF
  const stand = store.get('coat.collarStand')
  near(stand.neck, store.get('coat.back.neck') + store.get('coat.front.neck') + ext, 1, 'stand to neckline')
  near(store.get('coat.collar').neck, stand.outer - ext, 1, 'collar to stand')

  // Pockets: clear of the strap and the side seam, below the waist and above the hem
  const w = store.get('coat.welts').hand
  assert.ok(w.x0 - w.welt > ext + 10, 'pocket clear of the strap')
  assert.ok(w.x1 < Math.min(f.sideWaist.x, f.seat.x, f.hem.x) - 10, `pocket clear of the side: ${w.x1.toFixed(0)}`)
  assert.ok(w.y0 > f.cfWaist.y && w.y1 < f.cfHem.y - m.waistToSeat * 0.25, 'pocket between waist and hem')

  // Straps and belt
  assert.equal(P('sleeveStrap').hidden, !o.sleeveStraps, 'sleeve straps')
  if (o.sleeveStraps) assert.ok(P('sleeveStrap').points.c0.dist(P('sleeveStrap').points.c1) > store.get('coat.sleeveStrap').round, 'strap laps')
  assert.equal(P('belt').hidden, !o.belt, 'belt')
  assert.equal(P('beltLoops').hidden, !o.belt, 'belt loops')
  if (o.belt) assert.ok(store.get('trousers.strips.belt').length >= m.waist * 1.8, 'belt ties')
})
