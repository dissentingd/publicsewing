// Sewing terms: what to do, mostly as before and after
import { arrow, circle, g, p, rect, shape, svg, text } from './lib.mjs'

const CLOTH = 'M50,150 H718 V640 H50 Z'
const dots = (list) => list.map(([x, y]) => circle('seam', x, y, 13))
const needle = (x, y, a) => g(`translate(${x},${y}) rotate(${a})`, shape('cloth', 'edge', 'M0,0 L-14,-150 Q0,-170 14,-150 Z'), p('edge', 'M0,-146 V-118'))

export const rightSidesTogether = () => svg('Right sides together: the two outside faces touch, and the seam is sewn along the edge',
  shape('cloth', 'outline', 'M60,240 H620 V680 H60 Z'), ...dots([[110, 300], [110, 400], [110, 500], [110, 600]]),
  shape('inside', 'outline', 'M150,120 H708 V600 H150 Z'.replace('150,120', '150,160').replace('H708', 'H620').replace('V600', 'V680')), p('bold', 'M584,160 V680'),
  shape('cloth', 'edge', 'M150,680 L150,520 C230,530 290,600 300,680 Z'), ...dots([[184, 580], [184, 640], [236, 640]]),
  text(384, 400, 'wrong side'), text(360, 90, 'right sides inside', 28), p('seam', 'M250,100 L120,226'))

export const baste = () => svg('Basting: long loose stitches that hold layers for now',
  shape('inside', 'outline', 'M60,180 H728 V640 H60 Z'), shape('cloth', 'outline', 'M40,210 H708 V640 H40 Z'),
  `<path d="M40,300 H520" stroke="#111" stroke-width="5" stroke-dasharray="46 26" fill="none"/>`, p('edge', 'M514,300 C550,300 560,350 592,350'), needle(690, 262, 48).replace('rotate(48)', 'rotate(228)'),
  p('stitch', 'M40,470 H708'), text(200, 270, 'basting', 28), text(236, 440, 'ordinary stitching', 28))

export const staystitch = () => svg('Staystitching: a line of stitches just inside a curved edge, so it keeps its shape',
  shape('cloth', 'outline', 'M60,120 H230 C240,340 528,340 538,120 H708 V660 H60 Z'), p('bold', 'M206,120 C216,376 552,376 562,120'), text(384, 450, 'staystitching', 28), p('seam', 'M384,418 V318'))

const round = (cx, cy, r1, r2, angles) => angles.map((a) => { const t = (a * Math.PI) / 180; return `M${(cx + r1 * Math.cos(t)).toFixed(1)},${(cy + r1 * Math.sin(t)).toFixed(1)} L${(cx + r2 * Math.cos(t)).toFixed(1)},${(cy + r2 * Math.sin(t)).toFixed(1)}` }).join(' ')
const wedge = (cx, cy, r, depth, a) => { const at = (rr, d) => { const t = (d * Math.PI) / 180; return `${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}` }; return [`<path d="M${at(r + 5, a - 5.5)} L${at(r - depth, a)} L${at(r + 5, a + 5.5)} Z" fill="#fff"/>`, p('edge', `M${at(r, a - 5)} L${at(r - depth, a)} L${at(r, a + 5)}`)] }
export const clipTerm = () => svg('Clipping: snips into an inward curve, and small wedges cut from an outward one',
  shape('cloth', 'outline', 'M40,150 H100 V210 A95,95 0 0 0 290,210 V150 H350 V620 H40 Z'), p('bold', 'M68,150 V210 A127,127 0 0 0 322,210 V150'), p('outline', round(195, 210, 95, 117, [20, 48, 76, 104, 132, 160])),
  shape('cloth', 'outline', 'M418,620 V400 A155,155 0 0 1 728,400 V620 Z'), p('bold', 'M452,620 V400 A121,121 0 0 1 694,400 V620'), ...[200, 228, 256, 284, 312, 340].map((a) => wedge(573, 400, 155, 24, a)),
  text(195, 700, 'inward: snip', 28), text(573, 700, 'outward: wedges', 28))

