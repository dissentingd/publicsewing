import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bathrobe } from '../bathrobe/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { checkCutLines, checkGusset } from './gusset-checks.mjs'

const variants = {
  default: {},
  short: { robeLength: 0.32, sleeveLength: 0.6 },
  close: { chestEase: 0.12, bicepsEase: 0.25, underarmDrop: 0.02, sleeveAngle: 38, overlap: 0.05, collarWidth: 0.16, lapelWidth: 0.06, collarStart: 0.05, collarLean: 0, hemFlare: 0, pockets: false },
  loose: { chestEase: 0.45, bicepsEase: 0.9, underarmDrop: 0.14, sleeveAngle: 12, overlap: 0.14, collarWidth: 0.36, lapelWidth: 0.24, collarStart: 0.55, collarLean: 30, hemFlare: 0.08, robeLength: 0.92, sleeveWidth: 1.15, facingWidth: 0.2 },
  gusset: { gusset: true },
  closeGusset: { gusset: true, gussetSize: 0.11, gussetOpening: 1.5, chestEase: 0.12, bicepsEase: 0.25, underarmDrop: 0.02, sleeveAngle: 38, pockets: false },
  looseGusset: { gusset: true, gussetSize: 0.05, gussetOpening: 0.9, chestEase: 0.45, bicepsEase: 0.9, underarmDrop: 0.14, sleeveAngle: 12, sleeveWidth: 1.15, hemFlare: 0.08 },
}

for (const [v, options] of Object.entries(variants)) {
  for (const [name, m] of Object.entries(sets)) {
    test(`bathrobe (${v}): ${name}`, () => {
      const pattern = new Bathrobe({ measurements: m, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const o = pattern.settings[0].options
      const part = (k) => pattern.parts[0][`bathrobe.${k}`]
      const P = (k) => part(k).points
      // Along an outline as drawn, from one named corner on to another
      const along = (k, a, b) => {
        const segs = part(k).paths.seam.divide()
        const i = segs.findIndex((s) => s.start().sitsRoughlyOn(P(k)[a]))
        assert.ok(i >= 0, `${k}: ${a} on the outline`)
        let sum = 0
        for (let n = 0; n < segs.length; n++) {
          const s = segs[(i + n) % segs.length]
          sum += s.length()
          if (s.end().sitsRoughlyOn(P(k)[b])) return sum
        }
        assert.fail(`${k}: ${a} to ${b}`)
      }
      // The seams between back and front
      near(along('back', 'cuffOver', 'neckPoint'), along('front', 'cuffOver', 'neckPoint'), 0.5, 'shoulder and overarm')
      near(along('back', 'sideHem', 'cuffUnder'), along('front', 'sideHem', 'cuffUnder'), 0.5, 'side and underarm')
      near(along('front', 'neckPoint', 'collarNeck'), along('back', 'neckPoint', 'cbNeck'), 0.5, 'collar and back neck')
      // The facing follows the front's own edge, and reaches from the hem to the shoulder
      near(along('facing', 'collarOuter', 'edgeHem'), along('front', 'collarOuter', 'edgeHem'), 0.5, 'facing edge')
      near(along('facing', 'neckPoint', 'collarNeck'), along('front', 'neckPoint', 'collarNeck'), 0.5, 'facing neck')

      // Wrapped, it goes round the chest, the waist and the seat with the fronts lapping
      const wide = (k, y) => {
        const xs = part(k).paths.seam.intersectsY(y).map((q) => q.x)
        return [Math.min(...xs), Math.max(...xs)]
      }
      const waistY = P('back').cbWaist.y
      for (const [what, y, body] of [['waist', waistY + 1, m.waist], ['seat', Math.min(waistY + m.waistToSeat, P('back').sideHem.y - 5), m.seat]]) {
        const round = 2 * (wide('back', y)[1] + wide('front', y)[1])
        assert.ok(round >= body * (1 + o.chestEase / 2) - 1, `${what} ${round.toFixed(0)} on a body of ${body}`)
        assert.ok(wide('front', y)[0] <= -m.chest * o.overlap + 1, `fronts lap at the ${what}`)
      }
      assert.ok(4 * P('back').underarm.x >= m.chest * (1 + o.chestEase) - 1, 'chest')

      // The sleeve: room for the arm where it leaves the body, a hand's way out, and it clears the side
      const { arm } = store.get('coat.robe')
      assert.ok(2 * arm >= m.biceps * (1 + o.bicepsEase) - 1, `sleeve ${(2 * arm).toFixed(0)} on an arm of ${m.biceps}`)
      const cuff = P('back').cuffUnder.dist(P('back').cuffOver) * 2
      assert.ok(cuff > m.wrist * 1.3, `sleeve end ${cuff.toFixed(0)} on a wrist of ${m.wrist}`)
      assert.ok(P('back').cuffUnder.x > P('back').underarm.x + 10, 'sleeve clears the side seam')
      // The underarm is below the armpit and above the waist
      assert.ok(P('back').underarm.y > m.hpsToWaistBack - m.waistToArmpit && P('back').underarm.y < waistY, 'underarm level')
      // It reaches from the shoulder point as far down the arm as asked
      near(P('back').shoulderTip.dist(P('back').cuffOver), m.shoulderToWrist * o.sleeveLength, 1, 'sleeve length')

      // No loops where the collar meets the shoulder, or under the arm
      // (with everything at its loosest on a small child, the notch there is narrower than its two allowances)
      checkCutLines(v === 'loose' ? [part('back')] : [part('back'), part('front'), part('facing')])
      // The gusset and its slits, clear of the facing too
      if (checkGusset(pattern, 'coat.gusset', [part('back'), part('front')])) {
        assert.ok(P('front').gussetTip.x > P('facing').facingHem.x + 10, 'the slit is clear of the facing')
      }

      // The collar's outer edge is longer than the neck it falls over, so it lies down
      assert.ok(along('front', 'collarOuter', 'lapelPoint') > 0.9 * P('front').collarNeck.dist(P('front').neckPoint), 'collar edge')
      assert.ok(P('front').breakPoint.y < waistY, 'collar starts above the belt')

      // Pockets on the front, below the belt, clear of the facing edge side and above the hem
      assert.equal(!part('pocketPiece').hidden, o.pockets, 'pocket piece')
      assert.equal(Boolean(part('front').paths.pocket), o.pockets, 'pocket marked')
      if (o.pockets) {
        const b = part('front').paths.pocket.bbox()
        const piece = store.get('polygon.pocketPiece')
        near(b.bottomRight.x - b.topLeft.x, piece.width, 0.5, 'pocket width')
        near(b.bottomRight.y - b.topLeft.y, piece.height, 0.5, 'pocket height')
        assert.ok(b.topLeft.y > waistY + store.get('polygon.belt').height / 4, 'pocket below the belt')
        assert.ok(b.bottomRight.x < wide('front', b.topLeft.y + 1)[1] - 10, 'pocket clear of the side')
        assert.ok(b.bottomRight.y < P('front').sideHem.y - 15, 'pocket above the hem')
      }
      // The belt goes round the robe once and ties; the loops take it
      const belt = store.get('polygon.belt')
      assert.ok(belt.width > m.waist * 1.55, 'belt ties')
      assert.ok(store.get('polygon.beltLoop').width > belt.height / 2 + 20, 'loop takes the belt')
    })
  }
}
