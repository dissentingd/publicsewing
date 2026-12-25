// Every design's DXF export reads back as the pattern it came from: same pieces, net and cut
// outlines the length of FreeSewing's seam and allowance paths, every notch (on the cut line,
// with a depth short of the seam), a grain line.
// The layered SVG has a layer per piece; the projector PDF's cross-reference table points at
// its objects.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadDesign, measurementSet } from '../tools/render.mjs'
import { pieces } from '../lib/export/pieces.mjs'
import { toDxf, notchOnCut } from '../lib/export/dxf.mjs'
import { toLayeredSvg } from '../lib/export/svg.mjs'
import { toProjectorPdf } from '../lib/export/pdf.mjs'
import { parseDxf, summarise } from '../tools/dxf-aama.mjs'
import { only } from './only.mjs'

/** Distance (mm) from p to a closed polyline */
const distTo = (pts, p) => {
  let d = Infinity
  for (let i = 0; i < pts.length; i++) {
    const [a, b] = [pts[i], pts[(i + 1) % pts.length]]
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
    d = Math.min(d, Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]))
  }
  return d
}

/** Length of an open run of points */
const run = (pts) => pts.slice(1).reduce((t, q, i) => t + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0)

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const designs = readdirSync(root).filter((d) => existsSync(join(root, d, 'spec.yaml')))
const sizes = ['cisFemaleAdult34', 'cisMaleAdult42', 'stoutMale48', 'usdaGirlC5']

for (const name of only(designs)) {
  test(`export ${name}`, async () => {
    const Design = await loadDesign(name)
    for (const size of sizes) {
      const pattern = new Design({ measurements: measurementSet(size), sa: 10 }).draft()
      const ps = pieces(pattern)
      assert.ok(ps.length > 0, `${size}: pieces`)
      // Every line inside a piece keeps its whole length: a pocket's placement has its closing side too
      for (const p of ps) {
        const inside = Object.entries(pattern.parts[0][p.id].paths).filter(([k, path]) => !path.hidden && !/^(seam|sa|__macro.*)$|grainline|cutonfold/.test(k))
        const want = inside.reduce((t, [, path]) => t + path.length(), 0)
        const drawn = p.internal.reduce((t, l) => t + run(l), 0)
        assert.ok(Math.abs(drawn - want) <= Math.max(1, want * 0.001), `${size} ${p.name}: lines inside ${drawn.toFixed(1)} vs ${want.toFixed(1)}`)
      }
      const text = toDxf(ps, { style: name, size })
      assert.ok(!/NaN|undefined/.test(text), `${size}: no NaN in the DXF`)
      const { blocks } = parseDxf(text)
      const back = summarise({ blocks })
      assert.equal(back.length, ps.length, `${size}: piece count`)
      back.forEach((b, i) => {
        const part = pattern.parts[0][ps[i].id]
        const tag = `${size} ${ps[i].name}`
        // Flattening keeps every curve within 0.25 mm, so lengths agree to well under 0.1%
        const seam = part.paths.seam.length()
        assert.ok(Math.abs(b.perimeter - seam) <= Math.max(1, seam * 0.001), `${tag}: net ${b.perimeter.toFixed(1)} vs seam ${seam.toFixed(1)}`)
        // A closed allowance is the cut line; an open one (cut on fold) is closed along the fold,
        // which adds at least the straight gap between its ends
        // (dropping a repeated close, which FreeSewing's length() counts twice)
        const ops = part.paths.sa.ops.filter((op, k, all) => !(op.type === 'close' && all[k - 1]?.type === 'close'))
        const sa = part.paths.sa.clone()
        sa.ops = ops
        const saLength = sa.length()
        if (ops.at(-1).type === 'close') assert.ok(Math.abs(b.outerPerimeter - saLength) <= Math.max(1, saLength * 0.001), `${tag}: cut ${b.outerPerimeter.toFixed(1)} vs sa ${saLength.toFixed(1)}`)
        else {
          const gap = Math.hypot(ops[0].to.x - ops.at(-1).to.x, ops[0].to.y - ops.at(-1).to.y)
          assert.ok(b.outerPerimeter >= saLength + gap - 1, `${tag}: cut ${b.outerPerimeter.toFixed(1)} vs sa ${saLength.toFixed(1)} + fold ${gap.toFixed(1)}`)
        }
        assert.ok(b.outerPerimeter > 0, `${tag}: cut line`)
        // A notch inside the piece (a dart or bust point) is written as a drill hole
        const inside = ps[i].notches.filter((n) => notchOnCut(n, ps[i].cut, ps[i].seam).inside).length
        assert.equal(b.notches, ps[i].notches.length - inside, `${tag}: notches`)
        assert.equal(b.drills, ps[i].drills.length + inside, `${tag}: drill holes`)
        // AAMA notches sit on the boundary (layer 1, the cut line), with a depth that cuts into the
        // allowance and stops short of the seam (layer 14)
        const ents = blocks[i].ents
        const outline = (layer) => ents.filter((e) => e.type === 'POLYLINE' && e.layer === layer).sort((a, c) => c.pts.length - a.pts.length)[0]?.pts
        const [cutLine, sewLine] = [outline(1), outline(14)]
        for (const n of ents.filter((e) => e.type === 'POINT' && e.layer === 4)) {
          const on = distTo(cutLine, [n.x, n.y])
          assert.ok(on < 0.01, `${tag}: notch ${on.toFixed(3)} mm off the cut line`)
          assert.ok(n.z > 0 && n.z <= 6, `${tag}: notch depth ${n.z}`)
          const toSeam = sewLine ? distTo(sewLine, [n.x, n.y]) : 0
          if (toSeam > 0.01) assert.ok(n.z < toSeam, `${tag}: notch depth ${n.z} reaches the seam (${toSeam.toFixed(2)} mm in)`)
        }
        assert.notEqual(b.grainDeg, null, `${tag}: grain line`)
      })

      const svg = toLayeredSvg(ps, { title: name, size })
      assert.ok(!/NaN|undefined/.test(svg), `${size}: no NaN in the SVG`)
      for (const p of ps) assert.ok(svg.includes(`inkscape:label="${p.name}"`), `${size}: SVG layer ${p.name}`)

      const pdf = toProjectorPdf(ps, { title: name, size })
      assert.ok(!/NaN|undefined/.test(pdf), `${size}: no NaN in the PDF`)
      const xref = Number(/startxref\n(\d+)/.exec(pdf)[1])
      assert.ok(pdf.startsWith('xref', xref), `${size}: PDF startxref`)
      const offsets = [...pdf.slice(xref).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]))
      offsets.forEach((o, i) => assert.ok(pdf.startsWith(`${i + 1} 0 obj`, o), `${size}: PDF object ${i + 1} offset`))
    }
  })
}
