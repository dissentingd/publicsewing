// Infant safety (BUILD_QUEUE S2): everything offered at baby sizes has a current review against
// safety/infant-checklist.yaml in safety/infant-reviews.yaml. "Offered at baby sizes" means a
// FreeSewing listing with `sizes: babies` or `all`, or a spec or listing in the `babies` category,
// or a spec with `about.sizes: babies` or `all`. A review goes stale when the checklist version,
// the FreeSewing version or the design's options change.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { parse } from 'yaml'
import { loadSpec } from '../lib/load-spec.mjs'
import { BABY_BELOW, isBaby, limitAtBabySizes, babyMenu, disallowed } from '../lib/baby-limits.mjs'
import { babies } from '../sizes/babies.mjs'
import { sets } from './coat-checks.mjs'

const root = new URL('../', import.meta.url)
const read = (p) => parse(readFileSync(new URL(p, root), 'utf8'))
const checklist = read('safety/infant-checklist.yaml')
const reviews = read('safety/infant-reviews.yaml')
const registry = read('freesewing.yaml').designs
const fsVersion = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')).dependencies['@freesewing/core']
const baby = (sizes, category) => ['babies', 'all'].includes(sizes) || category === 'babies'

// Every design offered at baby sizes, with a way to get its options
const targets = {}
for (const [id, d] of Object.entries(registry)) {
  if (baby(d.sizes, d.category)) targets[id] = { listing: true, load: async () => (await import(d.package))[d.export] }
}
for (const dir of readdirSync(root, { withFileTypes: true })) {
  const spec = new URL(`${dir.name}/spec.yaml`, root)
  if (!dir.isDirectory() || !existsSync(spec)) continue
  const about = parse(readFileSync(spec, 'utf8')).about ?? {}
  if (baby(about.sizes, about.category)) targets[about.id ?? dir.name] = { listing: false, load: async () => loadSpec(spec).Design }
}

test('the checklist is well formed', () => {
  assert.ok(Number.isInteger(checklist.version) && checklist.version > 0, 'version')
  for (const [k, r] of Object.entries(checklist.rules)) {
    assert.ok(['design', 'instruct'].includes(r.kind), `${k}: kind`)
    assert.ok(r.ask && r.sources?.length, `${k}: ask and sources`)
  }
})

test('every review is of something offered at baby sizes', () => {
  for (const id of Object.keys(reviews)) assert.ok(id in targets, `${id}: reviewed but not offered at baby sizes; remove its review`)
})

for (const [id, t] of Object.entries(targets)) {
  test(`${id}: has a current infant safety review`, async () => {
    const r = reviews[id]
    assert.ok(r, `${id} is offered at baby sizes but has no review in safety/infant-reviews.yaml (BUILD_QUEUE S1)`)
    assert.equal(r.checklist, checklist.version, `reviewed against checklist ${r.checklist}; it's now ${checklist.version}: review again`)
    if (t.listing) assert.equal(String(r.freesewing), fsVersion, `reviewed at FreeSewing ${r.freesewing}; it's now ${fsVersion}: review again`)
    assert.ok(r.date && r.by && r.method, 'date, by and method')
    assert.ok(['pass', 'conditions'].includes(r.result), `result: ${r.result}`)

    const rules = Object.keys(checklist.rules)
    for (const k of Object.keys(r.findings ?? {})) assert.ok(rules.includes(k), `findings: no rule ${k}`)
    for (const k of Object.keys(r.instructions ?? {})) assert.ok(rules.includes(k), `instructions: no rule ${k}`)
    assert.ok(r.findings?.cords, 'findings.cords: every review says what it found about cords and ties')
    if (r.result === 'conditions') assert.ok(r.restrict || r.instructions, 'conditions need a restriction or instructions')

    // The options reviewed are the design's options now
    const Design = await t.load()
    const config = new Design().getConfig().options
    const now = Object.keys(config).sort()
    const was = [...(r.options ?? [])].sort()
    const added = now.filter((o) => !was.includes(o))
    const removed = was.filter((o) => !now.includes(o))
    assert.deepEqual({ added, removed }, { added: [], removed: [] }, 'its options changed since the review: look at them, then update `options`')

    // Restrictions name real options and values
    for (const [o, x] of Object.entries(r.restrict ?? {})) {
      assert.ok(now.includes(o), `restrict: no option ${o}`)
      assert.ok(x.why && x.allow?.length, `restrict.${o}: allow and why`)
      // The pattern tool can hold to it (lib/baby-limits.mjs): a choice or a yes/no, on a design whose measurements
      // tell a toddler from an older child
      assert.ok(config[o].list || config[o].bool !== undefined, `restrict.${o}: only a list or a yes/no can be restricted`)
      if (config[o].bool !== undefined) for (const v of x.allow) assert.equal(typeof v, 'boolean', `restrict.${o}: ${v}`)
      const needs = Design.patternConfig.measurements
      assert.ok(needs.includes('head') || needs.some((m) => m in BABY_BELOW), 'restrict: no measurement to tell a baby by')
      if (config[o]?.list) for (const v of x.allow) assert.ok(config[o].list.includes(v), `restrict.${o}: ${v} isn't a value`)
    }

    // An option that suggests a cord or tie must be restricted at baby sizes
    const cord = new RegExp(checklist.cordOptions, 'i')
    for (const o of now.filter((o) => cord.test(o))) {
      assert.ok(r.restrict?.[o], `option ${o} may add a cord or tie: restrict it at baby sizes`)
    }
  })
}

