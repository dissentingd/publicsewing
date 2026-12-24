// Every export format for one drafted pattern, shared by tools/export.mjs and the site's
// download panel. Runs in Node and the browser.
import { adaptedCredit } from '../coat.mjs'
import { pieces } from './pieces.mjs'
import { toDxf } from './dxf.mjs'
import { toSeamly } from './seamly.mjs'
import { toSmis } from './smis.mjs'
import { toLayeredSvg } from './svg.mjs'
import { toProjectorPdf, toTiledPdf } from './pdf.mjs'
import { mapData } from '../pattern-map.mjs'

export { fromSmis } from './smis.mjs'

/** Credit lines for the files, from a design's `about.source` (CC BY sources must be credited in them) */
export function credits(source) {
  const lines = source ? [`SOURCE: ${source}`] : []
  const credit = adaptedCredit(source)
  if (credit.length) lines.push(`CREDIT: ${credit.join(' ')}`)
  return lines
}

/**
 * @param Design a design constructor
 * @param settings pattern settings (measurements, options, sa); sa defaults to 10 mm (0: none)
 * @param meta { name: design id, size: label for the measurements, source: about.source }
 * @returns { dxf, sm2d, smis, svg, pdf, darkPdf } file texts (the PDFs one byte per character:
 *          write them as 'latin1')
 */
export function exportFiles(Design, settings, { name, size = 'own measurements', source } = {}) {
  const sa = settings.sa ?? 10
  const pattern = new Design({ ...settings, sa, complete: true }).draft()
  const notes = credits(source)
  const ps = pieces(pattern)
  const map = mapData(Design, pattern)
  return {
    dxf: toDxf(ps, { style: name, size, notes }),
    sm2d: toSeamly(pattern, { name, size, notes, sa }),
    smis: toSmis(settings.measurements ?? {}, { notes: `PublicSewing, ${size}` }),
    svg: toLayeredSvg(ps, { title: name, size, notes, sa, map }),
    pdf: toProjectorPdf(ps, { title: name, size, notes, sa, map }),
    darkPdf: toProjectorPdf(ps, { title: name, size, notes, sa, map, dark: true }),
  }
}

/**
 * The pattern on home-printer sheets, drafted only when it's asked for. Arguments as exportFiles, plus
 * @param meta.paper 'a4' or 'letter'
 * @returns the PDF (one byte per character: write it as 'latin1')
 */
export function exportTiled(Design, settings, { name, size = 'own measurements', source, paper = 'a4' } = {}) {
  const sa = settings.sa ?? 10
  const pattern = new Design({ ...settings, sa, complete: true }).draft()
  return toTiledPdf(pieces(pattern), { title: name, size, notes: credits(source), sa, map: mapData(Design, pattern), paper })
}
