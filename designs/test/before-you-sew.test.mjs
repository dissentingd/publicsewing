// Every design has its "Before you sew" (before-you-sew.yaml, lib/before-you-sew.mjs): complete, true
// to its pattern, and passed down through its garment family.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { readSpec } from '../lib/load-spec.mjs'
import { designFromSpec } from '../lib/spec.mjs'
import { adviceFor, beforeYouSew, patternFacts } from '../lib/before-you-sew.mjs'
import { linkTerms, termNames } from '../../site/learn-terms.mjs'
import { sets } from './coat-checks.mjs'
import { only } from './only.mjs'

const root = new URL('../', import.meta.url)
const text = (f) => readFileSync(new URL(f, root), 'utf8').replace(/\r\n/g, '\n')
const data = parse(text('before-you-sew.yaml'))
const labels = parse(text('labels.yaml')).parts
const learn = termNames(text('../site/docs/learn.mdx'))
const designs = readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)) && existsSync(new URL(`${d}/BRIEF.md`, root)))
const known = /^(noun|cloth|wash|trial|print|cut|mark|scrap|interfacing|gather|stiffener|lining|pocketing|flaplining|rib|thread|needle|closures|tools|interface)\+?$/

test('every design has an entry, and every entry and family is used', () => {
  assert.deepEqual(Object.keys(data.designs).sort(), [...designs].sort())
  const used = new Set()
  const use = (f) => { if (f && !used.has(f)) { used.add(f); use(data.families[f]?.from) } }
  for (const d of Object.values(data.designs)) use(d.family)
  assert.deepEqual(Object.keys(data.families).filter((f) => !used.has(f)), [])
  for (const [where, level] of Object.entries({ ...data.families, ...data.designs }))
    for (const k of Object.keys(level)) assert.ok(k === 'from' || k === 'family' || known.test(k), `${where}: unknown key ${k}`)
})

test('a family passes its advice down, and a design adds to it or replaces it', () => {
  const tree = {
    families: { all: { needle: 'n', cut: 'Cut.', tools: ['a'] }, coat: { from: 'all', cut: 'Cut wool.' } },
    designs: { plain: { family: 'coat' }, more: { family: 'coat', 'cut+': 'Match checks.', 'tools+': ['b'] }, other: { family: 'coat', cut: 'Mine.' } },
  }
  assert.deepEqual(adviceFor(tree, 'plain'), { needle: 'n', cut: 'Cut wool.', tools: ['a'] })
  assert.deepEqual(adviceFor(tree, 'more'), { needle: 'n', cut: 'Cut wool. Match checks.', tools: ['a', 'b'] })
  assert.equal(adviceFor(tree, 'other').cut, 'Mine.')
  tree.families.all.needle = 'new'
  assert.equal(adviceFor(tree, 'more').needle, 'new')
  assert.throws(() => adviceFor(tree, 'none'), /no design none/)
})

for (const d of only(designs)) {
  test(`${d}: before you sew`, () => {
    const spec = readSpec(new URL(`${d}/spec.yaml`, root))
    const { Design } = designFromSpec(spec)
    const pattern = new Design({ measurements: sets[spec.about.preview ?? 'cisMaleAdult38'], sa: 10, complete: true }).draft()
    const advice = adviceFor(data, d)
    const facts = patternFacts(Design, pattern, labels)
    const out = beforeYouSew(advice, facts, { buttonOption: Boolean(spec.options?.buttons) })
    for (const step of ['Pick the cloth', 'Buy the rest', 'Print and check', 'Lay out and cut', 'Mark the cloth', 'Try a scrap']) assert.match(out, new RegExp(`\\*\\*${step}`))
    assert.doesNotMatch(out, /[{}]|undefined|\s,|\.\.|\band and\b|\band or\b/)
    // Piece numbers come from the pattern: none typed into the advice, none missing or shared
    assert.doesNotMatch(JSON.stringify(advice), /\*\*\d/)
    const numbers = facts.pieces.map((p) => p.nr)
    assert.ok(numbers.every(Boolean), `a piece has no number: ${facts.pieces.filter((p) => !p.nr).map((p) => p.key)}`)
    assert.equal(new Set(numbers).size, numbers.length, 'two pieces share a number')
    assert.equal(new Set(facts.pieces.map((p) => p.name)).size, numbers.length, 'two pieces share a name')
    // What the design is made with is on the shopping list
    const shopping = out.match(/\*\*Buy the rest\.\*\* .*/)[0]
    for (const [technique, word] of [['zip', /zip/], ['elastic', /elastic/], ['snaps', /snap/], ['button', /button/], ['ribbing', /rib|button|needle/], ['boning', /boning/]])
      if (spec.about.techniques?.includes(technique)) assert.match(shopping, word, `made with ${technique}`)
    // A sewing term gets its link, and linking changes no words
    const linked = linkTerms(out, learn)
    assert.equal(linked.replace(/\[([^\]]+)\]\(\/learn#[^)]+\)/g, '$1'), out)
    assert.ok(linked.split('/learn#').length > 4)
  })
}
