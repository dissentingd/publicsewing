// What's marked on a pattern, and the words for it
import { FRONT, arrow, circle, g, p, rect, shape, svg, text } from './lib.mjs'

const CLOTH = 'M50,90 H718 V690 H50 Z'
const selvedges = p('seam', 'M74,90 V690 M694,90 V690') + p('ink', Array.from({ length: 15 }, (_, i) => [62, 706].map((x) => `M${x - 3},${112 + i * 40} a3,3 0 1 0 6,0 a3,3 0 1 0 -6,0`).join(' ')).join(' '))

export const grainline = () => svg("A grainline: the arrow on a piece lies parallel to the cloth's selvedge",
  shape('inside', 'outline', CLOTH), selvedges, g('translate(230,76) scale(.95)', shape('cloth', 'outline', FRONT)), arrow(400, 250, 400, 590, true),
  arrow(74, 730, 400, 730, true), p('fine', 'M400,600 V744 M74,700 V744'))

export const selvedge = () => svg('The selvedge: the firm finished edge along both sides of the cloth',
  shape('cloth', 'outline', 'M50,150 C200,130 500,170 718,150 V560 C500,580 200,540 50,560 Z'),
  shape('hatch', 'seam', 'M50,150 C200,130 500,170 718,150 V188 C500,208 200,168 50,188 Z'), shape('hatch', 'seam', 'M50,522 C200,502 500,542 718,522 V560 C500,580 200,540 50,560 Z'),
  p('fine', 'M50,260 C200,240 500,280 718,260 M50,350 C200,330 500,370 718,350 M50,440 C200,420 500,460 718,440'),
  text(384, 656, 'selvedge'), p('seam', 'M384,626 V566'), text(384, 98, 'selvedge'), p('seam', 'M384,108 V148'))

export const bias = () => svg('The bias: the diagonal across the threads, where woven cloth stretches',
  shape('cloth', 'outline', 'M110,110 H658 V658 H110 Z'), p('fine', Array.from({ length: 13 }, (_, i) => `M${149 + i * 39},110 V658 M110,${149 + i * 39} H658`).join(' ')),
  shape('cloth', 'edge', 'M168,520 L520,168 L600,248 L248,600 Z'), arrow(238, 530, 530, 238, true))

export const notch = () => svg('Notches: small marks on two seam edges that meet when you sew',
  shape('cloth', 'outline', 'M60,110 H350 C330,260 330,470 350,650 H60 Z'), shape('cloth', 'outline', 'M708,110 H418 C438,260 438,470 418,650 H708 Z'),
  p('stitch', 'M322,110 C302,260 302,470 322,650 M446,110 C466,260 466,470 446,650'),
  ...[300, 470].map((y) => p('ink', `M334,${y - 14} L306,${y} L336,${y + 14} Z M434,${y - 14} L462,${y} L432,${y + 14} Z`)),
  p('seam', 'M348,300 H420 M348,470 H420'))

export const centreFrontAndBack = () => svg("Centre front and centre back: the lines down the middle of the body's front and back",
  g('translate(20,60)', shape('cloth', 'outline', 'M130,40 C146,96 214,96 230,40 L320,74 C304,150 312,210 344,250 L334,560 H26 L16,250 C48,210 56,150 40,74 Z'), p('bold', 'M180,84 V560'), text(180, 624, 'Front'), text(226, 330, 'CF', 28)),
  g('translate(388,60)', shape('cloth', 'outline', 'M130,40 C146,58 214,58 230,40 L320,74 C304,150 312,210 344,250 L334,560 H26 L16,250 C48,210 56,150 40,74 Z'), p('bold', 'M180,56 V560'), text(180, 624, 'Back'), text(226, 330, 'CB', 28)))

export const rightAndWrongSide = () => svg('The right side of the cloth shows when worn; the wrong side is the inside',
  shape('cloth', 'outline', 'M80,120 H690 V640 H80 Z'),
  ...[[180, 210], [330, 210], [480, 210], [255, 310], [180, 410], [330, 410], [180, 580], [255, 510], [405, 310], [555, 310], [620, 210]].map(([x, y]) => circle('seam', x, y, 15)),
  shape('inside', 'outline', 'M690,340 L390,640 C370,560 380,420 430,376 C500,330 610,320 690,340 Z'), '<path d="M706,336 L386,656 H706 Z" fill="#fff"/>', p('outline', 'M690,340 L390,640'),
  text(300, 170, 'right side'), text(482, 440, 'wrong side', 25))

