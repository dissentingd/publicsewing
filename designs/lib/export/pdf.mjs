// Pieces -> PDF at 1:1, two ways: a projector PDF, one untiled page (project it onto the cutting
// table and calibrate with the 10 cm square), heavy lines, large labels, `dark: true` for light
// lines on black, which many projector users prefer; and a tiled PDF for a home printer (A4 or
// Letter), with a page to read first. A tiny PDF writer, no dependencies; runs in Node and the
// browser.
import { shelves, notchTick } from './layout.mjs'
import { keyLayout } from '../pattern-map.mjs'

const PT = 72 / 25.4 // points per mm
const n = (v) => (Math.round(v * 100) / 100).toString()
// The standard Helvetica's WinAnsi text: ASCII only, other characters as '?'
const txt = (s) => String(s).replace(/[^\x20-\x7e]/g, '?').replace(/([\\()])/g, '\\$1')

/**
 * Drawing in mm, y down, as PDF operators for a sheet `Hmm` high at `k` units per mm. `seen` keeps
 * what was drawn where, in mm: runs of points, so the tiled PDF can leave out sheets with nothing on them.
 */
function pen(k, Hmm, fg) {
  const X = (x) => n(x * k)
  const Y = (y) => n((Hmm - y) * k) // PDF's y runs up
  const ops = []
  const seen = []
  const path = (list, close) => {
    ops.push(list.map(([x, y], i) => `${X(x)} ${Y(y)} ${i ? 'l' : 'm'}`).join(' ') + (close ? ' h S' : ' S'))
    seen.push(close ? [...list, list[0]] : list)
  }
  const text = (x, y, s, mm) => {
    ops.push(`BT /F1 ${n(mm * k)} Tf ${X(x)} ${Y(y)} Td (${txt(s)}) Tj ET`)
    const w = String(s).length * mm * 0.6
    seen.push([[x, y], [x + w, y]], [[x, y - mm * 0.75], [x + w, y - mm * 0.75]])
  }
  const lw = (mm) => ops.push(`${n(mm * k)} w`)
  const dash = (on, off) => ops.push(on ? `[${n(on * k)} ${n(off * k)}] 0 d` : '[] 0 d')
  return { ops, seen, X, Y, path, text, lw, dash, fg }
}

/** The placed pieces: cut and seam lines, marks, grain, fold, names and any map codes */
function drawPieces({ ops, X, Y, path, text, lw, dash, fg }, placed, { sa, map, dark }) {
  for (const { piece: p, dx, dy, box } of placed) {
    const mv = (list) => list.map(([x, y]) => [x + dx, y + dy])
    lw(1.2)
    dash()
    path(mv(p.cut ?? p.seam), true)
    if (p.cut) {
      lw(0.6)
      dash(4, 3)
      path(mv(p.seam), true)
    }
    lw(0.6)
    dash()
    for (const l of p.internal) path(mv(l), false)
    lw(1)
    for (const t of p.notches) path(mv(notchTick(t, 2 * sa + 8)), false)
    for (const d of p.drills) path(mv([[d.x - 3, d.y], [d.x + 3, d.y], [d.x, d.y], [d.x, d.y - 3], [d.x, d.y + 3]]), false)
    if (p.grain) {
      const [a, b] = mv(p.grain)
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0])
      const head = (q, s) => [[q[0] - s * 8 * Math.cos(ang - 0.4), q[1] - s * 8 * Math.sin(ang - 0.4)], q, [q[0] - s * 8 * Math.cos(ang + 0.4), q[1] - s * 8 * Math.sin(ang + 0.4)]]
      path([a, b], false)
      path(head(b, 1), false)
      path(head(a, -1), false)
    }
    if (p.fold) {
      dash(10, 4)
      path(mv(p.fold), false)
      dash()
    }
    const cx = box.x + dx + 10
    const cy = box.y + dy + box.h / 2
    text(cx + 10, cy, map?.numbers[p.id] ? `${map.numbers[p.id]} ${p.name}` : p.name, 12)
    p.cutLines.forEach((line, i) => text(cx + 10, cy + 10 + i * 9, line, 7))
    for (const mark of map?.marks ?? []) if (mark.part === p.id) {
      const x = mark.x + dx
      const y = mark.y + dy
      // Knock out the geometry behind the code in both light and dark projector modes.
      const bg = dark ? '0 0 0' : '1 1 1'
      ops.push(`${bg} rg ${X(x - 6)} ${Y(y + 4)} ${X(14)} ${X(10)} re f ${fg} rg`)
      text(x - 3, y + 2, mark.code, 7)
    }
  }
}

