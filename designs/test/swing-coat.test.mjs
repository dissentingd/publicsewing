import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SwingCoat } from '../swing-coat/src/index.mjs'
import { checkClean, near, sets } from './coat-checks.mjs'

const id = 'swing-coat'
const variants = {
  default: {},
  jacket: { coatLength: 0.22 },
  'bracelet-sleeves': { sleeveLength: 0.8, sleeveWidth: 0.9, swing: 0.16 },
  // Every setting at one end, then at the other
  least: { chestEase: 0.1, bicepsEase: 0.25, underarmDrop: 0.02, armLift: 0, neckRoom: 0.06, coatLength: 0.15, swing: 0.04, panelPlace: 0.4, raglanNeck: 0.15, sleeveLength: 0.55, sleeveWidth: 0.55, buttonStand: 0.02, buttons: 1, buttonFoot: 0.45, facingWidth: 0.06, collarWidth: 0.12, collarTurn: 6, collarPoint: 0 },
  most: { chestEase: 0.35, bicepsEase: 0.8, underarmDrop: 0.12, armLift: 0.22, neckRoom: 0.3, coatLength: 0.85, swing: 0.24, panelPlace: 0.75, raglanNeck: 0.55, sleeveLength: 1.1, sleeveWidth: 1.05, buttonStand: 0.06, buttons: 6, buttonFoot: 1.3, facingWidth: 0.13, collarWidth: 0.32, collarTurn: 45, collarPoint: 0.14, pockets: false },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, m] of Object.entries(sets)) {
  test(`swing coat ${variant}: ${set}`, () => {
    const pattern = new SwingCoat({ measurements: m, options, sa: 10 }).draft()
    const store = checkClean(pattern)
    const o = pattern.settings[0].options
    const P = (k) => pattern.parts[0][`${id}.${k}`]
    const len = (k, path) => P(k).paths[path].length()
    const [bc, sb, fc, sf, sl, facing] = ['backCentre', 'sideBack', 'frontCentre', 'sideFront', 'sleeve', 'facing'].map(P)
    const ext = m.chest * o.buttonStand

    // Each seam, as drawn on the pieces it joins
    near(len('backCentre', 'panel'), len('sideBack', 'panel'), 0.1, 'back panel seam')
    near(len('frontCentre', 'panel'), len('sideFront', 'panel'), 0.1, 'front panel seam')
    near(len('sideBack', 'side'), len('sideFront', 'side'), 0.1, 'side seam')
    near(len('sleeve', 'raglanBack'), len('backCentre', 'raglan') + len('sideBack', 'raglan'), 0.5, 'back raglan')
    near(len('sleeve', 'raglanFront'), len('frontCentre', 'raglan') + len('sideFront', 'raglan'), 0.5, 'front raglan')
    near(len('sleeve', 'underFront'), len('sleeve', 'underBack'), 0.5, 'sleeve underarm')
    // The sleeve's notches meet the panel seams
    near(sl.paths.raglanBack.split(sl.points.panelBack)[0].length(), len('backCentre', 'raglan'), 0.5, 'back notch')
    near(sl.paths.raglanFront.split(sl.points.panelFront)[0].length(), len('frontCentre', 'raglan'), 0.5, 'front notch')

    // The neck goes round the wearer's, with the room asked for, and the collar round it to the middle of the button stand
    const neck = len('backCentre', 'neck') + len('sleeve', 'neck') + len('frontCentre', 'neck')
    assert.ok(2 * (neck - ext) > m.neck * 1.03, `neck ${(2 * (neck - ext)).toFixed(0)} on ${m.neck}`)
    near(store.get('coat.collar').neck, neck - ext / 2, 1, 'collar to neckline')

    // Round the body: each piece's width at a height, twice over; the fronts from the centre
    const width = (part, y, from) => {
      const xs = part.paths.seam.intersectsY(y).map((q) => q.x)
      return Math.max(...xs) - (from ?? Math.min(...xs))
    }
    const round = (y) => 2 * (width(bc, y, 0) + width(sb, y) + width(fc, y, 0) + width(sf, y))
    const foot = fc.points.centreHem.y
    const waistY = m.hpsToWaistBack
    assert.ok(round(waistY) > m.waist * 1.12, `waist ${round(waistY).toFixed(0)} on ${m.waist}`)
    // (the panels' feet curve up a little at their edges)
    if (waistY + m.waistToSeat < Math.min(sb.points.panelFoot.y, sf.points.sideHem.y) - 2) assert.ok(round(waistY + m.waistToSeat) > m.seat * 1.12, `seat ${round(waistY + m.waistToSeat).toFixed(0)} on ${m.seat}`)
    // At the underarm the body itself, before the flare has added much
    assert.ok(4 * sb.points.underarm.x >= m.chest * (1 + o.chestEase) - 1, 'chest')

    // The arm: round it, and from the neck point to the wrist
    const s = sl.points
    assert.ok(s.underarmFront.x - s.underarmBack.x > m.biceps * (1 + o.bicepsEase), 'sleeve round the arm')
    const there = m.wrist + (m.biceps - m.wrist) * Math.min(1, Math.max(0, 1 - o.sleeveLength) * 1.4)
    assert.ok(s.wristFront.x - s.wristBack.x > there * 1.2, 'the sleeve\'s end goes round the arm there, and over the hand')
    // (y runs along the arm: the end is square to it, so both its corners are at its length)
    const half = m.neck * (1 + o.neckRoom) * 0.18
    near(s.wristFront.y, m.shoulderToShoulder / 2 - half + m.shoulderToWrist * o.sleeveLength, 1, 'sleeve length')
    near(s.wristFront.y, s.wristBack.y, 0.1, 'level sleeve end')
    assert.ok(s.underarmFront.y > s.neckFront.y + 40 && s.underarmFront.y < s.wristFront.y - 25, 'underarm between neck and wrist')

    // The facing is the front's own edge and neck, and stops short of the panel seam at the raglan
    near(facing.points.edgeNeck.dist(facing.points.centreHem), fc.points.edgeNeck.dist(fc.points.centreHem), 0.1, 'facing down the front')
    near(len('facing', 'neck'), len('frontCentre', 'neck'), 0.1, 'facing round the neck')
    assert.ok(facing.points.facingTop.x < fc.points.panelTop.x, 'facing within the front')

    // Buttons on the front, below the neck and above the hem
    const ys = Object.entries(fc.snippets).filter(([k]) => /^button\d/.test(k)).map(([, q]) => q.anchor.y)
    assert.equal(ys.length, o.buttons, 'buttons')
    assert.ok(Math.min(...ys) > fc.points.centreNeck.y + 5 && Math.max(...ys) < foot - 10, 'buttons on the front')

    // Pockets: the opening level on both pieces, on the seam, as long as the bag's edge
    assert.equal(P('pocketBag').hidden, !o.pockets, 'pocket bags')
    if (o.pockets) {
      for (const k of ['pocketTop', 'pocketFoot']) near(fc.points[k].dist(fc.points.panelTop), sf.points[k].dist(sf.points.panelTop), 0.1, k)
      near(fc.points.pocketTop.dist(fc.points.pocketFoot), P('pocketBag').points.c0.dist(P('pocketBag').points.c1), 0.1, 'opening to bag')
      assert.ok(fc.points.pocketFoot.dist(fc.points.panelTop) < len('frontCentre', 'panel') - 30, 'pocket above the hem')
      assert.ok(fc.points.pocketTop.dist(fc.points.panelTop) > 20, 'pocket below the raglan')
    }
  })
}

test('swing coat: more arm lift lengthens the underarm and nothing else', () => {
  const at = (armLift) => new SwingCoat({ measurements: sets.cisFemaleAdult36, options: { armLift }, sa: 0 }).draft().parts[0][`${id}.sleeve`]
  const [a, b] = [at(0), at(0.15)]
  assert.ok(b.paths.underFront.length() > a.paths.underFront.length() + sets.cisFemaleAdult36.biceps * 0.12, 'underarm')
  for (const k of ['raglanFront', 'raglanBack', 'neck', 'hem']) near(a.paths[k].length(), b.paths[k].length(), 0.1, k)
})
