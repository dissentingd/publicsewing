import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PleatedDress } from '../pleated-dress/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  sleeveless: { sleeves: 'none' },
  gymslip: { sleeves: 'none', pleats: 3, pleatFirst: 0.24, pleatLast: 0.74, skirtPleat: 0.034, neckWiden: 0.13, neckDrop: 0.48, yokeDepth: 0.7, chestEase: 0.2, hipEase: 0.14 },
  // The smallest neck and yoke; then every setting at one end, and the other
  closed: { neckWiden: 0.06, neckDrop: 0.36, backNeckDrop: 0.1, yokeDepth: 0.58, pleats: 1 },
  least: { chestEase: 0.08, hipEase: 0.05, yokeDepth: 0.58, neckWiden: 0.06, neckDrop: 0.5, backNeckDrop: 0.4, pleats: 3, pleatFirst: 0.45, pleatLast: 0.6, bodicePleat: 0.04, skirtPleat: 0.06, bandDrop: 0.1, hipBandDepth: 0.15, skirtLength: 0.36, skirtFlare: 0, shortSleeve: 0.15 },
  most: { chestEase: 0.3, hipEase: 0.25, yokeDepth: 0.8, neckWiden: 0.16, neckDrop: 0.36, backNeckDrop: 0.4, pleats: 3, pleatFirst: 0.2, pleatLast: 0.8, bodicePleat: 0.04, skirtPleat: 0.06, bandDrop: 0.75, hipBandDepth: 0.45, skirtLength: 0.36, skirtFlare: 0.08, sleeves: 'long' },
  long: { skirtLength: 0.85, skirtFlare: 0.08, bodicePleat: 0.01, skirtPleat: 0.02, buttons: 4 },
}

