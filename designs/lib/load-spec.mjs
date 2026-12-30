// Read a spec (YAML) from disk and build its design. Node only; lib/spec.mjs has no file access,
// so the site can build designs from specs resolved at build time.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { parse } from 'yaml'
import { designFromSpec } from './spec.mjs'

/** A spec less the options, pieces and pattern-map codes named; each must be there */
function without(spec, { options = [], pieces = [], codes = [] } = {}) {
  const less = (all, names, what) => {
    for (const k of names) if (!(k in (all ?? {}))) throw new Error(`without: the parent has no ${what} ${k}`)
    return Object.fromEntries(Object.entries(all ?? {}).filter(([k]) => !names.includes(k)))
  }
  if (!options.length && !pieces.length && !codes.length) return spec
  const map = spec.patternMap
  return {
    ...spec,
    options: less(spec.options, options, 'option'),
    pieces: less(spec.pieces, pieces, 'piece'),
    ...(map ? { patternMap: { ...map, pieces: less(map.pieces, pieces.filter((k) => k in map.pieces), 'piece'), codes: less(map.codes, codes, 'code') } } : {}),
  }
}

/**
 * Read a spec file (path or file URL). `extends: <file>` starts from another spec: its pieces
 * (keeping their names, unless the parent is a template with no `about`), block and options,
 * with this spec's about, option changes (merged into the parent's, e.g.
 * `buttons: { count: 5 }`), and pieces added or replaced by key. Its `variants` are its own: a
 * parent's describe changes from the parent's defaults. `without: { options, pieces, codes }` lists what the parent
 * has that this design doesn't take (pieces also leave the pattern map).
 */
export function readSpec(file) {
  const url = file instanceof URL ? file : pathToFileURL(file)
  const spec = parse(readFileSync(url, 'utf8'))
  if (!spec.extends) return spec
  const parent = without(readSpec(new URL(spec.extends, url)), spec.without)
  const options = { ...parent.options }
  for (const [k, o] of Object.entries(spec.options ?? {})) options[k] = { ...options[k], ...o }
  const pieces = {}
  // A parent with no `about` is a template: its pieces take this spec's name
  for (const [k, p] of Object.entries(parent.pieces)) pieces[k] = parent.about ? { prefix: parent.about.id, ...p } : p
  // A pattern map is inherited whole unless this spec gives its own; `merge: true` adds this spec's
  // pieces, stitches and codes to the parent's instead (a code of the same name replaces it)
  let patternMap = spec.patternMap ?? parent.patternMap
  if (spec.patternMap?.merge && parent.patternMap) {
    const { merge, ...own } = spec.patternMap
    patternMap = Object.fromEntries(['pieces', 'stitches', 'codes'].map((k) => [k, { ...parent.patternMap[k], ...own[k] }]))
  }
  // `addOps` alone on a piece: the parent's piece, with these operations run after its own
  const own = {}
  for (const [k, p] of Object.entries(spec.pieces ?? {})) {
    if (!p?.addOps) own[k] = p
    else if (!pieces[k]?.ops) throw new Error(`${k}: addOps needs a parent piece with ops`)
    else own[k] = { ...pieces[k], ops: [...pieces[k].ops, ...p.addOps], options: pieces[k].options === 'all' ? 'all' : [...(pieces[k].options ?? []), ...(p.options ?? [])] }
  }
  return { ...parent, about: spec.about ?? parent.about, options, pieces: { ...pieces, ...own }, variants: spec.variants, patternMap }
}

/** Read a spec file and build its design */
export const loadSpec = (file) => designFromSpec(readSpec(file))
