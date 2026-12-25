// "Before you sew" sections are for beginners: a sewing term in one links to its entry on the site's
// Learn page the first time it's used, and every Learn link in a brief goes to an entry that exists.
// Construction steps are linked when the site is built (site/learn-terms.mjs), checked here too.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { linkTerms, phrases, termNames, termSlug as slug } from '../../site/learn-terms.mjs'

const root = new URL('../', import.meta.url)
const text = (url) => readFileSync(url, 'utf8').replace(/\r\n/g, '\n')
const names = termNames(text(new URL('../site/docs/learn.mdx', root)))
const entries = new Set(names.map(slug))
// Words anyone knows, or whose everyday sense is the one meant
const everyday = new Set(['iron', 'pins', 'thread', 'block', 'clip', 'ease', 'gather', 'baste', 'knit', 'bias'])
// Terms a brief words differently from the Learn page: these need an entry's link too
const jargon = { 'on the fold': 'cut-on-fold', 'centre front': 'centre-front-and-back', 'centre back': 'centre-front-and-back', chalk: 'tailor-s-chalk', needle: 'machine-needle', rib: 'rib-knit' }

for (const d of readdirSync(root)) {
  const file = new URL(`${d}/BRIEF.md`, root)
  if (!existsSync(file)) continue
  const brief = text(file)
  const links = [...brief.matchAll(/publicsewing\.org\/learn#([a-z0-9-]+)/g)].map((m) => m[1])
  const section = brief.split(/^## Before you sew\n/m)[1]?.split(/^## /m)[0]
  if (!links.length && !section) continue
  test(`${d}: sewing terms link to the Learn page`, () => {
    assert.deepEqual(links.filter((l) => !entries.has(l)), [], 'no such entry on the Learn page')
    if (!section) return
    const linked = new Set([...section.matchAll(/publicsewing\.org\/learn#([a-z0-9-]+)/g)].map((m) => m[1]))
    const prose = section.replace(/\]\([^)]*\)/g, ']').replace(/\s+/g, ' ')
    const terms = [...names.map((n) => [n, slug(n)]), ...Object.entries(jargon)].filter(([, s]) => !everyday.has(s))
    const missing = terms.filter(([n, s]) => !linked.has(s) && new RegExp(`\\b${n}(?:s|es)?\\b`, 'i').test(prose))
    assert.deepEqual(missing.map(([n]) => n), [], 'used without a link to its Learn entry')
  })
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
