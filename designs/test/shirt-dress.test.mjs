import assert from 'node:assert/strict'
import { ShirtDress } from '../shirt-dress/src/index.mjs'
import { testCoat, near } from './coat-checks.mjs'

const variants = {
  default: {},
  band: { shirtBand: true },
  long: { skirtLength: 0.9, skirtGathers: 1.5, breastPocket: true },
  'band-collar': { neckFinish: 'band', skirtLength: 0.48, skirtGathers: 1.15 },
  plain: { yokeGather: 0, belt: false, skirtGathers: 1, skirtFlare: 0 },
  apart: { yokeGather: 0.25, lengthBelowWaist: 0.3, waistEase: 0.2, skirtGathers: 2.5, skirtFlare: 0.25, skirtLength: 0.3, buttons: 7, breastPocket: true },
}

testCoat('shirt dress', ShirtDress, 'barberscoat.front', variants, (pattern) => {
  const store = pattern.setStores[0]
  const o = pattern.settings[0].options
  const m = pattern.settings[0].measurements
  const parts = pattern.parts[0]
  const { ext } = store.get('coat.frontEdge')
  const [front, back] = ['front', 'back'].map((k) => store.get(`coat.hem.${k}`))
  const F = parts['shirt-dress.skirtFront'].points
  const B = parts['shirt-dress.skirtBack'].points
  const gathers = o.skirtGathers ?? 1.3
  // The skirt's tops gather to the bodice, the button stands lying flat, one on the other
  near(F.c1.x, (front - ext) * gathers, 0.5, 'front skirt top')
  near(-F.c0.x, ext, 0.1, "the skirt's button stand is the bodice's")
  near(B.c1.x, back * gathers, 0.5, 'back skirt top')
  assert.ok(F.c1.x >= front - ext - 0.5 && B.c1.x >= back - 0.5, 'the skirt is no narrower than the bodice')
  // Its sides sew together, and are as long as its centre
  near(F.c1.dist(F.c2), B.c1.dist(B.c2), 0.1, 'skirt sides')
  near(F.c1.dist(F.c2), F.c4.y, 0.1, 'side as long as the centre')
  // Buttoned, the skirt goes round the seat. The drafted top alone, before any flare
  if (gathers >= 1.15) assert.ok(2 * (F.c1.x + B.c1.x) >= m.seat, `skirt ${(2 * (F.c1.x + B.c1.x)).toFixed(0)} round a seat of ${m.seat}`)
  // Cloth added below the yoke, none of it in the side seam or armhole
  const g = (m.chest * (o.yokeGather ?? 0.09)) / 2
  const body = parts['service-shirt.backBody'].points
  near(body.armYoke.x, parts['service-shirt.backYoke'].points.armYoke.x + g, 0.5, 'back fullness at the yoke')
  near(body.hem.x, back + g, 0.5, 'and at the waist')
  // A front band in two pieces, equally wide, meeting at the waist seam; the button side alone is faced
  for (const k of ['shirt.shirtBand', 'shirt-dress.skirtBand']) assert.equal(!parts[k].hidden, o.shirtBand, k)
  if (o.shirtBand) {
    const b = store.get('coat.shirtBand')
    const skirt = store.get('polygon.skirtBand')
    near(b.width, m.chest * o.shirtBandWidth, 0.01, 'band width')
    near(skirt.width, b.width, 0.01, 'the two halves are as wide')
    near(skirt.height, F.c0.dist(F.c4), 0.01, "the skirt's half is as long as its edge")
    const holes = (part) => Object.values(part.snippets).filter((s) => s.def === 'buttonhole').map((s) => s.anchor.y)
    assert.deepEqual(holes(parts['shirt-dress.skirtBand']), holes(parts['shirt-dress.skirtFront']), "the band's buttonholes meet the skirt's buttons")
    assert.equal(store.cutlist['shirt-dress.skirtFacing'].materials.fabric[0].cut, 1, 'one skirt facing')
  }
  assert.equal(parts['shirt-dress.tieBelt'].hidden, o.belt === false, 'belt unless turned off')
})
