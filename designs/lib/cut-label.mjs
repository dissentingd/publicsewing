// The cutting line on a printed piece ("Cut 2 mirrored from fabric") is FreeSewing's title macro's,
// written from the cut list as it stands when the title is drawn. An operation after that can change
// the cutting (a back vent brings a CB seam, a sleeve gets a lining), so once a piece is finished its
// line is written again from the final cut list. test/cut-labels.test.mjs checks every design's.

const NOTES = '__macro_title_title_notes' // the title macro's point for the line (its default id)
const words = (k) => `plugin-annotations:${k}`

/** The title macro's text for a cut list (as plugin-annotations' title.mjs builds it) */
export function cutText(materials) {
  const text = []
  for (const [material, cuts] of Object.entries(materials ?? {})) {
    for (const { cut, identical, onBias, onFold } of cuts) {
      text.push(words('cut'), cut)
      if (!identical && cut > 1) text.push(words('mirrored'))
      if (onFold) text.push(words(onBias ? 'onFoldAndBias' : 'onFold'))
      else if (onBias) text.push(words('onBias'))
      text.push(words('from'), material.includes(':') ? material : words(material), '\n')
    }
  }
  return text
}

/** The text on a drafted part's cutting line, or null for a part without a title */
export const cutLabel = (part) => (part.points[NOTES] ? [part.points[NOTES].attributes.list['data-text'] ?? []].flat(Infinity) : null)

function refresh(pattern) {
  const store = pattern.setStores[pattern.activeSet]
  const part = pattern.parts[pattern.activeSet][pattern.activePart]
  const point = part?.points[NOTES]
  const text = cutText(store.get(['cutlist', part?.name, 'materials'], {}))
  if (!point || !text.length || JSON.stringify(cutLabel(part)) === JSON.stringify(text)) return
  // A title drawn before any cut was set has the point but no text style: take its name line's place
  const name = part.points[NOTES.replace('notes', 'name')].attributes
  point.attributes
    .set('data-text', [text])
    .set('data-text-class', `text-md fill-current ${name.get('data-text-class').split(' ').at(-1)}`)
    .set('data-text-transform', name.get('data-text-transform'))
    .set('data-render-always', 1)
    .set('data-text-lineheight', 8)
}

export const cutLabelPlugin = { name: 'publicsewing-cut-label', version: '1.0.0', hooks: { postPartDraft: refresh } }
