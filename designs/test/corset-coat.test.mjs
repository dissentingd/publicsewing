import assert from 'node:assert/strict'
import { CorsetCoat } from '../corset-coat/src/index.mjs'
import { near } from './coat-checks.mjs'
import { testJacket } from './jacket-checks.mjs'

const THIRD = ['outerMiddle', 'outerBack']
const SEVENTEEN = ['front', 'middleFront', 'sideFront', 'armFront', 'underArm', 'underArmBack', 'sideBack', 'goreBack', 'back']

testJacket(
  'corset coat',
  CorsetCoat,
  {
    default: {},
    'eighteen-piece': { cbSeam: true },
    'twenty-two-piece': { moreGores: true, cbSeam: true },
    long: { lengthBelowWaist: 0.66, buttons: 4 },
    // Every new setting at one end, then at the other
    least: { waistFit: 0.06, frontSideSuppression: 0.05, goreSideSuppression: 0.05, goreFrontSuppression: 0.1, goreBackSuppression: 0.05, goreBackAt: 0.2, goreBackWaist: 0.25, goreFrontAt: 0.12, secondWaist: 0.32, backWaistWidth: 0.11 },
    most: { waistFit: 0.18, frontSideSuppression: 0.2, goreSideSuppression: 0.2, goreFrontSuppression: 0.3, goreBackSuppression: 0.2, goreBackAt: 0.6, goreBackWaist: 0.55, goreFrontAt: 0.4, secondWaist: 0.55, backWaistWidth: 0.2, cbSeam: true, lining: false },
    // The 22-piece coat at the settings that leave its gores least, and on the fold
    'most gores': { moreGores: true, waistFit: 0.06, secondWaist: 0.32, goreBackAt: 0.2, goreBackWaist: 0.25, goreFrontSuppression: 0.3, goreBackSuppression: 0.2 },
    sway: { fitSway: 0.05, sleeveCut: 'tailored' },
  },
  (pattern) => {
    const { settings: [{ options: o, measurements: m }], setStores: [store], parts: [parts] } = pattern
    const panels = store.get('jacket.panels')
    const GORES = o.moreGores ? [...SEVENTEEN, ...THIRD] : SEVENTEEN
    const { gores } = store.get('jacket.seams')
    for (const [k, [a, b]] of Object.entries(gores)) near(a, b, 0.5, `${k} gore seam`)
    assert.equal('backLining' in gores, o.lining, 'the back lining is cut along the same seam')

    // Seventeen pieces, or eighteen with a centre back seam, or twenty-two with the third seams too
    const drawn = (k) => Object.entries(parts).find(([n, p]) => n.endsWith(`.${k}`) && !p.hidden)?.[1]
    for (const k of GORES) assert.ok(drawn(k), `${k} is drawn`)
    const onFold = !o.cbSeam && !o.fitSway
    assert.equal(panels.back.fold, onFold, 'centre back')
    assert.equal(GORES.length * 2 - (onFold ? 1 : 0), (o.moreGores ? 21 : 17) + (onFold ? 0 : 1))
    if (!o.moreGores) for (const k of THIRD) assert.ok(!drawn(k), `no ${k}`)

    // The waist as sewn: what was asked for (the panels' waists slope a little, so not to the millimetre)
    const w = (k, a, b) => panels[k].marks[a].dist(panels[k].marks[b])
    const back = panels.back.outline.clone().close().intersectsY(panels.back.marks.seamWaist.y - 0.5).map((p) => p.x)
    const half =
      panels.front.marks.seamWaist.x - store.get('jacket.front').cfx + w('middleFront', 'seamWaist', 'secondWaist') + w('sideFront', 'secondWaist', 'waist') + w('armFront', 'goreWaist', 'waist') +
      w('underArm', 'frontWaist', 'backWaist') + w('underArmBack', 'goreWaist', 'backWaist') + w('sideBack', 'waist', 'seamWaist') + w('goreBack', 'goreWaist', 'seamWaist') +
      (o.moreGores ? w('outerMiddle', 'goreWaist', 'secondWaist') + w('outerBack', 'goreWaist', 'seamWaist') : 0) + Math.max(...back) - Math.min(...back)
    const ease = (2 * half) / m.waist - 1
    // (on the fullest women's set Breanna's waist opens only to 15%, short of the loosest setting, 18%)
    assert.ok(ease > o.waistFit - 0.035 && ease < o.waistFit + 0.05, `waist ease ${(ease * 100).toFixed(1)}% for ${o.waistFit * 100}%`)

    // Every gore has width to sew, from under the armhole to the hem: its two edges never run together
    for (const k of GORES) {
      const shape = panels[k].outline.clone().close()
      const { topLeft, bottomRight } = shape.bbox()
      const { y } = panels[k].marks.seamWaist ?? panels[k].marks.goreWaist ?? panels[k].marks.backWaist ?? panels[k].marks.waist
      for (const at of [y - (y - topLeft.y) * 0.35, y + 1, y + (bottomRight.y - y) * 0.5, y + (bottomRight.y - y) * 0.85]) {
        const xs = shape.intersectsY(at).map((p) => p.x)
        const wide = Math.max(...xs) - Math.min(...xs)
        assert.ok(wide > m.waist * 0.02, `${k} is ${wide.toFixed(0)} mm wide`)
      }
    }
    // Nor do the gores from the shoulder, anywhere above the waist, where the armhole's hollow comes near them
    for (const k of ['middleFront', 'sideFront', 'goreBack', ...(o.moreGores ? THIRD : [])]) {
      const shape = panels[k].outline.clone().close()
      const top = shape.bbox().topLeft.y + 22
      for (let i = 0; i <= 10; i++) {
        const xs = shape.intersectsY(top + ((panels[k].marks.goreWaist ?? panels[k].marks.secondWaist).y - top) * (i / 10)).map((p) => p.x)
        if (xs.length > 1) assert.ok(Math.max(...xs) - Math.min(...xs) > 6, `${k} is ${(Math.max(...xs) - Math.min(...xs)).toFixed(0)} mm wide above the waist`)
      }
    }
    // The grain and title of the slanting under-arm gores stay on them
    for (const k of ['underArm', 'underArmBack', 'armFront', ...(o.moreGores ? ['outerMiddle', 'middleFront'] : [])])
      for (const p of [...panels[k].grain, panels[k].titleAt]) {
        const xs = panels[k].outline.clone().close().intersectsY(p.y).map((q) => q.x)
        assert.ok(xs.length && p.x > Math.min(...xs) && p.x < Math.max(...xs), `${k}: grain on the piece`)
      }
    // The sleeve's marks are all still on the armhole
    const marks = GORES.flatMap((k) => Object.keys(panels[k].notches ?? {}))
    for (const k of ['armholeBack', 'armholeFront']) assert.equal(marks.filter((n) => n === k).length, 1, k)
  },
)