// The restrictions, as the pattern tool enforces them (lib/baby-limits.mjs)
test('a baby or toddler is told from an older child or an adult by their measurements', () => {
  for (const [name, m] of Object.entries(babies)) {
    assert.ok(isBaby(m), `${name} is a baby or toddler`)
    // Whoever types them in: only the lengths a design may ask for, a little long, or as text
    for (const k of Object.keys(BABY_BELOW)) assert.ok(isBaby({ [k]: m[k] }), `${name} by ${k} alone`)
    assert.ok(isBaby({ ...m, inseam: m.inseam * 1.15 }), `${name} with one length measured long`)
    assert.ok(isBaby({ head: m.head }), `${name} by the head alone`)
  }
  for (const [name, m] of Object.entries(sets)) assert.ok(!isBaby(m), `${name} isn't`)
  for (const none of [undefined, null, {}]) assert.ok(!isBaby(none))
})

for (const [id, r] of Object.entries(reviews).filter(([, r]) => r.restrict)) {
  test(`${id}: can't be drafted against its restrictions at baby sizes`, async () => {
    const Design = await targets[id].load()
    const Limited = limitAtBabySizes(Design, r.restrict)
    const options = Design.patternConfig.options
    const used = (pattern, i = 0) => pattern.settings[i].options
    const older = Object.values(sets).filter((m) => Design.patternConfig.measurements.every((k) => m[k] !== undefined))
    for (const [o, { allow }] of Object.entries(r.restrict)) {
      const values = options[o].list ?? [true, false]
      const barred = values.filter((v) => !allow.includes(v))
      assert.ok(barred.length, `${o}: something is ruled out`)
      for (const m of Object.values(babies)) {
        for (const v of [undefined, ...values, 'nonsense']) {
          const given = { measurements: m, options: v === undefined ? {} : { [o]: v } }
          const pattern = new Limited(given).draft()
          const now = used(pattern)[o]
          assert.ok(allow.includes(now), `${o}: ${v} drafts as ${now}`)
          if (allow.includes(v)) assert.equal(now, v, 'an allowed choice is kept')
          if (v !== undefined) assert.equal(given.options[o], v, "the visitor's settings aren't changed underneath them")
        }
        // The same drawing as the published design with that choice
        const safe = { measurements: m, options: { [o]: allow[0] } }
        const seam = (p) => JSON.stringify(Object.values(p.parts[0]).map((q) => Object.values(q.paths).map((x) => x.asPathstring())))
        assert.equal(seam(new Limited({ ...safe, options: { ...safe.options } }).draft()), seam(new Design(safe).draft()))
      }
      // Sampling every choice draws only the allowed ones
      const sampled = new Limited({ measurements: Object.values(babies)[0], sample: { type: 'option', option: o } })
      sampled.sample()
      if (options[o].list) assert.deepEqual([...sampled.config.options[o].list].sort(), [...allow].sort())
      // Older children and adults keep every choice, and a second set doesn't lend the first its limits
      for (const v of values) assert.equal(used(new Limited({ measurements: older[0], options: { [o]: v } }).draft())[o], v)
      const both = new Limited({ measurements: older[0], options: { [o]: barred[0] } }, { measurements: Object.values(babies)[0], options: { [o]: barred[0] } })
      assert.equal(both.settings[0].options[o], barred[0])
      assert.ok(allow.includes(both.settings[1].options[o]))

      // The menu
      const menu = babyMenu(Limited, r.restrict).patternConfig.options[o]
      if (options[o].list && allow.length > 1) assert.deepEqual(menu.list, options[o].list.filter((v) => allow.includes(v)))
      else assert.equal(menu.menu, false)
      assert.deepEqual(Limited.patternConfig.options[o], options[o], 'the full menu is untouched')
      assert.ok(o in disallowed(Design, r.restrict, { [o]: barred[0] }))
      assert.deepEqual(disallowed(Design, r.restrict, { [o]: allow[0] }), {})
    }
  })
}
