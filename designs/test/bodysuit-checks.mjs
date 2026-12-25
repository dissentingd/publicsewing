// Checks every close one-piece on lib/bodysuit.mjs must pass at every measurement set.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sets, near } from './coat-checks.mjs'
import { checkKnitClean } from './knit-checks.mjs'

/** How far a swimwear or bodysuit knit and its elastic may be asked to stretch, x their length */
export const STRETCH = 0.6

export function checkBodysuit(pattern, prefix) {
  const store = checkKnitClean(pattern)
  const m = pattern.settings[0].measurements
  const o = pattern.settings[0].options
  const parts = pattern.parts[0]
  const [f, b] = ['front', 'back'].map((k) => store.get(`suit.${k}`))
  const g = store.get('suit.gusset')
  const F = parts[`${prefix}.front`].points
  const B = parts[`${prefix}.back`].points
  // Seams that sew together
  near(f.side, b.side, 0.01, 'side seams')
  near(f.shoulder, b.shoulder, 0.01, 'shoulders')
  near(f.edge, g.front, 0.01, 'front to gusset')
  near(b.edge, g.back, 0.01, 'back to gusset')
  assert.ok(g.back > g.front, 'the gusset widens to the back')
  // Smaller than the body all round, but no smaller than the knit can stretch from
  for (const [k, half, body] of [['chest', f.chest, m.chest], ['waist', f.waist, m.waist]]) {
    const stretch = body / (4 * half) - 1
    assert.ok(stretch < STRETCH, `${k} stretches ${(100 * stretch).toFixed(0)}%`)
  }
  // Waist, between the legs, to waist: the wearer's own length, eased
  near(f.crotch + g.length + b.crotch, m.crossSeam * (1 + o.crotchEase), 0.5, 'crotch length')
  // The leg opening goes round the top of the leg without gaping or asking too much of the elastic
  const leg = f.leg + g.side + b.leg
  assert.ok(m.upperLeg / leg - 1 < STRETCH, `leg opening ${leg.toFixed(0)} on a thigh of ${m.upperLeg}`)
  assert.ok(leg < m.upperLeg * 1.45, `leg opening ${leg.toFixed(0)} gapes on a thigh of ${m.upperLeg}`)
  // Outlines run the right way: down the side, in to the crotch, out along the strap
  for (const [k, P] of [['front', F], ['back', B]]) {
    assert.ok(P.shoulder.x > P.neck.x + 5, `${k} strap has width`)
    assert.ok(P.shoulder.x < P.underarm.x + 1, `${k} shoulder inside the underarm`)
    assert.ok(P.underarm.y > P.shoulder.y + 40 && P.waistSide.y > P.underarm.y + 20 && P.legSide.y > P.waistSide.y, `${k} side runs down`)
    assert.ok(P.crotchCentre.y > P.legSide.y + 25, `${k} covers below the leg's top`)
    assert.ok(P.crotchSide.x < P.legSide.x, `${k} narrows to the crotch`)
    // No edge crosses the fold or leaves the piece
    const box = parts[`${prefix}.${k}`].paths.seam.bbox()
    assert.ok(box.topLeft.x >= -0.01, `${k} stays on its side of the fold`)
    assert.ok(box.bottomRight.x <= Math.max(P.underarm.x, P.waistSide.x, P.legSide.x) + 12, `${k} side doesn't bulge`)
    assert.ok(P.neckCentre.y < P.waistSide.y, `${k} neck above the waist`)
  }
  return { store, f, b, g, m, o, parts, leg }
}

export function testBodysuit(label, Design, prefix, variants, extra) {
  for (const [v, options] of Object.entries(variants)) {
    for (const [name, measurements] of Object.entries(sets)) {
      test(`${label} (${v}): ${name}`, () => {
        const r = checkBodysuit(new Design({ measurements, sa: 10, options }).draft(), prefix)
        extra?.(r, options)
      })
    }
  }
}
