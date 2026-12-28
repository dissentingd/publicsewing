import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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

/** Whether the lines a-b and c-d cross */
const cross = (a, b, c, d) => {
  const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x))
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)
}

// The darted head: raised above the notches only, its darts take back what it was raised by, and none runs into another
const dartedHead = (pattern) => {
  const o = pattern.settings[0].options
  const head = pattern.setStores[0].get('bodice.sleeveHead', null)
  assert.equal(Boolean(head), Boolean(o.sleeves) && o.sleeveHead === 'darted', 'a darted head when chosen')
  if (!head) return
  const { points: p, paths, snippets } = pattern.parts[0]['fitted-dress.sleeve']
  const plain = new FittedDress({ measurements: pattern.settings[0].measurements, options: { ...o, sleeveHead: 'smooth' }, sa: 10 }).draft().parts[0]['fitted-dress.sleeve']
  const count = o.headDarts ?? 5
  const cap = paths.sleevecap
  let taken = 0
  for (let i = 0; i < count; i++) {
    const [r, l, t] = ['Right', 'Left', 'Tip'].map((k) => p[`headDart${i}${k}`])
    near(r.dist(t), l.dist(t), 0.1, 'dart sides')
    const [a, b] = [r, l].map((q) => cap.split(q)?.[0]?.length())
    taken += b - a
    assert.ok(r.dist(l) > 3 && r.dist(l) < r.dist(t) * 1.3, `a dart that can be sewn: ${r.dist(l).toFixed(1)} wide, ${r.dist(t).toFixed(1)} long`)
    assert.ok(t.y > Math.min(r.y, l.y), 'points into the sleeve')
    if (i) {
      const [was, last] = [p[`headDart${i - 1}Left`], p[`headDart${i - 1}Tip`]]
      assert.ok(t.dist(last) > 3, `dart points apart: ${t.dist(last).toFixed(1)} mm`)
      assert.ok(!cross(r, t, was, last), 'no dart runs into the next')
    }
  }
  near(cap.length() - taken, plain.paths.sleevecap.length(), 1, 'the cap, darts sewn, against the smooth one')
  assert.ok(cap.bbox().topLeft.y < plain.paths.sleevecap.bbox().topLeft.y - 8, 'it stands higher')
  for (const k of ['frontNotch', 'backNotch']) {
    assert.ok(snippets[k].anchor.dist(plain.snippets[k].anchor) < 0.01 && cap.divide().some((s) => s.intersectsX(snippets[k].anchor.x)?.length), `${k} stays`)
  }
  for (const k of ['bicepsLeft', 'bicepsRight', 'wristLeft', 'wristRight']) near(p[k].dist(plain.points[k]), 0, 0.01, `${k} stays`)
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
    head: { sleeves: true, sleeveShape: 'elbow', sleeveHead: 'darted' },
    headStraight: { sleeves: true, sleeveHead: 'darted', headDarts: 3, headFullness: 0.05 },
    headMost: { sleeves: true, sleeveHead: 'darted', headDarts: 7, headFullness: 0.14, headDartLength: 0.11 },
    bentLeast: { sleeves: true, sleeveShape: 'elbow', elbowBend: 2, elbowDart: 0.25 },
    bentMost: { sleeves: true, sleeveShape: 'elbow', elbowBend: 10, elbowDart: 0.42, cuffEase: 0.05 },
    apart: { neckShape: 'square', neckWiden: 0.15, neckDepth: 0.6, backNeckDepth: 0.4, hemFlare: 0.2, skirtLength: 0.85, seatEase: 0.15, zipLength: 1, gathers: 3 },
  },
  (pattern) => {
    zip(pattern)
    bentSleeve(pattern)
    dartedHead(pattern)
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

// The blousing bodice: loose, longer, its waist dart unsewn, on a skirt and casing that match its edge
const blousons = JSON.parse(readFileSync(new URL('../tools/variants.json', import.meta.url)))['fitted-dress']
for (const name of ['blouson', 'blousonLeast', 'blousonMost', 'blousonSkirt']) {
  const options = blousons[name]
  for (const [set, measurements] of Object.entries(sets)) {
    test(`fitted dress ${name}: ${set}`, () => {
      const pattern = new FittedDress({ measurements, options, sa: 10 }).draft()
      const store = checkClean(pattern)
      const o = pattern.settings[0].options
      const plain = new FittedDress({ measurements, options: { ...options, waistStyle: 'fitted', dressJoinShift: 0 }, sa: 10 }).draft()
      const parts = pattern.parts[0]
      const [f, b, f0, b0] = [parts['fitted-dress.front'], parts['fitted-dress.back'], plain.parts[0]['fitted-dress.front'], plain.parts[0]['fitted-dress.back']]
      const extra = 2 * measurements.hpsToWaistBack * o.blousonDrop
      near(f.points.cfHem.y - f0.points.cfHem.y, extra, 0.1, 'centre front longer by twice the overhang')
      near(b.points.waistCenter.y - b0.points.waistCenter.y, extra, 0.1, 'centre back too')
      const backSide = along(b, 'waistSide', 'armhole')
      const frontSide = along(f, 'sideHem', 'bustDartBottom') + f.points.bustDartTop.dist(f.points.armhole)
      near(backSide, frontSide, 0.5, 'side seams, the bust dart sewn')
      assert.ok(!f.points.waistDartLeft && !b.points.dartBottomLeft, 'no waist darts')
      near(f.paths.armhole?.length() ?? 0, f0.paths.armhole?.length() ?? 0, 0.1, 'the front armhole is unchanged')
      const [wf, wb] = ['front', 'back'].map((w) => store.get(`bodice.waist.${w}`))
      const loose = 2 * (wf.loose + wb.loose)
      assert.ok(loose >= measurements.seat * 1.05 && loose > measurements.waist * 1.05, `it goes over the hips: ${loose.toFixed(0)} on ${measurements.seat}`)
      const [kf, kb] = ['front', 'back'].map((w) => store.get(`bodice.skirt.${w}`))
      near(kf.side, kb.side, 1, 'skirt side seams')
      if (o.skirtStyle === 'gathered') {
        assert.ok(kf.waist >= wf.loose - 0.1 && kb.waist >= wb.loose - 0.1, 'the skirt is as wide as the bodice, or gathers to it')
        near(store.get('polygon.waistCasing').edges[0], loose, 0.5, 'the casing goes round the seam')
        near(store.get('polygon.elastic').edges[0], measurements.waist * o.waistElastic, 0.5, 'elastic')
      } else {
        near(kf.waist, plain.setStores[0].get('bodice.skirt.front').waist, 0.1, "a shaped skirt keeps the fitted waist")
        assert.ok(parts['fitted-dress.waistCasing'].hidden && parts['fitted-dress.elastic'].hidden, 'no elastic on a fitted skirt')
      }
      zip(pattern)
    })
  }
}
