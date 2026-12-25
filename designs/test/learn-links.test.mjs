// Sewing terms in a design's instructions link to the site's Learn page: site/learn-terms.mjs adds the
// links when the site is built. ("Before you sew" has its own test, before-you-sew.test.mjs.)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { linkTerms, phrases, termNames, termSlug as slug } from '../../site/learn-terms.mjs'

const root = new URL('../', import.meta.url)
const text = (url) => readFileSync(url, 'utf8').replace(/\r\n/g, '\n')
const names = termNames(text(new URL('../site/docs/learn.mdx', root)))
const entries = new Set(names.map(slug))
for (const d of readdirSync(root)) {
  const file = new URL(`${d}/BRIEF.md`, root)
  if (!existsSync(file)) continue
  const links = [...text(file).matchAll(/publicsewing\.org\/learn#([a-z0-9-]+)/g)].map((m) => m[1])
  if (links.length) test(`${d}: Learn links in the brief go to entries that exist`, () => assert.deepEqual(links.filter((l) => !entries.has(l)), []))
}

test('the site links construction terms to entries that exist', () => {
  assert.deepEqual(Object.keys(phrases).filter((s) => !entries.has(s)), [])
  assert.equal(linkTerms('Make the welts and bags at **P6**.', names), 'Make the [welts](/learn#welt) and [bags](/learn#pocket-bag) at **P6**.')
})

for (const d of readdirSync(root)) {
  const file = new URL(`${d}/BRIEF.md`, root)
  if (!existsSync(file)) continue
  const steps = text(file).split(/^## Construction[^\n]*\n/m)[1]?.split(/^## /m)[0]
  if (steps) test(`${d}: linking the construction terms leaves the words alone`, () => {
    const linked = linkTerms(steps, names)
    assert.equal(linked.replace(/\[([^\]]+)\]\(\/learn#[^)]+\)/g, '$1'), steps.replace(/\[([^\]]+)\]\(\/learn#[^)]+\)/g, '$1'))
    if (/\bbags\b/.test(steps)) assert.match(linked, /\/learn#pocket-bag/)
    if (/\bwelts?\b/.test(steps)) assert.match(linked, /\/learn#welt/)
  })
}
