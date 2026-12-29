import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Snowsuit } from '../snowsuit/src/index.mjs'
import { babies } from '../sizes/babies.mjs'
import { checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  collar: { hood: false },
  fleece: { lining: false, bodyRoom: 0.34, sleeveRoom: 0.75, neckRoom: 0.1 },
  // Every setting at one end, then at the other
  least: { bodyRoom: 0.28, lengthRoom: 0.05, nappyRoom: 0.2, seatRoom: 0.05, armholeRoom: 0.25, dropShoulder: 0, sleeveRoom: 0.55, neckRoom: 0.06, wristHem: 0.5, hemRoom: 0.05, wristCuffEase: 0.1, ankleCuffEase: 0.1, wristCuffHeight: 0.2, ankleCuffHeight: 0.18, hoodHeight: 0.54, hoodDepth: 0.4, zipWidth: 0.012, zipBack: 0.09, zipGuardWidth: 0.04 },
  most: { bodyRoom: 0.6, lengthRoom: 0.16, nappyRoom: 0.5, seatRoom: 0.28, armholeRoom: 0.65, dropShoulder: 0.25, sleeveRoom: 1.2, neckRoom: 0.26, wristHem: 1.2, hemRoom: 0.5, wristCuffEase: 0.35, ankleCuffEase: 0.35, wristCuffHeight: 0.5, ankleCuffHeight: 0.42, hoodHeight: 0.72, hoodDepth: 0.54, zipWidth: 0.04, zipBack: 0.2, zipGuardWidth: 0.07 },
  'most, collar': { hood: false, collarHeight: 0.22, neckRoom: 0.26 },
}

