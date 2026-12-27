import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bustier } from '../bustier/src/index.mjs'
import { monotone } from '../lib/corset.mjs'
import { near } from './coat-checks.mjs'
import { testCorset } from './corset-checks.mjs'

test('the taking-in curve passes through its points and never overshoots them', () => {
  const f = monotone([[-2, 5], [0, 1], [1, 1], [4, 8]])
  for (let y = -3; y <= 5; y += 0.1) assert.ok(f(y) >= 1 - 1e-9 && f(y) <= 8 + 1e-9)
  near(f(0), 1, 1e-9, 'through its points')
})

testCorset('bustier', Bustier, ['front', 'sideFront', 'sideBack', 'back'])
