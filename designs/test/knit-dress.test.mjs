import { test } from 'node:test'
import assert from 'node:assert/strict'
import { KnitDress } from '../knit-dress/src/index.mjs'
import { near, sets } from './coat-checks.mjs'
import { checkKnitClean } from './knit-checks.mjs'

const variants = {
  default: {},
  midi: { dressLength: 1.5, hemFlare: 0.42 },
  'long-sleeves': { sleeves: 'long', frontNeckDepth: 0.4, backNeckDepth: 0.12, armholeDrop: 0 },
  'short-sleeves': { sleeves: 'short', backNeckDepth: 0.2, armholeDrop: 0 },
  // Every setting at one end, then at the other; then the most the seams can be asked to shape
  least: { chestEase: -0.12, waistEase: -0.08, seatEase: -0.1, bodyLength: -0.08, armholeDrop: 0, seamShaping: 0, panelPlace: 0.45, panelStart: 0.3, dressLength: 0.65, hemFlare: 0, neckWidth: 0.19, frontNeckDepth: 0.25, backNeckDepth: 0.1, strapWidth: 0.07, bindingWidth: 0.02, bindingStretch: 0 },
  most: { chestEase: 0.08, waistEase: 0.2, seatEase: 0.12, bodyLength: 0.08, armholeDrop: 0.3, seamShaping: 0.5, panelPlace: 0.7, panelStart: 0.7, dressLength: 1.7, hemFlare: 0.7, neckWidth: 0.3, frontNeckDepth: 1, backNeckDepth: 1, strapWidth: 0.26, bindingWidth: 0.06, bindingStretch: 0.2 },
  shaped: { waistEase: -0.08, chestEase: 0.08, seatEase: 0.12, seamShaping: 0.5, panelPlace: 0.45, panelStart: 0.3, sleeves: 'long', shoulderWidth: 1 },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, m] of Object.entries(sets)) {
  test(`knit dress ${variant}: ${set}`, () => {
    const pattern = new KnitDress({ measurements: m, options, sa: 10 }).draft()
    const store = checkKnitClean(pattern)
    const o = pattern.settings[0].options
    const [front, side, back, sleeve, neckBinding, armBinding] = ['front', 'side', 'back', 'sleeve', 'neckBinding', 'armholeBinding'].map((k) => pattern.parts[0][`knit-dress.${k}`])
    const [f, s, b] = [front.points, side.points, back.points]
    const length = m.waistToKnee * o.dressLength

    // Seams that sew together, as drawn. Above the waist the panel's two edges curve either way from one line:
    // they differ by a few mm, eased in; below it every seam is as long as the skirt
    const [pf, ps] = [front.paths.panelSeam, side.paths.panelSeam]
    assert.ok(Math.abs(pf.length() / ps.length() - 1) <= 0.0125, `panel seams ${pf.length().toFixed(1)} and ${ps.length().toFixed(1)}`)
    near(side.paths.sideSeam.length(), back.paths.sideSeam.length(), 0.01, 'side seams')
    near(f.neck.dist(f.shoulder), b.neck.dist(b.shoulder), 0.01, 'shoulders')
    for (const [k, path, waist] of [['front', pf, f.waistPanel], ['side front', ps, s.waistPanel], ['back', back.paths.centreSeam, b.waistCentre]]) near(path.split(waist)[1].length(), length, 0.5, `${k} waist to hem`)
    near(side.paths.sideSeam.split(s.waistSide)[0].length(), length, 0.5, 'side waist to hem')
    near(f.hemCentre.y - f.waistPanel.y, length, 0.01, 'front waist to hem')
    // The hem meets the seams it's cut at within a couple of degrees of square
    for (const [k, part, p, seamIn] of [['side front', side, s.hemSide, s.waistSide], ['back', back, b.hemSide, b.waistSide]]) {
      const [h, q] = [part.paths.hem.shiftFractionAlong(0.98), seamIn]
      const turn = Math.abs(((p.angle(h) - p.angle(q) + 540) % 360) - 180)
      assert.ok(turn > 80 && turn < 100, `${k} hem corner ${turn.toFixed(0)}`)
    }

    // Round the body, every piece added up
    const span = (part, y) => {
      const xs = part.paths.seam.intersectsY(y).map((q) => q.x)
      return Math.max(...xs) - Math.min(...xs)
    }
    const round = (y) => 2 * (span(front, y) + span(side, y) + span(back, y))
    const [chest, waist, seat] = [b.underarm.y + 1, b.waistSide.y + 0.3, b.waistSide.y + m.waistToSeat].map(round)
    assert.ok(Math.abs(chest / (m.chest * (1 + o.chestEase)) - 1) < 0.075, `chest ${chest.toFixed(0)} on ${m.chest}`)
    assert.ok(waist >= m.waist * (1 + o.waistEase) - 2, `waist ${waist.toFixed(0)} on ${m.waist}`)
    assert.ok(m.chest / waist - 1 <= 0.41, `waist stretches ${(100 * (m.chest / waist - 1)).toFixed(0)}% over the chest`)
    assert.ok(seat >= m.seat * (1 + o.seatEase) - 2, `seat ${seat.toFixed(0)} on ${m.seat}`)
    const hem = 2 * (front.paths.hem.length() + side.paths.hem.length() + back.paths.hem.length())
    assert.ok(hem >= m.seat * (1 + o.seatEase) * (1 + Math.max(o.hemFlare, (o.dressLength - 1) * 0.5)) * 0.985, `hem ${hem.toFixed(0)}`)

    // The neck passes the head, below the shoulders and clear of the waist; the straps are wide enough to bind
    const neck = 2 * (store.get('suit.front').neck + store.get('suit.back').neck)
    assert.ok(m.head / neck - 1 <= 0.36, `neck stretches ${(100 * (m.head / neck - 1)).toFixed(0)}% over the head`)
    assert.ok(f.neckCentre.y < f.waistPanel.y - 50, 'front neck above the waist')
    assert.ok(f.neck.dist(f.shoulder) >= 17, `strap ${f.neck.dist(f.shoulder).toFixed(0)}`)
    assert.ok(f.shoulder.x < b.underarm.x, 'shoulder inside the underarm')
    // Panels wide enough to handle, the seam between the neck and the side
    assert.ok(s.waistSide.x - s.waistPanel.x > 30, 'side front at the waist')
    assert.ok(s.underarm.x - s.panelTop.x > 10, 'side front under the arm')
    assert.ok(pf.bbox().topLeft.x > 30, 'centre front beside the neck')

    // The armhole: its pieces make up the back's; the binding or the sleeve fits it
    const hole = back.paths.armhole.length()
    near(front.paths.armhole.length() + side.paths.armhole.length(), hole, 0.5, 'front armhole in two')
    assert.ok(2 * hole >= m.biceps * 1.1, `armhole ${(2 * hole).toFixed(0)} on an arm of ${m.biceps}`)
    near(neckBinding.points.c0.dist(neckBinding.points.c1), neck * (1 - o.bindingStretch), 0.5, 'neck binding')
    assert.equal(sleeve.hidden, o.sleeves === 'none', 'sleeves only when chosen')
    assert.equal(armBinding.hidden, o.sleeves !== 'none', 'armhole bindings only without sleeves')
    if (o.sleeves === 'none') near(armBinding.points.c0.dist(armBinding.points.c1), 2 * hole * (1 - o.bindingStretch), 0.5, 'armhole binding')
    else {
      near(store.get('suit.sleeve').cap, hole, 1, 'sleeve cap, half')
      assert.ok(2 * sleeve.points.underarm.x >= m.biceps * 0.86, 'sleeve round the arm')
    }
  })
}

test('knit dress: more seam shaping narrows the side seam, not the dress', () => {
  const at = (seamShaping) => new KnitDress({ measurements: sets.cisFemaleAdult36, options: { seamShaping }, sa: 0 }).draft().parts[0]
  const [none, most] = [at(0), at(0.5)]
  const waist = (p) => p['knit-dress.back'].points.waistSide.x - p['knit-dress.back'].points.waistCentre.x
  near(waist(none), waist(most), 0.01, 'back waist')
  assert.ok(most['knit-dress.back'].points.waistSide.x > none['knit-dress.back'].points.waistSide.x + 10, 'side seam straighter')
})
