import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Sleepsuit } from '../sleepsuit/src/index.mjs'
import { babies, labels, snyderAt } from '../sizes/babies.mjs'
import { checkKnitClean } from './knit-checks.mjs'

for (const [variant, options] of Object.entries({ default: {}, roomy: { seatEase: 0.1, babyLegLength: 0.95 }, footed: { feet: true } })) {
  for (const [set, measurements] of Object.entries(babies)) {
    test(`sleepsuit ${variant}: ${set}`, () => {
      const pattern = new Sleepsuit({ measurements, options, sa: 10 }).draft()
      const store = checkKnitClean(pattern)
      const f = store.get('babySuit.front')
      const b = store.get('babySuit.back')
      const s = store.get('babySuit.sleeve')
      const g = store.get('babySuit.gusset')
      const a = store.get('babySuit.cuff')
      const w = store.get('babySuit.wristCuff')
      assert.ok(Math.abs(f.side - b.side) < 0.1, 'side seams match')
      assert.ok(Math.abs(f.inseam - b.inseam) < 0.1, 'inseams match')
      assert.ok(Math.abs(s.cap * 2 - f.armhole - b.armhole) < 0.1, 'sleeve cap fits armhole')
      assert.ok(Math.abs(g.edge - f.crotch) < 0.1, 'gusset edge fits crotch seam')
      const cuffed = !options.feet
      if (cuffed) assert.ok(a.length >= measurements.ankle && a.length < f.hem + b.hem, 'ankle rib does not grip')
      assert.ok(w.length >= measurements.wrist && w.length < s.cuff, 'wrist rib does not grip')
      assert.ok(store.get('babySuit.frontOpening') > measurements.chest * 0.5, 'front opens below chest for dressing')
      assert.ok(store.get('babySuit.legOpening') > measurements.ankle * 0.3, 'inner-leg opening for changing')
      assert.ok(f.bodyW * 4 >= measurements.seat * 1.02, 'room over nappy')
      for (const name of ['front', 'back', 'sleeve', 'gusset', cuffed ? 'ankleCuff' : 'sole', 'wristCuff', 'frontFacing', 'legFacing'])
        assert.ok(pattern.parts[0][`sleepsuit.${name}`].paths.seam, `${name} cut`)
    })
  }
}

// Feet: the sole as drawn against the leg's edges and the survey's feet
const feet = {
  footed: {},
  least: { babyFootRoom: 0.08, babyFootWidth: 0.38, babyLegLength: 0.7, openingAboveHem: 0.6 },
  most: { babyFootLength: 0.33, babyFootRoom: 0.25, babyFootWidth: 0.56, babyLegLength: 1.05, openingAboveHem: 0.2, nappyRoom: 0.16 },
}
for (const [variant, options] of Object.entries(feet)) for (const [set, m] of Object.entries(babies)) {
  test(`sleepsuit feet (${variant}): ${set}`, () => {
    const pattern = new Sleepsuit({ measurements: m, options: { feet: true, ...options }, sa: 10 }).draft()
    const store = checkKnitClean(pattern)
    const P = (k) => pattern.parts[0][`sleepsuit.${k}`]
    const [front, back, sole] = ['front', 'back', 'sole'].map(P)
    const near = (a, b, what) => assert.ok(Math.abs(a - b) < 0.1, `${what}: ${a.toFixed(1)} vs ${b.toFixed(1)}`)
    assert.ok(P('ankleCuff').hidden && !sole.hidden, 'a sole in place of the cuffs')
    near(front.paths.footEdge.length(), sole.paths.toeEdge.length(), 'front to toe end')
    near(back.paths.footEdge.length(), sole.paths.heelEdge.length(), 'back to heel end')
    near(front.points.outerHem.y, back.points.outerHem.y, 'both legs meet the sole at one level')
    near(front.points.outerHem.dist(front.points.innerHem), sole.points.left.dist(sole.points.right), 'at its width')

    // Room for the foot: a median baby's, and at the default one of the biggest (the survey's 95th percentile is
    // 10 to 15% over its median)
    const age = labels[set].ageMonths
    const box = sole.paths.seam.bbox()
    const [length, width] = [box.bottomRight.y - box.topLeft.y, box.bottomRight.x - box.topLeft.x]
    const foot = snyderAt('foot', age)
    assert.ok(length >= foot * (variant === 'footed' ? 1.13 : 1.07), `sole ${length.toFixed(0)} on a foot of ${foot.toFixed(0)}`)
    assert.ok(width >= snyderAt('footBreadth', age) * 1.4, `sole ${width.toFixed(0)} wide`)
    assert.ok(length > width * 1.05 && sole.points.toe.y < 0 && -sole.points.toe.y > sole.points.heel.y, 'longer before the ankle than behind it')
    // The leg goes over the heel on a little stretch, is never tight on the ankle, and reaches the floor with some to spare
    const round = 2 * front.points.outerHem.dist(front.points.innerHem)
    assert.ok(m.heel / round <= 1.33, `heel stretches the leg ${(100 * (m.heel / round - 1)).toFixed(0)}%`)
    assert.ok(round >= m.ankle * 1.1, 'loose at the ankle')
    assert.ok(front.points.outerHem.y >= m.hpsToWaistBack + m.waistToFloor + m.chest * 0.045, 'never pulls on the toes')

    // Snaps close the leg to near the foot, with no wide gap
    assert.ok(store.get('babySuit.legOpening') >= m.ankle * 0.25, 'opens for changing')
    const legs = Object.entries(front.snippets).filter(([k]) => k.startsWith('snapLeg')).map(([, s]) => s.anchor.y).sort((a, b) => a - b)
    for (let i = 1; i < legs.length; i++) assert.ok(legs[i] - legs[i - 1] <= 48, `snaps ${(legs[i] - legs[i - 1]).toFixed(0)} apart`)
  })
}
