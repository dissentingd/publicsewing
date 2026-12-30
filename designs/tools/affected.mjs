// Which tests a change needs. A pull request runs these; the full suite runs nightly (.github/workflows).
// Usage: node tools/affected.mjs [base]          what changed since `base` (default origin/main), and why
//        node tools/affected.mjs [base] --run    run those tests here
//        node tools/affected.mjs --all|[base] --github    write the plan for the workflow's machines,
//        node tools/affected.mjs --share                  and run one machine's share of it ($SHARE)
//
// - A design's own files (its spec, src) affect it and every design that `extends` it, all the way down.
// - Shared drafting code (lib/) affects the designs whose drafts run the functions that changed: each
//   design is drafted with V8's coverage on, so this follows the code and needs no list kept by hand.
// - Code only tests use, and test helpers, affect the tests that import them.
// - Anything it can't place affects everything. Text checks (QUICK) always run.
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync, readdirSync } from 'node:fs'
import { Session } from 'node:inspector/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const repo = resolve(root, '..')
const read = (f) => readFileSync(join(root, f), 'utf8').replace(/\r\n/g, '\n')
const known = new Set(readdirSync(root).filter((d) => existsSync(join(root, d, 'spec.yaml'))))
const isDesign = (d) => known.has(d)
export const designs = [...known]

// Read text and settings, or little else: run on every change
export const QUICK = ['babies', 'brief', 'categories', 'construction-records', 'credit', 'garments', 'labels', 'learn-links', 'measurement-checks', 'muslin-report', 'sizes', 'standalone-construction', 'affected']
// Go over designs through only(): run for the affected ones
export const SUBSET = ['band-room', 'before-you-sew', 'button-marks', 'collar-opening', 'cuff-length', 'cut-labels', 'declared-measurements', 'easy-armhole', 'export', 'fastenings', 'fit-bodice', 'fit-jacket', 'fit-options', 'fit-princess', 'fit-seams', 'fold', 'grade', 'knit-neck', 'leg-stance', 'lining', 'lining-ease', 'pattern-map', 'piece-grain', 'pocket-clearance', 'put-on', 'put-on-yoke', 'self-crossing', 'shoulder-pad', 'sleeve-angle', 'sleeve-pieces', 'sway-back', 'thigh-room', 'tiled-pdf', 'variants']
// Run when their subject changes: a block, a listing, one design's map
export const SPECIAL = { 'bella-block': ['blocks/bella.mjs'], 'bibi-block': ['blocks/bibi.mjs'], 'noble-block': ['blocks/noble.mjs'], 'sloping-shoulders': ['blocks/sloping.mjs', 'blocks/bella.mjs', 'blocks/noble.mjs'], rib: ['lib/rib.mjs'], 'freesewing-designs': ['freesewing.yaml'], 'infant-safety': ['freesewing.yaml', 'safety/', 'lib/baby-limits.mjs', 'sizes/babies.mjs'], 'chore-coat-pattern-map': [] }
// Long, over things that aren't our designs: every machine takes a part, through share()
export const SHARED = ['freesewing-designs']
export const testFiles = () => readdirSync(join(root, 'test')).filter((f) => f.endsWith('.test.mjs')).map((f) => f.slice(0, -9))