export const cutOnFold = () => svg('Cut on the fold: half a pattern on folded cloth opens out to a whole piece',
  shape('inside', 'outline', 'M60,130 H360 V650 H60 Z'), shape('cloth', 'outline', 'M60,130 H342 V634 H60 Z'), p('outline', 'M52,130 V650'), p('outline', 'M60,130 H52 M60,650 H52'),
  shape('hatch', 'edge', 'M56,214 C96,226 130,206 140,160 L238,190 C228,250 238,300 270,330 L262,580 H56 Z'), text(200, 710, 'on the fold'),
  arrow(376, 390, 424, 390),
  g('translate(436,0)', shape('cloth', 'outline', 'M104,178 C114,238 198,238 208,178 L276,202 C268,250 276,300 300,326 L294,536 H18 L12,326 C36,300 44,250 36,202 Z'), p('fine', 'M156,224 V536')), text(592, 710, 'opened out'))

export const seamAllowance = () => svg('Seam allowance: the strip of cloth between the stitching and the cut edge',
  shape('cloth', 'outline', 'M70,110 H560 C600,280 600,470 560,650 H70 Z'), shape('hatch', 'outline', 'M560,110 C600,280 600,470 560,650 H494 C534,470 534,280 494,110 Z'),
  p('bold', 'M494,110 C534,280 534,470 494,650'), text(300, 330, 'stitching line'), p('seam', 'M404,322 H520'), text(300, 470, 'seam allowance'), p('seam', 'M412,462 H556'), text(684, 390, 'cut edge', 28), p('seam', 'M624,380 H592'))

const torso = 'M150,60 C170,110 230,110 250,60 L330,92 C330,190 296,250 300,330 C304,400 336,440 340,520 V640 H60 V520 C64,440 96,400 100,330 C104,250 70,190 70,92 Z'
export const ease = () => svg('Ease: the room between the body and the garment',
  g('translate(184,30)', shape('hatch', 'outline', 'M130,60 C160,130 240,130 270,60 L372,96 C352,190 362,260 366,330 L380,660 H20 L34,330 C38,260 48,190 28,96 Z'), `<path d="${torso}" fill="#fff"/>`, p('bold', torso)),
  text(384, 420, 'body'), text(384, 744, 'garment'), arrow(486, 366, 548, 366, true), text(650, 376, 'ease'), p('seam', 'M612,366 H560'))

export const dart = () => svg('A dart: a wedge marked on flat cloth, and the shape it makes once stitched',
  shape('cloth', 'outline', 'M50,130 H340 V640 H50 Z'), p('bold', 'M130,640 L195,300 L260,640'), circle('ink', 195, 300, 6), p('fine', 'M195,322 V640'), arrow(150, 676, 240, 676, true),
  arrow(362, 390, 424, 390),
  shape('cloth', 'outline', 'M450,130 H722 C740,300 716,500 670,620 C630,646 540,646 500,620 C456,500 432,300 450,130 Z'), p('edge', 'M586,300 V640'), p('fine', 'M586,300 C540,286 512,300 494,330 M586,300 C632,286 660,300 678,330 M560,330 C546,344 540,360 536,380 M612,330 C626,344 632,360 636,380'))

export const block = () => svg('Blocks: plain fitted pieces for a bodice, a sleeve and a skirt',
  g('translate(-6,60)', shape('cloth', 'outline', 'M196,180 C160,180 132,156 120,104 L50,130 C66,190 62,260 24,300 L44,560 H196 Z'), p('edge', 'M96,560 L112,390 L128,560')),
  g('translate(222,96) scale(.94)', shape('cloth', 'outline', 'M0,150 C50,130 60,10 130,10 C200,10 210,130 260,150 L226,560 H34 Z'), p('fine', 'M130,30 V540')),
  g('translate(506,150)', shape('cloth', 'outline', 'M20,20 C80,0 160,0 220,14 V500 H0 C-6,300 0,120 20,20 Z'), p('edge', 'M90,8 L104,120 L118,4')),
  text(112, 720, 'bodice', 28), text(344, 720, 'sleeve', 28), text(614, 720, 'skirt', 28))

export const drafting = () => svg('Drafting: drawing a pattern from measurements',
  shape('cloth', 'outline', 'M50,90 H718 V690 H50 Z'), p('fine', 'M120,150 V630 H560 M120,260 H470 M120,400 H470 M460,150 V630 M230,150 V260'),
  p('outline', 'M120,250 C190,250 228,220 236,150 L400,190 C390,270 400,340 452,400 L460,630 H120 Z'), ...[[120, 250], [236, 150], [400, 190], [452, 400], [460, 630], [120, 630]].map(([x, y]) => circle('ink', x, y, 6)),
  arrow(120, 664, 460, 664, true), arrow(86, 250, 86, 630, true),
  g('rotate(38 560 330) translate(0,-20)', rect('outline', 470, 330, 220, 26, 0, '#fff'), shape('cloth', 'outline', 'M470,330 L430,343 L470,356 Z'), p('ink', 'M442,339 L430,343 L442,347 Z'), p('edge', 'M650,330 V356'), p('seam', 'M470,343 H650')))
