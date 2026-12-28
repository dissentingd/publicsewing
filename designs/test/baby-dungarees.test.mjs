import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BabyDungarees } from '../baby-dungarees/src/index.mjs'
import { babies } from '../sizes/babies.mjs'
import { checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  short: { trouserLength: 0.62, hemRoom: 0.7 },
  roomy: { bodyRoom: 0.4, nappyRoom: 0.38, seatRoom: 0.22, hemRoom: 0.65 },
  // Every setting at one end, then at the other
  least: { bodyRoom: 0.18, nappyRoom: 0.18, seatRoom: 0.05, trouserLength: 0.55, hemRoom: 0.25, armholeRoom: 0.3, bibHeight: 0.5, bibWidth: 0.55, backHeight: 0.5, strapWidth: 0.055, lapWidth: 0.04, bibPocket: false },
  most: { bodyRoom: 0.45, nappyRoom: 0.45, seatRoom: 0.25, trouserLength: 1, hemRoom: 0.8, armholeRoom: 0.65, bibHeight: 0.72, bibWidth: 0.78, backHeight: 0.76, strapWidth: 0.09, lapWidth: 0.065 },
  narrow: { bibWidth: 0.55, strapWidth: 0.09, bibHeight: 0.72, backHeight: 0.76, armholeRoom: 0.3 },
}

