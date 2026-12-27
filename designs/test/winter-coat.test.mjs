import assert from 'node:assert/strict'
import { WinterCoat } from '../winter-coat/src/index.mjs'
import { testCoat, near } from './coat-checks.mjs'

// The armhole's pieces add up to the armhole the sleeve was fitted to; the yoke seams stay
// above the underarm; the pocket stays below the yoke
function yokes(pattern) {
  const store = pattern.setStores[0]
  const back = store.get('coat.backArmhole')
  near(back.below + back.above, store.get('library.sleeve.backArmholeLength'), 0.5, 'back armhole')
  const front = store.get('coat.frontYoke')
  near(front.below + front.above, store.get('library.sleeve.frontArmholeLength'), 0.5, 'front armhole')
  const fp = pattern.parts[0]['wintercoat.front'].points
  // The funnel: front edge to front edge, buttoned on CF, no narrower at the top than the neckline
  const collar = pattern.parts[0]['wintercoat.collar']
  if (pattern.settings[0].options.funnel) {
    const c = store.get('coat.collar')
    near(c.neck, store.get('coat.back').neck + store.get('coat.front').neck + store.get('coat.frontEdge').ext, 1, 'funnel to the front edges')
    assert.equal(Object.keys(collar.snippets).filter((k) => k.startsWith('button')).length, 2, 'funnel buttons')
    assert.ok(collar.points.cfOuter.x >= collar.points.cfNeck.x - 0.01, 'the funnel is as wide at the top')
  } else assert.ok(!collar.snippets.button0, 'no buttons on the turn-down collar')
  // The hidden stand: joined to the fall along equal edges, and only when the turn-down collar is there
  const o = pattern.settings[0].options
  const hidden = store.get('coat.hiddenStand', null)
  assert.equal(Boolean(hidden), Boolean(o.hiddenStand && !o.funnel && !o.hood), 'hidden stand when chosen')
  if (hidden) {
    near(hidden.stand, hidden.fall, 0.5, 'stand to fall')
    assert.ok(hidden.outer > store.get('coat.collar').neck, 'the outer edge is longer than the neck seam')
  }
  assert.ok(fp.armYoke.y < fp.armhole.y && fp.edgeYoke.y < fp.armhole.y, 'front yoke above the underarm')
  // A zip under a flap: the fronts meet at CF, and the flap's buttonholes come over the other front's buttons
  const base = pattern.parts[0]['wintercoat.frontBase'].points
  const flap = pattern.parts[0]['wintercoat.zipFlap']
  const zipped = Boolean(o.zipFlap && !o.funnel)
  assert.equal(!flap.hidden, zipped, 'zip flap')
  assert.equal(Math.abs(base.edgeNeck.x) < 0.01, zipped, 'a zip front meets at CF, a button front laps')
  if (zipped) {
    const f = store.get('coat.zipFlap')
    const b = store.get('coat.buttons')
    assert.ok(f.length > store.get('coat.zip').length - 20 && f.length < store.get('coat.zip').length, 'the flap covers the zip, clear of the neck seam and hem')
    assert.equal(Object.values(flap.snippets).filter((s) => s.def === 'buttonhole').length, b.count, 'a buttonhole for each button')
    for (let i = 0; i < b.count; i++) {
      const [hole, button] = [flap.points[`button0_${i}`], base[`button0_${i}`]]
      near(hole.y, button.y, 0.01, 'buttonhole level with its button')
      // Each as far from its own front's CF line, on the other side of it
      near(hole.x + button.x, 2 * (button.x - b.rows[0]), 0.01, 'buttonhole over its button')
      assert.ok(b.rows[0] > 15 && b.rows[0] < f.width - 10, 'button past the zip, inside the flap')
    }
  }
  const welts = store.get('coat.welts', null)
  if (welts) assert.ok(Math.min(welts.hand.y0, welts.hand.y1) > fp.edgeYoke.y, 'pocket below the yoke')
}

testCoat('winter coat', WinterCoat, 'wintercoat.frontBase', {
  default: {},
  hood: { hood: true },
  hiddenStand: { hiddenStand: true },
  hiddenStandMost: { hiddenStand: true, hiddenStandHeight: 0.42, standCurve: 16, fallCurve: 30 },
  funnel: { funnel: true, collarEase: 0.22 },
  tallFunnel: { funnel: true, funnelHeight: 0.32, funnelFlare: 12 },
  zipFlap: { zipFlap: true },
  zipHood: { zipFlap: true, hood: true, zipFlapWidth: 0.08, buttons: 7, lining: false },
  zipStand: { zipFlap: true, hiddenStand: true, zipFlapWidth: 0.04 },
  zipFunnel: { zipFlap: true, funnel: true, collarEase: 0.22 },
  hooded: { hood: true, lining: false, handPockets: false, buttons: 6, lengthBelowWaist: 1.6 },
}, yokes)
