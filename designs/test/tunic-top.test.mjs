import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TunicTop } from '../tunic-top/src/index.mjs'
import { near, sets } from './coat-checks.mjs'
import { checkKnitClean } from './knit-checks.mjs'

const variants = {
  default: {},
  smock: { waistElastic: false, headSleeves: true, tunicFlare: 0.2, bodyGather: 0.65 },
  // The neck as small as it can be asked for, on the shallowest yoke, and as big
  closed: { yokeNeckWidth: 0.15, yokeFrontNeck: 0.3, yokeBackNeck: 0.15, neckStretch: 0.08, yokeDepth: 0.45, yokeInset: 0.12, chestEase: 0.02, bodyGather: 0.15, tunicFlare: 0, tunicLength: 0.6, casingDrop: 0.3 },
  open: { yokeNeckWidth: 0.65, yokeFrontNeck: 0.82, yokeBackNeck: 0.8, yokeDepth: 0.75, bodyGather: 1, tunicLength: 2.6, tunicFlare: 0.25, headSleeves: true, sleeveRoom: 0.8, sleeveGather: 1.2, underarmLength: 0.6 },
  plain: { headSleeves: true, sleeveGather: 0.2, sleeveRoom: 0.15, underarmLength: 0.05 },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, m] of Object.entries(sets)) {
  test(`tunic top ${variant}: ${set}`, () => {
    const pattern = new TunicTop({ measurements: m, options, sa: 10 }).draft()
    const store = checkKnitClean(pattern)
    const o = pattern.settings[0].options
    const [body, yf, yb, sleeve, casing, binding] = ['body', 'yokeFront', 'yokeBack', 'sleeve', 'casing', 'armholeBinding'].map((k) => pattern.parts[0][`tunic-top.${k}`])
    const b = body.points

    // The body is longer at the yoke by its gathers, and sewn flat as far from the armhole on both
    for (const y of [yf, yb]) {
      const edge = y.points.yokeFold.dist(y.points.yokeCorner)
      near(body.paths.gathers.length(), edge * (1 + o.bodyGather), 0.5, 'gathers into the yoke')
      near(body.snippets.gather.anchor.dist(b.yokeCorner), y.snippets.gather.anchor.dist(y.points.yokeCorner), 0.1, 'gathering notches')
      // Allowance at the neck, the corner's included: the lining is sewn to it there
      const over = (x) => Math.min(...y.paths.sa.intersectsX(x).map((q) => q.y))
      near(over(y.points.neckCorner.x / 2), y.points.neckFold.y - 10, 0.1, 'allowance at the neck')
      // A strap and a band wide enough to sew, two layers and turned
      assert.ok(y.points.neckPoint.dist(y.points.shoulderEnd) >= 17.5, `strap ${y.points.neckPoint.dist(y.points.shoulderEnd).toFixed(0)}`)
      assert.ok(y.points.neckFold.dist(y.points.yokeFold) >= 14.5, `band ${y.points.neckFold.dist(y.points.yokeFold).toFixed(0)}`)
    }
    near(yf.points.neckPoint.dist(yf.points.shoulderEnd), yb.points.neckPoint.dist(yb.points.shoulderEnd), 0.1, 'shoulders')
    near(yf.points.yokeCorner.dist(yf.points.shoulderEnd), yb.points.yokeCorner.dist(yb.points.shoulderEnd), 0.1, 'yoke ends')

    // The drawn neck passes the head, by no more stretch than asked for
    const neck = 2 * [yf, yb].reduce((t, y) => t + y.points.neckPoint.dist(y.points.neckCorner) + y.points.neckCorner.dist(y.points.neckFold), 0)
    // (a yoke too shallow for that opens as far as its straps and band allow)
    const most = store.get('knit.tunic').open > 0.999 ? 0.12 : o.neckStretch + 0.002
    assert.ok(m.head / neck - 1 <= most, `neck stretches ${(100 * (m.head / neck - 1)).toFixed(0)}% over the head`)

    // Round the chest, before the gathers, and the seat
    const at = (y) => body.paths.seam.intersectsY(y).map((q) => q.x)
    const flat = 4 * b.underarm.x
    assert.ok(flat >= m.chest * (1 + o.chestEase) * 0.985, `chest ${flat.toFixed(0)} on ${m.chest}`)
    const seatY = b.cbWaist.y + m.waistToSeat
    if (seatY < b.hemSide.y - 5) {
      // (half a front is drawn, and the back is the same)
      const xs = at(seatY)
      const round = 4 * (Math.max(...xs) - Math.min(...xs))
      assert.ok(round >= m.seat * 1.02, `seat ${round.toFixed(0)} on ${m.seat}`)
    }
    near(b.hemSide.dist(b.underarm), b.hemFold.y - b.underarm.y, 0.5, 'side as long as the centre')

    // The armhole: the body's curve and the yoke's end, twice
    const curve = body.paths.armhole.length()
    const end = yf.points.yokeCorner.dist(yf.points.shoulderEnd)
    assert.equal(sleeve.hidden, !o.headSleeves, 'sleeves only when chosen')
    assert.equal(binding.hidden, o.headSleeves, 'binding only without sleeves')
    if (o.headSleeves) {
      near(sleeve.paths.capFront.length(), curve, 0.5, 'sleeve underarm to body')
      near(sleeve.paths.capBack.length(), curve, 0.5, 'sleeve underarm to body')
      near(sleeve.paths.crown.length(), 2 * end * (1 + o.sleeveGather), 1, 'sleeve head, gathered to the yokes')
      const s = sleeve.points
      assert.ok(s.underarmFront.dist(s.underarmBack) >= m.biceps * (1 + o.sleeveRoom) - 1, 'sleeve round the arm')
      near(s.underarmFront.dist(s.hemFront), s.underarmBack.dist(s.hemBack), 0.1, 'sleeve seam')
      assert.ok(s.headTop.y < sleeve.paths.capFront.end().y - 5, 'the head rises above its notches')
    } else near(store.get('rib.armholeBinding').edge, 2 * (curve + end), 1, 'binding sized to the armhole')

    // The casing is as long as the body where it's stitched, and stays on it
    assert.equal(casing.hidden, !o.waistElastic, 'casing only when chosen')
    if (o.waistElastic) {
      const y = (body.paths.casingTop.start().y + body.paths.casingFoot.start().y) / 2
      const xs = at(y)
      near(casing.paths.seam.bbox().bottomRight.x, 2 * (Math.max(...xs) - Math.min(...xs)), 1, 'casing round the body')
      assert.ok(body.paths.casingTop.start().y > b.underarm.y && body.paths.casingFoot.start().y < b.hemSide.y - 10, 'casing on the body')
    }
  })
}

test('tunic top: a big head opens the neck, and nothing else moves', () => {
  const at = (head) => new TunicTop({ measurements: { ...sets.usdaGirlC4, head }, options: { headSleeves: true }, sa: 0 }).draft().setStores[0].get('knit.tunic')
  const [a, b] = [at(sets.usdaGirlC4.head), at(sets.usdaGirlC4.head * 1.2)]
  assert.ok(b.neck > a.neck + 20, 'neck opened')
  for (const k of ['yoke', 'gathers', 'side']) near(a[k], b[k], 0.01, k)
  near(a.armhole.whole, b.armhole.whole, 0.01, 'armhole')
})
