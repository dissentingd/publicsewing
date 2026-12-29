// Sloping shoulders on the bodice blocks (blocks/armhole.mjs). Every standard set slopes 13 degrees, so no other test draws one.
// FreeSewing hangs Bella's armhole from the shoulder's tip: without the cap it drops 5 cm on a women's 36 at 27 degrees.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { test } from 'node:test'
import { designFromSpec } from '../lib/spec.mjs'
import { bellaSeams, checkPrincess } from './bodice-checks.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const SLOPES = [18, 22, 27, 32]
const block = (id, block, pieces) => designFromSpec({ block, about: { id, name: id }, pieces: Object.fromEntries(pieces.map((p) => [p, { from: `${block}.${p}` }])) }).Design
const Bella = block('slopebella', 'bella', ['back', 'front', 'sleeve'])
const Noble = block('slopenoble', 'noble', ['backInside', 'backOutside', 'frontInside', 'frontOutside'])
const bella = { back: 'slopebella.back', front: 'slopebella.front', sleeve: 'slopebella.sleeve' }
const draft = (Design, m, shoulderSlope, options = {}) => new Design({ measurements: { ...m, shoulderSlope }, options, sa: 10 }).draft()
const foot = (pattern, part) => pattern.parts[0][part].points.armhole.y

for (const [set, m] of Object.entries(sets)) {
  test(`sloping shoulders, the blocks: ${set}`, () => {
    const armpit = m.hpsToWaistBack - m.waistToArmpit
    const level = draft(Bella, m, 13)
    // No lower than the armpit, or than the armhole of a level shoulder where the block puts that lower; and never higher than that
    const most = Math.max(armpit, foot(level, bella.back))
    let last = foot(level, bella.back)
    for (const slope of SLOPES) {
      const pattern = draft(Bella, m, slope)
      // (checkBodice's, less its limit on the shoulder's ease: FreeSewing slopes the back more than the front, so that grows with the slope)
      checkClean(pattern)
      const s = bellaSeams(pattern, bella)
      near(s.sideBack, s.sideFront, 0.5, `${slope} degrees: side seams`)
      near(s.bustDart[0], s.bustDart[1], 0.5, `${slope} degrees: bust dart legs`)
      assert.ok(s.cap >= s.armhole - 2 && s.cap <= s.armhole * 1.05 + 2, `${slope} degrees: sleeve cap ${s.cap.toFixed(1)} vs armhole ${s.armhole.toFixed(1)}`)
      const y = foot(pattern, bella.back)
      assert.ok(y <= most + 0.1, `${slope} degrees: the armhole ends ${(y - armpit).toFixed(1)} mm below the armpit`)
      assert.ok(y >= last - 0.1, `${slope} degrees: it doesn't rise as the shoulder slopes`)
      last = y
      // The shoulder still drops, so the armhole gets shorter; the sleeve must still go round the arm
      const sleeve = pattern.parts[0][bella.sleeve].points
      assert.ok(sleeve.bicepsLeft.dist(sleeve.bicepsRight) >= m.biceps, `${slope} degrees: sleeve ${sleeve.bicepsLeft.dist(sleeve.bicepsRight).toFixed(0)} on an arm of ${m.biceps}`)
      checkPrincess(draft(Noble, m, slope), 'slopenoble')
    }
    // Without the armpit's measurement the armhole stays where a level shoulder has it
    const { waistToArmpit, ...without } = m
    near(foot(draft(Bella, without, 27), bella.back), foot(level, bella.back), 0.1, 'without the armpit')
  })
}

// Each design on them still drafts, in every variant it offers
const root = new URL('../', import.meta.url)
const variants = JSON.parse(readFileSync(new URL('tools/variants.json', root)))
for (const d of readdirSync(root).filter((x) => existsSync(new URL(`${x}/spec.yaml`, root)) && /^(block: (bella|noble)|extends: \.\.\/wrap-dress)\b/m.test(readFileSync(new URL(`${x}/spec.yaml`, root), 'utf8')))) {
  test(`sloping shoulders: ${d}`, async () => {
    const Design = Object.values(await import(new URL(`${d}/src/index.mjs`, root))).find((x) => typeof x === 'function')
    for (const [v, options] of Object.entries(variants[d] ?? { default: {} }))
      for (const set of ['cisFemaleAdult36', 'cisFemaleAdult46', 'usdaGirlC5']) for (const slope of [20, 27]) {
        const pattern = draft(Design, sets[set], slope, options)
        try {
          checkClean(pattern)
        } catch (e) {
          assert.fail(`${v}, ${set}, ${slope} degrees: ${e.message.slice(0, 200)}`)
        }
      }
  })
}
