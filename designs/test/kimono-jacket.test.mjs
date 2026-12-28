import assert from 'node:assert/strict'
import { readSpec } from '../lib/load-spec.mjs'
import { KimonoJacket } from '../kimono-jacket/src/index.mjs'
import { testJacket } from './jacket-checks.mjs'
import { near } from './coat-checks.mjs'
import { checkCutLines, checkGusset } from './gusset-checks.mjs'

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

  // The cutting line has one corner at the underarm, not a loop; the slits and the diamond
  const { options, measurements } = pattern.settings[0]
  const [back, front] = ['sideBack', 'sideFront'].map((n) => Object.values(parts).find((p) => p.name.endsWith(`.${n}`) && !p.hidden))
  checkCutLines([back, front])
  if (!checkGusset(pattern, 'jacket.gusset', [back, front])) return
  for (const { points: p } of [back, front]) near(p.underarm.dist(p.gussetSleeve) + p.gussetSleeve.dist(p.wristUnder), p.underarm.dist(p.wristUnder), 0.1, "on the sleeve's seam")
  // Round the arm at the underarm, before the gusset
  const round = [back, front].reduce((sum, p) => {
    const { seamTop: a, wristOver: b, underarm: u } = p.points
    return sum + Math.abs((b.x - a.x) * (u.y - a.y) - (b.y - a.y) * (u.x - a.x)) / a.dist(b)
  }, 0)
  assert.ok(round > measurements.biceps * 1.19, `the sleeve goes round the arm: ${round.toFixed(0)} for ${measurements.biceps}`)
})
