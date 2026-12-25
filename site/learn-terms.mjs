// Links the sewing terms in a design's instructions to their entries on the Learn page
// (docs/learn.mdx), the first time each is used in a section. scripts/generate.mjs runs this over
// every "Before you sew" and Construction section, so briefs stay plain text and none is missed.
// designs/test/learn-links.test.mjs checks it.

/** An entry's anchor, as src/components/Term.jsx makes it */
export const termSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const termNames = (learn) => [...learn.matchAll(/<Term name="([^"]+)"/g)].map((m) => m[1])

// Entries whose name is an everyday word in instructions: linked only by hand, or by a phrase below
const byPhraseOnly = new Set(['iron', 'pins', 'thread', 'block', 'drafting', 'rise', 'quarter', 'set in', 'jet', 'fly shield', 'casing', 'bag out', 'collar stand and fall', 'inseam and outseam', 'right and wrong side', 'centre front and back', 'machine needle', 'ease'])

// How instructions word a term, where that isn't the entry's name (or its plural)
export const phrases = {
  'pocket-bag': '(?:pocket )?bags|pocket bag|(?<=\\b(?:and|the|a|its|each) )bag(?! out| to the coat)',
  'pocket-mouth': '(?:pocket )?mouths?',
  jet: 'jets?|jetted',
  fly: 'fl(?:y|ies)',
  'fly-shield': 'fly shield|(?<=facing and )shield',
  casing: 'casings?',
  'collar-stand-and-fall': 'collar stand|collar fall|stand pieces|(?<=make the )fall|(?<=attach the )stand',
  'under-collar': 'under ?collar',
  underlap: 'underlaps?|overlaps?',
  'inseam-and-outseam': 'inseams?|outseams?',
  'princess-seam': 'princess(?: seams?| panels?)?',
  'raglan-sleeve': 'raglan(?: sleeves?| seams?)?',
  'ease-pleat': 'ease (?:pleat|fold)',
  quarter: '(?:matching|into|in) quarters|quarter to quarter|quarter(?= (?:the|each|both|every))',
  'set-in': '[Ss]et (?:the |each |in the )?(?:\\w+ )?sleeves?|set them into the armholes?',
  'bag-out': 'bag (?:it )?out|bag to the coat',
  wadding: 'wadding|batting',
  ease: 'eas(?:e|ing|ed)',
  'right-and-wrong-side': 'wrong side|right side out',
  'right-sides-together': 'right sides (?:together|in|facing)',
  'centre-front-and-back': 'centre[- ](?:front|back)|CF|CB',
  'machine-needle': 'needles?',
  interfacing: 'interfac(?:e|ed|ing)',
  'seam-allowance': '(?:seam )?allowances?',
  'seam-finish': 'raw (?:edges?|allowances?)|seam finish(?:es)?',
  'flat-felled-seam': 'flat-fell(?:ed)?(?: seams?)?|fell(?:ed)?',
  'bias-tape': 'bias (?:tape|binding|strips?)|binding|bind',
  'twill-tape': 'twill tape|stay[- ]tape',
  topstitch: '(?:top|edge)stitch(?:ed|ing)?',
  understitch: 'understitch(?:ed|ing)?',
  staystitch: 'staystitch(?:ed|ing)?',
  baste: 'bast(?:e|ed|ing)',
  gather: 'gather(?:s|ed|ing)?',
  pleat: 'pleat(?:s|ed)?',
  clip: 'clip(?:ped|ping)?',
  hem: 'hem(?:s|med|ming)?',
  'sleeve-cap': '(?:sleeve )?caps?|crown(?= to the shoulder)',
  'tailor-s-chalk': "(?:tailor's )?chalk",
  serger: 'serger?s?|overlock(?:er|ed)?',
}

/** `md` with each term's first use linked; `names` are the Learn page's entries */
export function linkTerms(md, names) {
  const patterns = names
    .filter((n) => phrases[termSlug(n)] || !byPhraseOnly.has(n.toLowerCase()))
    .map((n) => [termSlug(n), phrases[termSlug(n)] ?? `${n}(?:e?s)?`])
  const done = new Set([...md.matchAll(/\/learn#([a-z0-9-]+)/g)].map((m) => m[1]))
  // Left alone: headings, links, code, tags, the bold codes and piece numbers
  const fixed = /(^#.*$|\[[^\]]*\]\([^)]*\)|`[^`]*`|<[^>]+>|\*\*[A-Z0-9]{1,3}\*\*)/m
  return md.split(new RegExp(fixed, 'gm')).map((text, i) => {
    if (i % 2) return text
    // Every term's first match in this run; where two overlap the longer wins and the other moves on
    const found = []
    for (const [slug, p] of patterns) {
      if (done.has(slug)) continue
      const all = [...text.matchAll(new RegExp(`(?<![\\w-])(?:${p})(?![\\w-])`, /CF/.test(p) ? 'g' : 'gi'))]
      if (all.length) found.push({ slug, all })
    }
    found.sort((a, b) => b.all[0][0].length - a.all[0][0].length)
    const taken = []
    for (const { slug, all } of found) {
      const m = all.find((x) => !taken.some((t) => x.index < t.at + t.word.length && t.at < x.index + x[0].length))
      if (m) taken.push({ slug, at: m.index, word: m[0] })
    }
    let out = text
    for (const { slug, at, word } of taken.sort((a, b) => b.at - a.at)) {
      out = `${out.slice(0, at)}[${word}](/learn#${slug})${out.slice(at + word.length)}`
      done.add(slug)
    }
    return out
  }).join('')
}
