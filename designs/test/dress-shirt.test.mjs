import assert from 'node:assert/strict'
import { Shirt } from '../dress-shirt/src/index.mjs'
import { testCoat, near } from './coat-checks.mjs'

testCoat(
  'dress shirt',
  Shirt,
  'barberscoat.front',
  {
    default: {},
    grandad: { neckFinish: 'band', standHeight: 0.07 },
    straightCollar: { standCurve: 0, fallCurve: 0 },
    mostCurve: { standCurve: 16, fallCurve: 30 },
    band: { shirtBand: true },
    wideBand: { shirtBand: true, shirtBandWidth: 0.05, hemCurve: 0.2 },
    plain: { breastPocket: false, buttons: 6, hemCurve: 0.4, lengthBelowWaist: 1.1 },
  },
  (pattern) => {
    const store = pattern.setStores[0]
    // A front band: CF down its middle, as long as the edge it's sewn to, the buttonholes on it; one facing left
    const parts = pattern.parts[0]
    const { shirtBand, shirtBandWidth } = pattern.settings[0].options
    assert.equal(!parts['shirt.shirtBand'].hidden, shirtBand, 'front band')
    assert.equal(store.cutlist['barberscoat.facing'].materials.fabric[0].cut, shirtBand ? 1 : 2, 'facings')
    if (shirtBand) {
      const b = store.get('coat.shirtBand')
      near(b.width, pattern.settings[0].measurements.chest * shirtBandWidth, 0.01, 'band width')
      near(b.edge, parts['barberscoat.front'].paths.edge.length(), 0.01, 'band vs front edge')
      const holes = Object.values(parts['shirt.shirtBand'].snippets).filter((s) => s.def === 'buttonhole')
      assert.equal(holes.length, store.get('coat.buttons').count, 'buttonholes on the band')
    }
    // The stand fits the neckline to the front edge, and the fall the stand's top edge to CF
    const stand = store.get('coat.collarStand')
    near(stand.neck, stand.target, 1, 'stand vs neckline')
    const S = pattern.parts[0]['barberscoat.collar'].points
    assert.ok(S.frontNeck.y > S.cbNeck.y, 'the stand curves up to the front, in to the neck')
    const o = pattern.settings[0].options
    if (o.standCurve === 6) {
      // Buttoned, the stand's top edge still goes round the neck with room to spare
      const room = 2 * (stand.outer - store.get('coat.frontEdge').ext) - pattern.settings[0].measurements.neck
      assert.ok(room > 5, `room at the top of the stand: ${room.toFixed(1)}`)
    }
    if (o.standCurve > 0) {
      // An even curve: the front end is square to the neck edge
      const square = Math.abs(S.frontNeck.angle(S.tip) - S.frontNeck.angle(S.frontNeckCp))
      near(Math.min(square, 360 - square), 90, 0.5, 'stand end square')
    }
    const band = pattern.settings[0].options.neckFinish === 'band'
    assert.equal(pattern.parts[0]['shirt.collarFall'].hidden, band, 'no fall on a band collar')
    if (!band) {
      const fall = store.get('coat.collar')
      near(fall.neck, stand.outer - store.get('coat.frontEdge').ext, 1, 'fall vs stand')
    } else {
      assert.ok(S.roundEnd.dist(S.frontNeck) > 5, 'a straight edge left below the rounded corner')
    }
    // The sleeve's opening is bound and buttoned into the cuff; its hem pleats into the cuff
    const sleeve = store.get('coat.sleeve')
    assert.ok(sleeve.slit > 0, 'sleeve opening')
    assert.ok(sleeve.hem >= store.get('coat.cuff').length, 'sleeve hem pleats into the cuff')
  },
)
