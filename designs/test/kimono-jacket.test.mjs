import assert from 'node:assert/strict'
import { readSpec } from '../lib/load-spec.mjs'
import { KimonoJacket } from '../kimono-jacket/src/index.mjs'
import { testJacket } from './jacket-checks.mjs'
import { near } from './coat-checks.mjs'

// The closer sleeves' options, as the variant has them
const { options: closer } = readSpec(new URL('../kimono-jacket/spec.yaml', import.meta.url)).variants.closer

testJacket('kimono jacket', KimonoJacket, {
  default: {},
  notchLapels: { lapelStyle: 'notch' },
  short: { kimonoLength: 0.5, kimonoHem: 1.4, pockets: false },
  steep: { kimonoAngle: 36, kimonoAngleBack: 26, kimonoDepth: 0.1 },
  closer,
  bigGusset: { ...closer, gussetSize: 0.11, gussetOpening: 1.5 },
  smallGusset: { gusset: true, gussetSize: 0.05, gussetOpening: 0.9 },
}, (pattern) => {
  const store = pattern.setStores[0]
  const k = store.get('jacket.kimono')
  // No armhole, and no separate sleeve
  const parts = pattern.parts[0]
  for (const n of ['topsleeve', 'undersleeve']) assert.ok(Object.values(parts).filter((p) => p.name.endsWith(`.${n}`) && p.name.startsWith('kimono')).every((p) => p.hidden), `${n} hidden`)
  // The sleeve has length and width either side
  for (const s of [k.back, k.front]) assert.ok(s.over > 0 && s.under > 0 && s.hem > 0, 'sleeve')

  // The cutting line has one corner at the underarm, not a loop: its allowance's distance from the corner
  const { options, sa, measurements } = pattern.settings[0]
  const piece = (n) => Object.values(parts).find((p) => p.name.endsWith(`.${n}`) && !p.hidden)
  const [back, front, diamond] = ['sideBack', 'sideFront', 'gusset'].map(piece)
  for (const p of [back, front]) {
    const cut = p.paths.sa.divide()
    for (const [i, a] of cut.entries()) for (const b of cut.slice(i + 2)) {
      if (a.start().dist(b.end()) > 0.1) assert.equal(a.intersects(b).length, 0, `${p.name}'s cutting line doesn't cross itself`)
    }
  }

  // The gusset: the slits' four edges are the diamond's four sides, and the seams either side of it stop level
  const g = store.get('jacket.gusset', null)
  assert.equal(Boolean(g), options.gusset === true)
  assert.equal(Boolean(diamond), options.gusset === true)
  if (!g) return
  assert.ok(g.size > measurements.chest * options.gussetSize * 0.6, `room for the slit: ${g.size.toFixed(0)}`)
  for (const e of store.get('polygon.gusset').edges) near(e, g.size, 0.1, "the gusset's sides")
  for (const p of [back, front]) {
    const { gussetTip: t, gussetBody: b, gussetSleeve: s, underarm: u, wristUnder: w } = p.points
    near(t.dist(b), g.size, 0.1, "slit, the body's edge")
    near(t.dist(s), g.size, 0.1, "slit, the sleeve's edge")
    near(u.dist(b), u.dist(s), 0.2, 'the seams stop level')
    near(u.dist(s) + s.dist(w), u.dist(w), 0.1, "on the sleeve's seam")
    // Inside the piece, clear of every edge but the corner's
    const n = 200
    const edge = Array.from({ length: n + 1 }, (_, i) => p.paths.seam.shiftFractionAlong(Math.min(i / n, 0.999))).filter((q) => q && q.dist(u) > g.size)
    assert.ok(Math.min(...edge.map((q) => q.dist(t))) > g.size * 0.15, 'the slit stays clear of the other seams')
    if (sa) assert.ok(p.paths.sa.divide().some((q) => q.start().dist(p.paths.gussetSlit.start()) < 1.5), 'the slit starts at the cut edge')
  }
  // Round the arm at the underarm, the gusset let in
  const round = [back, front].reduce((sum, p) => {
    const { seamTop: a, wristOver: b, underarm: u } = p.points
    return sum + Math.abs((b.x - a.x) * (u.y - a.y) - (b.y - a.y) * (u.x - a.x)) / a.dist(b)
  }, 0) + g.across
  assert.ok(round > measurements.biceps * 1.2, `the sleeve goes round the arm: ${round.toFixed(0)} for ${measurements.biceps}`)
})
