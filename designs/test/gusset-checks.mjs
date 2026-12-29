// Checks on a kimono sleeve's underarm gusset (lib/gusset.mjs), for each design that offers one.
import assert from 'node:assert/strict'
import { near } from './coat-checks.mjs'

/** No cutting line crosses itself, as a plain offset does at an inside corner (a loop under 1 mm round is only rounding where two curves meet) */
export function checkCutLines(pieces) {
  for (const p of pieces) {
    const cut = p.paths.sa.divide()
    for (const [i, a] of cut.entries()) for (const [n, b] of cut.slice(i + 2).entries()) {
      const between = cut.slice(i + 1, i + 2 + n).reduce((sum, q) => sum + q.length(), 0)
      if (a.start().dist(b.end()) > 0.1 && between > 1) assert.equal(a.intersects(b).length, 0, `${p.name}'s cutting line doesn't cross itself`)
    }
  }
}

/** The slits' four edges are the diamond's four sides; its sizes are at `key` in the store. `pieces`: the slit ones, drafted. False without a gusset */
export function checkGusset(pattern, key, pieces) {
  const store = pattern.setStores[0]
  const { options, sa, measurements } = pattern.settings[0]
  const g = store.get(key, null)
  const diamond = Object.values(pattern.parts[0]).find((p) => p.name.endsWith('.gusset') && !p.hidden)
  assert.equal(Boolean(g), options.gusset === true)
  assert.equal(Boolean(diamond), options.gusset === true)
  if (!g) {
    for (const p of pieces) assert.ok(!p.paths.gussetSlit, `${p.name}: no slit`)
    return false
  }
  assert.ok(g.size > measurements.chest * options.gussetSize * 0.6, `room for the slit: ${g.size.toFixed(0)}`)
  for (const e of store.get('polygon.gusset').edges) near(e, g.size, 0.1, "the gusset's sides")
  for (const p of pieces) {
    const { gussetTip: t, gussetBody: b, gussetSleeve: s } = p.points
    const u = p.paths.seam.divide().map((q) => q.start()).sort((x, y) => x.dist(b) + x.dist(s) - y.dist(b) - y.dist(s))[0] // the underarm's corner
    near(t.dist(b), g.size, 0.1, "slit, the body's edge")
    near(t.dist(s), g.size, 0.1, "slit, the sleeve's edge")
    near(u.dist(b), u.dist(s), 0.2, 'the seams stop level')
    // Inside the piece, clear of every edge but the corner's
    const edge = Array.from({ length: 201 }, (_, i) => p.paths.seam.shiftFractionAlong(Math.min(i / 200, 0.999))).filter((q) => q && q.dist(u) > g.size)
    assert.ok(Math.min(...edge.map((q) => q.dist(t))) > g.size * 0.15, 'the slit stays clear of the other seams')
    if (sa) assert.ok(p.paths.sa.divide().some((q) => q.start().dist(p.paths.gussetSlit.start()) < 1.5), 'the slit starts at the cut edge')
  }
  return true
}
