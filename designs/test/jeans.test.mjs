import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Jeans } from '../jeans/src/index.mjs'
import { girthBelow } from '../lib/trousers.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  tapered: { hemWidth: 0.6 },
  bootcut: { kneeEase: 0.1, hemWidth: 1.15 },
  highWaist: { waistDrop: 0, yokeDepth: 0.43, yokeSide: 0.37 },
  lowRise: { waistDrop: 0.25, waistDip: 0.12, yokeDepth: 0.31, yokeSide: 0.25, pocketEntryDepth: 0.3 },
  lowest: { waistDrop: 0.3, waistDip: 0.15 },
  extremes: { yokeDepth: 0.5, yokeSide: 0.18, pocketEntryWidth: 0.16, pocketEntryDepth: 0.45, pocketBagDepth: 0.55, coinPocket: false, rivets: false, waistbandHeight: 0.06, backPocketPoint: 0 },
}

for (const [v, options] of Object.entries(variants)) {
  for (const [name, measurements] of Object.entries(sets)) {
    test(`jeans (${v}): ${name}`, () => {
      const pattern = new Jeans({ measurements, sa: 10, options }).draft()
      const store = checkClean(pattern)
      const parts = pattern.parts[0]
      const b = store.get('trousers.back')
      const f = store.get('trousers.front')
      const B = store.get('jeans.back')
      const F = store.get('jeans.front')
      // Legs sew together; the band comes off both outseams alike
      near(f.inseam, b.inseam, 3, 'inseam')
      near(F.outseam, B.outseam, 1, 'outseam below the band')
      // The yoke seam: the yoke's lower edge (dart closed) is the leg's top
      near(B.yokeBottom, B.legTop, 0.5, 'yoke seam')
      assert.ok(B.yokeSide > 5 && B.yokeSeat > 5, 'yoke has depth')
      // The contour band's edges are the legs' band top and bottom
      const band = store.get('jeans.band')
      near(band.top, B.top + F.top, 1, 'band top')
      near(band.bottom, B.bottom + F.bottom, 1, 'band bottom')
      // The pocket: the facing shorter than the bag, the mouth inside the bag
      assert.ok(F.facingSide < F.bagSide, 'facing shorter than the bag')
      assert.ok(F.entry.top > 0 && F.entry.scoop > F.entry.top * 0.8, 'scooped mouth')
      assert.equal(parts['trousers.coinPocket'].hidden, options.coinPocket === false, 'coin pocket')
      if (options.coinPocket !== false) assert.ok(F.coin.height < F.facingSide, 'coin pocket on the facing')
      assert.ok(B.pocket.top > 0 && B.pocket.depth > 0, 'back pocket marked')
      assert.ok(f.fly > 0 && F.fly > 0, 'fly')
      // The band is no smaller than the body at the level it lies
      const { waistDrop, waistbandHeight } = pattern.settings[0].options
      const [y, deep] = [measurements.waistToSeat * waistDrop, measurements.waistToFloor * waistbandHeight]
      assert.ok(band.top * 2 > girthBelow(measurements, y) * 0.995, 'the band\'s top goes round the body')
      assert.ok(band.bottom * 2 > girthBelow(measurements, y + deep) * 0.995, 'its lower edge goes round the body')
      // The back pocket stays clear of the seat seam
      const back = parts['trousers.back'].paths
      const seat = store.get('trousers.outline.back').crotch
      for (const { to } of back.backPocket.ops) {
        const at = to && seat.intersectsY(to.y)[0]
        if (at) assert.ok(Math.abs(to.x - at.x) > measurements.seat * 0.014, 'back pocket clear of the seat seam')
      }
    })
  }
}

// Where the top sits
const m = sets.cisMaleAdult38
const drafted = (options, measurements = m) => {
  const pattern = new Jeans({ measurements, sa: 10, options }).draft()
  const store = checkClean(pattern)
  const rise = (side) => store.get(`trousers.outline.${side}`).crotch.length()
  return { front: rise('front'), back: rise('back'), fly: pattern.parts[0]['trousers.front'].points.flyBottom.y }
}

test('jeans: the waist level lowers the rise by as much', () => {
  const [high, regular, low] = [0, 0.12, 0.25].map((waistDrop) => drafted({ waistDrop }))
  near(high.front - regular.front, m.waistToSeat * 0.12, 3, 'front, regular')
  near(high.front - low.front, m.waistToSeat * 0.25, 4, 'front, low')
  near(high.back - low.back, m.waistToSeat * 0.25, 6, 'back, low')
  near(high.fly, low.fly, 5, 'the fly ends at the same place')
})

test('jeans: the dip lowers the front and raises the back', () => {
  const [flat, dipped] = [0, 0.12].map((waistDip) => drafted({ waistDrop: 0.25, waistDip }))
  near(flat.front - dipped.front, m.waistToSeat * 0.06, 2, 'front')
  near(dipped.back - flat.back, m.waistToSeat * 0.06, 2, 'back')
})

test('jeans: the rise grows evenly from size to size', () => {
  for (const [who, sizes] of [['Male', [32, 34, 36, 38, 40, 42, 44, 46, 48, 50]], ['Female', [28, 30, 32, 34, 36, 38, 40, 42, 44, 46]]]) {
    const rises = sizes.map((n) => drafted({}, sets[`cis${who}Adult${n}`]).front)
    const steps = rises.slice(1).map((r, i) => r - rises[i])
    assert.ok(Math.max(...steps) - Math.min(...steps) < 3, `${who}: ${steps.map((s) => s.toFixed(1)).join(', ')}`)
  }
})
