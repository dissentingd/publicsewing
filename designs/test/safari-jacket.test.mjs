import assert from 'node:assert/strict'
import { SafariJacket } from '../safari-jacket/src/index.mjs'
import { near, testCoat } from './coat-checks.mjs'

const id = 'safari-jacket'

testCoat('safari jacket', SafariJacket, `${id}.front`, {
  default: {},
  'short-sleeves': { sleeveLengthBonus: -0.6 },
  'back-belt': { beltStyle: 'back' },
  // Everything at its tightest: the most buttons and widest belt on the shortest jacket
  crowded: { buttons: 6, beltWidth: 0.06, lengthBelowWaist: 1.05, ventLength: 0.9, waistEase: 0.12, pocketShape: 'pointed', pocketPleat: 0.12, strapSize: 0.3 },
  plain: { buttons: 4, beltStyle: 'none', breastPockets: false, lowerPockets: false, shoulderStraps: false, vent: false, waistShaping: false, lengthBelowWaist: 2.2, hemFlare: 0.06 },
}, (pattern) => {
  const store = pattern.setStores[0]
  const o = pattern.settings[0].options
  const m = pattern.settings[0].measurements
  const P = (k) => pattern.parts[0][`${id}.${k}`]
  const [front, back] = [P('front'), P('back')]
  const F = front.points
  const shown = (k) => !P(k).hidden

  // Buttons: evenly spaced down the front, above the hem; a full belt lies midway between two, clear of both
  const ys = Object.entries(front.snippets).filter(([k]) => k.startsWith('button0_')).map(([, s]) => s.anchor.y).sort((a, b) => a - b)
  assert.equal(ys.length, o.buttons, 'buttons')
  const gaps = ys.slice(1).map((y, i) => y - ys[i])
  near(Math.min(...gaps), Math.max(...gaps), 0.5, 'even buttons')
  assert.ok(gaps[0] > 25, `buttons ${gaps[0].toFixed(0)} apart`)
  assert.ok(ys.at(-1) < F.cfHem.y - 20, 'last button above the hem')
  const belt = store.get('coat.belt', null)
  if (o.beltStyle === 'full') for (const y of ys) {
    const off = Math.max(belt.y - y, y - belt.y - belt.w)
    assert.ok(off > 7, `button ${off.toFixed(0)} from the belt`)
  }

  // Belts: only the one chosen. The full one goes round the jacket and laps; the half one is shorter than the back
  assert.deepEqual([shown('beltHalf'), shown('beltLoops'), shown('halfBelt')], [o.beltStyle === 'full', o.beltStyle === 'full', o.beltStyle === 'back'], 'belt pieces')
  const strips = store.get('trousers.strips', {})
  const waist = 2 * (store.get('coat.back').waist + store.get('coat.front').waist)
  if (o.beltStyle === 'full') {
    assert.ok(2 * strips.beltHalf.length > Math.min(waist, m.waist * 1.15) + 100, `belt ${(2 * strips.beltHalf.length).toFixed(0)} round ${waist.toFixed(0)}`)
    assert.ok(strips.beltLoops.length >= 4 * (belt.w + 30), 'four loops')
  }
  if (o.beltStyle === 'back') near(strips.halfBelt.length, 2 * back.points.sideWaist.x * (1 - o.backBeltPull), 1, 'half belt across the back')

  // Pockets: there when chosen, above and below the belt, clear of the armhole, the hem and each other
  for (const [k, on] of [['breast', o.breastPockets], ['lower', o.lowerPockets]]) for (const piece of ['Pocket', 'Flap']) assert.equal(shown(k + piece), on, `${k}${piece}`)
  const p = store.get('coat.pockets')
  if (o.breastPockets) {
    const flap = front.paths.breastPocketFlap.bbox()
    assert.ok(p.breast.h > 60 && p.breast.y + p.breast.h < F.cfWaist.y - 5, 'breast pocket above the waist')
    if (belt) assert.ok(p.breast.y + p.breast.h < belt.y - 5, 'breast pocket above the belt')
    assert.ok(flap.topLeft.x > 8 && flap.bottomRight.x < F.armholeHollow.x - 3, 'breast flap between the buttons and the armhole')
    assert.ok(flap.bottomRight.y < p.breast.y + p.breast.h * 0.6, 'breast flap shorter than its pocket')
  }
  if (o.lowerPockets) {
    const flap = front.paths.lowerPocketFlap.bbox()
    assert.ok(flap.topLeft.y > F.cfWaist.y + 5 && (!belt || flap.topLeft.y > belt.y + belt.w + 5), 'lower flap below the belt')
    assert.ok(p.lower.h > 60 && p.lower.y + p.lower.h < F.cfHem.y - 10, 'lower pocket above the hem')
    assert.ok(flap.bottomRight.x < F.sideWaist.x, 'lower flap clear of the side seam')
  }

  // The collar: its two layers joined along equal edges, on the whole neckline to the button stand
  const hidden = store.get('coat.hiddenStand')
  near(hidden.stand, hidden.fall, 0.5, 'collar to its stand')
  assert.ok(hidden.outer > store.get('coat.collar').neck, 'the collar\'s outer edge is longer than its neck')

  // Straps on the shoulder, short of the collar; the vent below the belt; the sleeve long or above the elbow
  assert.equal(shown('shoulderStrap'), o.shoulderStraps, 'straps')
  if (o.shoulderStraps) assert.ok(P('shoulderStrap').paths.seam.bbox().bottomRight.x - P('shoulderStrap').paths.seam.bbox().topLeft.x < store.get('coat.front').shoulder, 'strap on the shoulder')
  const vent = store.get('coat.vent', null)
  assert.equal(Boolean(vent), o.vent, 'vent')
  if (vent) assert.ok(vent.length > 40 && vent.top > back.points.cbWaist.y + (belt ? belt.w / 2 + 3 : 0), 'vent below the belt')
  const s = P('sleeve').points
  const long = (s.centerWrist.y - s.sleeveTip.y) / m.shoulderToWrist
  if (o.sleeveLengthBonus < -0.5) assert.ok(long > 0.3 && long < 0.55 && s.wristRight.x * 2 > m.biceps * 1.05, 'short sleeve above the elbow, round the arm')
  else near(long, 1 + o.sleeveLengthBonus, 0.02, 'sleeve length')
})
