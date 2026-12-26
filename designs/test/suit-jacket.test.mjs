import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Jacket } from '../suit-jacket/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  slightCollar: { fallCurve: 0, collarEnd: 0 },
  shortEnd: { collarEnd: 0.6 },
  longEnd: { collarEnd: 2, fallCurve: 0 },
  mostCurve: { fallCurve: 30 },
  simple: { sleeveCut: 'simple' },
  // wide arm and cuff, a long vent, a straight sleeve and the most cap ease
  tailoredWide: { sleeveVentLength: 0.8, sleeveBend: 0, tailoredCapEase: 0.1, bicepsEase: 0.4, cuffEase: 1 },
  plain: { vent: false, pocketFlaps: false, hemCurve: 0, buttons: 1, lining: false, sleeveVent: false },
}

const front0 = (pattern) => pattern.parts[0]['jacket.front'].points

// The sleeve angle: the sleeve is cut the same, and its four cap marks move round it together, the same way
for (const [name, measurements] of Object.entries(sets)) {
  test(`jacket sleeve angle: ${name}`, () => {
    for (const sleeveCut of ['tailored', 'simple']) {
      const draft = (sleeveAngle) => {
        const pattern = new Jacket({ measurements, sa: 10, options: { sleeveAngle, sleeveCut } }).draft()
        const store = checkClean(pattern)
        const [ts, us] = ['topsleeve', 'undersleeve'].map((k) => pattern.parts[0][`militaryblouse.${k}`])
        const at = (part, id) => part.snippets[id].anchor
        return {
          marks: store.get(['sleeve', 'seams']).marks,
          outline: [ts, us].map((x) => x.paths.seam.asPathstring()).join(),
          top: ['crown', 'capBack', 'capFront'].map((id) => at(ts, id)),
          under: at(us, 'capUnderarm'),
        }
      }
      const plain = draft(0)
      const armhole = plain.marks.b + plain.marks.f + plain.marks.u - plain.marks.ease
      for (const sleeveAngle of [-10, 10]) {
        const d = draft(sleeveAngle)
        const turn = (armhole * sleeveAngle) / 360
        assert.equal(d.outline, plain.outline, 'the sleeve is cut the same')
        // Forward: toward the front (left) over the top, toward the back at the underarm
        const moved = (q, was) => {
          assert.equal(Math.sign(q.x - was.x), -Math.sign(turn), 'over the top')
          near(q.dist(was), Math.abs(turn), Math.abs(turn) * 0.1, 'as far as the angle')
        }
        d.top.forEach((q, i) => moved(q, plain.top[i]))
        assert.equal(Math.sign(d.under.x - plain.under.x), Math.sign(turn), 'at the underarm')
        near(d.under.dist(plain.under), Math.abs(turn), Math.abs(turn) * 0.1, 'as far as the angle')
      }
    }
  })
}

for (const [v, options] of Object.entries(variants)) {
  for (const [name, measurements] of Object.entries(sets)) {
    test(`jacket (${v}): ${name}`, () => {
      const pattern = new Jacket({ measurements, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const get = (k) => store.get(k)
      // The two body seams: each side body edge matches its panel's edge
      near(get('blouse.sideBody').backSeam, get('blouse.back').seam, 0.5, 'back seam')
      near(get('blouse.sideBody').frontSeam, get('blouse.front').seam, 0.5, 'front seam')
      near(get('coat.front').shoulder, get('coat.back').shoulder, 0.5, 'shoulder seams')
      near(get('coat.collar').neck, get('coat.collar').target, 1, 'collar vs neckline')
      assert.ok(get('coat.lapel').breakY > front0(pattern).cfNeck.y, 'lapel breaks below the neck')
      // The collar's front end: in proportion to the lapel's notch edge, and the collar no deeper on the way
      const o = pattern.settings[0].options
      const c = pattern.parts[0]['jacket.collar'].points
      const end = c.frontNeck.dist(c.tip)
      if (o.collarEnd > 0) near(end, Math.min(get('coat.lapel').notch * o.collarEnd, end), 0.5, 'collar end')
      if (o.collarEnd === 1.2) assert.ok(end < 1.25 * get('coat.lapel').notch, `collar end ${end.toFixed(1)} beside a notch edge ${get('coat.lapel').notch.toFixed(1)}`)
      assert.ok(end < c.cbNeck.dist(c.cbOuter) * 1.2, 'the end no longer than the back is deep')
      const cap = get('library.topsleeve.sleevecapLength') ?? get('library.twoPartSleeve.sleevecapLength')
      const target = get('library.twoPartSleeve.sleevecapTarget')
      assert.ok(cap > 0 && target > 0, 'sleeve cap fitted')
      near(cap, target, 3, 'sleeve cap vs armhole + ease')
      const parts = pattern.parts[0]
      const back = parts['topcoat.back'].points
      assert.ok(back.seamHem.x > 0, 'back panel has width at the hem')
      // The vent stops below the waist
      const vent = store.get('coat.vent', null)
      if (options.vent !== false) assert.ok(vent && vent.top > back.cbWaist.y, 'vent below the waist')
      const front = parts['jacket.front'].points
      for (const [k, w] of Object.entries(get('blouse.welts'))) {
        assert.ok(w.len > 0, `${k} welt has a length`)
        assert.ok(w.x + w.len < front.seamStart.x, `${k} welt clears the front seam`)
      }
      // The lining: front and back meet on the shoulder below facings of the same width; the
      // inside pocket stays on the front lining
      const fl = store.get('coat.frontLining', null)
      const bl = store.get('coat.backLining', null)
      assert.equal(Boolean(fl && bl), options.lining !== false, 'lining pieces')
      if (fl) {
        near(fl.shoulder, bl.shoulder, 0.5, 'lining shoulders')
        const inside = get('blouse.insideWelts').inside
        assert.ok(inside.len > 0 && inside.x + inside.len < front.seamStart.x, 'inside pocket clears the front seam')
      }
      // The sleeve vent: the same extension on both sleeves, so the back seam still matches
      const ts = parts['militaryblouse.topsleeve'].points
      const us = parts['militaryblouse.undersleeve'].points
      if (options.sleeveVent !== false) {
        near(ts.ventTop.dist(ts.ventCorner), us.ventTop.dist(us.ventCorner), 0.5, 'sleeve vent tops')
        near(ts.ventTop.dist(ts.tsWristRight), us.ventTop.dist(us.usWristRight), 0.5, 'sleeve vent lengths')
      } else assert.ok(!ts.ventTop, 'no sleeve vent')
      const b = get('coat.buttons')
      assert.ok(b.top < b.bottom, 'buttons run down the front')
    })
  }
}
