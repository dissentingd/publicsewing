import assert from 'node:assert/strict'
import { Swimsuit } from '../swimsuit/src/index.mjs'
import { near } from './coat-checks.mjs'
import { testBodysuit, STRETCH } from './bodysuit-checks.mjs'

const variants = {
  default: {},
  full: { legCut: 0.62, frontNeckDepth: 0.6, backNeckDepth: 0.72, strapWidth: 0.14 },
  'low-back': { backNeckDepth: 1.25, strapWidth: 0.07, legCut: 0.3 },
  apart: { chestEase: -0.25, waistEase: -0.22, seatEase: -0.25, crotchEase: -0.16, bodyLength: -0.08, legCut: 0.15, frontLegCurve: 0.18, backCoverage: -0.08, crotchWidth: 0.026, neckWidth: 0.32, strapWidth: 0.04, frontNeckDepth: 1.05, backNeckDepth: 1.35, armholeDrop: 0.35, elasticStretch: 0.2 },
  loose: { chestEase: 0, waistEase: 0.05, seatEase: 0, crotchEase: 0.04, bodyLength: 0.08, legCut: 0.7, frontLegCurve: 0.03, backCoverage: 0.12, crotchWidth: 0.05, armholeDrop: 0, frontLining: false },
}

testBodysuit('swimsuit', Swimsuit, 'swimsuit', variants, ({ store, f, b, m, leg, parts }, options) => {
  // Stepped into through the neck, which stretches over the seat
  const neck = 2 * (f.neck + b.neck)
  assert.ok(m.seat / neck - 1 < STRETCH, `the neck, ${neck.toFixed(0)} round, stretches ${(100 * (m.seat / neck - 1)).toFixed(0)}% over a seat of ${m.seat}`)
  // Elastics: each edge's, shorter by the stretch
  const s = 1 - (options.elasticStretch ?? 0.1)
  for (const [k, edge] of [['neckElastic', neck], ['armElastic', f.armhole + b.armhole], ['legElastic', leg]]) near(store.get(`polygon.${k}`).width, edge * s, 0.5, k)
  // Lined in front, unless turned off, and always at the gusset
  const lining = (p) => Boolean(store.get(['cutlist', p, 'materials', 'lining'], null))
  assert.equal(lining('swimsuit.front'), options.frontLining !== false, 'front lining')
  assert.ok(lining('swimsuit.gusset') && !lining('swimsuit.back'), 'gusset lined, back not')
  assert.ok(!parts['swimsuit.front'].hidden)
})
