// Room for a shoulder pad (`shoulderPad`, blocks/fit.mjs) on the jackets that offer it: every size on those cut
// straight from a block, a spread on those built on them. The shoulder's tip rises by the pad and keeps its length, the
// armhole opens by about twice as much, and the underarm, neck and waist stay; the sleeve's cap takes the bigger armhole
// and the sleeve is longer by the pad, no wider.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync, readFileSync } from 'node:fs'
import { readSpec } from '../lib/load-spec.mjs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'
import { checkJacket } from './jacket-checks.mjs'
import { only } from './only.mjs'

const spread = ['cisFemaleAdult28', 'cisFemaleAdult36', 'cisFemaleAdult46', 'cisMaleAdult42', 'stoutMale48', 'usdaGirlC5', 'usdaGirlC12']
const root = new URL('../', import.meta.url)
const file = (d) => new URL(`${d}/spec.yaml`, root)
const offers = (d) => existsSync(file(d)) && Boolean(readSpec(file(d)).options?.shoulderPad?.menu)
const designs = readdirSync(root).filter(offers)

for (const id of only(designs)) {
  const Design = await loadDesign(id)
  const breanna = readSpec(file(id)).block === 'breanna'
  const cuts = Design.patternConfig.options.sleeveCut?.list ?? [null]
  const read = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options }).draft()
    if (breanna) checkJacket(pattern)
    else checkClean(pattern)
    const store = pattern.setStores[0]
    const half = (h) => store.get(['sleeveArmhole', h], null) ?? store.get(`jacket.raw.${h}`).scye
    const [back, front] = [half('back'), half('front')]
    const sleeve = Object.entries(pattern.parts[0]).find(([n, p]) => /\.(topsleeve|sleeve)$/.test(n) && !p.hidden)[1]
    const box = sleeve.paths.seam.bbox()
    const raw = breanna ? store.get('jacket.raw.back') : null
    return {
      back, front,
      pad: store.get(['fit', 'pad'], 0),
      arm: back.length() + front.length(),
      cap: store.get('jacket.sleeve', null)?.cap ?? store.get('library.twoPartSleeve.sleevecapLength'),
      long: box.bottomRight.y - box.topLeft.y,
      wide: box.bottomRight.x - box.topLeft.x,
      seams: store.get(['sleeve', 'seams'], null),
      shoulder: raw ? raw.hps.dist(raw.upper?.c ?? raw.shoulder) + (raw.upper?.s.dist(raw.shoulder) ?? 0) : null,
      still: raw ? [raw.hps, raw.centerNeck, raw.waist, raw.armhole] : [back.start(), front.start()],
    }
  }
  const base = !/^extends:/m.test(readFileSync(file(id), 'utf8')) || id === 'suit-jacket'
  for (const set of base ? Object.keys(sets) : spread) {
    test(`${id}: shoulder pads at ${set}`, () => {
      const measurements = sets[set]
      for (const cut of cuts) {
        const style = cut ? { sleeveCut: cut } : {}
        const plain = read(measurements, style)
        assert.equal(plain.pad, 0)
        for (const shoulderPad of [0.02, 0.05]) {
          const d = read(measurements, { ...style, shoulderPad })
          const at = (msg) => `${cut ?? 'its own sleeve'}, ${shoulderPad}: ${msg}`
          const asked = measurements.shoulderToShoulder * shoulderPad
          assert.ok(d.pad <= asked + 0.01 && d.pad > asked * 0.85, at(`the pad asked for: ${d.pad.toFixed(1)} of ${asked.toFixed(1)}`))
          near(plain.back.end().y - d.back.end().y, d.pad, d.pad * 0.1 + 0.1, at('back shoulder rises'))
          assert.ok(d.arm - plain.arm > d.pad * 1.9 && d.arm - plain.arm < d.pad * 2.25, at(`the armhole opens by twice the pad: ${((d.arm - plain.arm) / d.pad).toFixed(2)}`))
          d.still.forEach((p, i) => near(p.dist(plain.still[i]), 0, 0.01, at(`${i} stays`)))
          if (d.shoulder) near(d.shoulder, plain.shoulder, 0.1, at('shoulder length'))
          near(d.cap / d.arm, plain.cap / plain.arm, 0.012, at('the cap fits as it did'))
          near(d.long - plain.long, d.pad, 0.5, at('the sleeve longer by the pad'))
          assert.ok(d.wide - plain.wide < 2.5, at(`and no wider: ${(d.wide - plain.wide).toFixed(1)}`))
          if (d.seams) for (const s of ['inner', 'outer']) near(...d.seams[s], 0.6, at(`${s} sleeve seam`))
        }
      }
    })
  }
}

test('the jackets that offer shoulder pads are checked here', () => {
  for (const id of ['tailored-jacket', 'fitted-jacket', 'womens-box-coat', 'collarless-jacket', 'suit-jacket']) assert.ok(designs.includes(id), id)
  for (const id of ['kimono-jacket', 'girls-coat', 'boys-suit-jacket']) assert.ok(!designs.includes(id), id)
})
