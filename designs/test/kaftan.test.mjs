import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Kaftan } from '../kaftan/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const settings = JSON.parse(readFileSync(new URL('../tools/variants.json', import.meta.url)))['kaftan']

for (const [v, options] of Object.entries(settings)) {
  for (const [name, m] of Object.entries(sets)) {
    test(`kaftan (${v}): ${name}`, () => {
      const pattern = new Kaftan({ measurements: m, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const o = pattern.settings[0].options
      const get = (p) => store.get(`polygon.${p}`)
      const hips = Math.max(m.seat, m.chest, m.waist)
      const length = m.hpsToWaistBack + m.waistToFloor * o.kaftanLength
      assert.ok(length < m.hpsToWaistBack + m.waistToFloor, 'clears the floor')
      // The sash goes round once and ties
      assert.ok(2 * get('sash').edges[0] > m.waist * 2, 'sash length')

      if (o.kaftanCut === 'flowing') {
        const [front, back] = ['flowFront', 'flowBack'].map(get)
        // Front: 0 the V, 1 the overarm, 2 the sleeve hem, 3 the side. Back: 6, 7 and 8 the same
        near(front.edges[1], back.edges[6], 0.5, 'overarm seams')
        near(front.edges[2], back.edges[7], 0.5, 'sleeve hems')
        near(front.edges[3], back.edges[8], 0.5, 'side seams')
        const pts = pattern.parts[0]['kaftan.flowBack'].points
        const [wrist, hem] = [pts.c8, pts.c9]
        const half = (y) => wrist.x + ((hem.x - wrist.x) * (y - wrist.y)) / (hem.y - wrist.y)
        assert.ok(wrist.y < m.hpsToWaistBack + m.waistToSeat, 'the sleeve hem is above the hips')
        for (const y of [Math.max(wrist.y, m.chest * 0.25), m.hpsToWaistBack, m.hpsToWaistBack + m.waistToSeat]) if (y < length) assert.ok(4 * half(y) >= hips * 1.06, `round ${(4 * half(y)).toFixed(0)} at ${y.toFixed(0)} on ${hips}`)
        assert.ok(hem.x > 0 && wrist.x > hem.x, 'the side slopes in from the wrist to the hem')
        assert.ok(2 * front.edges[2] >= m.wrist * 1.45, 'the hand goes through')
        // The sash's slots: on the front, inside the side by a hand, and long enough for the sash folded double
        const slot = pattern.parts[0]['kaftan.flowFront'].paths.mark1
        assert.ok(slot.start().x < half(m.hpsToWaistBack) - 60, 'the slot is inside the side')
        assert.ok(slot.length() > get('sash').edges[1] / 2 + 5, 'the sash goes through its slot')
        assert.ok(slot.end().y < length - 60, 'the slot is above the hem')
        return
      }

      const [front, back, sleeve, gore, gusset, wedge] = ['panelFront', 'panelBack', 'panelSleeve', 'sideGore', 'gusset', 'frontWedge'].map(get)
      const armhole = sleeve.edges[3]
      const [gs, gb] = [gusset.edges[0], gusset.edges[3]]
      // Panels: 6 the shoulder, 7 the side, 9 the front edge or the fold
      near(front.edges[6], back.edges[6], 0.5, 'shoulders')
      near(front.edges[7], back.edges[7], 0.5, 'panel sides')
      near(gusset.edges[1], gs, 0.5, 'gusset, sleeve sides')
      near(gusset.edges[2], gb, 0.5, 'gusset, body sides')
      const goreTop = front.edges[7] - gore.edges[4]
      assert.ok(goreTop - armhole - gb > 15, 'a side seam between the gusset and the gore')
      near(gore.edges[1], gore.edges[4], 0.5, 'the gore hangs level with the panel')
      near(wedge.edges[1], wedge.edges[4], 0.5, 'the wedge hangs level with the front')
      if (o.wedgeFrom === 'neck') near(wedge.edges[4], front.edges[9], 0.5, 'wedge to the front edge')
      else near(wedge.edges[4], gore.edges[4], 0.5, 'wedge from the waist, as the gore')
      // Room round the body: the panels alone at the chest, with the gores at the hips
      assert.ok(4 * front.width >= m.chest * 1.03, 'chest')
      const hipY = m.hpsToWaistBack + m.waistToSeat
      if (hipY < length) {
        const f = (hipY - goreTop) / gore.height
        const round = 4 * front.width + 4 * gore.width * f + 2 * wedge.width * f
        assert.ok(round >= m.seat * 1.02, `hips ${round.toFixed(0)} on ${m.seat}`)
      }
      assert.ok(2 * armhole + gs >= m.biceps * 1.1, 'upper arm')
      assert.ok(2 * sleeve.edges[1] >= m.wrist * 1.45, 'the hand goes through')
      assert.ok(sleeve.edges[2] > gs + 20, 'an underarm seam past the gusset')
      const marks = Object.keys(pattern.parts[0]['kaftan.panelFront'].snippets).filter((k) => k.startsWith('button'))
      assert.equal(marks.length, o.loopButtons, 'buttons marked')
    })
  }
}
