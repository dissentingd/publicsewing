// tools/affected.mjs decides what a pull request tests, so it mustn't miss: every test file has a place
// in it, what's built on a design comes with it, and what it can't place runs everything.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { QUICK, SPECIAL, SUBSET, designs, family, plan, shards, testFiles } from '../tools/affected.mjs'

const changed = (...files) => plan(files.map((file) => ({ file, hunks: [] })))

test('every test file is a design\'s own, or is placed in tools/affected.mjs', () => {
  const placed = [...designs, ...QUICK, ...SUBSET, ...Object.keys(SPECIAL)]
  assert.deepEqual(testFiles().filter((t) => !placed.includes(t)), [])
  assert.deepEqual([...QUICK, ...SUBSET, ...Object.keys(SPECIAL)].filter((t) => !testFiles().includes(t)), [])
  assert.deepEqual(designs.filter((d) => !testFiles().includes(d)), [], 'a design has no test of its own')
})

test('tests over a subset of designs go through only()', () => {
  for (const t of SUBSET) assert.match(readFileSync(new URL(`./${t}.test.mjs`, import.meta.url), 'utf8'), /\bonly\(/, t)
})

test('words and pictures draft nothing', async () => {
  const p = await changed('README.md', 'site/README.md', '.github/workflows/test.yml', 'designs/overcoat/BRIEF.md', 'designs/overcoat/preview-cisMaleAdult38.png')
  assert.deepEqual([p.all, p.designs, p.everyDesign, p.files], [false, [], [], QUICK])
})

test('a design brings what is built on it, all the way down', async () => {
  const p = await changed('designs/overcoat/spec.yaml')
  for (const d of ['overcoat', 'ulster', 'box-overcoat', 'balmacaan', 'mantle']) if (family(['overcoat']).includes(d)) assert.ok(p.designs.includes(d), d)
  assert.ok(p.designs.includes('balmacaan') && p.designs.includes('mantle'), 'mantle is built on balmacaan, balmacaan on overcoat')
  assert.ok(!p.all && !p.designs.includes('jeans'))
  assert.deepEqual((await changed('designs/templates/yoke.yaml')).designs.filter((d) => ['frock', 'kameez', 'jeans'].includes(d)), ['frock', 'kameez'])
})

test('what it cannot place runs everything', async () => {
  for (const f of ['designs/package.json', 'designs/package-lock.json', 'designs/sizes/children.mjs', 'designs/something-new.yaml']) assert.ok((await changed(f)).all, f)
})

test('the shares cover the plan, each design once', async () => {
  const full = { all: true, designs, everyDesign: SUBSET, files: testFiles().filter((t) => !designs.includes(t) && !SUBSET.includes(t)) }
  for (const p of [full, await changed('designs/overcoat/spec.yaml')]) for (const n of [1, 5, 12]) {
    const runs = shards(p, n).flat()
    assert.deepEqual(runs.flatMap((r) => r.designs).sort(), [...p.designs].sort())
    const files = new Set(runs.flatMap((r) => r.files))
    for (const t of [...p.files, ...p.designs, ...SUBSET]) assert.ok(files.has(`test/${t}.test.mjs`), t)
  }
  // The full suite is every test file
  assert.equal(new Set(shards(full, 12).flat().flatMap((r) => r.files)).size, testFiles().length)
})
