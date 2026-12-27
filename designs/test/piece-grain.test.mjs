// Every printed piece says which way it lies on the cloth: an arrow on the piece, or a fold mark that is also
// its grain line. Drafted at each design's preview size, as designed and in each variant, and at a small child's and
// a stout man's, where a piece can come out too short for the arrow's margins. Then the direction,
// for the kinds of small piece whose direction matters (lib/grain.mjs).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { loadDesign, measurementSet } from '../tools/render.mjs'
import { readSpec } from '../lib/load-spec.mjs'
import { openingSlope } from '../lib/grain.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const designs = readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)))
const draft = async (design, options = {}, set) => {
  const Design = await loadDesign(design)
  return new Design({ measurements: measurementSet(set ?? Design.designConfig.data?.preview ?? 'cisMaleAdult38'), options, sa: 10 }).draft()
}
const arrow = (part) => Object.entries(part.paths).find(([k]) => /grainline/i.test(k))?.[1]

for (const design of only(designs)) {
  test(`${design}: every piece has a grain line`, async () => {
    const variants = readSpec(new URL(`${design}/spec.yaml`, root)).variants ?? {}
    const wrong = []
    const drafts = [['', {}], ...Object.entries(variants).map(([k, v]) => [`${k}: `, v.options]), ['usdaGirlC4: ', {}, 'usdaGirlC4'], ['stoutMale48: ', {}, 'stoutMale48']]
    for (const [variant, options, set] of drafts) {
      const pattern = await draft(design, options, set)
      const store = pattern.setStores[0]
      for (const [id, part] of Object.entries(pattern.parts[0])) {
        if (part.hidden || !part.paths.seam || /\.testSquare$/.test(id)) continue
        // (elastic has no grain)
        if (Object.keys(store.get(['cutlist', id], {}).materials ?? {}).join() === 'elastic') continue
        const line = arrow(part)
        if (!line) {
          // (a fold mark with a grain line records it; one without doesn't)
          if (store.get(['cutlist', id], {}).grainOrigin !== 'cutonfold') wrong.push(`${variant}${id} has none`)
          continue
        }
        const box = part.paths.seam.bbox()
        const on = (p) => p.x >= box.topLeft.x && p.x <= box.bottomRight.x && p.y >= box.topLeft.y && p.y <= box.bottomRight.y
        if (![line.start(), line.end()].every(on)) wrong.push(`${variant}${id}'s runs off the piece`)
        else if (line.length() < 8) wrong.push(`${variant}${id}'s is ${line.length().toFixed(0)} mm long`)
        else if (/sleeve$/i.test(id) && Math.abs(line.end().x - line.start().x) > Math.abs(line.end().y - line.start().y)) wrong.push(`${variant}${id}'s runs round the arm, not down it`)
      }
    }
    assert.deepEqual(wrong, [])
  })
}

/** An arrow's angle from level, 0 to 90 degrees */
const slant = (part) => {
  const [a, b] = [arrow(part).start(), arrow(part).end()]
  return (Math.atan2(Math.abs(b.y - a.y), Math.abs(b.x - a.x)) * 180) / Math.PI
}
const piece = (pattern, name) => Object.values(pattern.parts[0]).find((p) => p.name.endsWith(`.${name}`) && !p.hidden)

test('strips lie along the cloth', async () => {
  const jeans = await draft('work-pants')
  for (const name of ['waistband', 'beltLoop', 'flyFacing', 'backWelt']) assert.ok(slant(piece(jeans, name)) < 1, name)
  assert.ok(slant(piece(await draft('dress-shirt'), 'cuff')) < 1, 'cuff')
})

test('knit bands stretch round the wearer: their ribs run across them', async () => {
  // (Bibi draws its bands on end, the baby's cuffs lie flat)
  assert.ok(slant(piece(await draft('undershirt'), 'neckBinding')) < 1)
  assert.ok(slant(piece(await draft('sleepsuit'), 'wristCuff')) > 89)
})

test('a welt that shows has the grain of the garment it is on', async () => {
  assert.ok(slant(piece(await draft('suit-jacket'), 'lowerWelt')) > 89, 'a level pocket: straight across the welt')
  const coat = await draft('peacoat')
  const opening = (Math.abs(openingSlope(coat.setStores[0].get('coat.welts').hand)) * 180) / Math.PI
  assert.ok(opening > 60, 'the peacoat has steep hand pockets')
  for (const name of ['handWelt', 'handBag']) assert.ok(Math.abs(slant(piece(coat, name)) - (90 - opening)) < 1, name)
})