/** The objects (1 the catalog, `info` the document information) as a PDF file */
function pdfFile(objs, info) {
  let out = '%PDF-1.6\n%\xe2\xe3\xcf\xd3\n'
  const offsets = []
  objs.forEach((o, i) => {
    offsets.push(out.length)
    out += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = out.length
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return out
}

/**
 * @param pieces from pieces()
 * @param opts { title, size, notes: credit lines, sa: mm, dark: light lines on black }
 * @returns the PDF as a string of single-byte characters (write it as 'latin1')
 */
export function toProjectorPdf(pieces, { title = 'pattern', size = '', notes = [], sa = 10, dark = false, map = null } = {}) {
  const { placed, width, height } = shelves(pieces, { gap: 40, margin: 30 })
  const square = 100
  const layout = map && keyLayout(map, { left: 30, right: width / 2, top: height + square + 35, base: height + square + 40, entries: height + square + 52, line: 13, gap: 7, stitchLine: 13, pad: 70 })
  const Hmm = height + square + 40 + (layout ? layout.height : 0)
  // Pages are limited to 14400 units a side; past that, a UserUnit scales the units up
  const unit = Math.max(1, Math.ceil((Math.max(width, Hmm) * PT) / 14400))
  const k = PT / unit
  const p = pen(k, Hmm, dark ? '1 1 1' : '0 0 0')
  const { ops, X, path, text, lw, dash, fg } = p
  if (dark) ops.push(`0 0 0 rg 0 0 ${X(width)} ${n(Hmm * k)} re f`)
  ops.push(`${fg} RG ${fg} rg 1 J 1 j`)
  drawPieces(p, placed, { sa, map, dark })
  // The test square
  const ty = height + 10
  lw(1)
  dash()
  path([[30, ty], [30 + square, ty], [30 + square, ty + square], [30, ty + square]], true)
  text(55, ty + 55, '10 cm', 10)
  ;[`${title}, ${size}`, 'PublicSewing (publicsewing.org). Project or print at 100%: the square measures 10 cm.', ...notes].forEach((s, i) => text(square + 50, ty + 12 + i * 9, s, 6))
  if (map) {
    text(layout.heading.x, layout.heading.y, layout.heading.text, 9)
    layout.lines.forEach((l) => text(l.x, l.y, l.text, 7))
  }

  const content = ops.join('\n')
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${X(width)} ${n(Hmm * k)}]${unit > 1 ? ` /UserUnit ${unit}` : ''} /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    `<< /Title (${txt(`${title}, ${size}`)}) /Producer (PublicSewing) >>`,
  ]
  return pdfFile(objs, 6)
}

/** Paper for the tiled PDF, in mm */
export const papers = { a4: { name: 'A4', w: 210, h: 297 }, letter: { name: 'Letter', w: 215.9, h: 279.4 } }
const EDGE = 12 // mm of paper left round each sheet's frame: home printers can't reach the edge

/** Does a straight run from a to b touch the box? (Liang-Barsky) */
function touches([ax, ay], [bx, by], { x, y, w, h }) {
  let [t0, t1] = [0, 1]
  for (const [d, lo, hi] of [[bx - ax, x - ax, x + w - ax], [by - ay, y - ay, y + h - ay]]) {
    if (Math.abs(d) < 1e-9) {
      if (lo > 0 || hi < 0) return false
      continue
    }
    t0 = Math.max(t0, Math.min(lo / d, hi / d))
    t1 = Math.min(t1, Math.max(lo / d, hi / d))
  }
  return t0 <= t1
}

const inside = (pts, [x, y]) => {
  let odd = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [[ax, ay], [bx, by]] = [pts[i], pts[j]]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd
  }
  return odd
}

/** The sheets a layout needs: those with something drawn on them or inside a piece, row by row */
function sheetsFor(seen, outlines, tw, th, cols, rows) {
  const out = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const box = { x: c * tw, y: r * th, w: tw, h: th }
      const drawn = seen.some((run) => run.some((q, i) => i && touches(run[i - 1], q, box)))
      if (drawn || outlines.some((o) => inside(o, [box.x + tw / 2, box.y + th / 2]))) out.push({ c, r })
    }
  return out
}

/** Words into lines of at most `max` characters */
const wrap = (s, max) => {
  const lines = ['']
  for (const word of String(s).split(' ')) {
    if (lines.at(-1) && lines.at(-1).length + word.length + 1 > max) lines.push('   ')
    lines[lines.length - 1] += (lines.at(-1).trim() ? ' ' : '') + word
  }
  return lines
}

