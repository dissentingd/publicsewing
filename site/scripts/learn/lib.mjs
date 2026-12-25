// Shared pieces for the Learn page's line drawings (index.mjs), in the style of the design drawings:
// black outlines, white for the outside of cloth, pale grey for its inside, dashes for stitching,
// near-black for a hole. Hatching marks the part an entry is about. Each drawing is 768 x 768.
const STYLE = `<style>
  .cloth{fill:#fff;stroke:none} .inside{fill:#e4e4e2;stroke:none} .fold{fill:#444;stroke:none}
  .hatch{fill:url(#h);stroke:none}
  .outline{fill:none;stroke:#111;stroke-width:3.6} .edge{fill:none;stroke:#111;stroke-width:2.8}
  .seam{fill:none;stroke:#111;stroke-width:2} .fine{fill:none;stroke:#333;stroke-width:1.5}
  .stitch{fill:none;stroke:#333;stroke-width:1.8;stroke-dasharray:8 5;stroke-linecap:butt}
  .bold{fill:none;stroke:#111;stroke-width:3.4;stroke-dasharray:15 9;stroke-linecap:butt}
  .ink{fill:#111;stroke:none}
  text{font:500 30px "Trebuchet MS",Arial,sans-serif;fill:#111;text-anchor:middle}
  path,line,ellipse,circle,rect{stroke-linejoin:round;stroke-linecap:round}</style>
<defs><pattern id="h" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="11" height="11" fill="#fff"/><path d="M0,0 V11" stroke="#555" stroke-width="3"/></pattern></defs>`

export const svg = (title, ...body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 768 768"><title>${title}</title>${STYLE}\n<rect width="768" height="768" fill="#fff"/>\n${body.flat(9).filter(Boolean).join('\n')}\n</svg>\n`

export const p = (cls, d) => `<path class="${cls}" d="${d}"/>`
/** A filled shape and its outline */
export const shape = (fill, line, d) => p(fill, d) + p(line, d)
export const text = (x, y, t, size) => `<text x="${x}" y="${y}"${size ? ` style="font-size:${size}px"` : ''}>${t}</text>`
export const g = (transform, ...body) => `<g transform="${transform}">${body.flat(9).filter(Boolean).join('')}</g>`
export const circle = (cls, x, y, r, fill) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"${fill ? ` style="fill:${fill}"` : ''}/>`
export const ellipse = (cls, x, y, rx, ry, a = 0, fill) => `<ellipse class="${cls}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})"${fill ? ` style="fill:${fill}"` : ''}/>`
export const rect = (cls, x, y, w, h, r = 0, fill) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${fill ? ` style="fill:${fill}"` : ''}/>`

/** Several shapes as one solid: outlined together, then filled, so no line crosses a join.
 *  `shapes` are bare elements: '<path d="..."/>' */
export const solid = (shapes, fill = '#fff', w = 3.6) =>
  `<g stroke="#111" stroke-width="${w * 2}" stroke-linejoin="round" fill="${fill}">${shapes}</g><g fill="${fill}" stroke="none">${shapes}</g>`

let ids = 0
/** `body` cut off outside the path `d` */
export const clip = (d, ...body) => {
  const id = `c${++ids}`
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body.flat(9).filter(Boolean).join('')}</g>`
}
export const disc = (x, y, r) => `M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`
/** A round close-up: `body` in a circle, with lines from the two points it enlarges */
export const closeup = (x, y, r, from, ...body) => [
  ...from.map(([fx, fy], i) => {
    // to the circle's edge, on the side facing the small view, upper line first
    const a = Math.atan2(fy - y, fx - x) + (i ? -1 : 1) * 0.62 * Math.sign(x - fx || 1)
    return p('seam', `M${fx},${fy} L${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`)
  }),
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`, clip(disc(x, y, r), ...body), circle('outline', x, y, r),
]
/** A piece of cloth cut across at top and bottom (or left and right): straight sides, wavy cuts */
export const swatch = (x, y, w, h) =>
  `M${x},${y + 8} C${x + w * 0.2},${y - 14} ${x + w * 0.35},${y + 18} ${x + w * 0.55},${y + 4} S${x + w * 0.85},${y - 10} ${x + w},${y + 8} V${y + h - 6} C${x + w * 0.8},${y + h + 14} ${x + w * 0.65},${y + h - 16} ${x + w * 0.45},${y + h} S${x + w * 0.15},${y + h + 12} ${x},${y + h - 6} Z`
export const arrow = (x1, y1, x2, y2, both) => {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const head = (x, y, b) => `M${(x - 18 * Math.cos(b - 0.42)).toFixed(1)},${(y - 18 * Math.sin(b - 0.42)).toFixed(1)} L${x},${y} L${(x - 18 * Math.cos(b + 0.42)).toFixed(1)},${(y - 18 * Math.sin(b + 0.42)).toFixed(1)}`
  return p('edge', `M${x1},${y1} L${x2},${y2} ${head(x2, y2, a)}${both ? ` ${head(x1, y1, a + Math.PI)}` : ''}`)
}
/** A coat's front as a flat piece, about 300 x 600, its front edge at x = 296 (the pocket bag's) */
export const FRONT = 'M296,104 C268,104 224,78 206,26 L64,66 C84,130 84,214 22,256 C24,370 16,500 8,604 C100,618 200,622 296,616 Z'
/** A yarn: a line drawn as a tube */
export const yarn = (d, w = 20, fill = '#fff') => `<path d="${d}" fill="none" stroke="#111" stroke-width="${w + 5}"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}"/>`
