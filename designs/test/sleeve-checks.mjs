// What every two-piece sleeve (lib/two-part-sleeve.mjs) must pass, called from coat-checks.mjs
// (`checkClean`) for any design that draws one.
import assert from 'node:assert/strict'

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a.toFixed(1)} vs ${b.toFixed(1)}`)

export function checkTwoPartSleeve(pattern) {
  const store = pattern.setStores[0]
  const find = (end) => Object.entries(pattern.parts[0]).find(([k, v]) => k.endsWith(`.${end}`) && !k.startsWith('library.') && !v.hidden)?.[1]
  const [ts, us] = [find('topsleeve'), find('undersleeve')]
  const seams = store.get(['sleeve', 'seams'], null)
  if (!ts || !us || !seams) return
  // The two seams that join the top sleeve to the under sleeve
  near(seams.inner[0], seams.inner[1], 0.5, 'inner sleeve seam')
  near(seams.outer[0], seams.outer[1], 1, 'back sleeve seam')
  // Marks: the crown and one each side of it, the underarm, and one on each seam
  for (const id of ['crown', 'capBack', 'capFront', 'innerSeam', 'outerSeam']) assert.ok(ts.snippets[id], `top sleeve ${id} mark`)
  for (const id of ['capUnderarm', 'innerSeam', 'outerSeam']) assert.ok(us.snippets[id], `under sleeve ${id} mark`)
  // and the armhole marks they match, on the body
  const body = Object.entries(pattern.parts[0]).filter(([, v]) => !v.hidden && v !== ts && v !== us).map(([, v]) => v)
  const on = (def, ids) => body.some((v) => ids.some((id) => v.snippets[id]?.def === def))
  assert.ok(on('bnotch', ['armhole', 'armholeBack']), 'back armhole mark')
  assert.ok(on('notch', ['armhole', 'armholeFront']), 'front armhole mark')
  // Every mark is on its piece's seam line
  for (const part of [ts, us, ...body])
    for (const id of ['crown', 'capBack', 'capFront', 'capUnderarm', 'innerSeam', 'outerSeam', 'armhole', 'armholeBack', 'armholeFront', 'underarm']) {
      const s = part.snippets[id]
      if (!s || !part.paths.seam) continue
      const at = s.anchor
      const hits = [...part.paths.seam.intersectsY(at.y + 0.01), ...part.paths.seam.intersectsX(at.x + 0.01)]
      assert.ok(hits.some((q) => q.dist(at) < 1.5), `${part.name} ${id} mark is on the seam`)
    }
}
