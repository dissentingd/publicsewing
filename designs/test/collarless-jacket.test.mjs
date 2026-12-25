import assert from 'node:assert/strict'
import { CollarlessJacket } from '../collarless-jacket/src/index.mjs'
import { near } from './coat-checks.mjs'
import { testJacket } from './jacket-checks.mjs'

const variants = {
  default: {},
  peplum: { peplum: true, buttons: 6 },
  plain: { pockets: false, lining: false, hemCurve: 0, cbShape: 0, buttons: 3 },
  long: { lengthBelowWaist: 0.45, buttons: 8, hemCurve: 0.1, pocketBelow: 0.6, pocketAngle: 25, pocketWidth: 0.85, sleeveLength: 0.4, wristEase: 1.1 },
  low: { neckDrop: 0.3, neckWiden: 0.1, frontSeamAt: 0.65, backSeamAt: 0.65, bicepsEase: 0.5, capEase: 0.06, liningPleat: 0 },
  close: { chestEase: 0.05, waistEase: 0.05, seatEase: 0.04, bicepsEase: 0.1, frontSeamAt: 0.25, backSeamAt: 0.25, capEase: 0, lengthBelowWaist: 0.12 },
  fullPeplum: { peplum: true, peplumDepth: 1.1, peplumFlare: 1.2, lining: false },
  shortPeplum: { peplum: true, peplumDepth: 0.35, peplumFlare: 0.15 },
}

testJacket('collarless jacket', CollarlessJacket, variants, (pattern) => {
  const store = pattern.setStores[0]
  const m = pattern.settings[0].measurements
  const o = pattern.settings[0].options
  const parts = Object.fromEntries(Object.entries(pattern.parts[0]).map(([k, v]) => [k.replace('collarless-jacket.', ''), v]))
  const shown = (k) => !parts[k].hidden
  const f = store.get('jacket.front')
  const w = store.get('jacket.waist')
  const [F, S, B, SL] = [parts.front.points, parts.sidePanel.points, parts.back.points, parts.sleeve.points]

  // Buttoned up, the waist goes round the body with room to spare, on very full figures too
  const waist = 2 * (w.front + w.back - f.lap)
  assert.ok(waist > m.waist * (1 + o.waistEase * 0.9), `waist ${waist.toFixed(0)} on a body of ${m.waist}`)
  // No side seam: one panel, and its underarm is smooth and level
  const ops = parts.sidePanel.paths.seam.ops
  const i = ops.findIndex((q) => q.to && q.to.dist(S.underarm) < 0.01)
  near(ops[i].cp2.y, S.underarm.y, 0.01, 'armhole level into the underarm')
  near(ops[i + 1].cp1.y, S.underarm.y, 0.01, 'and out of it')

  // The sleeve: a real cap, room for the arm, and a hem the hand can pass
  const sl = store.get('jacket.sleeve')
  const arm = store.get('jacket.armhole')
  near(sl.cap, (arm.front + arm.back) * (1 + o.capEase), 0.5, 'sleeve cap vs armhole and its ease')
  assert.ok(sl.width > m.biceps * 1.04, `sleeve ${sl.width.toFixed(0)} on an arm of ${m.biceps}`)
  assert.ok(sl.height > sl.width * 0.25 && sl.height < sl.width * 0.65, `cap ${sl.height.toFixed(0)} on a sleeve ${sl.width.toFixed(0)} wide`)
  assert.ok(SL.backNotch.x < 0 && SL.frontNotch.x > 0 && Math.abs(SL.shoulderNotch.x) < sl.width * 0.12, 'notches in place')

  // The hand's-width pocket stays on the side panel, bag and all
  assert.equal(shown('hipWelt'), o.pockets && !o.peplum, 'pockets')
  if (shown('hipWelt')) {
    const [a, b] = parts.sidePanel.paths.hipWelt.ops.map((q) => q.to)
    for (const p of [a, b]) {
      const xs = parts.sidePanel.paths.seam.intersectsY(p.y).map((q) => q.x)
      assert.ok(p.x > Math.min(...xs) + 4 && p.x < Math.max(...xs) - 4, 'pocket mouth clear of the seams')
    }
    assert.ok(a.y > S.backWaist.y && b.y > S.frontWaist.y, 'pocket below the waist')
    assert.ok(Math.max(a.y, b.y) + store.get('jacket.welts').hip.bag < Math.min(S.backHem.y, S.frontHem.y), 'pocket bag above the hem')
  }
  // Linings and facings come and go with their options
  for (const k of ['frontLining', 'backLining']) assert.equal(shown(k), o.lining, k)

  assert.equal(shown('frontPeplum') && shown('backPeplum'), o.peplum, 'peplum')
  if (o.peplum) {
    const [pf, pb] = ['front', 'back'].map((k) => store.get(`jacket.peplum.${k}`))
    // Its waist is the body's, piece by piece as drawn, and the side seams match
    near(pf.waist, F.waistEdge.dist(F.seamWaist) + S.frontWaist.dist(S.sideWaist), 0.5, 'front peplum vs waist')
    near(pb.waist, S.sideWaist.dist(S.backWaist) + B.seamWaist.dist(B.cbWaist), 0.5, 'back peplum vs waist')
    near(pf.side, pb.side, 0.5, 'peplum side seams')
    // Wide enough for the hips as far down as it goes
    const share = Math.min(1, pf.depth / w.hipDepth)
    const body = m.waist + (m.seat - m.waist) * share
    assert.ok(2 * (pf.hem + pb.hem - f.lap) > body, 'peplum over the hips')
  } else {
    // At the seat, the pieces' own widths there go round it with ease (each from its own waist)
    const y = f.waistY + m.waistToSeat + 0.7 // (off the centre back's corner, which a level line misses)
    if (y < f.hemY - 15) {
      const span = (part, at) => {
        const xs = part.paths.seam.intersectsY(at).map((q) => q.x)
        return Math.max(...xs) - Math.min(...xs)
      }
      const hemS = (S.backHem.y + S.frontHem.y) / 2
      const round = f.hemY - Math.max(y, 0) > 0 ? F.hemEdge.x - f.edgeX : 0
      if (f.hemY - y > round) {
        const seat = 2 * (span(parts.front, y) + span(parts.back, y - f.waistY + B.cbWaist.y) + span(parts.sidePanel, hemS - (f.hemY - y)) - f.lap)
        assert.ok(seat > m.seat * 1.01, `seat ${seat.toFixed(0)} on a body of ${m.seat}`)
      }
    }
  }
})
