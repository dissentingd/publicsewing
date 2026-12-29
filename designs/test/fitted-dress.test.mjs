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

// One shoulder: the front whole and unlike on its two sides, the backs unlike, one edge running round from the shoulder to
// under the other arm, and every seam meeting its partner
const oneShoulders = Object.entries(blousons).filter(([name]) => name.startsWith('oneShoulder'))
for (const [name, options] of oneShoulders) {
  for (const [set, measurements] of Object.entries(sets)) {
    test(`fitted dress ${name}: ${set}`, () => {
      const pattern = new FittedDress({ measurements, options, sa: 10 }).draft()
      const store = checkClean(pattern)
      const plain = new FittedDress({ measurements, options: { ...options, shoulders: 'both', sleeves: false }, sa: 10 }).draft()
      const [f, b, bare, sleeve] = ['front', 'back', 'backBare', 'sleeve'].map((k) => pattern.parts[0][`fitted-dress.${k}`])
      const [f0, b0] = ['front', 'back'].map((k) => plain.parts[0][`fitted-dress.${k}`])
      assert.ok(sleeve.hidden && !bare.hidden && plain.parts[0]['fitted-dress.backBare'].hidden, 'no sleeves, and a second back')
      const one = store.get('bodice.oneShoulder')
      const { points: p } = f
      // The shoulder kept: the same width front and back, and its armhole and side seam untouched
      near(p.edgeTop.dist(p.shoulder), b.points.edgeTop.dist(b.points.shoulder), 0.5, 'shoulder seams')
      assert.ok(one.front.strap > 8, `a shoulder that can be sewn: ${one.front.strap.toFixed(0)} mm`)
      near(f.paths.armhole.length(), f0.paths.armhole.length(), 0.1, 'front armhole')
      near(b.paths.armhole.length(), b0.paths.armhole.length(), 0.1, 'back armhole')
      assert.ok(p.shoulder.x < 0 && p.bareTop.x > 0 && b.points.shoulder.x > 0 && bare.points.bareTop.x < 0, "right side up: the wearer's right shoulder is kept")
      // The bare side's seam: the back's is as long as the front's with the bust dart sewn, and the dart's legs match
      near(one.bare.side, one.back.side, 0.01, 'both backs agree')
      const corner = f.points.sideHem && onSeam(f, 'sideHem') ? 'sideHem' : 'joinSide'
      const flip = (q) => new f.points.edgeTop.constructor(-q.x, q.y)
      const lower = flip(p[corner]).dist(p.bareDartBottom)
      near(lower + p.bareDartTop.dist(p.bareTop), bare.points.bareSide.dist(bare.points.bareTop), 0.6, 'bare side seam')
      assert.ok(p.bareTop.dist(p.bareDartTop) > 4, 'the edge clears the bust dart')
      // The edge covers the bust, stays off the throat, and meets itself on the centre back
      const over = f.paths.seam.intersectsX(p.bareBust.x).map((q) => q.y).sort((x, y) => x - y)[0]
      const bustToShoulder = p.bareBust.y - p.shoulder.y
      assert.ok(p.bareBust.y - over > bustToShoulder * 0.22, `the edge is ${(p.bareBust.y - over).toFixed(0)} mm above the bust point`)
      assert.ok(p.edgeCentre.y > p.cfNeck.y + 5, 'below the neck at centre front')
      assert.ok(b.points.edgeCentre.y > b.points.cbNeck.y + 5, 'and at centre back')
      near(b.points.edgeCentre.x, -bare.points.edgeCentre.x, 0.01, 'the backs meet at centre back')
      near(b.points.edgeCentre.y, bare.points.edgeCentre.y, 0.01, 'level')
      // The stay is as long as the edge as drawn, zip round to zip, its notches at the shoulder and the bare side
      const stay = pattern.parts[0]['fitted-dress.edgeStay']
      const lengths = [along(b, 'edgeTop', 'edgeCentre'), along(f, 'bareTop', 'edgeTop'), along(bare, 'edgeCentre', 'bareTop')]
      near(store.get('polygon.edgeStay').edges[0], lengths[0] + lengths[1] + lengths[2], 0.5, 'the stay round the edge')
      near(stay.snippets.notch0.anchor.x, lengths[0], 0.5, 'its shoulder notch')
      near(stay.snippets.notch1.anchor.x, lengths[0] + lengths[1], 0.5, 'its side notch')
      // The back waist dart ends short of the edge, cut into the waist or (a dropped join) drawn inside the piece
      const legs = options.dressJoinShift < 0 ? ['joinDartRight', 'joinDartLeft'] : ['dartBottomRight', 'dartBottomLeft']
      const drawn = bare.paths.waistDart ? 'waistDart' : 'seam'
      if (bare.points.dartTip && bare.paths[drawn].divide().some((q) => q.end().sitsRoughlyOn(bare.points.dartTip))) {
        const [top] = bare.paths.seam.intersectsX(bare.points.dartTip.x + 0.01).map((q) => q.y).sort((x, y) => x - y)
        assert.ok(bare.points.dartTip.y - top > 8, `dart ends ${(bare.points.dartTip.y - top).toFixed(0)} mm below the edge`)
        if (drawn === 'seam') near(along(bare, legs[0], 'dartTip'), along(bare, 'dartTip', legs[1]), 0.5, 'its legs match')
      }
      // Whatever dart one half of the front has, the other has too
      for (const [kept, other] of [['dart', 'bareDart'], ['waistDart', 'bareWaistDart']]) {
        assert.equal(Boolean(f.paths[kept]), Boolean(f.paths[other]), `${kept} on both sides`)
        if (f.paths[kept]) near(f.paths[kept].bbox().topLeft.x, -f.paths[other].bbox().bottomRight.x, 0.1, `${kept} mirrored`)
      }
      // Each is cut once, not on a fold, its allowance outside
      for (const q of [f, b, bare]) {
        const cut = store.cutlist[q.name].materials.fabric
        assert.ok(cut.length === 1 && cut[0].cut === 1 && !cut[0].onFold, `${q.name} is cut once`)
        assert.ok(q.paths.sa.length() > q.paths.seam.length() + 40, `${q.name}: allowance outside the seam`)
      }
      // The whole front's lower edge is twice the half's: the skirt still fits
      const wide = (q) => q.paths.seam.bbox().bottomRight.x - q.paths.seam.bbox().topLeft.x
      near(wide(f), 2 * wide(f0), 1, 'the front is two halves wide')
      zip(pattern)
    })
  }
}

// On sloping shoulders Bella's armhole drops below the armpit; the bare side's edge mustn't (a 3D drape slid down)
for (const [set, measurements] of Object.entries(sets).filter((_, i) => i % 7 === 0)) {
  test(`fitted dress, one shoulder, sloping shoulders: ${set}`, () => {
    const m = { ...measurements, shoulderSlope: 27 }
    const pattern = new FittedDress({ measurements: m, options: oneShoulders[0][1], sa: 10 }).draft()
    checkClean(pattern)
    const { bareTop } = pattern.parts[0]['fitted-dress.backBare'].points
    const armpit = m.hpsToWaistBack - m.waistToArmpit
    const drop = m.chest * pattern.settings[0].options.edgeDrop
    assert.ok(bareTop.y <= armpit + drop + 1, `the edge ends ${(bareTop.y - armpit).toFixed(0)} mm below the armpit`)
  })
}
