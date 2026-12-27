// "Before you sew": what to buy, prepare, cut and mark, for every design. The advice is in
// before-you-sew.yaml as a tree of garment families, so a change to a family reaches every design
// below it; a design adds or replaces only what's particular to it. What to cut on the fold, what to
// interface or line and how many buttons come from the drafted pattern, so they can't go out of date.
import { mapFor } from './pattern-map.mjs'

const STEPS = ['cloth', 'gather', 'wash', 'trial', 'print', 'cut', 'interfacing', 'mark', 'scrap']
const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
const word = (n) => NUMBERS[n] ?? String(n)
const list = (items) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items[0] ?? '')

/** A design's advice: its family's, and its family's family's, with its own on top. `key+` adds to
 *  what it inherits; `key` replaces it */
export function adviceFor(data, id) {
  const own = data.designs[id]
  if (!own) throw new Error(`before-you-sew.yaml has no design ${id}`)
  const chain = [own]
  for (let f = own.family; f; f = data.families[f].from) {
    if (!data.families[f]) throw new Error(`before-you-sew.yaml: ${id}: no family ${f}`)
    if (chain.includes(data.families[f])) throw new Error(`before-you-sew.yaml: family ${f} descends from itself`)
    chain.unshift(data.families[f])
  }
  const out = {}
  for (const level of chain) {
    for (const [k, v] of Object.entries(level)) {
      if (k === 'from' || k === 'family') continue
      if (!k.endsWith('+')) out[k] = v
      else if (Array.isArray(v)) out[k.slice(0, -1)] = [...(out[k.slice(0, -1)] ?? []), ...v]
      else out[k.slice(0, -1)] = [out[k.slice(0, -1)], v].filter(Boolean).join(' ')
    }
  }
  return out
}

/** What the pattern itself says: its visible pieces, their numbers, cuts and buttons */
export function patternFacts(Design, pattern, partLabels) {
  const store = pattern.setStores[0]
  const numbers = mapFor(Design)?.numbers ?? {}
  const pieces = []
  let buttons = 0
  for (const [part, p] of Object.entries(pattern.parts[0])) {
    const cuts = Object.entries(store.cutlist?.[part]?.materials ?? {}).flatMap(([from, l]) => l.map((c) => ({ from, ...c })))
    if (p.hidden || !cuts.length) continue
    const key = part.split('.').at(-1)
    const name = NAMES[key] ?? (partLabels[key] ?? words(key)).replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()).replace(/ pocket piece$/, ' pocket')
    pieces.push({ key, name, nr: numbers[part] ?? store.get(['partNumbers', part]), cuts })
    // The closing edge's buttons, both rows of a double-breasted front; a placket marks its holes
    const marks = (def) => Object.values(p.snippets).filter((s) => def.test(s.def)).length
    if (/^(front|frontCentre|frontYoke|frontMiddle|frontLower|frontBody|frontBand|frontBodice|backBody|backYoke|backBodice|body)$/.test(key)) buttons += marks(/^button$/)
    if (key === 'placket' || key === 'skirtFront') buttons += marks(/^buttonhole$/)
  }
  pieces.sort((a, b) => a.nr - b.nr)
  // A collar in two parts: the piece called just "collar" is its stand
  if (pieces.some((p) => p.key === 'collarFall')) for (const p of pieces) if (p.key === 'collar') p.name = 'collar stand'
  return { pieces, buttons }
}

const words = (key) => key.replace(/[A-Z]/g, (c) => ` ${c.toLowerCase()}`).replace(/(?<=[a-z])\d/, ' $&')
const NAMES = { collarFall: 'collar fall', partI: 'Part I', partII: 'Part II' }
const cite = (p) => `${p.name} **${p.nr}**`
const RIB = /rib/
const main = (p) => p.cuts.find((c) => !/lining|interfacing/.test(c.from)) ?? p.cuts[0]

/** Whether the garment itself is lined, not just its pockets and flaps */
const lined = (pieces) => pieces.some((p) => p.cuts.some((c) => c.from === 'lining') && !/bag|flap|pocket/i.test(p.key))