export const understitch = () => svg('Understitching: with the facing opened out, it is stitched to the seam allowance beside the seam',
  shape('cloth', 'outline', 'M50,110 H718 V670 H50 Z'), p('outline', 'M50,370 H718'), p('bold', 'M50,392 H718'),
  text(384, 230, 'garment'), text(384, 590, 'facing'), text(160, 320, 'seam', 28), p('seam', 'M196,322 L226,366'), text(560, 480, 'understitching', 28), p('seam', 'M560,450 V398'))

export const topstitch = () => svg('Topstitching: a row of stitches that shows on the outside, here beside a seam and round a pocket',
  shape('cloth', 'outline', 'M60,110 H708 V670 H60 Z'), p('edge', 'M200,110 V670'), p('bold', 'M224,110 V670'), shape('cloth', 'outline', 'M330,250 H620 V480 L475,580 L330,480 Z'), p('bold', 'M348,268 H602 V470 L475,558 L348,470 Z'), p('edge', 'M330,310 H620'))

export const gather = () => svg('Gathering: long stitches pulled up, so a wide edge fits a narrow one',
  shape('cloth', 'outline', 'M60,90 H708 V270 H60 Z'), p('bold', 'M60,120 H708'), p('outline', 'M708,120 h36 M60,120 h-36'), arrow(384, 300, 384, 372),
  shape('cloth', 'outline', 'M224,430 H544 C580,500 660,600 700,690 C650,672 610,704 560,688 C510,672 470,706 420,690 C370,674 330,706 280,690 C230,674 180,700 68,690 C110,600 190,500 224,430 Z'), p('bold', 'M218,452 H550'),
  p('fine', Array.from({ length: 12 }, (_, i) => `M${240 + i * 26},440 C${232 + i * 27.5},500 ${200 + i * 33},540 ${176 + i * 38 + (i % 3) * 6},${570 + (i % 4) * 26}`).join(' ')), p('outline', 'M544,452 C600,440 640,470 690,440 M224,452 C170,440 130,470 80,440'))

export const quarter = () => svg('Quartering: four equal marks on a band and on the edge it joins, matched and stretched evenly between',
  ellipseBand(384, 200, 180, 60, '#fff'), ellipseBand(384, 500, 300, 100, '#fff'),
  ...[[204, 200], [564, 200], [384, 140], [384, 260]].map(([x, y]) => circle('ink', x, y, 11)), ...[[84, 500], [684, 500], [384, 400], [384, 600]].map(([x, y]) => circle('ink', x, y, 11)),
  p('bold', 'M200,216 L94,482 M568,216 L674,482 M384,274 V386'), text(384, 104, 'band', 28), text(384, 690, 'neckline', 28))
function ellipseBand(x, y, rx, ry, fill) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#111" stroke-width="3.6"/><ellipse cx="${x}" cy="${y}" rx="${rx - 22}" ry="${ry - 13}" fill="#fff" stroke="#111" stroke-width="2"/>`
}

export const setIn = () => svg('Setting in a sleeve: its cap is eased into the armhole, matching the notch to the shoulder',
  shape('cloth', 'outline', 'M60,190 L250,110 C300,200 290,330 370,390 V690 H60 Z'.replace('M60,190', 'M60,90').replace('L250,110', 'L270,130')), p('edge', 'M60,90 V690'),
  shape('hatch', 'outline', 'M430,200 C470,160 520,160 548,190 L728,560 L590,640 L452,440 C400,400 392,250 430,200 Z'), p('stitch', 'M452,214 C424,262 430,384 470,424'),
  arrow(410, 250, 320, 250), arrow(424, 380, 384, 380).replace('M424,380', 'M424,380'), p('ink', 'M262,122 h16 v26 h-16 Z M424,190 h16 v26 h-16 Z'), text(560, 716, 'sleeve', 28), text(214, 740, 'body', 28))

