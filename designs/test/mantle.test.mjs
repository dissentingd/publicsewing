import assert from 'node:assert/strict'
import { Mantle } from '../mantle/src/index.mjs'
import { testCoat, near } from './coat-checks.mjs'

// The hand-warmer pocket stays on the front, clear of the side seam and the hem
const handPocket = (pattern) => {
  const store = pattern.setStores[0]
  const w = store.get('coat.welts')?.hand
  if (!w) return
  const p = pattern.parts[0]['mackinaw.front'].points
  assert.ok(w.len > 3 * w.welt, `hand pocket mouth ${w.len.toFixed(1)}`)
  assert.ok(w.x0 > store.get('coat.frontEdge').ext && w.x1 < p.hem.x, 'hand pocket clear of the edge and side seam')
  assert.ok(w.y1 < p.cfHem.y, 'hand pocket above the hem')
}

// The top button stays below the neck, at every size
const topButton = (pattern) => {
  const f = pattern.parts[0]['mackinaw.front']
  const top = Math.min(...Object.entries(f.snippets).filter(([k]) => k.startsWith('button')).map(([, s]) => s.anchor.y))
  assert.ok(top > f.points.cfNeck.y, `top button ${top.toFixed(1)} below the neck ${f.points.cfNeck.y.toFixed(1)}`)
}

// The lining's front and back meet on the shoulder, below facings of the same width; the vent
// stays below the waist; the lapel breaks below the neck
const liningVentLapel = (pattern) => {
  const store = pattern.setStores[0]
  const fl = store.get('coat.frontLining', null)
  const bl = store.get('coat.backLining', null)
  if (fl && bl) near(fl.shoulder, bl.shoulder, 0.5, 'lining shoulders')
  const vent = store.get('coat.vent', null)
  const back = pattern.parts[0]['mackinaw.back'].points
  if (vent) assert.ok(vent.top > back.cbWaist.y && vent.length > 2 * vent.width, 'vent below the waist')
  const lapel = store.get('coat.lapel', null)
  if (lapel) assert.ok(lapel.breakY > pattern.parts[0]['mackinaw.front'].points.cfNeck.y, 'lapel breaks below the neck')
}

testCoat(
  'mantle',
  Mantle,
  'mackinaw.front',
  {
    default: {},
    splitBack: { backSleeveInOne: false },
    setIn: { sleeveStyle: 'setIn', buttons: 5, armholeDepth: 0.1 },
    ulster: { collarStyle: 'ulster', buttonTop: 1.6, lining: true, hemFlare: 0 },
    plain: { lowerPockets: false, lengthBelowWaist: 1.8, collarStyle: 'military' },
  },
  (pattern) => {
    const options = pattern.settings[0].options
    const joined = pattern.parts[0]['mantle.backSleeveInOne']
    const sourceBack = pattern.parts[0]['mackinaw.back']
    const usesJoinedBack = options.sleeveStyle === 'raglan' && !['ulster', 'shawl'].includes(options.collarStyle) && options.raglanPieces === 'two' && options.backSleeveInOne !== false
    assert.equal(joined.hidden, !usesJoinedBack, 'joined back-and-sleeve piece follows its option')
    assert.equal(sourceBack.hidden, usesJoinedBack, 'separate back is hidden only when replaced by the joined piece')
    if (usesJoinedBack) {
      const store = pattern.setStores[0]
      const sleeve = store.get('mantle.sleeve')
      const { measurements } = pattern.settings[0]
      near(sleeve.raglan, pattern.parts[0]['mackinaw.front'].paths.raglan.length(), 0.5, 'front edge and the back piece\'s top edge')
      near(sleeve.over, sleeve.under, 0.5, 'the sleeve\'s two edges')
      assert.ok(pattern.parts[0]['mackinaw.frontSleeve'].hidden, 'no front sleeve: the back piece carries the whole one')
      assert.ok(sleeve.top > measurements.biceps * 1.15, `sleeve ${sleeve.top.toFixed(0)} goes round the arm ${measurements.biceps}`)
      assert.ok(sleeve.wrist > measurements.wrist * 1.3, `cuff ${sleeve.wrist.toFixed(0)} goes over the hand`)
      const p = joined.points
      near(p.raglanNeck.dist(p.overWrist.shiftFractionTowards(p.underWrist, 0.5)), sourceBack.points.s3CollarSplit.dist(sourceBack.points.s3ArmholeSplit) + measurements.shoulderToWrist * (1 + options.sleeveLengthBonus), 1, 'neck point to wrist')
    }
    handPocket(pattern)
    topButton(pattern)
    liningVentLapel(pattern)
  },
)
