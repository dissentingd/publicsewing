// Fabric and notions
import { FRONT, arrow, circle, clip, closeup, disc, g, p, rect, shape, svg, swatch, text, yarn } from './lib.mjs'

/** Plain weave: threads `w` wide every `s`, over and under in turn */
const weave = (x0, y0, nx, ny, s, w) => {
  const out = []
  const band = (x, y, bw, bh) => `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="#fff"/>`
  for (let i = 0; i < nx; i++) out.push(rect('seam', x0 + i * s, y0, w, ny * s, 0, '#e4e4e2'))
  for (let j = 0; j < ny; j++) out.push(rect('seam', x0, y0 + j * s, nx * s, w, 0, '#fff'))
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if ((i + j) % 2) {
    const [x, y] = [x0 + i * s, y0 + j * s]
    out.push(band(x, y - 3, w, w + 6).replace('#fff', '#e4e4e2'), p('seam', `M${x},${y - 4} V${y + w + 4} M${x + w},${y - 4} V${y + w + 4}`))
  }
  return out.join('')
}
/** Rows of knitted loops, `s` wide and `h` from row to row */
const loops = (x0, y0, nx, ny, s, h, w, inside) => Array.from({ length: ny }, (_, j) => {
  const pts = []
  for (let k = 0; k <= nx * 28; k++) {
    const t = (k / 28) * 2 * Math.PI
    pts.push(`${(x0 + (s * t) / (2 * Math.PI) + s * 0.24 * Math.sin(2 * t)).toFixed(1)},${(y0 + j * h + h * 0.86 * Math.cos(t)).toFixed(1)}`)
  }
  return yarn(`M${pts.join(' L')}`, w, inside)
}).join('')

const magnify = (from, ...body) => closeup(530, 384, 200, from, ...body)

export const woven = () => svg('Woven cloth: threads crossing over and under each other',
  shape('cloth', 'outline', swatch(50, 170, 220, 430)), p('fine', Array.from({ length: 5 }, (_, i) => `M${86 + i * 37},200 V570`).join(' ') + Array.from({ length: 10 }, (_, i) => ` M54,${212 + i * 38} H266`).join('')),
  magnify([[238, 340], [238, 430]], weave(318, 172, 9, 9, 49, 34)))

export const knit = () => svg('Knitted cloth: one yarn in rows of loops, each hooked through the row below',
  shape('cloth', 'outline', swatch(50, 170, 220, 430)), p('fine', Array.from({ length: 6 }, (_, i) => Array.from({ length: 13 }, (_, j) => `M${64 + i * 34},${204 + j * 29} l12,16 l12,-16`).join(' ')).join(' ')),
  magnify([[238, 340], [238, 430]], loops(280, 200, 6, 6, 96, 74, 20)))

const vs = (x0, y0, nx, ny, s, h) => p('seam', Array.from({ length: nx }, (_, i) => Array.from({ length: ny }, (_, j) => {
  const [x, y] = [x0 + i * s, y0 + j * h]
  return `M${x},${y} C${x + s * 0.02},${y + h * 0.5} ${x + s * 0.3},${y + h * 0.9} ${x + s / 2},${y + h * 1.3} C${x + s * 0.5},${y + h * 0.8} ${x + s * 0.3},${y + h * 0.1} ${x},${y} M${x + s},${y} C${x + s * 0.98},${y + h * 0.5} ${x + s * 0.7},${y + h * 0.9} ${x + s / 2},${y + h * 1.3} C${x + s * 0.5},${y + h * 0.8} ${x + s * 0.7},${y + h * 0.1} ${x + s},${y}`
}).join(' ')).join(' '))
export const jersey = () => svg('Jersey: a T-shirt, its smooth face of small Vs, stretching most across its width',
  shape('cloth', 'outline', 'M130,190 L196,166 C214,200 266,200 284,166 L350,190 L420,290 L362,330 L340,300 V600 H140 V300 L118,330 L60,290 Z'), p('seam', 'M186,170 C206,216 274,216 294,170 M140,300 C146,260 142,220 130,190 M340,300 C334,260 338,220 350,190'),
  closeup(576, 456, 150, [[322, 400], [322, 500]], vs(412, 290, 6, 8, 56, 42)), arrow(436, 646, 716, 646, true))

export const ribKnit = () => svg('Rib knit: raised ridges side by side that stretch wide and spring back',
  ...[[70, 180, 170, 21], [70, 450, 628, 57]].map(([x, y, w, s]) => {
    const n = Math.round(w / s / 1)
    return [rect('outline', x, y, w, 170, 4, '#fff'), ...Array.from({ length: n }, (_, i) => `<rect x="${(x + i * (w / n) + (w / n) * 0.6).toFixed(1)}" y="${y + 2}" width="${((w / n) * 0.4).toFixed(1)}" height="166" fill="#e4e4e2"/>`), p('seam', Array.from({ length: n }, (_, i) => `M${(x + i * (w / n) + (w / n) * 0.6).toFixed(1)},${y} v170 M${(x + (i + 1) * (w / n)).toFixed(1)},${y} v170`).join(' ')), rect('outline', x, y, w, 170, 4)]
  }), text(330, 274, 'at rest').replace('middle', 'start'), arrow(70, 670, 698, 670, true))

