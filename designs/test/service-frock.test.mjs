import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ServiceFrock } from '../service-frock/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  'plain-cuffs': { cuffFlaps: false, shoulderStraps: false },
  long: { lengthBelowWaist: 2.1, skirtSpring: 9, ventLength: 1.6 },
  // The least and the most of what the cut front can be asked for
  slight: { waistDart: 0.015, dartHeight: 0.25, skirtSpring: 2, lengthBelowWaist: 1.3, ventLength: 0.6, patchWidth: 0.13, patchDepth: 0.14, patchPleat: 0.15, hipWidth: 0.17, hipDepth: 0.18, bellows: 0.025, breakAt: 0, buttons: 3, hemCurve: 0, lining: false },
  much: { waistDart: 0.05, dartHeight: 0.6, skirtSpring: 12, lengthBelowWaist: 2.3, patchWidth: 0.2, patchDepth: 0.22, patchPleat: 0.4, hipWidth: 0.28, hipDepth: 0.32, bellows: 0.08, breakAt: 0.45, buttons: 5, hemCurve: 1, frontDrop: 0.3 },
  bare: { breastPockets: false, hipPockets: false, insidePockets: false },
}

for (const [v, options] of Object.entries(variants)) for (const [name, m] of Object.entries(sets)) {
  test(`service frock (${v}): ${name}`, () => {
    const pattern = new ServiceFrock({ measurements: m, sa: 10, options }).draft()
    const store = checkClean(pattern)
    const get = (k) => store.get(k)
    const o = pattern.settings[0].options
    const parts = pattern.parts[0]
    const P = (k) => parts[`service-frock.${k}`]
    const [body, skirt] = [P('frontBody'), P('frontSkirt')]
    const [b, s] = [body.points, skirt.points]
    const whole = parts['jacket.front']
    assert.ok(whole.hidden && parts['topcoat.frontLining'].hidden, "the whole front and lining aren't cut")

    // The front in two makes up the whole one: its body seam, front edge and armhole
    near(body.paths.bodySeam.length() + skirt.paths.bodySeam.length(), get('blouse.front').seam, 0.5, 'body seam')
    near(get('blouse.sideBody').frontSeam, get('blouse.front').seam, 0.5, 'to the side body')
    near(get('blouse.sideBody').backSeam, get('blouse.back').seam, 0.5, 'back seam')
    near(body.paths.edge.length() + skirt.paths.edge.length(), whole.paths.edge.length(), 0.5, 'front edge')
    near(body.paths.armhole.length(), whole.paths.armholeFull.split(whole.points.seamStart)[1].length(), 0.5, 'armhole')
    near(b.s3CollarSplit.dist(b.s3ArmholeSplit), get('coat.back').shoulder, 0.5, 'shoulders')
    near(get('coat.collar').neck, get('coat.collar').target, 1, 'collar')
    near(get('library.topsleeve.sleevecapLength') ?? get('library.twoPartSleeve.sleevecapLength'), get('library.twoPartSleeve.sleevecapTarget'), 3, 'sleeve cap')

    // The waist seam: once the darts are closed the body is as long as the skirt, and as the whole front was there
    const darts = [1, 2].map((k) => b[`dart${k}In`].dist(b[`dart${k}Out`]))
    near(body.paths.waistSeam.length() - darts[0] - darts[1], skirt.paths.waistSeam.length(), 0.6, 'waist seam')
    const y = whole.points.cfWaist.y
    const at = (path) => path.intersectsY(y).map((q) => q.x)
    near(skirt.paths.waistSeam.length(), Math.max(...at(whole.paths.saBase)) - at(whole.paths.edge)[0], 1.5, 'the waist is the whole front\'s')
    near(darts[0] + darts[1], m.chest * o.waistDart, m.chest * 0.006, 'darts as big as asked for')
    for (const k of [1, 2]) {
      const [p, q, t] = ['In', 'Out', 'Top'].map((e) => b[`dart${k}${e}`])
      near(p.dist(t), q.dist(t), 0.1, 'dart legs')
      assert.ok(t.y > b.armhole.y && t.y < p.y - 15, 'dart below the chest line')
    }
    assert.ok(b.dart1Out.x < b.dart2In.x - 8 && b.dart1In.x > 10 && b.dart2Out.x < b.waistSide.x - 10, 'darts apart, clear of the ends')
    // The skirt springs: wider at the hem by more than the whole front was
    const spread = (p, l, r) => p[r].x - p[l].x
    assert.ok(s.hemSide.x > whole.points.seamHem.x + Math.sin((o.skirtSpring * Math.PI) / 180) * (whole.points.seamHem.y - y) * 0.9, 'spring')
    assert.ok(spread(s, 'waistEdge', 'waistSide') > 30 && s.waistSide.y < s.waistEdge.y, 'its top is hollow')

    // Buttons: all on the body, clear of the waist seam, from the lapel's break down
    const buttons = Object.entries(body.snippets).filter(([, x]) => x.def === 'button').map(([, x]) => x.anchor)
    assert.equal(buttons.length, o.buttons, 'buttons on the body')
    assert.equal(Object.values(skirt.snippets).filter((x) => x.def.startsWith('button')).length, 0, 'none on the skirt')
    for (const q of buttons) assert.ok(q.y < y - 9, 'button above the waist seam')

    // Pockets, on their panels and clear of the seams
    const pk = store.get('coat.pockets', null) ?? {}
    for (const k of ['breastPatch', 'breastPatchFlap']) assert.equal(P(k).hidden, !o.breastPockets, k)
    for (const k of ['hipPatch', 'hipPatchFlap']) assert.equal(P(k).hidden, !o.hipPockets, k)
    const inside = (part, x, yy, margin, what) => {
      const xs = part.paths.seam.intersectsY(yy).map((q) => q.x)
      assert.ok(x > Math.min(...xs) + margin && x < Math.max(...xs) - margin, `${what} at ${x.toFixed(0)}, ${yy.toFixed(0)}`)
    }
    if (o.breastPockets) {
      const p = pk.breast
      assert.ok(p.w >= m.chest * 0.09 && p.h >= m.chest * 0.09, `breast pocket ${p.w.toFixed(0)} x ${p.h.toFixed(0)}`)
      for (const [x, yy] of [[p.x - 3, p.y - p.gap], [p.x + p.w + 3, p.y - p.gap], [p.x + p.w, p.y], [p.x + p.w, p.y + p.h * 0.7]]) inside(body, x, yy, 2, 'breast pocket')
      assert.ok(p.y + p.h < y - 5, 'above the waist seam')
      assert.ok(p.x > Math.max(...Object.values(buttons).map((q) => q.x)) + 8, 'clear of the buttons')
      for (const k of [1, 2]) assert.ok(b[`dart${k}Top`].y < p.y + p.h || o.dartHeight < 0.4 || o.patchDepth < 0.19, 'the pocket covers the darts\' points')
      near(P('breastPatchFlap').points.topRight.x, p.w + 6, 0.1, 'flap a little wider than the pocket')
    }
    if (o.hipPockets) {
      const p = pk.hip
      assert.ok(p.w >= m.chest * 0.1 && p.h >= m.chest * 0.1, `skirt pocket ${p.w.toFixed(0)} x ${p.h.toFixed(0)}`)
      for (const [x, yy] of [[p.x + p.w + 3, p.y - p.gap], [p.x - p.wider / 2, p.y + p.h], [p.x + p.w + p.wider / 2, p.y + p.h]]) inside(skirt, x, yy, 2, 'skirt pocket')
      assert.ok(p.y - p.gap > y + 3, 'flap below the waist seam')
      const hip = P('hipPatch').points
      near(hip.footLeft.dist(hip.footRight) - hip.mouthLeft.dist(hip.mouthRight), p.wider, 0.1, 'wider at the foot')
      const box = P('hipPatch').paths.seam.bbox()
      near(box.bottomRight.y - p.h, p.bellows, 0.1, 'bellows below')
      near(box.bottomRight.x - box.topLeft.x, p.w + p.wider + 2 * p.bellows, 1, 'and at both sides')
      near(P('hipPatchFlap').points.topRight.x, p.w + 6, 0.1, 'flap')
    }

    // The lining, cut at the waist too, its two parts alike there; the facing whole
    for (const k of ['bodyLining', 'skirtLining']) assert.equal(P(k).hidden, !o.lining, k)
    if (o.lining) {
      const [l, k] = ['bodyLining', 'skirtLining'].map((n) => P(n))
      near(l.paths.waistSeam.length(), k.paths.waistSeam.length(), 1.5, 'lining waist seam')
      near(k.points.hemSide.dist(k.points.waistSide), s.hemSide.dist(s.waistSide), 1, 'lining as long as the skirt at its seam')
    }
    near(get('coat.facing').edge, whole.paths.edge.length(), 1, 'facing down the whole edge')
    for (const [k, on] of [['cuffFlap', o.cuffFlaps], ['shoulderStrap', o.shoulderStraps]]) assert.equal(P(k).hidden, !on, k)
    if (o.shoulderStraps) assert.ok(P('shoulderStrap').points.c0.dist(P('shoulderStrap').points.c1) < get('coat.back').shoulder, 'strap on the shoulder')
  })
}
