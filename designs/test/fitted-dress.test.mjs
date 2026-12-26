import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FittedDress } from '../fitted-dress/src/index.mjs'
import { testDress, along, onSeam } from './bodice-checks.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

// The zip notch sits on centre back below the waist, above the skirt's hem
const zip = (pattern) => {
  const back = pattern.parts[0]['fitted-dress.skirtBack']
  const notch = Object.values(back.snippets).find((s) => s.def === 'notch')
  assert.ok(notch && notch.anchor.x === 0 && notch.anchor.y > 0, 'zip notch on centre back')
  assert.ok(notch.anchor.y < back.paths.seam.bbox().bottomRight.y - 50, 'zip ends above the hem')
}

// The bent sleeve: its dart closes, the two underarm edges sew together, and the straight sleeve's cap and wrist are kept
const bentSleeve = (pattern) => {
  const o = pattern.settings[0].options
  if (!o.sleeves || o.sleeveShape !== 'elbow') return
  const { points: p, paths } = pattern.parts[0]['fitted-dress.sleeve']
  const s = pattern.setStores[0].get('bodice.sleeve')
  near(s.underarm[0], s.underarm[1], 0.5, 'underarm edges, the dart sewn')
  near(s.dart.legs[0], s.dart.legs[1], 0.1, 'elbow dart legs')
  assert.ok(s.dart.width > 5 && s.dart.width < s.dart.length, `a dart that can be sewn: ${s.dart.width.toFixed(0)} wide, ${s.dart.length.toFixed(0)} long`)
  assert.ok(p.elbowDartTip.x < p.sleeveTip.x, 'the dart stays in the back half')
  assert.ok(p.elbowDartTop.y > p.bicepsLeft.y + 20 && p.elbowDartBottom.y < p.wristLeft.y - 20, 'the elbow is between the underarm and the wrist')
  assert.ok((p.wristLeft.x + p.wristRight.x) / 2 > p.sleeveTip.x + 2, 'the wrist comes forward')
  near(p.elbowNotch.dist(p.wristRight), p.elbowDartBottom.dist(p.wristLeft), 0.5, 'the front notch meets the dart')
  near(s.hem, pattern.settings[0].measurements.wrist * (1 + o.cuffEase), 0.5, 'the wrist keeps its width')
  near(s.cap, paths.sleevecap.length(), 0.1, 'the cap is the block’s')
}

testDress(
  'fitted dress',
  FittedDress,
  'fitted-dress',
  {
    default: {},
    sundress: { neckShape: 'square', neckWiden: 0.12, neckDepth: 0.32, backNeckDepth: 0.25, skirtStyle: 'gathered', skirtLength: 0.5 },
    sheath: { neckDepth: 0.17, skirtStyle: 'straight', skirtLength: 0.4 },
    sleeved: { sleeves: true, neckShape: 'v', neckDepth: 0.4 },
    bent: { sleeves: true, sleeveShape: 'elbow' },
    bentLeast: { sleeves: true, sleeveShape: 'elbow', elbowBend: 2, elbowDart: 0.25 },
    bentMost: { sleeves: true, sleeveShape: 'elbow', elbowBend: 10, elbowDart: 0.42, cuffEase: 0.05 },
    apart: { neckShape: 'square', neckWiden: 0.15, neckDepth: 0.6, backNeckDepth: 0.4, hemFlare: 0.2, skirtLength: 0.85, seatEase: 0.15, zipLength: 1, gathers: 3 },
  },
  (pattern) => {
    zip(pattern)
    bentSleeve(pattern)
  }
)

test('fitted dress: the bent sleeve without an elbow measurement', () => {
  const { shoulderToElbow, ...measurements } = sets.cisFemaleAdult36
  const pattern = new FittedDress({ measurements, options: { sleeves: true, sleeveShape: 'elbow' }, sa: 10 }).draft()
  checkClean(pattern)
  bentSleeve(pattern)
  near(pattern.setStores[0].get('bodice.sleeve').elbowY, new FittedDress({ measurements: sets.cisFemaleAdult36, options: { sleeves: true, sleeveShape: 'elbow' }, sa: 10 }).draft().setStores[0].get('bodice.sleeve').elbowY, shoulderToElbow * 0.05, 'close to the measured elbow')
})

for (const [name, dressJoinShift] of [['empire', -0.12], ['dropped', 0.65]]) {
  for (const [set, measurements] of Object.entries(sets)) {
    test(`fitted dress ${name}: ${set}`, () => {
      const pattern = new FittedDress({ measurements, options: { dressJoinShift, skirtStyle: 'gathered', skirtLength: 0.5 }, sa: 10 }).draft()
      const store = checkClean(pattern)
      const parts = pattern.parts[0]
      const b = parts['fitted-dress.back']
      const f = parts['fitted-dress.front']
      assert.ok(onSeam(b, 'joinSide') && onSeam(f, 'joinSide'), 'joining points are on the cut edges')
      const backSide = along(b, 'joinSide', 'armhole')
      const frontSide = along(f, 'joinSide', 'bustDartBottom') + along(f, 'bustSide', 'armhole')
      near(backSide, frontSide, 0.5, 'side seams above skirt join')
      for (const which of ['front', 'back']) {
        const w = store.get(`bodice.waist.${which}`)
        const k = store.get(`bodice.skirt.${which}`)
        assert.ok(k.waist >= w.seam * 1.2 - 0.01, `${which} skirt gathers to join`)
        assert.ok(k.side > 0 && w.seam > 0, `${which} positive seams`)
      }
      near(store.get('bodice.skirt.front').side, store.get('bodice.skirt.back').side, 1, 'skirt side seams')
      zip(pattern)
    })
  }
}
