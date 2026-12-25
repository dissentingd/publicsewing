import assert from 'node:assert/strict'
import { Bodysuit } from '../bodysuit/src/index.mjs'
import { near } from './coat-checks.mjs'
import { testBodysuit, STRETCH } from './bodysuit-checks.mjs'

const variants = {
  default: {},
  'short-sleeves': { sleeves: 'short' },
  leotard: { snapCrotch: false, neckWidth: 0.28, frontNeckDepth: 0.8, backNeckDepth: 1, chestEase: -0.11, seatEase: -0.12, legCut: 0.36 },
  sleeveless: { sleeves: 'none', shoulderWidth: 0.7, frontNeckDepth: 0.6, backNeckDepth: 0.4 },
  closed: { snapCrotch: false },
  apart: { chestEase: -0.2, waistEase: -0.2, seatEase: -0.2, bicepsEase: -0.18, wristEase: -0.1, crotchEase: -0.12, neckWidth: 0.32, shoulderWidth: 1, legCut: 0.15, sleeveLength: 0.7 },
}

testBodysuit('bodysuit', Bodysuit, 'bodysuit', variants, ({ store, f, b, m, o, parts }) => {
  const neck = 2 * (f.neck + b.neck)
  const P = parts['bodysuit.front'].points
  const G = parts['bodysuit.gusset'].points
  if (o.snapCrotch) {
    // Over the head, the snaps open: the front and the gusset lap by the same amount
    assert.ok(m.head / neck - 1 < STRETCH, `neck stretches ${(100 * (m.head / neck - 1)).toFixed(0)}% over the head`)
    near(P.lapCentre.y - P.crotchCentre.y, 18, 0.01, "the front's lap")
    near(G.frontCentre.y - G.lapCentre.y, 18, 0.01, "the gusset's lap")
    const snaps = (k) => Object.entries(parts[`bodysuit.${k}`].snippets).filter(([n]) => n.startsWith('snap')).map(([, s]) => s.anchor.x)
    assert.deepEqual(snaps('front').map(Math.round), snaps('gusset').map(Math.round), 'snaps meet')
  } else {
    // Stepped into through the neck, whatever neckline is asked for
    assert.ok(m.seat / neck - 1 < STRETCH, `neck stretches ${(100 * (m.seat / neck - 1)).toFixed(0)}% over the seat`)
    near(P.lapCentre.y, P.crotchCentre.y, 0.01, 'no lap on a closed crotch')
  }
  const sl = store.get('suit.sleeve', null)
  assert.equal(Boolean(sl), o.sleeves !== 'none', 'sleeves unless turned off')
  assert.equal(parts['bodysuit.armElastic'].hidden, o.sleeves !== 'none', 'armhole elastic only without sleeves')
  if (sl) {
    // The cap is the armhole's length, front and back, and has some height; the sleeve goes on the arm
    near(2 * sl.cap, f.armhole + b.armhole, 0.5, 'sleeve cap vs armhole')
    assert.ok(sl.height > sl.half * 0.35 && sl.height < sl.half * 2.2, `cap ${sl.height.toFixed(0)} high on a half sleeve ${sl.half.toFixed(0)}`)
    assert.ok(m.biceps / (2 * sl.half) - 1 < STRETCH, `sleeve ${(2 * sl.half).toFixed(0)} on an arm of ${m.biceps}`)
    assert.ok(sl.hem <= sl.half + 0.01 && sl.length > sl.height + 20, 'sleeve tapers below the cap')
    // A long one reaches the wrist from the shoulder point
    if (o.sleeves === 'long') near(sl.length - f.setIn, m.shoulderToWrist * o.sleeveLength, 1, 'sleeve length')
  }
})
