import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SmockedDress } from '../smocked-dress/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  'short-sleeves': { sleeves: 'short', sleevePuff: 0.45 },
  gathered: { smockDepth: 0, gathers: 1.8 },
  collar: { neckFinish: 'collar' },
  plain: { sleeves: 'none', neckFinish: 'binding', ties: false, hemFlare: 0, smockRows: 3 },
  apart: { gathers: 3.5, backGathers: 3, smockDepth: 1, yokeDepth: 0.35, smockRows: 20, hemFlare: 0.1, skirtLength: 0.9, buttons: 8, chestEase: 0.3 },
  close: { gathers: 1.5, backGathers: 1.2, smockDepth: 0.3, yokeDepth: 0.7, chestEase: 0.08, skirtLength: 0.2, neckFinish: 'band' },
}

for (const [v, options] of Object.entries(variants)) {
  for (const [name, m] of Object.entries(sets)) {
    test(`smocked dress (${v}): ${name}`, () => {
      const pattern = new SmockedDress({ measurements: m, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const o = pattern.settings[0].options
      const parts = pattern.parts[0]
      const b = store.get('yoke.back')
      const f = store.get('yoke.front')
      const front = parts['smocked-dress.frontBody'].points
      // The front's side seam is as long as the back bodice's and skirt's together, notched where they join
      near(f.side, b.yokeSide + b.side, 0.5, 'side seams')
      near(front.sideTop.dist(front.sideWaist), b.yokeSide, 0.5, 'notch at the waist seam')
      assert.ok(Math.abs(f.hemY - front.hemSide.y) < 8, 'and the front hem still runs level')
      near(b.shoulder, f.shoulder, 0.5, 'shoulder seams')
      assert.ok(b.yokeY > f.yokeY + 30, 'the back is cut at the waist, the front at a high yoke')
      // Each skirt gathers to what it is sewn to
      near(f.bodyTop, f.yokeSeam * o.gathers, 0.5, 'front fullness at the yoke')
      near(b.bodyTop, b.yokeSeam * o.backGathers, 0.5, 'back skirt fullness')
      // Smocking draws the whole front in, under the arms too, to the size of the block
      const paths = parts['smocked-dress.frontBody'].paths
      const rows = Object.keys(paths).filter((k) => /^smock(\d+|Foot)$/.test(k))
      if (o.smockDepth > 0) {
        near(front.sideTop.x, f.smock.finished * o.gathers, 0.5, 'the front is spread under the arms')
        near(f.smock.finished, parts['smocked-dress.backBodice'].points.underarm.x, 0.5, 'and smocks to the width of the back')
        assert.equal(rows.length, o.smockRows, 'a line for every row')
        assert.ok(f.smock.to > f.yokeY && f.smock.to < f.hemY - 30, 'the smocking ends above the hem')
      } else assert.equal(rows.length, 0, 'no smocking rows on a gathered front')
      // Sleeve and collar
      const sl = store.get('yoke.sleeve', null)
      assert.equal(Boolean(sl), o.sleeves !== 'none', 'sleeves unless turned off')
      if (sl) {
        assert.ok(sl.cap > sl.armhole * 1.05 && sl.cap < sl.armhole * (1.2 + sl.puff), 'the cap gathers into the armhole')
        near(sl.underarm[0], sl.underarm[1], 0.5, 'sleeve underarm seam')
        assert.ok(sl.hem >= sl.band * 0.95, 'sleeve hem gathers into its band')
      }
      const collar = store.get('coat.collar', null)
      if (collar) near(collar.neck, collar.target, 1, 'collar vs neckline')
      const flat = store.get('yoke.flatCollar', null)
      assert.equal(Boolean(flat), o.neckFinish === 'flat', 'flat collar when chosen')
      if (flat) {
        near(flat.neck, flat.target, 0.5, 'flat collar vs neckline')
        assert.ok(flat.halves && flat.outer > flat.neck * 1.3, 'in halves over the back opening, its outer edge round the shoulders')
      }
      // It goes on: over the head with the back open to the waist
      const round = 2 * (b.neck + f.neck + b.opening + f.opening)
      assert.ok(round >= m.head * 1.05, `${round.toFixed(0)} round the open neck, head ${m.head}`)
      near(store.get('trousers.strips.openingFacing').length, b.yokeY - b.neckY, 0.5, 'facing as long as the opening')
    })
  }
}