const once = (f) => { const seen = new Map(); return (k) => { if (!seen.has(k)) seen.set(k, f(k)); return seen.get(k) } }
const spec = once((d) => read(`${d}/spec.yaml`))
/** What a design's spec extends: another design, or a template's file */
const parentOf = once((d) => {
  const up = spec(d).match(/^extends:\s*['"]?([^\s'"#]+)/m)?.[1]
  const file = up && join(d, up).replaceAll('\\', '/')
  return file ? (file.startsWith('templates/') ? file : dirname(file)) : null
})
/** `from` (designs or templates/x.yaml) and all that extend them */
export function family(from) {
  const out = new Set(from)
  const inside = (d) => d && (out.has(d) || (isDesign(d) && inside(parentOf(d))))
  return designs.filter(inside)
}

const source = once(read)
/** Files a module imports, and theirs. Through lib/spec.mjs lies every operation, so it stops there */
function imports(file, seen = new Set()) {
  if (seen.has(file) || !existsSync(join(root, file))) return seen
  seen.add(file)
  if (file === 'lib/spec.mjs' || !file.endsWith('.mjs')) return seen
  for (const m of source(file).matchAll(/(?:from|import\()\s*['"](\.[^'"]+)['"]/g)) imports(join(dirname(file), m[1]).replaceAll('\\', '/'), seen)
  return seen
}

const libFiles = readdirSync(join(root, 'lib'), { recursive: true }).map((x) => `lib/${String(x).replaceAll('\\', '/')}`).filter((x) => x.endsWith('.mjs'))
let traced
/** What each design's drafting runs: { 'lib/x.mjs': { source, functions: [{ start, end, designs }] } } */
export const trace = () => (traced ??= runTrace(libFiles))
async function runTrace(files) {
  const loaded = new Set()
  const session = new Session()
  session.connect()
  await session.post('Profiler.enable')
  await session.post('Profiler.startPreciseCoverage', { callCount: true, detailed: false })
  const { designFromSpec } = await import('../lib/spec.mjs')
  const { readSpec } = await import('../lib/load-spec.mjs')
  const { sets } = await import('../test/coat-checks.mjs')
  const urls = Object.fromEntries(files.map((f) => [pathToFileURL(join(root, f)).href, f]))
  const out = Object.fromEntries(files.map((f) => [f, new Map()]))
  // What runs as the files load belongs to them all
  const { result: loading } = await session.post('Profiler.takePreciseCoverage')
  for (const s of loading) if (s.url.startsWith(pathToFileURL(root).href)) for (const fn of s.functions) if (fn.ranges[0].count) loaded.add(`${s.url} ${fn.ranges[0].startOffset}-${fn.ranges[0].endOffset}`)
  for (const d of designs) {
    const resolved = readSpec(join(root, d, 'spec.yaml'))
    const { Design } = designFromSpec(resolved)
    for (const options of [{}, ...Object.values(resolved.variants ?? {}).map((v) => v.options)])
      for (const set of ['cisFemaleAdult34', 'stoutMale48', 'usdaGirlC5']) {
        try { new Design({ measurements: sets[set], sa: 10, complete: true, options }).draft() } catch { /* its own tests say so */ }
      }
    const { result } = await session.post('Profiler.takePreciseCoverage')
    for (const s of result) {
      const f = urls[s.url]
      if (f) for (const fn of s.functions) {
        const { startOffset: start, endOffset: end, count } = fn.ranges[0]
        const key = `${start}-${end}`
        if (!out[f].has(key)) out[f].set(key, { start, end, designs: new Set(), load: loaded.has(`${s.url} ${key}`) })
        if (count) out[f].get(key).designs.add(d)
      }
    }
  }
  session.disconnect()
  return Object.fromEntries(Object.entries(out).map(([f, m]) => [f, [...m.values()]]))
}

/** The functions a changed line is in, smallest first; none for a line outside every function */
const around = (fns, at, size) => fns.filter((fn) => fn.start <= at && at < fn.end && !(fn.start === 0 && fn.end >= size)).sort((a, b) => a.end - a.start - (b.end - b.start))

/**
 * What to run for `changes`: [{ file (from the repo root), hunks: [{ line, count, removed }], before }].
 * Returns { all, designs: [...], everyDesign: [test files to run for all designs], files: [...], why }.
 */
export async function plan(changes) {
  const why = {}
  const hit = new Set()
  const everyDesign = new Set()
  const files = new Set(QUICK)
  let all = false
  const add = (ds, reason) => { for (const d of ds) hit.add(d); (why[reason] ??= []).push(...ds) }
  const everything = (reason) => { all = true; why[`everything: ${reason}`] = [] }
  const testsUsing = (file) => testFiles().filter((t) => imports(`test/${t}.test.mjs`).has(file))
  const useTests = (file) => {
    for (const t of testsUsing(file)) {
      if (designs.includes(t)) hit.add(t)
      else if (SUBSET.includes(t)) everyDesign.add(t)
      else files.add(t)
    }
    why[`${file}: the tests that use it`] = testsUsing(file)
  }
  const code = []
  for (const c of changes) {
    if (/^site\/(docs\/learn\.mdx|learn-terms\.mjs)$/.test(c.file)) { everyDesign.add('before-you-sew'); continue }
    if (!c.file.startsWith('designs/')) continue // the site build and QUICK cover the rest
    const f = c.file.slice('designs/'.length)
    const [top] = f.split('/')
    for (const [t, subjects] of Object.entries(SPECIAL)) if (subjects.some((s) => f.startsWith(s))) files.add(t)
    if (/\.(md|png|svg)$/.test(f) || /^(drape|garments|safety|out)\//.test(f) || /\/(construction|BRIEF)\.\w+$/.test(f)) continue
    if (f === 'labels.yaml' || f === 'before-you-sew.yaml') everyDesign.add('before-you-sew')
    else if (f === 'freesewing.yaml') continue
    else if (f === 'tools/variants.json') {
      // Only the designs whose sets of options changed
      const [was, now] = [JSON.parse(c.before || '{}'), JSON.parse(read(f))]
      add([...new Set([...Object.keys(was), ...Object.keys(now)])].filter((d) => isDesign(d) && JSON.stringify(was[d]) !== JSON.stringify(now[d])), 'its options in variants.json')
    } else if (isDesign(top)) add(family([top]), `${top} and the designs built on it`)
    else if (top === 'templates') add(family([f]), `designs built on ${f}`)
    else if (top === 'blocks') {
      const block = f.slice(7, -4)
      add(family(designs.filter((d) => new RegExp(`\\b(block: ${block}\\b|${block}\\.)`).test(spec(d)))), `designs on the ${block} block`)
    } else if (/^test\/.*\.test\.mjs$/.test(f)) {
      const t = f.slice(5, -9)
      if (designs.includes(t)) add([t], `${t}'s own test`)
      else if (SUBSET.includes(t)) everyDesign.add(t)
      else if (existsSync(join(root, f))) files.add(t)
    } else if (/^(test|tools)\/.*\.(mjs|json)$/.test(f) && f !== 'test/only.mjs') useTests(f)
    else if (/^lib\/.*\.mjs$/.test(f)) code.push({ ...c, f })
    else if (/^tools\/.*\.py$/.test(f)) continue
    else everything(f)
  }
  if (code.length && !all) {
    const live = code.filter(({ f }) => existsSync(join(root, f)))
    if (live.length < code.length) everything('a lib/ file was removed')
    const traced = all ? {} : await trace()
    for (const { f, hunks } of live) {
      if (all) break
      const now = readFileSync(join(root, f), 'utf8')
      const lines = now.split('\n')
      const starts = lines.reduce((a, l) => [...a, a.at(-1) + l.length + 1], [0])
      const users = new Set()
      let outside = false // a change to the file's own level: constants, tables, imports
      // Lines taken out leave none behind, so look at the ones on either side
      for (const h of hunks) for (let i = 0; i < (h.count || 2); i++) {
        const n = Math.min(Math.max(h.line + i, 1), lines.length) - 1
        const text = lines[n].trimEnd()
        if (/^\s*(\/\/.*|\/?\*.*)?$/.test(text) && !h.removed) continue
        // Either end of the line: `export function x() {` starts outside the function it opens
        const ends = [text.search(/\S|$/), Math.max(text.length - 1, 0)].map((at) => around(traced[f], starts[n] + at, now.length))
        const inside = ends.filter((e) => e.length)
        if (inside.flat().some((fn) => fn.load)) outside = true
        else if (inside.length) for (const e of inside) for (const d of e[0].designs) users.add(d)
        // Lines only added at the file's own level (an operation, an import) change no design that exists
        else if (h.removed) outside = true
      }
      const ran = new Set(traced[f].flatMap((fn) => [...fn.designs]))
      if (outside) {
        // Whoever runs this file, or runs one that imports it, may read what changed
        if (f === 'lib/spec.mjs') { everything('lib/spec.mjs, outside its functions'); break }
        const importers = libFiles.filter((x) => x !== f && x !== 'lib/spec.mjs' && imports(x).has(f))
        for (const x of importers) for (const fn of traced[x]) for (const d of fn.designs) ran.add(d)
        for (const d of ran) users.add(d)
      }
      if (users.size) add([...users], `designs that run what changed in ${f}`)
      // Not part of drafting, or also used by tests directly (exports, checks)
      if (!ran.size || /^lib\/(export\/|checks|before-you-sew)/.test(f)) useTests(f)
    }
  }
  for (const [t, [d]] of Object.entries({ 'chore-coat-pattern-map': ['chore-coat'] })) if (hit.has(d)) files.add(t)
  if (all) return { all, designs, everyDesign: SUBSET, files: testFiles().filter((t) => !designs.includes(t) && !SUBSET.includes(t)), why }
  return { all, designs: designs.filter((d) => hit.has(d)), everyDesign: [...everyDesign], files: [...files], why }
}

/** The changes since `base`, from git */
export function changesSince(base) {
  const git = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 28 })
  const from = git('merge-base', base, 'HEAD').trim()
  const names = [...new Set([...git('diff', '--name-only', '--no-renames', from).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')])].filter(Boolean)
  return names.map((file) => {
    const lib = /^designs\/lib\/.*\.mjs$/.test(file)
    const hunks = !lib ? [] : [...git('diff', '--unified=0', '--no-renames', from, '--', file).matchAll(/^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)]
      .map(([, removed = '1', line, count = '1']) => ({ line: Number(line), count: Number(count), removed: Number(removed) }))
    let before
    if (file.endsWith('variants.json')) try { before = git('show', `${from}:${file}`) } catch { /* new */ }
    return { file, hunks, before }
  })
}

/** Split a plan into `n` runs that share out the designs. Each: [{ designs, files }], one `node --test` apiece */
export function shards(p, n) {
  const path = (t) => `test/${t}.test.mjs`
  return Array.from({ length: n }, (_, i) => {
    const mine = p.designs.filter((_, k) => k % n === i)
    const rest = designs.filter((_, k) => k % n === i)
    const once = [...p.files.filter((t) => !SHARED.includes(t)).filter((_, k) => k % n === i), ...p.files.filter((t) => SHARED.includes(t))].map(path)
    const subset = p.all ? [] : SUBSET.filter((t) => !p.everyDesign.includes(t))
    const runs = []
    if (mine.length || once.length) runs.push({ designs: mine, part: `${i + 1}/${n}`, files: [...mine.filter((d) => existsSync(join(root, path(d)))).map(path), ...(mine.length ? (p.all ? SUBSET : subset).map(path) : []), ...once] })
    if (!p.all && p.everyDesign.length) runs.push({ designs: rest, files: p.everyDesign.map(path) })
    return runs.filter((r) => r.files.length)
  }).filter((r) => r.length)
}

function run(runs) {
  for (const r of runs) {
    const { status } = spawnSync(process.execPath, ['--test', ...r.files], { cwd: root, stdio: 'inherit', env: { ...process.env, TEST_DESIGNS: r.designs.join(' '), TEST_PART: r.part ?? '1/1' } })
    if (status !== 0) process.exitCode = 1
  }
}

const args = process.argv.slice(2)
if (process.argv[1] !== fileURLToPath(import.meta.url)) { /* imported */ } else if (args.includes('--share')) run(JSON.parse(process.env.SHARE))
else {
  const base = args.find((a) => !a.startsWith('--')) ?? 'origin/main'
  const p = args.includes('--all')
    ? { all: true, designs, everyDesign: SUBSET, files: testFiles().filter((t) => !designs.includes(t) && !SUBSET.includes(t)), why: { 'the full suite': [] } }
    : await plan(changesSince(base))
  console.log(`${p.all ? 'every' : p.designs.length} design${p.designs.length === 1 && !p.all ? '' : 's'} of ${designs.length}${p.everyDesign.length && !p.all ? `; for all designs: ${p.everyDesign.join(', ')}` : ''}`)
  for (const [k, v] of Object.entries(p.why)) console.log(`- ${k}${v.length ? `: ${[...new Set(v)].join(' ')}` : ''}`)
  // About a dozen designs to a machine, so that a wide change waits little longer than a small one
  const n = Math.min(12, Math.max(1, Math.ceil((p.everyDesign.length ? designs.length : p.designs.length) / 12), p.files.some((t) => SHARED.includes(t)) ? 4 : 1))
  const runs = shards(p, args.includes('--run') ? 1 : n)
  if (args.includes('--github')) appendFileSync(process.env.GITHUB_OUTPUT, `matrix=${JSON.stringify({ include: runs.map((r, i) => ({ shard: `${i + 1} of ${runs.length}`, runs: JSON.stringify(r) })) })}\n`)
  if (args.includes('--run')) run(runs.flat())
}
