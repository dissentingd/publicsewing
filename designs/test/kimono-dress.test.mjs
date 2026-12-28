import assert from 'node:assert/strict'
import { readSpec } from '../lib/load-spec.mjs'
import { KimonoDress } from '../kimono-dress/src/index.mjs'
import { testYoke, checkBodiceWaist } from './yoke-checks.mjs'
import { near } from './coat-checks.mjs'
import { checkCutLines, checkGusset } from './gusset-checks.mjs'

// The sleeve is cut in one: front and back's overarm and underarm seams sew together (the yoke
// checks compare the underarm, as the bodice's side seam), and the sleeve's hem goes round the arm
const sleeve = (pattern) => {
  checkBodiceWaist(pattern, 'kimono-dress')
  const store = pattern.setStores[0]
  const [b, f] = [store.get('yoke.back'), store.get('yoke.front')]
  near(b.kimono.over, f.kimono.over, 0.5, 'overarm seam')
  const m = pattern.settings[0].measurements
  assert.ok(b.kimono.hem + f.kimono.hem > m.biceps, 'the sleeve goes round the arm')
  // Hem's under corner clear of the side seam, on both sides
  for (const k of ['backBase', 'frontBase']) {
    const q = pattern.parts[0][`kimono-dress.${k}`].points
    assert.ok(q.kimonoHem.x > q.kimonoUnder.x, `${k} hem clears the side seam`)
  }
  // With the gusset: its slits, the side and sleeve seams each as long front and back, and room round the arm
  const pieces = ['backBodice', 'frontBodice'].map((k) => pattern.parts[0][`kimono-dress.${k}`])
  if (!checkGusset(pattern, 'yoke.gusset', pieces)) return
  checkCutLines(pieces)
  near(b.kimono.side, f.kimono.side, 0.1, 'side seams to the gusset')
  near(b.kimono.sleeve, f.kimono.sleeve, 0.1, 'sleeve seams to the gusset')
  assert.ok(Math.abs(b.kimono.angle - f.kimono.angle) < 10, `sleeves at like angles: ${b.kimono.angle} and ${f.kimono.angle}`)
  const round = ['backBase', 'frontBase'].reduce((sum, k) => {
    const { kimonoUnder: u, kimonoHem: h, kimonoOver: o } = pattern.parts[0][`kimono-dress.${k}`].points
    const w = h.dist(o)
    return sum + Math.abs((u.x - o.x) * (h.x - o.x) + (u.y - o.y) * (h.y - o.y)) / w
  }, 0)
  assert.ok(round > m.biceps * 1.12, `the sleeve goes round the arm: ${round.toFixed(0)} for ${m.biceps}`)
}

// The close sleeves' options, as the variant has them
const { options: closer } = readSpec(new URL('../kimono-dress/spec.yaml', import.meta.url)).variants.closer

testYoke('kimono dress', KimonoDress, {
  default: {},
  long: { kimonoLength: 0.6, kimonoAngle: 45, buttons: 7, skirtLength: 0.85 },
  back: { opening: 'back', neckFinish: 'binding', kimonoLength: 0.15 },
  closer,
  closerBack: { ...closer, opening: 'back', kimonoLength: 0.8, gussetSize: 0.11, gussetOpening: 1.5 },
  gussetOnly: { gusset: true, gussetSize: 0.05, gussetOpening: 0.9 },
}, sleeve)
