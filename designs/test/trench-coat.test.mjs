import assert from 'node:assert/strict'
import { TrenchCoat } from '../trench-coat/src/index.mjs'
import { testCoat, near } from './coat-checks.mjs'

const variants = {
  default: {},
  'patch-pockets': { handPockets: false, lowerPockets: true },
  short: { lengthBelowWaist: 1.7, buttons: 3 },
  plain: { stormFlaps: false, backPleat: false, shoulderStraps: false, sleeveStraps: false, belt: false, throatTab: false, handPockets: false, lining: false, hemFlare: 0 },
  apart: { frontFlapDepth: 0.98, backFlapDepth: 0.5, backPleatTop: 0.9, backPleatWidth: 0.08, hemFlare: 0.1, buttons: 5, buttonTop: -0.5, beltWidth: 0.07, strapSize: 0.3, standHeight: 0.14, collarWidth: 0.28, lengthBelowWaist: 3.4, lowerPockets: true },
}

testCoat('trench coat', TrenchCoat, 'mackinaw.front', variants, (pattern) => {
  const store = pattern.setStores[0]
  const o = pattern.settings[0].options
  const parts = pattern.parts[0]
  const shown = (k) => !parts[k].hidden
  const front = parts['mackinaw.front']
  const back = parts['mackinaw.back']
  const F = front.points
  const B = back.points
  // Collar: the stand from gorge to gorge, leaning in, and the fall on it
  const stand = store.get('coat.collarStand')
  near(stand.neck, stand.target, 1, 'stand vs neckline')
  near(store.get('coat.collar').neck, stand.outer, 1, 'fall vs stand')
  const st = parts['mackinaw.collar'].points
  assert.ok(st.frontNeck.y > st.cbNeck.y, 'the stand curves up to the front')
  assert.ok(store.get('coat.lapel').breakY > F.cfNeck.y, 'lapel breaks below the neck')
  // Storm flaps: the coat's own shoulder and armhole, ending above the underarm, on the coat
  for (const [k, P, name] of [['front', F, 'trench-coat.frontFlap'], ['back', B, 'trench-coat.backFlap']]) {
    assert.equal(shown(name), o.stormFlaps, `${k} storm flap only when chosen`)
    if (!o.stormFlaps) continue
    const f = store.get(`coat.stormFlap.${k}`)
    near(f.shoulder, store.get(`coat.${k}`).shoulder, 0.1, `${k} flap shoulder`)
    assert.ok(f.arm.y < P.armhole.y && f.arm.y > P.s3ArmholeSplit.y, `${k} flap ends on the armhole`)
    assert.ok(f.foot.y > f.arm.y && f.foot.y < P[k === 'back' ? 'cbWaist' : 'cfWaist'].y, `${k} flap hangs to above the waist`)
    assert.ok(f.foot.x < f.arm.x - 20, `${k} flap has width`)
  }
  // The pleat: below the waist, through the hem, its facing as long and twice as deep; not a vent
  assert.equal(shown('trench-coat.pleatFacing'), o.backPleat, 'pleat facing only with a pleat')
  assert.equal(store.get('coat.vent', null), null, 'no vent')
  if (o.backPleat) {
    const p = store.get('coat.backPleat')
    assert.ok(p.top > B.cbWaist.y && p.length > 60, `pleat ${p.length.toFixed(0)} long, below the waist`)
    const facing = store.get('trousers.strips.pleatFacing')
    near(facing.length, B.ventCorner.dist(B.ventHem), 0.5, 'facing as long as the pleat')
    near(facing.width, 2 * p.width, 0.1, 'facing spans both sides')
    assert.equal(back.paths.sa.intersects(back.paths.seam).length, 0, "the pleat corner's allowance is clear of the seam")
  }
  // The belt lies between two pairs of buttons, and goes round the coat's wearer to buckle
  if (o.belt) {
    const belt = store.get('coat.belt')
    const ys = Object.entries(front.snippets).filter(([k]) => k.startsWith('button0_')).map(([, s]) => s.anchor.y)
    for (const y of ys) assert.ok(y < belt.y - 5 || y > belt.y + belt.w + 5, `button at ${y.toFixed(0)} clear of the belt ${belt.y.toFixed(0)}-${(belt.y + belt.w).toFixed(0)}`)
    assert.ok(2 * store.get('trousers.strips.beltHalf').length > pattern.settings[0].measurements.waist * 1.2, 'belt goes round')
  }
  // Every button is on the front, above the hem
  for (const [k, s] of Object.entries(front.snippets)) if (k.startsWith('button')) assert.ok(s.anchor.y < F.cfHem.y - 10, 'buttons above the hem')
  // Straps: round the sleeve and lapping, within the sleeve; along the shoulder, short of the neck
  assert.equal(shown('trench-coat.sleeveStrap'), o.sleeveStraps, 'sleeve straps only when chosen')
  if (o.sleeveStraps) {
    const s = store.get('coat.sleeveStrap')
    const sl = parts['mackinaw.sleeve'].points
    assert.ok(sl.strapTopLeft.y > sl.bicepsLeft.y && sl.strapBottomLeft.y < sl.wristLeft.y, 'strap between elbow and hem')
    assert.ok(parts['trench-coat.sleeveStrap'].points.c1.x > s.round, 'strap laps past the seam')
  }
  if (o.shoulderStraps) assert.ok(parts['trench-coat.shoulderStrap'].points.c1.x < store.get('coat.front').shoulder, 'shoulder strap on the shoulder')
  // Slanted pocket clear of the inner buttons, the side seam and the hem
  const w = store.get('coat.welts', null)?.hand
  if (w && o.handPockets) {
    const { ext } = store.get('coat.frontEdge')
    assert.ok(w.x0 > ext * o.buttonRow + 10 && w.x1 < F.hem.x && w.y1 < F.cfHem.y, 'pocket on the front')
    if (o.belt) assert.ok(w.y0 > store.get('coat.belt').y + store.get('coat.belt').w, 'pocket below the belt')
  }
  // The lining's halves meet on the shoulder
  const [fl, bl] = ['frontLining', 'backLining'].map((k) => store.get(`coat.${k}`, null))
  if (fl && bl) near(fl.shoulder, bl.shoulder, 0.5, 'lining shoulders')
})
