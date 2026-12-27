import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HarringtonJacket } from '../harrington-jacket/src/index.mjs'
import { sets, checkClean, near } from './coat-checks.mjs'

const variants = {
  default: {},
  relaxed: { chestEase: 0.24, bandHeight: 0.06 },
  guard: { zipGuard: true },
  apart: { chestEase: 0.3, bicepsEase: 0.45, cuffEase: 1.5, seatEase: 0.2, lengthBelowWaist: 0.95, hemFlare: 0.1, frontDrop: 0.15, ribStretch: 0.3 },
}

for (const [variant, options] of Object.entries(variants)) for (const [set, measurements] of Object.entries(sets)) {
  test(`Harrington ${variant}: ${set}`, () => {
    const pattern = new HarringtonJacket({ measurements, options, sa: 10 }).draft()
    const store = checkClean(pattern)
    const [back, front] = [store.get('coat.back'), store.get('coat.front')]
    near(back.side, front.side, 0.5, 'body side seams')
    near(store.get('coat.collar').neck, store.get('coat.collar').target, 1, 'collar seam')
    const raglan = store.get('raglan.sleeve.front')
    const other = store.get('raglan.sleeve.back')
    near(raglan.underarm, other.underarm, 0.5, 'raglan underarm seam')
    near(raglan.cap, store.get('library.sleeve.frontArmholeToArmholePitch'), 3, 'front raglan cap')
    near(other.cap, store.get('library.sleeve.backArmholeToArmholePitch'), 3, 'back raglan cap')
    near(store.get('rib.cuff').edge, store.get('coat.raglanSleeveHem'), 0.01, 'cuff to sleeve hem')
    near(store.get('rib.waistband').edge, 2 * (store.get('coat.hem.back') + store.get('coat.hem.front')), 0.01, 'band to body hem')
    assert.ok(store.get('coat.zip').length > 0, 'front zip runs from collar to hem')
    assert.equal(!pattern.parts[0]['harrington-jacket.zipGuard'].hidden, Boolean(options.zipGuard), 'zip guard')
    if (options.zipGuard) near(store.get('trousers.strips.zipGuard').length, store.get('coat.zip').length, 0.5, 'the guard is as long as the zip')
    // A zip joins the fronts edge to edge: they meet at CF, and the collar ends there
    const f = Object.entries(pattern.parts[0]).find(([k]) => k.endsWith('.front') && !k.startsWith('brian.'))[1].points
    near(f.edgeNeck.x, 0, 0.01, 'front edge at CF')
    near(f.zipTop.x, 0, 0.01, 'zip at CF')
    near(store.get('coat.collar').target, back.neck + front.neck, 0.01, 'collar to CF')
    assert.equal(store.cutlist['harrington-jacket.cuff'].materials.ribbing[0].cut, 2, 'two rib cuffs')
  })
}