/**
 * The pattern at 1:1 over sheets of home-printer paper. First a page to read: the test square, how
 * to join the sheets and a plan of them, then any seam and stitch key. Each sheet has a frame: cut
 * along its left and top sides and lay it on its neighbours' frames, where half diamonds meet.
 *
 * @param pieces from pieces()
 * @param opts { title, size, notes: credit lines, sa: mm, map, paper: 'a4' or 'letter' }
 * @returns the PDF as a string of single-byte characters (write it as 'latin1')
 */
export function toTiledPdf(pieces, { title = 'pattern', size = '', notes = [], sa = 10, map = null, paper = 'a4' } = {}) {
  const page = papers[paper]
  if (!page) throw new Error(`no paper "${paper}"`)
  const [tw, th] = [page.w - 2 * EDGE, page.h - 2 * EDGE]

  // The narrowest to the widest table: keep the layout that takes the fewest sheets
  // Marks can reach past a piece's outline (a notch's tick, a fold line, a facing's style line): leave room for them
  const extent = (q) => [...(q.cut ?? q.seam), ...q.seam, labelEnd(q), ...q.internal.flat(), ...q.notches.flatMap((t) => notchTick(t, 2 * sa + 8)), ...q.drills.map((d) => [d.x, d.y]), ...(q.grain ?? []), ...(q.fold ?? []), ...(map?.marks ?? []).filter((m) => m.part === q.id).flatMap((m) => [[m.x - 6, m.y - 6], [m.x + 8, m.y + 6]])]
  const tall = [...pieces].sort((a, b) => height(b) - height(a))
  let best
  for (let across = 2; across <= 8; across++) {
    const { placed, width, height: H } = shelves(tall, { width: across * tw, gap: 12, margin: 6, extent })
    const [cols, rows] = [Math.ceil(width / tw), Math.ceil(H / th)]
    const p = pen(PT, rows * th, '0 0 0')
    p.ops.push('0 0 0 RG 0 0 0 rg 1 J 1 j')
    drawPieces(p, placed, { sa, map, dark: false })
    const outlines = placed.map(({ piece, dx, dy }) => (piece.cut ?? piece.seam).map(([x, y]) => [x + dx, y + dy]))
    const sheets = sheetsFor(p.seen, outlines, tw, th, cols, rows)
    if (!best || sheets.length < best.sheets.length) best = { p, outlines, cols, rows, sheets }
  }
  const { p: drawing, outlines, cols, rows, sheets } = best
  const nameOf = ({ c, r }) => `${String.fromCharCode(65 + (r % 26)).repeat(1 + Math.floor(r / 26))}${c + 1}`

  // The page to read first, and as many more as the key needs
  const front = []
  let q
  const startPage = () => {
    q = pen(PT, page.h, '0 0 0')
    q.ops.push('0 0 0 RG 0 0 0 rg 1 J 1 j')
    front.push(q)
  }
  startPage()
  const L = 15
  q.text(L, 22, `${title}, ${size}`, 7)
  q.text(L, 29, `PublicSewing (publicsewing.org). ${page.name}, ${sheets.length} pattern sheets, ${n(sa)} mm seam allowance.`, 3.6)
  q.lw(0.5)
  q.path([[L, 37], [L + 100, 37], [L + 100, 137], [L, 137]], true)
  q.text(L + 36, 85, '10 cm', 9)
  const R = L + 106
  ;['1. Print this page at 100% (actual size),', '   with "fit to page" off.', '2. Measure the square. Each side should', '   be exactly 10 cm (3 15/16 in). If not,', '   fix the print scale and try again.', '3. Print the other sheets.', '4. On each sheet, cut along the left and', '   top sides of the frame.', '5. Lay it on the sheet to its left and the', '   one above, so that the cut edges meet', '   their frames and the diamonds are whole.', '6. Tape the sheets, then cut out the pieces.', '', 'Solid outline: cut here.', 'Dashed line inside it: sew here.']
    .forEach((s, i) => q.text(R, 41 + i * 6, s, 3.6))
  // The plan: every sheet by name, with the pieces across them
  const credit = notes.flatMap((s) => wrap(s, 110))
  const room = { w: page.w - 2 * L, h: page.h - 158 - EDGE - credit.length * 5 }
  const f = Math.min(room.w / (cols * tw), room.h / (rows * th))
  q.text(L, 147, 'How the sheets go together (a sheet that is not shown has nothing on it)', 3.6)
  q.lw(0.35)
  for (const o of outlines) q.path(o.map(([x, y]) => [L + x * f, 152 + y * f]), true)
  q.lw(0.15)
  for (const s of sheets) {
    const [x, y] = [L + s.c * tw * f, 152 + s.r * th * f]
    q.path([[x, y], [x + tw * f, y], [x + tw * f, y + th * f], [x, y + th * f]], true)
    q.text(x + 1.2, y + 4, nameOf(s), Math.min(3.6, tw * f * 0.3))
  }
  credit.forEach((s, i) => q.text(L, page.h - EDGE - (credit.length - 1 - i) * 5, s, 3))
  if (map) {
    startPage()
    let y = 22
    q.text(L, y, 'Seam and stitch key', 6)
    y += 9
    for (const entry of [...map.legend, null, ...map.stitchLegend])
      for (const line of entry === null ? [''] : wrap(entry, 95)) {
        if (y > page.h - EDGE - 4) {
          startPage()
          y = 22
        }
        q.text(L, y, line, 3.6)
        y += 5.6
      }
  }

  // The drawing is one form, shown through each sheet's frame
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']
  const add = (o) => objs.push(o) // its object number
  const stream = (dict, content) => `<< ${dict}/Length ${content.length} >>\nstream\n${content}\nendstream`
  const form = add(stream(`/Type /XObject /Subtype /Form /BBox [0 0 ${n(cols * tw * PT)} ${n(rows * th * PT)}] /Resources << /Font << /F1 3 0 R >> >> `, drawing.ops.join('\n')))
  const kids = []
  const addPage = (content) => {
    const body = add(stream('', content))
    kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(page.w * PT)} ${n(page.h * PT)}] /Contents ${body} 0 R /Resources << /Font << /F1 3 0 R >> /XObject << /S ${form} 0 R >> >> >>`))
  }
  for (const g of front) addPage(g.ops.join('\n'))
  const has = new Set(sheets.map(nameOf))
  for (const s of sheets) {
    const g = pen(PT, page.h, '0 0 0')
    const [x0, y0, x1, y1] = [EDGE, EDGE, EDGE + tw, EDGE + th]
    g.ops.push(
      `q ${n(x0 * PT)} ${n(EDGE * PT)} ${n(tw * PT)} ${n(th * PT)} re W n`,
      `1 0 0 1 ${n((EDGE - s.c * tw) * PT)} ${n((EDGE - (rows - 1 - s.r) * th) * PT)} cm /S Do Q`,
      '0.5 0.5 0.5 RG 0.35 0.35 0.35 rg'
    )
    g.lw(0.2)
    g.path([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true)
    // Half a diamond where a neighbouring sheet's other half will meet it
    const [mx, my, d] = [(x0 + x1) / 2, (y0 + y1) / 2, 4]
    if (has.has(nameOf({ c: s.c - 1, r: s.r })) && s.c) g.path([[x0, my - d], [x0 + d, my], [x0, my + d]], false)
    if (has.has(nameOf({ c: s.c + 1, r: s.r }))) g.path([[x1, my - d], [x1 - d, my], [x1, my + d]], false)
    if (s.r && has.has(nameOf({ c: s.c, r: s.r - 1 }))) g.path([[mx - d, y0], [mx, y0 + d], [mx + d, y0]], false)
    if (has.has(nameOf({ c: s.c, r: s.r + 1 }))) g.path([[mx - d, y1], [mx, y1 - d], [mx + d, y1]], false)
    g.text(x0 + 3, y1 - 3, nameOf(s), 7)
    g.text(x0 + 3, y1 + 4.5, `${title}, ${size}. Sheet ${nameOf(s)}, row ${s.r + 1}, column ${s.c + 1}`, 3)
    addPage(g.ops.join('\n'))
  }
  objs[1] = `<< /Type /Pages /Kids [${kids.map((i) => `${i} 0 R`).join(' ')}] /Count ${kids.length} >>`
  const info = add(`<< /Title (${txt(`${title}, ${size}, ${page.name}`)}) /Producer (PublicSewing) >>`)
  return pdfFile(objs, info)
}

/** How far right a piece's name runs, from where drawPieces starts it: past the edge of a narrow piece */
const labelEnd = (p) => {
  const pts = p.cut ?? p.seam
  return [Math.min(...pts.map((q) => q[0])) + 20 + Math.max((p.name.length + 3) * 6.5, ...p.cutLines.map((l) => l.length * 3.8)), pts[0][1]]
}

const height = (p) => {
  const ys = (p.cut ?? p.seam).map((q) => q[1])
  return Math.max(...ys) - Math.min(...ys)
}
