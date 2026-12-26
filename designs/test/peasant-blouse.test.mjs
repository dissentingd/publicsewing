import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PeasantBlouse } from '../peasant-blouse/src/index.mjs'
import variants from '../tools/variants.json' with { type: 'json' }
import { sets, checkClean, near } from './coat-checks.mjs'

const id = (k) => `peasant-blouse.${k}`
/** Along a piece's outline from one named point to another, in the order it is drawn */
const along = (part, a, b) => {
  const after = part.paths.seam.split(part.points[a])
  return (after[1] ?? after[0]).split(part.points[b])[0].length()
}

for (const [variant, options] of Object.entries(variants['peasant-blouse'])) for (const [set, measurements] of Object.entries(sets)) {
  test(`peasant blouse ${variant}: ${set}`, () => {
    const pattern = new PeasantBlouse({ measurements, options, sa: 10 }).draft()
    const store = checkClean(pattern)
    const { [id('front')]: front, [id('back')]: back, [id('sleeve')]: sleeve } = pattern.parts[0]
    const [f, b, s, neck] = ['front', 'back', 'sleeve', 'neck'].map((k) => store.get(`peasant.${k}`))

    // What sews together, measured on the pieces as drawn
    near(along(front, 'hem', 'armhole'), along(back, 'hem', 'armhole'), 1, 'side seams')
    near(along(front, 'armhole', 'raglanNeck'), along(sleeve, 'underarmFront', 'neckFront'), 3, 'front raglan seam')
    near(along(back, 'armhole', 'raglanNeck'), along(sleeve, 'neckBack', 'underarmBack'), 3, 'back raglan seam')
    near(s.underarm[0], s.underarm[1], 0.5, 'sleeve underarm')

    // The neck gathers, and its cut edge is the one the casing is cut to
    near(neck.flat, 2 * (front.paths.neckEdge.length() + back.paths.neckEdge.length() + sleeve.paths.neckEdge.length()), 0.5, 'round the neck')
    for (const [k, p] of Object.entries({ front: f, back: b, sleeve: s })) assert.ok(p.flat > p.fitted, `${k} neck gathers: ${p.flat.toFixed(0)} into ${p.fitted.toFixed(0)}`)
    near(pattern.parts[0][id('neckCasing')].paths.seam.bbox().bottomRight.x, neck.flat, 0.5, 'neck casing')

    // It goes on over the head with no opening, and the elastic needn't stretch far to let it
    assert.ok(neck.flat >= measurements.head * 1.1, `${neck.flat.toFixed(0)} mm round the opened neck, head ${measurements.head}`)
    const elastic = pattern.parts[0][id('neckElastic')]
    if (!elastic.hidden) {
      const length = elastic.paths.seam.bbox().bottomRight.x
      assert.ok(length < neck.flat * 0.85, 'the elastic draws the neck in')
      assert.ok(length * 1.6 >= measurements.head * 1.05, `elastic ${length.toFixed(0)} mm stretches over a ${measurements.head} mm head`)
    }
    assert.equal(elastic.hidden, options.neckFinish === 'drawstring', 'elastic or a drawstring, not both')
    assert.equal(pattern.parts[0][id('drawstring')].hidden, options.neckFinish !== 'drawstring', 'a drawstring when chosen')
    assert.equal(Boolean(front.snippets.eyelet), options.neckFinish === 'drawstring', 'eyelets for it')

    // The sleeve's hem gathers onto the arm, and the body goes round the wearer
    assert.ok(s.hem > s.arm * 1.15, `sleeve hem ${s.hem.toFixed(0)} on an arm of ${s.arm.toFixed(0)}`)
    const round = 2 * [front, back].reduce((sum, p) => sum + p.points.armhole.x - p.points.neckFold.x, 0)
    assert.ok(round > measurements.chest * 1.05, `${round.toFixed(0)} mm round a chest of ${measurements.chest}`)
    // The raglan seam ends below the neck point, clear of the centre
    for (const p of [front, back]) assert.ok(p.points.raglanNeck.x > 15 && p.points.raglanNeck.y < p.points.armhole.y - 20, 'the raglan line runs from the neck to the armhole')
  })
}
