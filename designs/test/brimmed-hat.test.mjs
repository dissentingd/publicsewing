import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BrimmedHat } from '../brimmed-hat/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  bucket: { brimFront: 0.12, brimBack: 0.12, brimSide: 0.12, crownHeight: 0.15, tipSize: 0.9 },
  wideFront: { brimFront: 0.25, brimBack: 0.1, brimSide: 0.16 },
  apart: { headEase: 0.04, headLength: 0.37, headWidth: 0.28, brimFront: 0.3, brimBack: 0.07, brimSide: 0.2, crownHeight: 0.26, tipSize: 1.15 },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, measurements] of Object.entries(sets)) {
  test(`brimmed hat ${variant}: ${set}`, () => {
    const pattern = new BrimmedHat({ measurements, options, sa: 10 }).draft()
    const store = checkClean(pattern)
    const brim = store.get('hat.brim')
    const tip = store.get('hat.tip')
    const band = store.get('hat.band')
    const ease = options.headEase ?? 0.01
    near(brim.innerHalf * 2, measurements.head * (1 + ease), 0.3, 'head opening')
    near(band.lower, brim.innerHalf, 0.01, 'band to brim')
    near(band.upper * 2, tip.circumference, 0.01, 'band to tip')
    assert.ok(brim.outerHalf > brim.innerHalf)
    assert.ok(band.height > 0)
    for (const part of ['brim', 'tip', 'band']) {
      const p = pattern.parts[0][`brimmed-hat.${part}`]
      assert.ok(p.paths.seam?.length() > 0 && p.paths.sa?.length() > 0)
    }
  })
}
