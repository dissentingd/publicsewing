// The sway back (`fitSway`) on the princess-seamed dresses and jackets and the fitted kameez, at every size and at its limits: the centre back loses
// what was asked at the waist, the side seam nothing, and the two back panels still sew together.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { along, onSeam, checkNobleClean } from './bodice-checks.mjs'
import { checkJacket } from './jacket-checks.mjs'
import { mapFor, resolve } from '../lib/pattern-map.mjs'
import { only } from './only.mjs'

// Where each design's back panels start: the princess seam's top on either panel, the side's and the centre back's
const designs = {
  'princess-dress': { top: ['princessTop', 'princessTop'], side: 'armhole', centre: 'cbNeck', styles: [{}, { dartPosition: 'armhole' }] },
  'strapless-dress': { top: ['straplessRight', 'straplessLeft'], side: 'straplessRight', centre: 'straplessLeft', styles: [{}] },
}

for (const id of only(Object.keys(designs))) {
  const Design = await loadDesign(id)
  const { top, side, centre, styles } = designs[id]
  const read = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options }).draft()
    checkNobleClean(pattern)
    const [inside, outside] = ['backInside', 'backOutside'].map((p) => pattern.parts[0][`${id}.${p}`])
    return {
      inside,
      outside,
      princess: [along(inside, 'princessHip', top[0], 'insideSeam'), along(outside, top[1], 'princessHip', 'outsideSeam')],
      lower: [inside, outside].map(({ points: p }) => p.princessWaist.dist(p.princessHip)),
      side: along(outside, 'outerHip', side, 'outsideSeam'),
      centre: along(inside, centre, 'outerHip', 'insideSeam'),
      hem: [inside, outside].map(({ points: p }) => p.princessHip.dist(p.outerHip)),
    }
  }
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${id}: sway back at ${set}`, () => {
      const scale = measurements.hpsToWaistBack
      for (const style of styles) {
        const plain = read(measurements, style)
        for (const fitSway of [0.05, 0.02, -0.05]) {
          const d = read(measurements, { ...style, fitSway })
          const at = (msg) => `${JSON.stringify(style)} ${fitSway}: ${msg}`
          near(plain.centre - d.centre, scale * fitSway, 1.5, at('centre back'))
          near(d.side, plain.side, 0.1, at('side seam'))
          near(d.princess[0], d.princess[1], Math.abs(plain.princess[0] - plain.princess[1]) + 0.2, at('back princess seam'))
          near(d.lower[0], d.lower[1], 0.1, at('and below the waist'))
          const share = (plain.princess[0] - d.princess[0]) / (scale * fitSway)
          assert.ok(share > 0.4 && share < 0.65, at(`the princess seam loses about half as much: ${share.toFixed(2)}`))
          d.hem.forEach((h, i) => near(h, plain.hem[i], 0.1, at('hem')))
          // The centre back bends at the waist, into a hollow back and out of a long one; the zip's end is on it
          const { cbNeck, waistCenter, outerHip } = d.inside.points
          const bend = ((cbNeck.angle(waistCenter) - waistCenter.angle(outerHip) + 540) % 360) - 180
          assert.ok(Math.sign(bend) === Math.sign(fitSway) && Math.abs(bend) < 15, at(`centre back bends ${bend.toFixed(1)} degrees`))
          const zip = d.inside.snippets.zipEnd.anchor
          near(waistCenter.dist(zip) + zip.dist(outerHip), waistCenter.dist(outerHip), 0.1, at('zip end on the seam'))
        }
      }
    })
  }
}

// The jackets: the wedge ends at the under-arm panel, or at the side seam, and a back that was on the fold gets a seam
const jackets = {
  'fitted-jacket': [{}, { cbSuppression: 0, underarmSuppression: 0 }],
  'double-dart-jacket': [{}],
  'prince-albert-jacket': [{}],
  'riding-frock-coat': [{}],
  'riding-habit-coat': [{}],
  'tailored-jacket': [{}],
}

for (const id of only(Object.keys(jackets))) {
  const Design = await loadDesign(id)
  const read = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options }).draft()
    const store = checkJacket(pattern)
    const panels = store.get('jacket.panels')
    const { back, sideBack, underArm } = panels
    return {
      ...panels,
      side: store.get('jacket.seams').underarmBack?.[0] ?? store.get('jacket.seams').sideBack,
      piece: Object.entries(pattern.parts[0]).find(([k, p]) => k.endsWith('.back') && !p.hidden && p.paths.seam)[1],
      sway: store.get('jacket.sway', null),
      lower: back.marks.seamWaist.dist(back.marks.hemSeam),
      hem: back.marks.cbHem.dist(back.marks.hemSeam),
      waist: sideBack.marks.seamWaist.dist(sideBack.marks.waist),
      under: underArm?.outline.clone().close().asPathstring(),
    }
  }
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${id}: sway back at ${set}`, () => {
      const scale = measurements.hpsToWaistBack
      for (const style of jackets[id]) {
        const plain = read(measurements, style)
        assert.equal(plain.sway, null)
        for (const fitSway of [0.05, -0.05]) {
          // checkJacket: the back princess and under-arm seams still match, the sleeve and collar still fit
          const d = read(measurements, { ...style, fitSway })
          const at = (msg) => `${JSON.stringify(style)} ${fitSway}: ${msg}`
          near(d.sway.centre, scale * fitSway, scale * 0.002, at('centre back'))
          const share = d.sway.princess / d.sway.centre
          assert.ok(share > 0.15 && share < 0.9, at(`the back seam loses a share of it: ${share.toFixed(2)}`))
          near(plain.back.marks.seamWaist.y - d.back.marks.seamWaist.y, d.sway.princess, 0.1, at('back waist'))
          // What is below the waist keeps its size; the under-arm panel and its seam don't change
          for (const k of ['lower', 'hem', 'waist']) near(d[k], plain[k], 0.1, at(k))
          assert.equal(d.under, plain.under, at('under-arm panel'))
          near(d.side, plain.side, 0.1, at('under-arm or side seam'))
          assert.equal(d.back.fold, false, at('a bent centre back is a seam'))
          assert.ok(d.piece.points.cbWaist && !plain.piece.points.cbWaist, at('labelled as one'))
          assert.ok(d.piece.paths.sa.bbox().topLeft.x < d.piece.paths.seam.bbox().topLeft.x - 5, at('with an allowance'))
          assert.equal(d.backLining.fold, false, at('and so is its lining'))
          const { cbNeck, cbHem } = d.back.marks
          assert.ok(Math.sign(plain.back.marks.cbHem.x - cbHem.x) === Math.sign(fitSway) && cbHem.y > cbNeck.y, at('the hem swings out of a hollow back'))
          // The back lining's hem and back seam are the back's own
          assert.ok(d.backLining.outline.ops.some((op) => op.to?.sitsRoughlyOn(d.back.marks.hemSeam)), at('lining meets the back seam'))
        }
      }
    })
  }
}

