// The sway back (`fitSway`) on the princess-seamed dresses and the jackets with an under-arm panel, at every size and at its limits: the centre back loses
// what was asked at the waist, the side seam nothing, and the two back panels still sew together.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadDesign } from '../tools/render.mjs'
import { sets, near } from './coat-checks.mjs'
import { along, checkNobleClean } from './bodice-checks.mjs'
import { checkJacket } from './jacket-checks.mjs'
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

// The jackets with an under-arm panel: the wedge ends at that panel, and a back that was on the fold gets a seam
const jackets = {
  'fitted-jacket': [{}, { cbSuppression: 0, underarmSuppression: 0 }],
  'double-dart-jacket': [{}],
  'prince-albert-jacket': [{}],
  'riding-frock-coat': [{}],
  'riding-habit-coat': [{}],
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
      seams: store.get('jacket.seams'),
      sway: store.get('jacket.sway', null),
      lower: back.marks.seamWaist.dist(back.marks.hemSeam),
      hem: back.marks.cbHem.dist(back.marks.hemSeam),
      waist: sideBack.marks.seamWaist.dist(sideBack.marks.waist),
      under: underArm.outline.clone().close().asPathstring(),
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
          near(d.seams.underarmBack[0], plain.seams.underarmBack[0], 0.1, at('under-arm seam'))
          assert.equal(d.back.fold, false, at('a bent centre back is a seam'))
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
