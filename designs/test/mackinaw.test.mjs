import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Mackinaw } from '../mackinaw/src/index.mjs'
import { testCoat, sets } from './coat-checks.mjs'

testCoat('mackinaw', Mackinaw, 'mackinaw.front', {
  default: {},
  raglanSleeves: { sleeveStyle: 'raglan' },
  militaryCollar: { collarStyle: 'military', buttons: 4, buttonTop: -4 },
  shawl: { collarStyle: 'shawl' },
  raglan: { sleeveStyle: 'raglan', collarStyle: 'military' },
  military: { collarStyle: 'military', pocketShape: 'pointed', hemCurve: 0.6 },
  plain: { belt: false, pocketFlaps: false, breastPockets: false, pocketShape: 'square', frontDrop: 0 },
})

// Raglan does nothing with a shawl or ulster collar: the pattern tool has to say why (lib/checks.mjs)
for (const [collarStyle, noted] of Object.entries({ convertible: false, military: false, shawl: true, ulster: true })) {
  test(`mackinaw: raglan with a ${collarStyle} collar ${noted ? 'says the sleeves stay set in' : 'needs no note'}`, () => {
    const draft = (sleeveStyle) => new Mackinaw({ measurements: sets.cisMaleAdult38, sa: 10, options: { sleeveStyle, collarStyle } }).draft()
    const flag = (p) => p.setStores[0].plugins?.['plugin-annotations']?.flags?.warn?.raglanNeedsCollar
    const raglan = draft('raglan')
    assert.equal(Boolean(flag(raglan)), noted)
    assert.equal(Boolean(raglan.parts[0]['mackinaw.frontSleeve'] && !raglan.parts[0]['mackinaw.frontSleeve'].hidden), !noted, 'raglan sleeves drafted')
    assert.equal(flag(draft('setIn')), undefined)
  })
}