export const nap = () => svg('Nap: a brushed surface whose hairs all lie one way',
  shape('cloth', 'outline', 'M60,150 H470 V640 H60 Z'),
  p('seam', Array.from({ length: 12 }, (_, j) => Array.from({ length: 13 }, (_, i) => `M${84 + i * 29 + (j % 2) * 12},${166 + j * 38} q2,16 10,27`).join(' ')).join(' ')),
  arrow(610, 200, 610, 590), text(610, 170, 'smooth'), text(610, 640, 'this way'))

export const muslin = () => svg('A muslin: a trial garment in plain cotton, basted together and marked where it needs to change',
  shape('cloth', 'outline', 'M250,120 C280,176 488,176 518,120 L650,170 C620,250 640,320 690,356 L668,650 H100 L78,356 C128,320 148,250 118,170 Z'),
  p('bold', 'M384,164 V650 M224,360 C246,460 240,560 226,650 M544,360 C522,460 528,560 542,650'),
  p('outline', 'M286,260 l34,34 M320,260 l-34,34'), text(330, 420, 'CF', 28),
  p('seam', 'M566,420 C590,430 600,470 590,520 M584,416 C612,430 622,476 610,530'), arrow(716, 470, 628, 476))

export const interfacing = () => svg('Interfacing: a stiffening layer on the inside of a collar piece',
  shape('inside', 'outline', 'M70,420 C200,340 560,340 698,420 L728,620 C560,560 210,560 40,620 Z'),
  shape('hatch', 'edge', 'M110,430 C220,366 440,360 560,380 L500,540 C360,530 210,540 88,574 Z'),
  shape('cloth', 'edge', 'M560,380 C600,300 560,240 470,250 C520,330 510,440 500,540 C540,500 556,440 560,380 Z'),
  text(300, 700, 'interfacing'), p('seam', 'M300,668 V500'))

export const lining = () => svg('A lining: a second, smooth layer inside a coat front, covering the seams',
  g('translate(660,70) scale(-1.0,1)',
    shape('inside', 'outline', FRONT),
    shape('hatch', 'edge', 'M200,92 C180,74 172,60 166,50 L74,80 C96,140 92,222 34,264 C36,370 30,470 24,560 L120,574 L204,500 Z'),
    shape('cloth', 'edge', 'M120,574 L204,500 C170,480 130,484 104,500 C122,520 126,548 120,574 Z')),
  text(180, 260, 'coat', 30), p('seam', 'M224,250 H372'), text(170, 480, 'lining', 30), p('seam', 'M222,470 H470'))

const twill = (d, n = 60) => clip(d, p('fine', Array.from({ length: n }, (_, i) => `M${-100 + i * 18},760 L${100 + i * 18},0`).join(' ')))
export const twillTape = () => {
  const strip = 'M300,560 H724 V624 H300 C250,624 250,560 300,560 Z'
  return svg('Twill tape: a narrow woven tape with a diagonal grain', circle('outline', 270, 400, 210, '#fff'), ...[186, 162, 138, 114, 90].map((r) => circle('seam', 270, 400, r)), circle('edge', 270, 400, 58, '#fff'),
    shape('cloth', 'outline', 'M270,610 C340,610 360,540 440,540 H724 V610 Z'), twill('M430,542 H724 V608 H400 Z'), closeup(616, 290, 118, [[580, 540], [652, 540]], twill(disc(616, 290, 118), 70)))
}

export const biasTape = () => svg('Bias tape bending smoothly to bind a curved edge',
  shape('cloth', 'outline', 'M60,120 H380 C380,340 480,470 708,480 V680 H60 Z'),
  shape('hatch', 'edge', 'M352,120 H404 C404,320 500,446 708,456 V506 C466,498 352,350 352,120 Z'), p('stitch', 'M364,120 C364,344 474,484 708,494'),
  shape('cloth', 'outline', 'M404,120 C404,90 404,70 420,50 H372 C352,70 352,96 352,120 Z'),
  closeup(600, 220, 122, [], p('cloth', 'M400,100 H760 V340 H400 Z'), `<path d="M480,204 H590 M480,236 H590" fill="none" stroke="#111" stroke-width="3"/>`, `<path d="M560,184 H656 C690,184 690,256 656,256 H560 M560,184 V196 H600 M560,256 V244 H600" fill="none" stroke="#111" stroke-width="6"/>`))

export const wadding = () => {
  return svg('Wadding: a thick soft layer between the cloth and the lining',
    shape('inside', 'outline', 'M150,560 L60,640 H640 L728,560 Z'),
    shape('cloth', 'outline', `M96,470 ${Array.from({ length: 13 }, () => 'q21,-32 42,0').join(' ')} C690,500 690,540 640,556 ${Array.from({ length: 13 }, () => 'q-21,26 -42,0').join(' ')} C70,540 70,500 96,470 Z`),
    p('fine', Array.from({ length: 22 }, (_, i) => `M${116 + i * 24},${486 + (i % 3) * 16} q10,-12 20,0 q-8,12 -16,4`).join(' ')),
    shape('cloth', 'outline', 'M150,330 L60,410 H640 L728,330 Z'),
    text(384, 290, 'cloth'), text(384, 700, 'lining'))
}
