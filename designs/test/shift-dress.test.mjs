import assert from 'node:assert/strict'
import { ShiftDress } from '../shift-dress/src/index.mjs'
import { testYoke } from './yoke-checks.mjs'

// Cap and bell sleeves (lib/sleeve-shapes.mjs)
function shapedSleeve(pattern, store) {
  const { sleeves } = pattern.settings[0].options
  if (sleeves !== 'cap' && sleeves !== 'bell') return
  const parts = pattern.parts[0]
  const sleeve = parts['shift-dress.sleeve']
  const s = store.get('yoke.sleeve')
  assert.ok(parts['shift-dress.sleeveBand'].hidden, 'no sleeve band')
  assert.ok(sleeve.paths.sa.length() > sleeve.paths.seam.length(), 'allowance outside the seam')
  const { cap, hem } = { cap: sleeve.paths.sleevecap, hem: sleeve.paths.hemBase }
  // The hem stays clear of the cap between their shared ends (a cap sleeve's run to points)
  for (let i = 1; i < 20; i++) {
    const h = hem.shiftFractionAlong(i / 20)
    for (const q of cap.intersectsX(h.x)) assert.ok(h.y > q.y + (i < 3 || i > 17 ? 0.5 : 2), `hem below the cap at ${i}/20: ${(h.y - q.y).toFixed(1)} mm`)
  }
  if (sleeves === 'bell') {
    assert.ok(s.hem > s.width * 1.15, `the hem flares: ${s.hem.toFixed(0)} on ${s.width.toFixed(0)}`)
    assert.ok(s.underarm[0] > 10, 'an underarm seam')
    return
  }
  // The notches on back and front sit where the sleeve starts, the same distance from the underarm
  for (const side of ['frontBody', 'backBody']) {
    const p = parts[`shift-dress.${side}`]
    const from = p.paths.seam.split(p.points.sideTop)[1].split(p.points.capSleeveStart)[0]
    assert.ok(Math.abs(from.length() - s.start) < 0.5, `${side} notch at the sleeve's start`)
  }
}

// The turn-back cuff against the sleeve it lies on, measured on the drafted sleeve itself
function turnedBack(pattern, store) {
  const { turnBackCuffs, turnBackDepth, turnBackStand, sleeves } = pattern.settings[0].options
  const parts = pattern.parts[0]
  const cuff = parts['shift-dress.turnBackCuff']
  if (!turnBackCuffs) return assert.ok(cuff.hidden, 'no cuff unless chosen')
  const sleeve = parts['shift-dress.sleeve']
  const depth = pattern.settings[0].measurements.shoulderToWrist * turnBackDepth
  const close = (a, b, by, msg) => assert.ok(Math.abs(a - b) <= by, `${msg}: ${a.toFixed(1)} vs ${b.toFixed(1)}`)
  assert.ok(parts['shift-dress.sleeveBand'].hidden, 'no band under a cuff')
  assert.ok(!sleeve.paths.gathers, 'the sleeve is not gathered')
  close(cuff.paths.sewn.length(), sleeve.paths.hemBase.length(), 0.5, 'sewn edge vs the hem')
  const p = cuff.points
  for (const [a, b] of [[p.sewnLeft, p.freeLeft], [p.sewnRight, p.freeRight]]) close(a.dist(b), depth, 0.1, 'as deep at its ends')
  close(cuff.paths.sewn.shiftFractionAlong(0.5).dist(cuff.paths.free.shiftFractionAlong(0.5)), depth, 0.5, 'and in the middle')
  // The sleeve round where the free edge comes: across a straight one, or along the band's upper edge on a bell
  const [left, right] = [sleeve.points.wristLeft.shiftTowards(sleeve.points.bicepsLeft, depth), sleeve.points.wristRight.shiftTowards(sleeve.points.bicepsRight, depth)]
  const hem = sleeve.paths.hemBase
  let round = left.dist(right)
  if (sleeves === 'bell') {
    round = 0
    let last
    for (let i = 0; i <= 120; i++) {
      const at = hem.shiftAlong(Math.min(Math.max(hem.length() * (i / 120), 0.2), hem.length() - 0.2))
      const [a, b] = [-0.15, 0.15].map((d) => hem.shiftAlong(Math.min(Math.max(hem.length() * (i / 120), 0.2), hem.length() - 0.2) + d))
      const up = [90, -90].map((t) => at.shift(a.angle(b) + t, depth)).sort((m, n) => m.y - n.y)[0]
      if (last) round += last.dist(up)
      last = up
    }
  }
  close(cuff.paths.free.length(), round * (1 + turnBackStand), round * 0.01, 'free edge vs the sleeve under it')
  assert.ok(Math.min(...store.get('yoke.sleeve').underarm) > depth * 1.25, 'the cuff stays below the underarm')
  // It bends to suit: up in the middle on a tapered sleeve, down on a bell
  const bend = p.sewnLeft.y - p.overarm.y
  if (sleeves !== 'bell') assert.ok(bend > 0, 'curves over a tapered sleeve')
  else if (pattern.settings[0].options.bellFlare > 0.5) assert.ok(bend < 0, 'and the other way on a bell')
  const list = store.cutlist['shift-dress.turnBackCuff'].materials
  assert.deepEqual([list.fabric[0].cut, list.interfacing[0].cut], [4, 2], 'two layers each')
}

