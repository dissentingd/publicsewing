// A lowered armhole (`looseArmhole`) and a shoulder carried past its tip (`droppedShoulder`) (blocks/fit.mjs, lib/easy-sleeve.mjs), on
// the designs that offer them, at every size and at their limits. The underarm goes down and the side out by what was asked; the
// shoulder grows by what was asked and the sleeve shortens by as much, so the two together stay as long as they were; the cap
// gets lower, not taller, and still fits.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { readSpec } from '../lib/load-spec.mjs'
import { loadDesign } from '../tools/render.mjs'
import { sets, checkCoat, near } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const file = (d) => new URL(`${d}/spec.yaml`, root)
const offers = (d) => existsSync(file(d)) && Boolean(readSpec(file(d)).options?.looseArmhole?.menu)
const designs = readdirSync(root).filter(offers)

const settings = {
  lower: { looseArmhole: 0.15 },
  longer: { droppedShoulder: 0.08 },
  both: { looseArmhole: 0.15, droppedShoulder: 0.08 },
  limits: { looseArmhole: 0.2, droppedShoulder: 0.12 },
  // With the wearer's figure settings, which move the armhole first
  stooped: { looseArmhole: 0.2, droppedShoulder: 0.12, fitStance: 0.04, fitBack: 0.05, fitChest: -0.05 },
  upright: { looseArmhole: 0.2, droppedShoulder: 0.12, fitStance: -0.04, fitBack: -0.05, fitChest: 0.05 },
}

for (const id of only(designs)) {
  const Design = await loadDesign(id)
  const read = (measurements, options) => {
    const pattern = new Design({ measurements, sa: 10, options }).draft()
    // (a yoked design's whole back and front are hidden, and cut into panels)
    const parts = Object.entries(pattern.parts[0]).filter(([k]) => !/^(brian|library)\./.test(k))
    const piece = (end) => parts.find(([k]) => k.endsWith(`${end}Base`)) ?? parts.find(([k]) => k.endsWith(end))
    const store = checkCoat(pattern, piece('.front')[0])
    const [back, front, sleeve] = ['.back', '.front', '.sleeve'].map((e) => piece(e)[1])
    return { back: back.points, front: front.points, sleeve: sleeve.points, cap: sleeve.paths.sleevecap, coat: store.get('coat'), easy: store.get(['fit', 'easy'], null), arm: { back: store.get('library.sleeve.backArmholeLength'), front: store.get('library.sleeve.frontArmholeLength') } }
  }
  for (const [set, measurements] of Object.entries(sets)) {
    test(`${id}: easier armhole at ${set}`, () => {
      assert.equal(read(measurements, {}).easy, null, 'nothing is changed by default')
      for (const [name, options] of Object.entries(settings)) {
        const at = (msg) => `${name}: ${msg}`
        const { looseArmhole = 0, droppedShoulder = 0, ...figure } = options
        const plain = read(measurements, figure)
        const d = read(measurements, options)
        const drop = looseArmhole * measurements.waistToArmpit
        const out = droppedShoulder * measurements.shoulderToShoulder
        for (const half of ['back', 'front']) {
          const [p, q] = [plain[half], d[half]]
          near(q.armhole.y - p.armhole.y, drop, 0.1, at(`${half} underarm lower`))
          near(q.armhole.x - p.armhole.x, drop * 0.6, 0.1, at(`${half} side out`))
          assert.ok(q.armhole.y < q[half === 'back' ? 'cbWaist' : 'cfWaist'].y - measurements.waistToArmpit * 0.5, at(`${half} underarm well above the waist`))
          near(d.coat[half].shoulder - plain.coat[half].shoulder, out, 0.5, at(`${half} shoulder longer`))
          near(d.coat[half].neck, plain.coat[half].neck, 0.1, at(`${half} neck`))
          // One smooth line through the armhole's middle: its two handles lie opposite each other
          const turn = Math.abs(q.armholePitchCp1.angle(q.armholePitch) - q.armholePitch.angle(q.armholePitchCp2))
          assert.ok(Math.min(turn, 360 - turn) < 1, at(`${half} armhole smooth at its middle: ${turn.toFixed(2)} degrees`))
        }
        near(d.coat.back.shoulder, d.coat.front.shoulder, 0.5, at('shoulder seams'))
        // Yokes and the breast pocket stay where they were, except a yoke the dropped shoulder has come down to
        for (const [half, line] of [['back', 'cbYoke'], ['front', 'edgeYoke']]) {
          if (!plain[half][line]) continue
          const down = d[half][line].y - plain[half][line].y
          assert.ok(Math.abs(down) < 0.1 || (out && down > 0 && down < out * 0.5), at(`${half} yoke moved ${down.toFixed(1)}`))
          assert.ok(d[half].armYoke.y > d[half].s3ArmholeSplit.y + 5 && d[half].armYoke.y < d[half].armhole.y - 5, at(`${half} yoke meets the armhole`))
          const cut = d.coat[half === 'back' ? 'backArmhole' : 'frontYoke']
          near(cut.below + cut.above, d.arm[half], 0.5, at(`${half} armhole whole across the yoke`))
        }
        const pocket = (r) => r.coat.pockets?.breast?.y ?? 0
        near(pocket(d), pocket(plain), 4, at('breast pocket'))
        // Down the arm: shoulder seam and sleeve together
        const reach = (r) => r.coat.back.shoulder + r.sleeve.wristLeft.y - r.sleeve.sleeveTip.y
        near(reach(d), reach(plain), 0.6, at('shoulder and sleeve together'))
        const [was, height] = [plain, d].map((r) => -r.sleeve.sleeveTip.y)
        near(height, Math.max(was + drop / 2 - out, was * 0.4), 0.2, at('cap height'))
        assert.ok(d.sleeve.bicepsRight.x > plain.sleeve.bicepsRight.x - 0.1, at('the sleeve is no narrower'))
        near(d.sleeve.wristRight.x, plain.sleeve.wristRight.x, 0.5, at('the wrist stays'))
        near(d.coat.sleeve.cap / d.coat.sleeve.armhole, plain.coat.sleeve.cap / plain.coat.sleeve.armhole, 0.001, at('the cap fits as it did'))
        // The notches meet the armhole's middle
        near(d.cap.split(d.sleeve.frontNotch)[0].length(), d.easy.front.lower, 0.5, at('front notch'))
        near(d.cap.reverse().split(d.sleeve.backNotch)[0].length(), d.easy.back.lower, 0.5, at('back notch'))
      }
    })
  }
}

test('the coats that offer an easier armhole are checked here', () => {
  for (const id of ['chore-coat', 'shirt-jacket', 'dress-shirt']) assert.ok(designs.includes(id), id)
  for (const id of ['boys-work-coat', 'formal-shirt', 'shirt-dress']) assert.ok(!designs.includes(id), `${id}: pinned`)
})