for (const [v, options] of Object.entries(variants)) for (const [name, m] of Object.entries(babies)) {
  test(`baby dungarees (${v}): ${name}`, () => {
    const pattern = new BabyDungarees({ measurements: m, sa: 10, options }).draft()
    const store = checkClean(pattern)
    const o = pattern.settings[0].options
    const P = (k) => pattern.parts[0][`baby-dungarees.${k}`]
    const [front, back, ff, bf] = ['front', 'back', 'frontFacing', 'backFacing'].map(P)
    const [f, b] = [front.points, back.points]

    // Seams that sew together, as drawn
    near(front.paths.sideSeam.length(), back.paths.sideSeam.length(), 0.1, 'side seams')
    near(f.sideTop.dist(f.sideWaist), b.sideTop.dist(b.sideWaist), 0.1, 'and their notch')
    near(front.paths.innerLeg.length(), back.paths.innerLeg.length(), 0.1, 'inner legs')
    for (const [body, facing, k] of [[front, ff, 'bib'], [back, bf, 'back']]) {
      near(body.paths.armEdge.length(), facing.paths.armEdge.length(), 0.01, `${k} facing round the armhole`)
      near(body.paths.topEdge.length(), facing.paths.topEdge.length(), 0.01, `${k} facing along the top`)
      assert.ok(facing.points.sideTop.dist(facing.points.footSide) >= 18, `${k} facing deep enough to turn`)
    }
    near(ff.points.sideTop.dist(ff.points.footSide), bf.points.sideTop.dist(bf.points.footSide), 0.1, 'facings at the sides')
    near(P('legFacing').points.c0.dist(P('legFacing').points.c1), front.paths.innerLeg.length(), 0.1, 'inner leg facing')
    near(P('legBand').points.c0.dist(P('legBand').points.c1), 2 * back.paths.innerLeg.length(), 0.1, 'inner leg band, hem to hem')

    // Room for a baby in a nappy: round the body, and from the waist through the legs to the waist
    const wide = 2 * (f.sideWaist.x + b.sideWaist.x)
    assert.ok(wide >= Math.max(m.chest, m.waist, m.seat) * 1.17, `${wide.toFixed(0)} round`)
    const through = (part, p, w) => part.paths.centreSeam.split(part.paths.centreSeam.intersectsY(w)[0])[1].length()
    const rise = through(front, f, 0.1) + through(back, b, b.centreWaist.y + 0.5)
    assert.ok(rise >= m.crossSeam * (1 + o.nappyRoom * 0.2), `crotch ${rise.toFixed(0)} on ${m.crossSeam}`)
    assert.ok(b.centreWaist.y < f.sideWaist.y - m.crotchDepth * o.seatRoom * 0.9, 'the back is longer down the middle')
    // The hem goes over the heel and round the ankle, and clears the floor
    const hem = f.hemIn.dist(f.hemOut) + b.hemIn.dist(b.hemOut)
    assert.ok(hem >= m.heel * 1.2 && hem >= m.ankle * 1.4, `hem ${hem.toFixed(0)} on a heel of ${m.heel}`)
    assert.ok(f.hemIn.y <= m.waistToFloor + 1, 'above the floor')
    assert.ok(f.hemIn.y > f.fork.y + 30, 'a leg below the crotch')

    // The straps reach over the shoulder to the bib: from the back's waist, up to its neck point and down the front.
    // The lower snap fits now, the other later
    const along = (p) => b.sideWaist.dist(p) ** 2 - (b.sideWaist.x - (f.snap.x)) ** 2 // squared height above the waist, the strap over the snap
    const need = m.hpsToWaistBack + m.hpsToWaistFront + f.snap.y
    near(Math.sqrt(along(b.snapGrow)), need, 1, 'strap reach')
    assert.ok(Math.sqrt(along(b.snap)) > need + 15, 'room to let out')
    assert.ok(b.centreTop.y > -m.hpsToWaistBack && f.centreTop.y > -m.hpsToWaistFront * 0.75, 'bib and back below the neck')
    assert.ok(b.strapInner.dist(b.strapOuter) >= 22, 'strap wide enough for a snap')

    // Snaps: inside the lap, off every edge; the strap's in the middle of its end, the bib's on the bib
    const lap = m.chest * o.lapWidth
    const legs = Object.entries(front.snippets).filter(([k]) => k.startsWith('snapLeg')).map(([, s]) => s.anchor)
    assert.ok(legs.length >= 2, 'snaps down the leg')
    const [q, r] = [f.fork, f.hemIn]
    for (const s of legs) {
      const off = Math.abs((r.x - q.x) * (s.y - q.y) - (r.y - q.y) * (s.x - q.x)) / q.dist(r)
      near(off, lap / 2, 0.1, 'on the middle of the lap')
      assert.ok(off >= 8, `${off.toFixed(0)} mm from the edge`)
      const xs = front.paths.seam.intersectsY(s.y).map((h) => h.x)
      assert.ok(s.x > Math.min(...xs) && s.x < Math.max(...xs), 'on the front')
      // Clear of the crotch seam's end and of the hem
      const near0 = Math.min(...Array.from({ length: 41 }, (_, i) => front.paths.centreSeam.shiftFractionAlong(0.6 + (0.4 * i) / 41).dist(s)))
      assert.ok(near0 >= 8, `snap ${near0.toFixed(0)} mm from the crotch seam`)
      assert.ok(f.hemIn.y - s.y >= 8, `snap ${(f.hemIn.y - s.y).toFixed(0)} mm above the hem`)
    }
    for (let i = 1; i < legs.length; i++) assert.ok(legs[i].dist(legs[i - 1]) >= 15 && legs[i].dist(legs[i - 1]) <= 60, `snaps ${legs[i].dist(legs[i - 1]).toFixed(0)} apart`)
    assert.ok(f.snap.x < f.bibCorner.x - 9 && f.snap.y > f.bibCorner.y + 9 && f.snap.x > 9, 'snap on the bib')
    near(b.strapEnd.dist(b.snap), b.strapInner.dist(b.strapOuter) / 2, 3, 'snap in the end of the strap')

    // The pocket: on the bib, clear of the snaps, its marking the size of its piece
    assert.equal(P('pocketPiece').hidden, !o.bibPocket, 'pocket when chosen')
    if (o.bibPocket) {
      const mark = front.paths.pocket.bbox()
      const k = P('pocketPiece').points
      near(mark.bottomRight.x * 2, k.c0.dist(k.c1), 0.1, 'pocket width')
      near(mark.bottomRight.y - mark.topLeft.y, k.c1.dist(k.c2), 0.1, 'pocket depth')
      assert.ok(mark.topLeft.y > f.snap.y + 5 || mark.bottomRight.x < f.snap.x - 8, 'pocket clear of the snap')
    }
    assert.equal(store.get('suit.front').snaps, legs.length, 'snap count')
  })
}