testYoke(
  'shift-dress',
  ShiftDress,
  {
    default: {},
    half: { neckFinish: 'half' },
    halfSquare: { neckFinish: 'half', neckline: 'square', neckWiden: 0.1, neckDrop: 0.4 },
    halfV: { neckFinish: 'half', neckline: 'v', neckWiden: 0.04, neckDrop: 0.6, halfCollarWidth: 0.3 },
    withCollar: { neckFinish: 'collar', opening: 'front' },
    flat: { neckFinish: 'flat', opening: 'front' },
    flatBack: { neckFinish: 'flat', opening: 'back', flatCollarWidth: 0.32 },
    flatScoop: { neckFinish: 'flat', opening: 'front', neckWiden: 0.08, neckDrop: 0.45 },
    flatSquare: { neckFinish: 'flat', opening: 'front', neckline: 'square', neckWiden: 0.1, neckDrop: 0.4 },
    flatV: { neckFinish: 'flat', opening: 'front', neckline: 'v', neckWiden: 0.04, neckDrop: 0.6 },
    sleeveless: { sleeves: 'none' },
    cap: { sleeves: 'cap' },
    capShort: { sleeves: 'cap', capSleeveLength: 0.09, capSleeveStart: 0.2 },
    capLong: { sleeves: 'cap', capSleeveLength: 0.24, capSleeveStart: 0.5 },
    bell: { sleeves: 'bell' },
    bellShort: { sleeves: 'bell', bellLength: 0.3, bellFlare: 1.6 },
    bellLong: { sleeves: 'bell', bellLength: 1.05, bellFlare: 0.2 },
    cuffs: { turnBackCuffs: true },
    cuffsLong: { turnBackCuffs: true, sleeves: 'long', turnBackDepth: 0.13, turnBackStand: 0.1 },
    cuffsBell: { turnBackCuffs: true, sleeves: 'bell' },
    cuffsShortBell: { turnBackCuffs: true, sleeves: 'bell', bellLength: 0.3, bellFlare: 1.6, turnBackDepth: 0.13 },
    cuffsShallow: { turnBackCuffs: true, turnBackDepth: 0.05, turnBackStand: 0 },
    scoop: { neckWiden: 0.08, neckDrop: 0.45 },
    square: { neckline: 'square', neckWiden: 0.1, neckDrop: 0.4 },
    boat: { neckline: 'boat', neckWiden: 0.2 },
    vNeck: { neckline: 'v', neckWiden: 0.04, neckDrop: 0.6 },
    variant: { sleeves: 'none', neckFinish: 'collar', opening: 'front', hemFlare: 0.1, sideSlit: 0.2 },
  },
  (pattern) => {
    // No yokes: back and front are each one piece, neck to hem
    const store = pattern.setStores[0]
    shapedSleeve(pattern, store)
    turnedBack(pattern, store)
    const flat = store.get('yoke.flatCollar', null)
    assert.equal(Boolean(flat), pattern.settings[0].options.neckFinish === 'flat', 'flat collar when chosen')
    if (flat) {
      assert.ok(Math.abs(flat.neck - flat.target) < 0.5, 'flat collar vs neckline')
      assert.ok(flat.outer > flat.neck * 1.1, 'its outer edge goes round the shoulders')
      assert.ok(flat.least > 0.7, `never pinched: ${flat.least.toFixed(2)} of its width`)
    }
    const half = store.get('yoke.halfCollar', null)
    assert.equal(Boolean(half), pattern.settings[0].options.neckFinish === 'half', 'half collar when chosen')
    if (half) {
      assert.ok(Math.abs(half.neck - half.target) < 0.5, 'half collar vs the front neckline')
      assert.ok(half.shoulder < store.get('yoke.front').shoulder, 'it ends on the shoulder')
      assert.ok(half.least > 0.6, `never pinched: ${half.least.toFixed(2)} of its width`)
    }
    for (const side of ['back', 'front']) assert.ok(store.get(`yoke.${side}`).whole && !store.get(`yoke.${side}`).yoke, `${side} in one piece`)
  },
)
