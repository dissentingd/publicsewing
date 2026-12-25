import assert from 'node:assert/strict'
import { FormalShirt } from '../formal-shirt/src/index.mjs'
import { testCoat, near } from './coat-checks.mjs'

const variants = {
  default: {},
  plain: { formalBib: false },
  'wide-tucks': { tuckDepth: 0.006, tuckSpacing: 0.025 },
  'wing-collar': { neckFinish: 'wing' },
  'wing-apart': { neckFinish: 'wing', wingHeight: 0.15, wingTip: 0.3, buttonExtension: 0.04 },
  band: { neckFinish: 'band' },
  apart: { formalBib: true, dressBibWidth: 0.24, dressBibLength: 0.85, tuckDepth: 0.008, tuckSpacing: 0.028, cuffFit: 0.3, cuffDepth: 0.4, cuffLap: 0.2 },
}

testCoat('formal shirt', FormalShirt, 'barberscoat.front', variants, (pattern) => {
  const store = pattern.setStores[0]
  const options = pattern.settings[0].options
  const measurements = pattern.settings[0].measurements
  const parts = pattern.parts[0]
  const cuff = store.get('polygon.cuff')
  near(cuff.height, 4 * measurements.wrist * (options.cuffDepth ?? 0.28), 0.1, 'double cuff unfolds to four finished depths')
  assert.equal(Object.keys(parts['formal-shirt.cuff'].snippets).filter((key) => key.startsWith('buttonhole')).length, 4, 'two aligned pairs of link holes')
  assert.ok(store.get('coat.sleeve').hem >= measurements.wrist * (1 + (options.cuffFit ?? 0.2)), 'sleeve hem pleats into cuff')
  const neckFinish = options.neckFinish ?? 'collar'
  assert.equal(parts['barberscoat.collar'].hidden, neckFinish === 'wing', 'no stand under a wing collar')
  assert.equal(parts['shirt.collarFall'].hidden, neckFinish !== 'collar', 'a fall only on the turn-down collar')
  assert.equal(parts['formal-shirt.wingCollar'].hidden, neckFinish !== 'wing', 'the wing collar only when chosen')
  if (neckFinish !== 'wing') {
    const S = parts['barberscoat.collar'].points
    assert.ok(S.frontNeck.y > S.cbNeck.y, 'the stand curves up to the front, in to the neck')
    near(store.get('coat.collarStand').neck, store.get('coat.collarStand').target, 1, 'stand vs neckline')
  }
  if (neckFinish === 'wing') {
    const collar = store.get('coat.collar')
    near(collar.neck, store.get('coat.back').neck + store.get('coat.front').neck + store.get('coat.frontEdge').ext, 1, 'wing collar vs neckline')
    const P = parts['formal-shirt.wingCollar'].points
    assert.ok(P.tip.y > P.cbOuter.y, 'the wing stands above the band')
    assert.ok(P.wingBase.x < P.frontNeck.x, 'the wing starts at centre front, behind the lap')
  }
  const bib = parts['formal-shirt.bib']
  if (options.formalBib === false) {
    assert.ok(bib.hidden, 'plain variant removes the bib')
  } else {
    assert.ok(!bib.hidden, 'bib is present')
    assert.equal(Object.keys(bib.paths).filter((key) => key.startsWith('mark')).length, 8, 'four fold and stitch guide pairs')
    const depth = measurements.chest * (options.tuckDepth ?? 0.004)
    near(store.get('polygon.bib').width - 8 * depth, measurements.chest * (options.dressBibWidth ?? 0.2), 0.1, 'folded bib width')
  }
})
