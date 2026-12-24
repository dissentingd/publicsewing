import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SackCoat } from '../sack-coat/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  plain: { pocketFlaps: false, hemCurve: 0, buttons: 2, breakAt: 1, pocketSlant: 0 },
  double: { doubleBreasted: true, lapelStyle: 'peak', buttons: 2, breakAt: 0.95, buttonBottom: 0.47, hemCurve: 0, breastPockets: true },
  english: { buttons: 2, breakAt: 0.7, buttonBottom: 0.33, chestEase: 0.14, waistEase: 0.16, breastPockets: true, pocketSlant: -0.2 },
  blazer: { patchPockets: true, breastPockets: true, lowerPocketBelow: 0.37, pocketFromCF: 0.08 },
  patchApart: { patchPockets: true, breastPockets: true, lowerPocketWidth: 0.24, patchDepth: 0.26, breastPatch: 0.16, lowerPocketBelow: 0.7, pocketFromCF: 0.2 },
  vent: { vent: true, breastPockets: true, sleeveVent: true, buttons: 4, breakAt: 0, lowerPocketBelow: 0.6, lowerPocketWidth: 0.22, pocketSlant: 0.25 },
}

const front0 = (pattern) => pattern.parts[0]['jacket.front'].points

for (const [v, options] of Object.entries(variants)) {
  for (const [name, measurements] of Object.entries(sets)) {
    test(`sack coat (${v}): ${name}`, () => {
      const pattern = new SackCoat({ measurements, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const get = (k) => store.get(k)
      // The two body seams: each side body edge matches its panel's edge
      near(get('blouse.sideBody').backSeam, get('blouse.back').seam, 0.5, 'back seam')
      near(get('blouse.sideBody').frontSeam, get('blouse.front').seam, 0.5, 'front seam')
      near(get('coat.front').shoulder, get('coat.back').shoulder, 0.5, 'shoulder seams')
      near(get('coat.collar').neck, get('coat.collar').target, 1, 'collar vs neckline')
      assert.ok(get('coat.lapel').breakY > front0(pattern).cfNeck.y, 'lapel breaks below the neck')
      const cap = get('library.topsleeve.sleevecapLength') ?? get('library.twoPartSleeve.sleevecapLength')
      const target = get('library.twoPartSleeve.sleevecapTarget')
      assert.ok(cap > 0 && target > 0, 'sleeve cap fitted')
      near(cap, target, 3, 'sleeve cap vs armhole + ease')
      const parts = pattern.parts[0]
      const back = parts['topcoat.back'].points
      assert.ok(back.seamHem.x > 0, 'back panel has width at the hem')
      // The vent stops below the waist
      const vent = store.get('coat.vent', null)
      if (options.vent) assert.ok(vent && vent.top > back.cbWaist.y, 'vent below the waist')
      const front = parts['jacket.front'].points
      for (const [k, w] of Object.entries(get('blouse.welts'))) {
        assert.ok(w.len > 0, `${k} welt has a length`)
        assert.ok(w.x + w.len < front.seamStart.x, `${k} welt clears the front seam`)
      }
      // Patch pockets take the place of the welts and flaps, and lie on the front
      const patch = options.patchPockets === true
      assert.equal(parts['sackcoat.lowerPatchPocket'].hidden, !patch, 'patch pockets only when chosen')
      for (const k of ['militaryblouse.lowerWelt', 'militaryblouse.lowerBag', 'jacket.lowerFlap']) if (patch) assert.ok(parts[k].hidden, `no ${k} with patch pockets`)
      if (patch) {
        for (const [k, p] of Object.entries(get('coat.pockets'))) {
          assert.ok(p.w > 0 && p.h > 0, `${k} patch has a size`)
          assert.ok(p.x > 0 && p.x + p.w < Math.min(front.seamStart.x, front.seamHem.x), `${k} patch clears the seam`)
          assert.ok(p.y + p.h < front.cfHem.y, `${k} patch above the hem`)
        }
        const { breast, lower } = get('coat.pockets')
        assert.ok(breast.y + breast.h < lower.y, 'the breast patch clears the lower one')
      }
      const b = get('coat.buttons')
      assert.ok(b.top < b.bottom, 'buttons run down the front')
    })
  }
}
