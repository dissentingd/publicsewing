// The sway back (`fitSway`) on the princess-seamed dresses, at every size and at its limits: the centre back loses
// what was asked at the waist, the side seam nothing, and the two back panels still sew together.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadDesign } from '../tools/render.mjs'
import { sets, near } from './coat-checks.mjs'
import { along, checkNobleClean } from './bodice-checks.mjs'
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
