// Every design that draws a two-piece sleeve offers a sleeve angle, and no other does. The sleeve is cut the
// same, and its four cap marks move round it together, staying on their own pieces. A few sizes;
// suit-jacket.test.mjs goes over them all
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
for (const id of only(readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root))))) {
  const Design = await loadDesign(id)
  const sleeved = Design.patternConfig.parts && Object.keys(Design.patternConfig.parts).some((k) => k.endsWith('.topsleeve') && !k.startsWith('library.'))
  if (!sleeved) continue
  test(`${id}: the sleeve starts a little forward`, () => {
    // At 0 an empty sleeve hangs straight down; most arms hang a little in front of that
    const { deg, menu } = Design.patternConfig.options.sleeveAngle ?? {}
    assert.equal(deg ?? 0, menu ? 5 : 0)
  })
  test(`${id}: the sleeve angle moves the marks`, () => {
    const offered = Boolean(Design.patternConfig.options.sleeveAngle?.menu)
    for (const name of ['cisMaleAdult34', 'cisFemaleAdult36', 'stoutMale48', 'usdaBoyC4', 'usdaGirlC12']) {
      const draft = (sleeveAngle) => {
        const pattern = new Design({ measurements: sets[name], sa: 10, options: { sleeveAngle } }).draft()
        const store = checkClean(pattern) // the marks are all there, on their seams
        const parts = Object.entries(pattern.parts[0]).filter(([, p]) => !p.hidden && p.paths.seam)
        const find = (end) => parts.find(([k]) => k.endsWith(`.${end}`) && !k.startsWith('library.'))?.[1]
        const [ts, us] = [find('topsleeve'), find('undersleeve')]
        return {
          outlines: parts.map(([, p]) => p.paths.seam.asPathstring()).join(),
          marks: ts && [ts.snippets.crown, ts.snippets.capBack, ts.snippets.capFront, us.snippets.capUnderarm].map((s) => s.anchor),
          turn: store.get(['sleeve', 'seams'], null)?.marks?.turn,
        }
      }
      const plain = draft(0)
      assert.equal(offered, Boolean(plain.marks), `${name}: offered where there's a sleeve to turn`)
      if (!offered) return
      for (const angle of [-10, 10]) {
        const d = draft(angle)
        const at = (msg) => `${name} at ${angle}: ${msg}`
        assert.equal(d.outlines, plain.outlines, at('nothing is cut differently'))
        assert.equal(Math.sign(d.turn), Math.sign(angle), at('turned'))
        d.marks.forEach((q, i) => {
          near(q.dist(plain.marks[i]), Math.abs(d.turn), Math.abs(d.turn) * 0.1, at('as far as the angle'))
          // Forward: toward the front (left) over the top, toward the back at the underarm
          assert.equal(Math.sign(q.x - plain.marks[i].x), (i === 3 ? 1 : -1) * Math.sign(angle), at('the way round'))
        })
      }
    }
  })
}