for (const [v, options] of Object.entries(variants)) for (const [name, m] of Object.entries(sets)) {
  test(`pleated dress (${v}): ${name}`, () => {
    const pattern = new PleatedDress({ measurements: m, sa: 10, options }).draft()
    const store = checkClean(pattern)
    const o = pattern.settings[0].options
    const at = (k) => pattern.parts[0][`pleated-dress.${k}`]
    const band = at('hipBand').points
    const [around, deep] = [band.c0.dist(band.c1), band.c1.dist(band.c2)]
    // A half panel's width along a level edge, as drawn, less the cloth its pleats fold away
    const folded = (part, p, q) => {
      const taken = Object.keys(part.paths).filter((k) => /^pleatIn\d/.test(k)).reduce((t, k) => {
        const n = k.slice(7)
        return t + part.paths[`pleatOut${n}`].start().x - part.paths[k].start().x
      }, 0)
      return Math.abs(q.x - p.x) - taken
    }
    const lines = (part) => Object.keys(part.paths).filter((k) => /^pleatIn\d/.test(k)).map((k) => [part.paths[k].start().x, part.paths[`pleatOut${k.slice(7)}`].start().x])
    // Where each fold lies on the dress once those before it are folded, and how deep it is
    const worn = (part) => {
      let gone = 0
      return lines(part).map(([i, u]) => {
        const r = { x: i - gone, depth: (u - i) / 2 }
        gone += u - i
        return r
      })
    }

    for (const [side, bodice, skirt, yoke] of [['front', at('frontBodice'), at('frontSkirt'), at('frontYoke')], ['back', at('backBodice'), at('backSkirt'), at('backYoke')]]) {
      const y = store.get(`yoke.${side}`)
      const [b, s, k] = [bodice.points, skirt.points, yoke.points]
      near(folded(bodice, b.topFold, b.topSide), k.seamArm.x, 0.5, `${side} bodice to yoke`)
      near(2 * folded(bodice, b.footFold, b.footSide), around, 0.5, `${side} bodice to band`)
      near(2 * folded(skirt, s.topFold, s.topSide), around, 0.5, `${side} skirt to band`)
      // The bodice's armhole takes up where the yoke's stops, down to the block's underarm
      near(b.topSide.y, k.seamArm.y, 0.01, `${side} armhole`)
      near(b.underarm.y, y.marks.body.sideTop.y, 0.01, `${side} underarm`)
      near(bodice.paths.armhole.length() + yoke.paths.seam.split(k.seamArm)[1].split(k.shoulder)[0].length(), store.get(`library.sleeve.${side}ArmholeLength`), 1.5, `${side} armhole in two`)

      const [above, below] = [worn(bodice), worn(skirt)]
      assert.equal(above.length, o.pleats, 'as many pleats as asked for')
      above.forEach((q, i) => {
        near(q.x, below[i].x, 0.01, 'pleats meet across the band')
        for (const [w, room] of [[above, k.seamArm.x], [below, around / 2]]) {
          const next = w[i + 1]?.x ?? room
          assert.ok(w[i].x + w[i].depth < next - 0.5, `fold ${w[i].depth.toFixed(0)} deep at ${w[i].x.toFixed(0)}, next at ${next.toFixed(0)}`)
          assert.ok(w[i].depth > 3, `fold ${w[i].depth.toFixed(1)} deep`)
        }
        assert.ok(above[i].depth <= m.chest * o.bodicePleat + 0.1 && below[i].depth <= m.chest * o.skirtPleat + 0.1, 'no deeper than asked for')
      })

      // A strip of yoke under the neck, and straps
      assert.ok(k.seamFold.y - k.neckFold.y >= 12, `${side} yoke ${(k.seamFold.y - k.neckFold.y).toFixed(0)} below the neck`)
      assert.ok(k.hps.dist(k.shoulder) >= 25, `${side} strap`)
      // The neck's edge is square: down from the shoulder, then level
      assert.ok(yoke.paths.seam.ops.some((op) => op.to && Math.abs(op.to.x - k.hps.x) < 0.01 && Math.abs(op.to.y - k.neckFold.y) < 0.01), `${side} neck corner`)
      // The skirt: as long at the side as on the fold, and long enough to be one
      near(s.footSide.dist(s.topSide), s.footFold.y - s.topFold.y, 0.1, 'skirt side')
      assert.ok(s.footFold.y - s.topFold.y >= m.waistToSeat * 0.75, 'skirt below the band')
      near(b.footFold.y + deep, s.topFold.y, 0.1, 'the band fills the gap')
    }
    const [fb, bb] = [at('frontBodice').points, at('backBodice').points]
    near(fb.underarm.dist(fb.footSide), bb.underarm.dist(bb.footSide), 0.5, 'bodice sides')
    near(at('frontYoke').points.hps.dist(at('frontYoke').points.shoulder), at('backYoke').points.hps.dist(at('backYoke').points.shoulder), 0.5, 'shoulders')

    // Room at the band, on the hips
    assert.ok(2 * around >= m.seat * (1 + o.hipEase) - 1, `band ${(2 * around).toFixed(0)} on a seat of ${m.seat}`)
    assert.ok(2 * around >= m.waist * (1 + o.hipEase) - 1, `band ${(2 * around).toFixed(0)} on a waist of ${m.waist}`)
    assert.ok(fb.footFold.y > store.get('yoke.front').waistY, 'the band is below the waist')

    // Over the head, the back yoke open
    const [f, b] = [store.get('yoke.front'), store.get('yoke.back')]
    const round = 2 * (f.neck + b.neck + at('backYoke').points.seamFold.y - at('backYoke').points.neckFold.y)
    assert.ok(round >= m.head * 1.05, `${round.toFixed(0)} round the open neck, head ${m.head}`)

    const sleeve = at('sleeve')
    assert.equal(sleeve.hidden, o.sleeves === 'none', 'sleeves unless turned off')
    if (o.sleeves !== 'none') near(sleeve.paths.sleevecap.length(), store.get('yoke.sleeve').armhole, 3, 'sleeve cap')
    for (const k of ['sleeveBand', 'placket', 'neckBand']) assert.ok(at(k).hidden, `${k} isn't cut`)
  })
}