// The tailored jacket's pattern map and cutting list say so too, and the jackets built on it don't offer the setting
for (const id of only(['tailored-jacket'])) {
  const Design = await loadDesign(id)
  test(`${id}: on the fold at 0, a pair with a centre back seam otherwise`, () => {
    for (const fitSway of [0, 0.02]) {
      const pattern = new Design({ measurements: sets.cisFemaleAdult36, sa: 10, options: { fitSway } }).draft()
      const labels = resolve(pattern, mapFor(Design)).filter((m) => m.code === 'CB')
      assert.equal(labels.length, fitSway ? 1 : 0, `${fitSway}: CB label`)
      const list = pattern.setStores[0].cutlist
      const [cut] = list['tailoredjacket.back'].materials.fabric
      assert.deepEqual([cut.cut, Boolean(cut.onFold)], fitSway ? [2, false] : [1, true], `${fitSway}: cutting`)
    }
  })
}
for (const id of only(['kimono-jacket', 'three-piece-long-coat', 'womens-peacoat', 'princess-coat'])) {
  const Design = await loadDesign(id)
  test(`${id}: no sway back offered`, () => assert.equal(Design.patternConfig.options.fitSway.menu, false))
}

// The fitted kameez: a back in one piece, its waist dart inside, on the fold until the setting is used
for (const id of only(['fitted-kameez'])) {
  const Design = await loadDesign(id)
  const read = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options }).draft()
    const store = checkClean(pattern)
    const [back, front] = ['back', 'front'].map((p) => pattern.parts[0][`${id}.${p}`])
    const p = back.points
    return {
      pattern, back, p,
      sway: store.get('bodice.sway', null),
      cutting: store.cutlist[`${id}.back`].materials.fabric[0],
      front: front.paths.seam.asPathstring(),
      side: along(back, 'hemSide', 'waistSide'),
      hem: p.hipCenter.dist(p.hemSide),
      slit: back.snippets.slitTop.anchor.dist(p.hemSide),
      upper: p.dartTip && p.hipDartTip ? [p.dartBottomLeft, p.dartBottomRight].map((q) => q.dist(p.dartTip)) : null,
      lower: p.hipDartTip ? [p.dartBottomLeft, p.dartBottomRight].map((q) => q.dist(p.hipDartTip)) : null,
    }
  }
  const styles = [{}, { neckShape: 'v', backNeckDepth: 0.3, skirtLength: 0.85, hemFlare: 0.15, seatEase: 0.3, sideSlit: 0.75, lowerDart: 0.9, zipLength: 0 }]
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${id}: sway back at ${set}`, () => {
      const scale = measurements.hpsToWaistBack
      for (const style of styles) {
        const plain = read(measurements, style)
        assert.equal(plain.sway, null)
        assert.deepEqual([plain.cutting.cut, plain.cutting.onFold], [1, true], 'on the fold at 0')
        for (const fitSway of [0.05, -0.05]) {
          const d = read(measurements, { ...style, fitSway })
          const at = (msg) => `${JSON.stringify(style)} ${fitSway}: ${msg}`
          near(d.sway.centre, scale * fitSway, scale * 0.002, at('centre back'))
          for (const k of ['side', 'hem', 'slit']) near(d[k], plain[k], 0.1, at(k))
          assert.equal(d.front, plain.front, at('front'))
          assert.ok(['swayWaist', 'hipSide', 'hemSide', 'hipCenter'].every((k) => onSeam(d.back, k)), at('on the outline'))
          if (d.lower) {
            // The dart: both halves' sides still equal, its lower half the same length, its point above the hip
            near(d.upper[0] - d.upper[1], plain.upper[0] - plain.upper[1], 0.1, at('dart above the waist'))
            near(d.lower[0] - d.lower[1], plain.lower[0] - plain.lower[1], 0.1, at('dart below the waist'))
            near(d.lower[0], plain.lower[0], 0.1, at('dart length below the waist'))
            const share = d.sway.dart / d.sway.centre
            assert.ok(share > 0.25 && share < 0.75, at(`the dart loses about half as much: ${share.toFixed(2)}`))
            // (the hip line turned back level with the body it's on)
            assert.ok(d.p.hipDartTip.rotate(d.sway.angle, d.p.waistSide).y < plain.p.hipSide.y, at('dart closes above the hip'))
          }
          assert.deepEqual([d.cutting.cut, d.cutting.onFold], [2, false], at('cut as a pair'))
          assert.ok(d.back.paths.sa.bbox().topLeft.x < d.back.paths.seam.bbox().topLeft.x - 5, at('centre back allowance'))
          assert.equal(resolve(d.pattern, mapFor(Design)).filter((m) => m.code === 'CB').length, 1, at('labelled'))
        }
        assert.equal(resolve(plain.pattern, mapFor(Design)).filter((m) => m.code === 'CB').length, 0, 'no label at 0')
      }
    })
  }
}