export const bagOut = () => svg('Bagging out: sew two layers round the edge, leave a gap, and turn them through it',
  shape('inside', 'outline', 'M40,190 H330 V560 H40 Z'), p('bold', 'M130,528 H72 V222 H298 V528 H240'), text(185, 610, 'gap', 28), p('seam', 'M185,580 V540'),
  arrow(346, 376, 420, 376), shape('cloth', 'outline', 'M448,206 H716 Q726,206 726,216 V534 Q726,544 716,544 H448 Q438,544 438,534 V216 Q438,206 448,206 Z'), p('stitch', 'M536,532 H628'), text(185, 150, 'inside out', 28), text(582, 150, 'turned', 28))

export const seamFinish = () => svg('Seam finishes: ways to stop a cut edge fraying',
  ...[['zigzag', 60], ['pinked', 296], ['bound', 532]].map(([t, x]) => g(`translate(${x},130)`,
    t === 'pinked' ? shape('inside', 'outline', `M0,0 H150 ${Array.from({ length: 15 }, () => 'l20,14 l-20,14').join(' ')} H0 Z`) : shape('inside', 'outline', 'M0,0 H160 V420 H0 Z'),
    p('stitch', 'M60,0 V420'),
    t === 'zigzag' ? p('edge', `M158,6 ${Array.from({ length: 20 }, (_, i) => `L${i % 2 ? 158 : 122},${26 + i * 20}`).join(' ')}`) : '',
    t === 'bound' ? shape('hatch', 'outline', 'M130,0 H176 V420 H130 Z') + p('stitch', 'M138,0 V420') : '', text(86, 480, t, 28))))

// Seams seen end on: each layer of cloth a thick line with a pale inside
const ply = (d) => `<path d="${d}" fill="none" stroke="#111" stroke-width="22" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="butt"/>`
const through = (x, y1, y2) => `<path d="M${x},${y1} V${y2}" stroke="#111" stroke-width="5" stroke-dasharray="12 7" fill="none"/>`
export const frenchSeam = () => svg('A French seam, seen end on: sewn wrong sides together, trimmed, then turned and sewn again so the raw edges are shut inside',
  text(384, 96, '1. wrong sides together', 28), ply('M60,170 H640'), ply('M60,196 H640'), through(590, 146, 222),
  text(384, 356, '2. turn, and sew again', 28), ply('M60,470 H620 Q668,470 668,509 Q668,548 620,548 H60'), ply('M560,496 H644'), ply('M560,522 H644'), through(520, 446, 574), through(628, 484, 536),
  text(384, 670, 'raw edges inside', 28), p('seam', 'M520,646 L576,534'))

export const flatFelledSeam = () => svg('A flat-felled seam: from outside, two rows of stitching; end on, each edge folded around the other',
  shape('cloth', 'outline', 'M110,60 H658 V360 H110 Z'), p('edge', 'M350,60 V360'), p('bold', 'M368,60 V360 M430,60 V360'), text(384, 410, 'outside', 28),
  ply('M60,560 H440 Q476,560 476,583 Q476,606 440,606 H330'), ply('M708,630 H300 Q268,630 268,607 Q268,584 300,584 H420'), through(320, 536, 656), through(420, 536, 656), text(384, 716, 'end on', 28))

export const hem = () => svg('A hem: the lower edge folded up twice and stitched',
  shape('inside', 'outline', 'M60,90 H440 V650 H60 Z'), shape('cloth', 'outline', 'M60,540 H440 V650 H60 Z'), p('stitch', 'M60,558 H440'), text(250, 716, 'inside', 28),
  `<path d="M590,90 V640 Q590,662 612,662 Q634,662 634,640 V560 Q634,546 622,546 Q612,546 612,560 V628" fill="none" stroke="#111" stroke-width="13" stroke-linecap="butt"/><path d="M590,90 V640 Q590,662 612,662 Q634,662 634,640 V560 Q634,546 622,546 Q612,546 612,560 V628" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="butt"/>`,
  p('edge', 'M574,574 H650'), text(612, 716, 'end on', 28))
