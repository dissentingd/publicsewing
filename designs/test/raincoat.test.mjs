import assert from 'node:assert/strict'
import { Raincoat } from '../raincoat/src/index.mjs'
import { testCoat, near } from './coat-checks.mjs'

const checks = (pattern) => {
  const store = pattern.setStores[0]
  const front = pattern.parts[0]['mackinaw.front']
  const p = front.points
  // The stand fits the neck, the leaf the stand
  const stand = store.get('coat.collarStand')
  near(stand.neck, stand.target, 1, 'stand vs neckline')
  const leaf = store.get('coat.collar')
  near(leaf.neck, leaf.target, 1, 'leaf vs stand')
  // Buttoned to the neck: the top button above the chest line, the last on the hips
  const ys = Object.values(front.snippets).filter((s) => s.def === 'button').map((s) => s.anchor.y)
  assert.ok(Math.min(...ys) < p.armhole.y, 'buttons to above the chest line')
  assert.ok(Math.max(...ys) < p.cfHem.y - 10, 'last button above the hem')
  // A fly front: the hidden buttonholes are where the buttons go, inside the strip and its stitching, clear of the pocket
  const fly = pattern.parts[0]['raincoat.fly']
  assert.equal(!fly.hidden, pattern.settings[0].options.flyFront, 'fly strip')
  if (!fly.hidden) {
    const { ext } = store.get('coat.frontEdge')
    const f = store.get('coat.fly')
    const holes = Object.values(fly.snippets).filter((s) => s.def === 'buttonhole').map((s) => s.anchor)
    assert.equal(holes.length, ys.length, 'a hidden buttonhole for each button')
    holes.sort((a, b) => a.y - b.y).forEach((q, i) => near(q.y, [...ys].sort((a, b) => a - b)[i], 0.01, 'buttonhole meets its button'))
    for (const q of holes) assert.ok(q.y > f.top + 10 && q.y < f.bottom - 10, 'buttonhole inside the strip')
    assert.ok(f.w > ext * 1.1, 'the stitching clears the buttons')
    assert.ok(f.w < store.get('coat.frontEdge').facing, 'the facing covers the strip')
    assert.ok(f.top > p.edgeNeck.y && f.bottom < p.cornerTop.y, 'the strip lies on the front edge')
    const pocket = store.get('coat.welts')?.hand
    if (pocket) assert.ok(pocket.x0 > f.w - ext, 'the stitching clears the pocket')
  }
  // The slanted pocket's on the front, clear of the lap, the side seam and the hem
  const w = store.get('coat.welts')?.hand
  if (w) {
    assert.ok(w.x0 > store.get('coat.frontEdge').ext, `pocket clear of the lap: ${w.x0.toFixed(0)}`)
    assert.ok(w.x1 < p.hem.x, 'pocket clear of the side seam')
    assert.ok(w.y1 < p.cfHem.y, 'pocket above the hem')
  }
}

testCoat('raincoat', Raincoat, 'mackinaw.front', {
  default: {},
  plain: { handPockets: false, hemFlare: 0.02, buttons: 3, frontDrop: 0, lengthBelowWaist: 2 },
  fly: { flyFront: true },
  flyApart: { flyFront: true, flyLap: 1.7, buttons: 7, buttonExtension: 0.11, buttonTop: -4 },
  closer: { chestEase: 0.2, hemFlare: 0.2 },
}, checks)
