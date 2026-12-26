// Seams that meet and fastenings that work, at a spread of sizes (issue #56).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { loadSpec } from '../lib/load-spec.mjs'
import { sets, near } from './coat-checks.mjs'
import { babies } from '../sizes/babies.mjs'
import { crossings } from './outline-checks.mjs'
import { only } from './only.mjs'

const sizes = ['cisFemaleAdult34', 'cisMaleAdult38', 'stoutMale48', 'usdaGirlC5']
const draft = (design, measurements, options = {}) => {
  const { Design } = loadSpec(fileURLToPath(new URL(`../${design}/spec.yaml`, import.meta.url)))
  const pattern = new Design({ measurements, options, sa: 10, complete: true }).draft()
  const part = (name) => Object.entries(pattern.parts[0]).find(([k, p]) => k.endsWith(`.${name}`) && !p.hidden)?.[1]
  return { store: pattern.setStores[0], part }
}
const each = (label, designs, check) => {
  for (const d of only(designs)) test(`${d}: ${label}`, () => sizes.forEach((s) => check(draft(d, sets[s]), s, sets[s])))
}
const snippets = (part, type) => Object.values(part.snippets).filter((s) => s.def === type)

each('side seams match above the waist', ['strapless-dress'], ({ part }, s) => {
  const [f, b] = [part('frontOutside').points, part('backOutside').points]
  near(f.sideHem.dist(f.straplessRight), b.waistSide.dist(b.straplessRight), 0.5, s)
})

each('skirt darts meet the bodice darts', ['fitted-dress', 'halter-dress', 'wrap-dress'], ({ store, part }, s) => {
  for (const [which, name] of [['front', 'skirtFront'], ['back', 'skirtBack']]) {
    const w = store.get(`bodice.waist.${which}`)
    const { dartTip, dartLegMid } = part(name).points
    // (a figure with no dart to spare, or too little cloth beside it to move one)
    if (!w.dart || !dartTip) continue
    const leg = dartTip.x - 2 * (dartTip.x - dartLegMid.x)
    if (leg > 21) near(leg, w.dartX - w.dart / 2, 1, `${s} ${which}`)
  }
})

each('the trouser front laps as far as the body', ['coverall'], ({ store, part }, s) => {
  const p = part('trouserFront').points
  near(p.standTop.dist(p.wIn), store.get('coat.frontEdge').ext, 0.5, s)
})

each('the front yoke seam is level across the lap', ['quilted-jacket', 'norfolk-jacket'], ({ part }, s) => {
  const p = part('frontYoke').points
  assert.equal(p.cfYoke.x, 0, s)
  near(p.cfYoke.y, p.edgeYoke.y, 0.01, s)
})

each('no button half under the belt, and the belt fastens', ['mackinaw', 'norfolk-jacket', 'hunting-coat'], ({ store, part }, s) => {
  const { y, w } = store.get('coat.belt')
  for (const name of ['front', 'frontMiddle', 'frontLower'])
    for (const b of part(name) ? snippets(part(name), 'button') : []) {
      const off = Math.abs(b.anchor.y - y - w / 2)
      assert.ok(off < 0.01 || off >= w / 2 + 13, `${s}: a button ${off.toFixed(0)} mm from the belt's middle`)
    }
  if (part('frontMiddle') || !store.get('coat.buttons').rows[1]) assert.ok(part('frontBelt').snippets.beltButton0 && part('frontBelt').snippets.beltButtonhole, s)
})

each('buttons apart, and down the whole opening', ['nightgown', 'pinafore', 'childrens-smock'], ({ store, part }, s) => {
  const side = store.get('yoke.front').open ? 'front' : 'back'
  const y = store.get(`yoke.${side}`)
  const at = ['Yoke', 'Body'].flatMap((p) => snippets(part(side + p), 'button').map((b) => b.anchor.y)).sort((a, b) => a - b)
  for (let i = 1; i < at.length; i++) assert.ok(at[i] - at[i - 1] >= 20, `${s}: ${(at[i] - at[i - 1]).toFixed(0)} mm apart`)
  if (y.slit > 40) assert.ok(at.at(-1) > y.slitTop, `${s}: none below the yoke`)
})

each('the lowest toggle is above the pockets', ['duffle-coat'], ({ store }, s, m) => {
  assert.ok(store.get('coat.buttons').bottom + m.chest * 0.0175 < store.get('coat.pockets').lower.y, s)
})

for (const d of only(['sleepsuit'])) test(`${d}: snaps inside a lap, on every open edge`, () => {
  for (const [s, m] of Object.entries(babies)) {
    const { part } = draft(d, m)
    for (const name of ['front', 'back']) {
      const p = part(name)
      assert.ok(p.points.legStandTop.x < p.points.fork.x - 4, s)
      assert.equal(crossings(p.paths.sa).length, 0, `${s} ${name}: allowance crosses itself`)
    }
    assert.ok(part('front').paths.seam.bbox().topLeft.x < -4, s)
  }
})

each('the marked pocket fits the bib', ['bib-overall', 'dungarees'], ({ part }, s) => {
  const p = part('bib')
  for (const k of ['mark0', 'mark1', 'mark2']) {
    const [a, b] = [p.paths[k].bbox(), p.paths.seam.bbox()]
    assert.ok(a.bottomRight.x < p.points.c2.x && a.bottomRight.y < b.bottomRight.y, `${s} ${k}`)
  }
})
