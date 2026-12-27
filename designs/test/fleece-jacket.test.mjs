import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FleeceJacket } from '../fleece-jacket/src/index.mjs'
import { near, sets } from './coat-checks.mjs'
import { checkKnitClean, KNIT_SEAM } from './knit-checks.mjs'

const variants = {
  default: {},
  midlayer: { chestEase: 0.14, hipsEase: 0.1, seatEase: 0.08, bicepsEase: 0.18, collarHeight: 0.12 },
  hemmed: { useCuffRibbing: false, useWaistRibbing: false, pockets: false, sleeveLength: 0.6 },
  high: { raglanNeck: 0.15, raglanDepth: 0.5, armLift: 0, necklineWidth: 0.04, facingWidth: 0.04, zipWidth: 0.006, bicepsEase: 0.5 },
  low: { raglanNeck: 0.5, raglanDepth: 0.2, armLift: 0.16, necklineWidth: 0.2, necklineDepth: 0.35, facingWidth: 0.11, zipWidth: 0.03, chestEase: 0.12, hipsEase: 0.4, seatEase: 0.4, pocketSlant: 0.5 },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, m] of Object.entries(sets)) {
  test(`fleece jacket ${variant}: ${set}`, () => {
    const pattern = new FleeceJacket({ measurements: m, options, sa: 10 }).draft()
    const store = checkKnitClean(pattern)
    const o = pattern.settings[0].options
    const parts = pattern.parts[0]
    const [front, back] = [parts['track-jacket.front'], parts['track-jacket.back']]
    const sleeve = parts['fleece-jacket.sleeve']
    const len = (part, ...keys) => keys.reduce((t, k) => t + part.paths[k].length(), 0)

    // Every seam of the raglan, as drawn on the pieces it joins
    near(len(front, 'raglan'), len(sleeve, 'raglanFront'), 0.5, 'front raglan seam')
    near(len(back, 'raglan'), len(sleeve, 'raglanBack'), 0.5, 'back raglan seam')
    near(len(front, 'armhole'), len(sleeve, 'capFront'), 1, 'front underarm curve')
    near(len(back, 'armhole'), len(sleeve, 'capBack'), 1, 'back underarm curve')
    assert.ok(!front.paths.shoulder && !back.paths.shoulder, 'no shoulder seam')
    const s = sleeve.points
    near(s.bicepsRight.dist(s.cuffRight), s.bicepsLeft.dist(s.cuffLeft), 0.5, 'underarm seam')
    const side = len(front, ...(front.paths.sideSeam1 ? ['sideSeam1', 'sideSeam2'] : ['sideSeam'])) / len(back, 'sideSeam') - 1
    assert.ok(Math.abs(side) <= KNIT_SEAM, `side seams ${(100 * side).toFixed(1)}%`)

    // The outline of each piece is those edges and nothing else: it closes, and its allowance is outside it
    for (const part of [front, back, sleeve]) {
      const [a, b] = [part.paths.seam.bbox(), part.paths.sa.bbox()]
      assert.ok(b.topLeft.y <= a.topLeft.y - 3 && b.bottomRight.x >= a.bottomRight.x + 5, `${part.name} allowance outside the seam`)
    }

    // Long enough over the shoulder and down the arm, and round it
    const reach = (s.centerWrist.y - s.neckTop.y) / ((store.get(['knit', 'raglan', 'front', 'shoulder'])) + m.shoulderToWrist)
    assert.ok(reach > 0.92 && reach < 1.08, `sleeve ${(100 * reach).toFixed(0)}% of the shoulder and arm`)
    const biceps = s.bicepsRight.x - s.bicepsLeft.x
    assert.ok(biceps >= m.biceps * (1 + o.bicepsEase) - 2, `sleeve ${biceps.toFixed(0)} round an arm of ${m.biceps}`)
    // It narrows to the neck, whose edge is no wider than the seams below it
    assert.ok(s.raglanFront.x > 0 && s.raglanFront.x < front.points.shoulder.x * 0.6 && s.raglanBack.x < 0, 'neck edge')
    assert.ok(Math.max(s.raglanFront.y, s.raglanBack.y) < Math.min(paths(sleeve, 'raglanFront').y, paths(sleeve, 'raglanBack').y) - 20, 'raglan seams rise to the neck')

    // The body keeps some neckline on each side of the zip and the back's centre
    assert.ok(len(front, 'frontNeck') > 8 && len(back, 'backNeck') > 8, 'neckline left on the body')
    // The collar goes round all of it, and round the wearer's neck
    const neck = 2 * (len(front, 'frontNeck') + len(back, 'backNeck') + len(sleeve, 'neckEdge'))
    const c = store.get('rib.collar')
    near(c.edge, neck, 0.5, 'collar sewn to the whole neckline')
    near(c.length, neck * (1 - o.collarStretch), 0.5, 'collar length')
    assert.ok(m.neck / c.length - 1 <= 0.5, `collar stretches ${(100 * (m.neck / c.length - 1)).toFixed(0)}% round the neck`)

    // The facing is the front's own edges, and ends on the raglan seam
    const f = store.get('knit.zipFacing')
    near(f.edge, len(front, 'centerLine'), 0.1, 'facing down the zip')
    near(f.neckLength, len(front, 'frontNeck'), 0.1, 'facing round the neck')
    near(parts['track-jacket.facing'].paths.seam.bbox().topLeft.x, front.paths.seam.bbox().topLeft.x, 0.1, 'facing edge')
    assert.ok(f.shoulder.y > f.neck.y && f.shoulder.y < front.points.raglanNotch.y, 'facing ends on the raglan seam')
    assert.ok(f.hem.x < front.points.hem.x - 20, 'facing within the front')

    if (o.pockets) {
      const p = store.get('knit.pocket')
      assert.ok(p.x0 > f.hem.x, 'pocket clear of the facing')
      assert.ok(p.x1 < front.points.hem.x && p.y0 > front.points.armhole.y, 'pocket on the front, below the armhole')
    }
  })
}

/** Where a sleeve's raglan edge starts: its notch */
function paths(part, k) { return part.paths[k].start() }

test('fleece jacket: more arm lift lengthens the underarm and leaves the seams alone', () => {
  const at = (armLift) => new FleeceJacket({ measurements: sets.cisFemaleAdult36, options: { armLift }, sa: 0 }).draft().setStores[0].get('knit.sleeve')
  const [a, b] = [at(0), at(0.1)]
  near(b.underarm.front - a.underarm.front, sets.cisFemaleAdult36.biceps * 0.1, 0.5, 'underarm')
  near(a.raglan.front, b.raglan.front, 0.01, 'raglan seam')
  near(a.cap.back, b.cap.back, 0.1, 'underarm curve')
})
