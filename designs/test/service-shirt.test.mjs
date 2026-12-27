import assert from 'node:assert/strict'
import { ServiceShirt } from '../service-shirt/src/index.mjs'
import { testCoat, near } from './coat-checks.mjs'

testCoat(
  'service shirt',
  ServiceShirt,
  'barberscoat.front',
  {
    default: {},
    band: { shirtBand: true },
    plain: { pocketFlaps: false, shoulderStraps: false, pocketShape: 'square', buttons: 5 },
  },
  (pattern) => {
    const parts = pattern.parts[0]
    const store = pattern.setStores[0]
    // The back is cut at the yoke: yoke and body drawn, the whole back hidden
    assert.ok(parts['barberscoat.back'].hidden, 'whole back hidden')
    for (const k of ['backYoke', 'backBody']) assert.ok(!parts[`service-shirt.${k}`].hidden, `${k} drawn`)
    // A front band: CF down its middle, as long as the edge it's sewn to; the button side alone is faced
    const o = pattern.settings[0].options
    assert.equal(!parts['service-shirt.shirtBand'].hidden, o.shirtBand, 'front band')
    if (o.shirtBand) {
      const b = store.get('coat.shirtBand')
      near(b.width, pattern.settings[0].measurements.chest * o.shirtBandWidth, 0.01, 'band width')
      near(b.edge, parts['barberscoat.front'].paths.edge.length(), 0.01, 'band vs front edge')
      assert.equal(store.cutlist['barberscoat.facing'].materials.fabric[0].cut, 1, 'one facing')
    }
    // A shoulder strap fits on the shoulder
    const strap = store.get('polygon.shoulderStrap', null)
    if (strap) assert.ok(strap.edges[0] <= store.get('coat.front.shoulder') * 1.05, 'strap on the shoulder')
  },
)