for (const [v, options] of Object.entries(variants)) for (const [name, m] of Object.entries(babies)) {
  test(`snowsuit (${v}): ${name}`, () => {
    const pattern = new Snowsuit({ measurements: m, sa: 10, options }).draft()
    const store = checkClean(pattern)
    const o = pattern.settings[0].options
    const P = (k) => pattern.parts[0][`snowsuit.${k}`]
    const [front, back, sleeve, hood, collar, wrist, ankle, guard] = ['front', 'back', 'sleeve', 'hoodPiece', 'collar', 'wristCuff', 'ankleCuff', 'zipGuard'].map(P)
    const [f, b, s] = [front.points, back.points, sleeve.points]
    const long = (p) => p.points.c0.dist(p.points.c1)

    // Seams that sew together, as drawn
    near(f.neckPoint.dist(f.shoulder), b.neckPoint.dist(b.shoulder), 0.1, 'shoulders')
    near(front.paths.armhole.length(), back.paths.armhole.length(), 0.1, 'armholes')
    near(sleeve.paths.cap.length(), front.paths.armhole.length(), 0.5, 'sleeve cap, half')
    near(front.paths.sideSeam.length(), back.paths.sideSeam.length(), 0.1, 'side seams')
    near(front.paths.innerLeg.length(), back.paths.innerLeg.length(), 0.1, 'inner legs')
    const neck = front.paths.neckEdge.length() + back.paths.neckEdge.length()
    assert.equal(hood.hidden, !o.hood, 'hood when chosen')
    assert.equal(collar.hidden, o.hood, 'collar without it')
    if (o.hood) {
      near(hood.paths.neck.length(), neck, 1, 'hood to neck')
      // Over the head from side to side, and deep enough to stay on
      assert.ok(2 * hood.paths.face.length() >= m.head * 1.05, 'hood round the face')
      const box = hood.paths.seam.bbox()
      assert.ok(box.bottomRight.x - box.topLeft.x >= m.head * 0.39, 'hood front to back')
      assert.equal(Object.keys(hood.paths).includes('casing'), false, 'no casing for a cord')
    } else {
      assert.ok(long(collar) <= 2 * neck && long(collar) >= 2 * neck * 0.9, 'collar to neck')
      assert.ok(long(collar) >= m.neck * 1.02, 'and loose on the neck')
    }

    // Room: round the body over clothes, from the waist through the legs, from shoulder to floor
    const wide = 2 * (f.sideWaist.x + b.sideWaist.x)
    assert.ok(wide >= Math.max(m.chest, m.waist, m.seat) * 1.27, `${wide.toFixed(0)} round`)
    const below = (part, y) => part.paths.centreSeam.split(part.paths.centreSeam.intersectsY(y)[0])[1].length()
    const rise = below(front, f.sideWaist.y + 0.1) + below(back, b.centreWaist.y + 0.5)
    assert.ok(rise >= m.crossSeam * (1 + o.nappyRoom * 0.2), `crotch ${rise.toFixed(0)} on ${m.crossSeam}`)
    assert.ok(b.centreWaist.y < f.sideWaist.y - m.crotchDepth * o.seatRoom * 0.9, 'the back is longer down the middle')
    const cuff = m.ankle * o.ankleCuffHeight
    assert.ok(f.hemIn.y + cuff >= m.hpsToWaistBack + m.waistToFloor + m.chest * (o.lengthRoom + 0.02), 'reaches the floor with some to spare')
    near(f.hemOut.y, b.hemOut.y, 0.1, 'legs level')
    assert.ok(f.hemIn.y > f.fork.y + 40, 'a leg below the crotch')
    assert.ok(front.paths.sa.bbox().bottomRight.y > f.hemIn.y + 9, 'allowance at the hem')

    // Sleeves: round the arm, and as long as it with the shoulder's drop and the cuff
    assert.ok(2 * s.underarm.x >= m.biceps * 1.4, `sleeve ${(2 * s.underarm.x).toFixed(0)} on ${m.biceps}`)
    const reach = f.shoulder.x - m.shoulderToShoulder / 2 + s.hemCentre.y + m.wrist * o.wristCuffHeight
    assert.ok(reach >= m.shoulderToWrist * 1.0, `sleeve ${reach.toFixed(0)} on an arm of ${m.shoulderToWrist}`)
    assert.ok(s.hemCentre.y > s.underarm.y + 20, 'a sleeve below its cap')

    // Rib cuffs: bigger than the wrist and ankle, over the hand and heel on the rib's stretch, smaller than the hems
    const hems = [2 * s.hemSide.x, f.hemIn.dist(f.hemOut) + b.hemIn.dist(b.hemOut)]
    assert.ok(long(wrist) >= m.wrist * 1.09 && long(wrist) < hems[0], `wrist cuff ${long(wrist).toFixed(0)}`)
    assert.ok(long(ankle) >= m.ankle * 1.09 && long(ankle) < hems[1], `ankle cuff ${long(ankle).toFixed(0)}`)
    assert.ok(m.heel / long(ankle) <= 1.4, 'ankle cuff over the heel')

    // The zip: down the front, through the crotch and up the back to its mark; the fronts cut away for it
    near(f.neckCentre.x, (m.chest * o.zipWidth) / 2, 0.01, 'half the zip at the centre')
    near(store.get('suit.snow').front.zip, front.paths.centreSeam.length(), 0.1, 'zip down the whole front')
    near(back.paths.centreSeam.split(b.zipEnd)[1].length(), m.chest * o.zipBack, 0.5, 'and up the back')
    assert.ok(b.zipEnd.y > b.centreWaist.y + 20, 'ending below the waist')
    // Its guard: as long as its straight part, and enough above to fold over the chin end; wider than the zip shows
    const straight = f.centreTurn.y - f.neckCentre.y
    assert.ok(long(guard) >= straight + m.chest * 0.035, 'guard folds over the top')
    assert.ok(m.chest * o.zipGuardWidth >= m.chest * o.zipWidth && m.chest * o.zipGuardWidth >= 15, 'guard covers the zip')

    // Without a lining, a facing down each front's whole edge
    const facing = P('zipFacing')
    assert.equal(facing.hidden, o.lining, 'zip facing without a lining')
    if (!o.lining) {
      near(facing.paths.edge.length(), front.paths.centreSeam.length(), 0.1, 'zip facing')
      near(facing.points.neckInner.dist(facing.points.neckEdge), m.chest * 0.055, 0.1, 'its width')
      assert.ok(facing.points.neckInner.x > facing.points.neckEdge.x, 'inside the front')
    }

    // Lining, when chosen: the body, sleeves and hood
    for (const k of ['front', 'back', 'sleeve', ...(o.hood ? ['hoodPiece'] : [])]) {
      const cut = store.get('cutlist')[`snowsuit.${k}`].materials
      assert.equal(Boolean(cut.lining), o.lining, `${k} lining`)
    }
  })
}
