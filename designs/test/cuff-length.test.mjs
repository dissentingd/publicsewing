// A long sleeve and the cuff or band sewn to it are together as long as the arm, and a little more to blouse over
// the hand: a cuff's depth has to come off the sleeve (`cuff` on the `sleeve` and `yokeSleeve` pieces). Measured on
// the drawn pieces, as each design is drafted and in each variant, at a man's, a woman's, a stout and a child's size.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign } from '../tools/render.mjs'
import { readSpec } from '../lib/load-spec.mjs'
import { sets, near } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const all = readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)))
const sizes = ['cisMaleAdult40', 'cisFemaleAdult36', 'stoutMale48', 'usdaBoyC6']

/** A spec's pieces that go round the wrist, by their piece type or name */
const cuffed = (spec) => Object.entries(spec.pieces).some(([k, p]) => ['cuff', 'sleeveBand'].includes(p?.part) || /cuff$/i.test(k))

/** The sleeve and its cuff, as drawn: their length down the middle, with what a dropped shoulder covers of the arm; null where there's no long cuffed sleeve */
function arm(pattern, spec) {
  const parts = Object.values(pattern.parts[0]).filter((p) => !p.hidden && p.paths.seam)
  const sleeve = parts.find((p) => /\.sleeve$/.test(p.name) && p.points.sleeveTip && p.points.wristLeft)
  const cuff = parts.find((p) => /\.(cuff|sleeveBand)$/.test(p.name))
  if (!sleeve || !cuff || pattern.settings[0].options.sleeves === 'short') return null
  const box = cuff.paths.seam.bbox()
  // Cut double and folded lengthwise; a turned-back (French) cuff is folded again
  const deep = box.bottomRight.y - box.topLeft.y
  const folds = spec.pieces.cuff?.label === 'doubleCuff' ? 4 : 2
  const dropped = pattern.setStores[0].get(['fit', 'easy'], null)?.shoulder ?? 0 // the shoulder seam runs on over the arm (blocks/fit.mjs)
  return dropped + sleeve.points.wristLeft.y - sleeve.points.sleeveTip.y + deep / folds
}

let measured = 0
for (const d of only(all)) {
  const spec = readSpec(new URL(`${d}/spec.yaml`, root))
  if (spec.block === 'bibi' || !cuffed(spec)) continue // (Bibi takes its rib cuff off the sleeve itself)
  const Design = await loadDesign(d)
  const draft = (set, options) => new Design({ measurements: sets[set], options, sa: 0 }).draft()
  for (const [variant, options] of [['default', {}], ...Object.entries(spec.variants ?? {}).map(([k, v]) => [k, v.options])]) {
    if (arm(draft(sizes[0], options), spec) === null) continue
    measured++
    test(`${d} ${variant}: the sleeve and its cuff are as long as the arm`, () => {
      for (const set of sizes) {
        const long = arm(draft(set, options), spec) / sets[set].shoulderToWrist
        assert.ok(long >= 0.99 && long <= 1.08, `${set}: ${(100 * long).toFixed(1)}% of the arm`)
      }
    })
    const { cuffDepth } = Design.patternConfig.options
    if (variant === 'default' && cuffDepth) {
      test(`${d}: a deeper cuff doesn't lengthen the arm`, () => {
        const at = (share) => arm(draft(sizes[0], { cuffDepth: share / 100 }), spec)
        near(at(cuffDepth.min), at(cuffDepth.max), 0.5, 'sleeve and cuff')
      })
    }
  }
}

test('cuffed sleeves are found', () => assert.ok(process.env.TEST_DESIGNS || measured > 10, `${measured} measured`))
