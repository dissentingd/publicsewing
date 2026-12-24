// Every design's BRIEF.md has the sections CONTRIBUTING.md, Step 9, asks for, so a reviewer can check
// its defaults. Briefs written before this test are listed, with what they lack, in
// brief-exemptions.json: remove an entry once the brief has that section. New designs get no exemption.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const text = (file) => readFileSync(new URL(file, root), 'utf8').replace(/\r\n/g, '\n')
const exempt = JSON.parse(readFileSync(new URL('brief-exemptions.json', import.meta.url), 'utf8'))

const checks = {
  source: (b) => /\*\*Source:?\*\*|^## Source/m.test(b),
  status: (b) => /status/i.test(b),
  threadloop: (b) => /threadloop/i.test(b),
  table: (b) => /^\|[ -]*-{3}/m.test(b), // the source-to-option mapping table
  changes: (b) => /^## .*(change|isn.t modelled|differences|adaptation)/im.test(b),
  pieces: (b) => /^## .*piece/im.test(b),
  construction: (b) => /^## .*(construction|sewing|order)/im.test(b),
}

const designs = readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)))

for (const d of designs) {
  test(`${d}: BRIEF.md has every section`, () => {
    const file = new URL(`${d}/BRIEF.md`, root)
    assert.ok(existsSync(file), 'BRIEF.md exists')
    const brief = readFileSync(file, 'utf8')
    const skip = exempt[d] ?? []
    const missing = Object.keys(checks).filter((k) => !skip.includes(k) && !checks[k](brief))
    assert.deepEqual(missing, [], `missing: ${missing.join(', ')} (CONTRIBUTING.md, Step 9)`)
    const done = skip.filter((k) => checks[k] && checks[k](brief))
    assert.deepEqual(done, [], `now has ${done.join(', ')}: remove it from test/brief-exemptions.json`)
  })
}

// ЕМКО's, Armstrong's, Aldrich's, Cole's and CBSE's books are in copyright: their designs' public text is our own (CONTRIBUTING.md, Step 9)
for (const d of designs) {
  const spec = text(`${d}/spec.yaml`)
  const source = spec.match(/^  source:.*$/m)?.[0] ?? ''
  if (!/Joseph-Armstrong|Winifred Aldrich|Julie Cole|Central Board of Secondary Education|ЕМКО/.test(source)) continue
  test(`${d}: public text from an in-copyright source is our own`, () => {
    const brief = text(`${d}/BRIEF.md`)
    assert.match(brief, /^## What we took/m)
    assert.doesNotMatch(brief, /^## What the source/m)
    assert.doesNotMatch(brief + source, /\bPDF pp?\b|\bpp?\. ?\d/, 'no page references')
    assert.doesNotMatch(brief + spec, /\b(?:aldrich|armstrong|cole|kim)[a-z]*\d{4}\b|\bcbsebasicpattern\b|\bemko\b/, 'no private corpus ids')
    assert.doesNotMatch(spec, /#.*\b(?:book|source)\b.*\d+(?:\.\d+)? ?(?:cm|mm|in)\b/i, 'no book measurements in spec comments')
    assert.doesNotMatch(brief + spec, /\bTables? ?\d|\bFigs?\. ?\d|§ ?\d/, 'no table, figure or section numbers')
    // A default is shown as ours or as guided by the source, never as the book's own number
    const asTheirs = /\b(?:source|book|plate)'s\b|\b(?:read|estimated|measured|taken) from the (?:plate|diagram|book)\b/i
    for (const line of spec.split('\n').filter((l) => /^  \w+: .*#/.test(l))) assert.doesNotMatch(line.slice(line.indexOf(' # ')), asTheirs, `option comment: ${line.trim().slice(0, 60)}`)
    for (const row of brief.split('\n').filter((l) => l.startsWith('|'))) assert.doesNotMatch(row, asTheirs, 'the table shows our defaults, not the book\'s')
    // What we took: the idea, briefly, in our own words
    const took = brief.split(/^## What we took\s*$/m)[1].trim().split('\n\n')[0].replace(/\s+/g, ' ')
    assert.ok((took.match(/[.!?](?= [A-Z]|$)/g) ?? []).length <= 3, 'what we took, in two or three sentences')
  })
}

// A variant may follow one of these books on a design from another source (the blazer, the Bermuda
// shorts): the lines naming the book give no measurement of it either
const inCopyright = /ЕМКО|Joseph-Armstrong|Aldrich|Julie Cole|\bCBSE\b/
for (const d of designs) {
  const lines = ['BRIEF.md', 'spec.yaml'].filter((f) => existsSync(new URL(`${d}/${f}`, root))).flatMap((f) => text(`${d}/${f}`).split('\n').map((l) => [f, l]))
  const naming = lines.filter(([, l]) => inCopyright.test(l))
  if (!naming.length) continue
  test(`${d}: no measurement given as an in-copyright book's`, () => {
    for (const [f, l] of naming) {
      // Our own figures, marked so, and sizes of printed or cut pieces elsewhere in the line are ours
      const theirs = l.split(/(?<=[.;|])\s/).filter((s) => inCopyright.test(s) || /\b(?:her|his|their|the book's|the source's)\b/i.test(s))
      for (const s of theirs) assert.doesNotMatch(s.replace(/\b(?:19|20)\d\d\b/g, ''), /\d+(?:\.\d+)? ?(?:cm|mm|in\b|inch)|\bpp?\. ?\d/, `${f}: ${s.trim().slice(0, 90)}`)
    }
    assert.doesNotMatch(lines.map(([, l]) => l).join('\n'), /\bthe (?:book|source)'s \d+(?:\.\d+)?%/, "no percentage given as the book's")
  })
}

test('brief exemptions name real designs', () => {
  assert.deepEqual(Object.keys(exempt).filter((d) => !designs.includes(d)), [])
})