function cutting({ pieces }) {
  const cloth = pieces.filter((p) => !/elastic/.test(main(p).from))
  const out = []
  const fold = cloth.filter((p) => main(p).onFold)
  const single = cloth.filter((p) => !main(p).onFold && main(p).cut === 1)
  const pairs = cloth.filter((p) => !main(p).onFold && main(p).cut > 1)
  if (fold.length) out.push(`Place the ${list(fold.map(cite))} on the fold.`)
  if (single.length) out.push(`Cut the ${list(single.map(cite))} once${single.length > 1 ? ' each' : ''}.`)
  if (pairs.length) out.push(`${fold.length || single.length ? 'Cut the rest' : 'Cut the pieces'} in mirrored pairs${cloth.some((p) => main(p).cut > 2) ? '; the labels say where you need more than two' : ''}.`)
  const rib = pieces.filter((p) => RIB.test(main(p).from))
  if (rib.length) out.push(`The ${list(rib.map(cite))} ${rib.length > 1 ? 'come' : 'comes'} from the rib knit.`)
  const both = pieces.filter((p) => p.cuts.some((c) => c.from === 'lining') && main(p).from !== 'lining')
  const only = pieces.filter((p) => main(p).from === 'lining')
  if (both.length) out.push(`Cut the ${list(both.map(cite))} again in lining.`)
  if (only.length) {
    const bags = only.filter((p) => /bag/i.test(p.key))
    const rest = only.filter((p) => !/bag/i.test(p.key))
    out.push(`The ${list([...rest.map(cite), ...(bags.length > 2 ? ['pocket bags'] : bags.map(cite))])} ${only.length > 1 ? 'are' : 'is'} cut from ${!lined(pieces) ? 'the thin pocket cotton' : 'lining only'}.`)
  }
  const elastic = pieces.filter((p) => /elastic/.test(main(p).from))
  if (elastic.length) out.push(`Cut the ${list(elastic.map(cite))} from elastic, to the length of ${elastic.length > 1 ? 'each' : 'the'} piece.`)
  return out.join(' ')
}

function interfacing({ pieces }, extra = []) {
  const labelled = pieces.filter((p) => p.cuts.some((c) => c.from === 'interfacing'))
  const more = pieces.filter((p) => extra.includes(p.key) && !labelled.includes(p))
  const out = []
  // One layer of a piece that has two: a collar's
  const one = (p) => p.cuts.find((c) => c.from === 'interfacing').cut < main(p).cut
  if (labelled.length) out.push(`The labels ask for it on ${list(labelled.map((p) => `${one(p) ? 'one layer of ' : ''}the ${cite(p)}`))}.`)
  if (more.length) out.push(`${labelled.length ? "We'd also put it on" : 'Put it on'} the ${list(more.map(cite))}: cut it from the same ${more.length > 1 ? 'pieces' : 'piece'}.`)
  return out.join(' ')
}

/** The section's steps, as Markdown. `buttonOption`: whether the button count is an option */
export function beforeYouSew(advice, facts, { buttonOption } = {}) {
  const stiff = interfacing(facts, advice.interface)
  // What the lining material is for: a lined garment, pocket bags alone, or just the flaps
  const fromLining = facts.pieces.filter((p) => p.cuts.some((c) => c.from === 'lining'))
  const bags = fromLining.some((p) => /bag|lining/i.test(p.key))
  const lining = lined(facts.pieces) ? [advice.lining] : [bags && advice.pocketing, fromLining.some((p) => /flap/i.test(p.key)) && advice.flaplining]
  const fill = (s) => s.replace(/\{(\w+)\}/g, (_, k) => {
    if (k === 'buttons') {
      if (!facts.buttons) throw new Error('{buttons}, but the pattern marks none')
      return `${word(facts.buttons)} button${facts.buttons > 1 ? 's' : ''}`
    }
    if (advice[k] === undefined) throw new Error(`nothing to fill {${k}}`)
    return fill(String(advice[k]))
  })
  const supplies = [
    stiff && advice.stiffener, ...(fromLining.length ? lining : []), facts.pieces.some((p) => RIB.test(main(p).from)) && advice.rib,
    advice.thread, advice.needle, ...(advice.closures ?? []), ...(advice.tools ?? []),
  ].filter(Boolean).map(fill)
  const text = {
    cloth: `**Pick the cloth.** ${advice.cloth}`,
    gather: [`**Buy the rest.** ${list(supplies).replace(/^./, (c) => c.toUpperCase())}.`, advice.gather, buttonOption && (advice.closures ?? []).join().includes('{buttons}') && 'If you change the button count, buy that many.'].filter(Boolean).join(' '),
    wash: advice.wash,
    trial: advice.trial,
    print: advice.print,
    cut: ['**Lay out and cut.**', advice.cut, cutting(facts), 'The pattern already includes the seam and hem allowances.'].filter(Boolean).join(' '),
    interfacing: stiff && ['**Cut the interfacing.**', stiff, advice.interfacing].filter(Boolean).join(' '),
    mark: advice.mark && `**Mark the cloth.** ${advice.mark}`,
    scrap: advice.scrap && `**Try a scrap.** ${advice.scrap}`,
  }
  const steps = STEPS.filter((k) => text[k]).map((k, i) => `${i + 1}. ${fill(text[k]).replace(/\s+/g, ' ').trim()}`)
  return `Our own advice for this ${fill(advice.noun)} at its default options. If you change the options, go by the labels on your own pattern.\n\n${steps.join('\n')}\n`
}
