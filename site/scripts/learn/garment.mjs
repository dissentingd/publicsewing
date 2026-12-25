// The parts of a garment
import { FRONT, arrow, circle, closeup, g, p, rect, shape, svg, text } from './lib.mjs'

const label = (x, y, t, x2, y2, side = x2 > x ? 1 : -1, w = t.length * 8 + 10) => text(x, y, t, 28) + p('seam', `M${x + side * w},${y - 9} L${x2},${y2}`)
// A shirt from the back and a jacket front, whole, and trousers from the front
const SHIRT = 'M300,120 C330,140 438,140 468,120 L640,190 L730,470 L650,500 L584,330 V660 H184 V330 L118,500 L38,470 L128,190 Z'
const TROUSERS = 'M224,80 H544 L600,700 H424 L384,330 L344,700 H168 Z'

export const yoke = () => svg('A yoke across the back shoulders of a shirt',
  shape('cloth', 'outline', SHIRT), shape('hatch', 'edge', 'M300,120 C330,140 438,140 468,120 L640,190 L610,270 C470,290 300,290 158,270 L128,190 Z'),
  p('seam', 'M184,330 C186,300 176,280 158,270 M584,330 C582,300 592,280 610,270 M366,284 V660 M402,284 V660'), shape('cloth', 'edge', 'M300,120 C300,84 468,84 468,120 C438,140 330,140 300,120 Z'), text(384, 60, 'yoke', 28), p('seam', 'M384,72 V190'))

export const facing = () => svg('A facing: the shaped piece turned to the inside of a coat front',
  g('translate(236,60)', shape('inside', 'outline', FRONT), shape('hatch', 'edge', 'M296,104 C268,104 224,78 206,26 L150,42 C168,110 196,170 200,260 L196,612 C240,616 270,617 296,616 Z')),
  label(650, 400, 'facing', 482, 400, -1, 44), text(130, 420, 'inside', 28), text(130, 452, 'of coat', 28))

export const placket = () => svg('A placket: a finished opening whose edges overlap, here on a shirt sleeve',
  shape('cloth', 'outline', 'M210,60 L190,560 H578 L558,60 Z'), p('edge', 'M420,560 V240'), shape('hatch', 'edge', 'M400,560 V262 L428,226 L456,262 V560 Z'),
  shape('cloth', 'outline', 'M196,560 H456 V690 H196 Z'), shape('cloth', 'outline', 'M470,560 H578 V690 H470 Z'), p('stitch', 'M208,574 H444 V678 H208 Z M482,574 H566 V678 H482 Z'),
  circle('edge', 428, 624, 11, '#fff'), circle('edge', 428, 410, 9, '#fff'), label(660, 380, 'placket', 456, 380, -1, 50))

const SLEEVE = 'M130,330 C210,300 250,110 384,110 C518,110 558,300 638,330 L560,690 H208 Z'
export const sleeveCap = () => svg('The sleeve cap: the rounded top of a sleeve, above the underarm line',
  shape('cloth', 'outline', SLEEVE), shape('hatch', 'outline', 'M130,330 C210,300 250,110 384,110 C518,110 558,300 638,330 Z'), p('seam', 'M130,330 H638'), p('ink', 'M376,96 h16 v26 h-16 Z'),
  label(150, 160, 'cap', 290, 200, 1, 30), text(384, 520, 'sleeve'))

// A jacket's neck and lapels, from the front
const jacket = (hatchLapel, hatchCollar, extra = '') => [
  shape('inside', 'outline', 'M296,96 C330,78 438,78 472,96 L384,470 Z'), p('seam', 'M304,128 C340,112 428,112 464,128'),
  shape('cloth', 'outline', 'M240,124 L90,190 L60,700 H384 V470 L296,96 Z'), shape('cloth', 'outline', 'M528,124 L678,190 L708,700 H376 L384,470 L472,96 Z'),
  ...['', 'translate(768,0) scale(-1,1)'].map((t) => g(t,
    shape(hatchLapel ? 'hatch' : 'cloth', 'edge', 'M384,470 L320,196 L250,225 L176,256 C220,340 300,420 384,470 Z'),
    shape(hatchCollar ? 'hatch' : 'cloth', 'edge', 'M296,96 C262,98 236,112 224,140 L196,186 L250,225 L320,196 Z'))),
  p('outline', 'M384,470 V700'), circle('edge', 410, 520, 11, '#fff'), circle('edge', 410, 610, 11, '#fff'), extra]
export const lapel = () => svg('A lapel: the part of a coat front that folds back below the collar', ...jacket(true, false), label(640, 420, 'lapel', 510, 340, -1, 40))
export const gorge = () => svg('The gorge: the seam where the collar meets the lapel', ...jacket(false, false,
  `<path d="M250,225 L320,196 M518,225 L448,196" fill="none" stroke="#111" stroke-width="10"/>`), label(100, 110, 'gorge', 270, 210, 1, 44))

export const collarStandAndFall = () => svg('A shirt collar in two parts: the stand around the neck, and the fall that turns down over it',
  shape('cloth', 'outline', 'M90,430 C240,360 528,360 678,430 L700,470 L690,520 C540,462 228,462 78,520 L68,470 Z'), shape('hatch', 'outline', 'M130,408 C260,352 508,352 638,408 L720,200 C560,150 208,150 48,200 Z'),
  circle('edge', 672, 470, 8, '#fff'), p('edge', 'M88,474 h22'), text(200, 620, 'stand', 28), p('seam', 'M204,592 L244,440'), text(560, 90, 'fall', 28), p('seam', 'M556,100 L520,230'))

export const underCollar = () => svg('The under collar: the layer that faces the neck, hidden beneath the top collar',
  shape('hatch', 'outline', 'M70,470 C230,410 538,410 698,470 L728,650 C560,590 208,590 40,650 Z'), shape('cloth', 'outline', 'M70,250 C230,190 538,190 698,250 L728,430 C560,370 208,370 40,430 Z'),
  p('fine', 'M70,250 V470 M698,250 V470 M40,430 V650 M728,430 V650'), text(384, 300, 'top collar'), text(384, 712, 'under collar'), p('seam', 'M384,682 V560'))

export const buttonStand = () => svg('The button stand: the strip beyond the centre front that carries the buttons',
  g('translate(120,60)', shape('cloth', 'outline', 'M356,104 H296 C268,104 224,78 206,26 L64,66 C84,130 84,214 22,256 C24,370 16,500 8,604 C100,618 220,622 356,616 Z'), shape('hatch', 'outline', 'M356,104 H276 V617 L356,616 Z'), p('bold', 'M316,104 V617'),
    ...[170, 290, 410, 530].map((y) => circle('edge', 316, y, 13, '#fff'))), text(436, 90, 'centre front', 28), p('seam', 'M436,100 V158'), label(640, 420, 'stand', 476, 420, -1, 42))

export const underlap = () => svg('The underlap: at an opening, the edge that lies underneath',
  shape('hatch', 'outline', 'M330,110 H708 V660 H330 Z'), shape('cloth', 'outline', 'M60,110 H440 V660 H60 Z'), p('bold', 'M330,110 V660'), p('stitch', 'M424,110 V660'),
  ...[220, 384, 548].map((y) => p('outline', `M362,${y} H402`)), text(210, 390, 'overlap'), text(580, 720, 'underlap'), p('seam', 'M580,692 V640'))

const mouthClose = (...b) => closeup(556, 427, 178, [], ...b)
const coat = (pocket) => g('translate(48,72)', shape('cloth', 'outline', FRONT), pocket, p('outline', FRONT))
export const jet = () => svg("Jets: two thin folded strips along the edges of a pocket's opening",
  coat(p('edge', 'M75,348 H225 V362 H75 Z M75,355 H225')), p('seam', 'M273,420 L494,260 M273,434 L494,594'),
  mouthClose(shape('cloth', 'edge', 'M434,396 H678 V424 H434 Z'), shape('cloth', 'edge', 'M434,430 H678 V458 H434 Z'), p('fold', 'M434,424 H678 V430 H434 Z'), p('stitch', 'M426,390 V464 M686,390 V464')))
export const pocketMouth = () => svg('The pocket mouth: the opening your hand goes into',
  coat(p('edge', 'M75,342 H225 V368 H75 Z')), p('seam', 'M273,414 L494,260 M273,440 L494,594'),
  mouthClose(p('fold', 'M434,400 C490,350 622,350 678,400 C622,452 490,452 434,400 Z'), p('outline', 'M434,400 C490,350 622,350 678,400'), shape('cloth', 'edge', 'M434,400 C490,452 622,452 678,400 V470 H434 Z')))

export const vent = () => svg('A vent: a slit at the back hem of a coat, one side lapping the other',
  shape('cloth', 'outline', 'M280,90 C320,112 448,112 488,90 L640,150 C620,230 630,290 660,330 L690,690 H78 L108,330 C138,290 148,230 128,150 Z'), p('edge', 'M384,106 V450'),
  shape('inside', 'edge', 'M384,450 L430,690 H376 Z'), shape('cloth', 'outline', 'M384,450 V690'), p('outline', 'M384,450 L372,690'), p('stitch', 'M384,450 L330,404'), label(590, 520, 'vent', 410, 560, -1, 36))

export const gore = () => svg('Gores: panels narrow at the waist and wide at the hem, sewn into a flared skirt',
  shape('cloth', 'outline', 'M270,130 C330,150 438,150 498,130 L700,640 C520,700 248,700 68,640 Z'), shape('hatch', 'edge', 'M340,143 C368,146 400,146 428,143 L494,682 C420,690 348,690 274,682 Z'), p('edge', 'M302,138 L170,665 M466,138 L598,665'),
  shape('cloth', 'outline', 'M266,96 C330,118 438,118 502,96 V130 C438,150 330,150 266,130 Z'), text(384, 740, 'one gore', 28))

const BODICE = 'M250,90 C290,170 478,170 518,90 L650,140 C620,230 640,310 690,350 C660,460 640,540 650,680 H118 C128,540 108,460 78,350 C128,310 148,230 118,140 Z'
export const princessSeam = () => svg('Princess seams: long curved seams that shape the body in place of darts',
  shape('cloth', 'outline', BODICE), `<path d="M182,116 C190,240 270,330 262,430 C254,520 270,600 276,680 M586,116 C578,240 498,330 506,430 C514,520 498,600 492,680" fill="none" stroke="#111" stroke-width="7"/>`, p('seam', 'M384,150 V680'), text(384, 735, 'princess seams', 28))

export const raglanSleeve = () => svg('Raglan sleeves: the seam runs from the underarm up to the neck',
  shape('cloth', 'outline', 'M300,120 C330,190 438,190 468,120 L600,170 L730,500 L640,536 L560,380 V680 H208 V380 L128,536 L38,500 L168,170 Z'),
  shape('hatch', 'outline', 'M300,120 C304,134 310,146 318,154 C290,250 250,330 208,380 L128,536 L38,500 L168,170 Z'), shape('hatch', 'outline', 'M468,120 C464,134 458,146 450,154 C478,250 518,330 560,380 L640,536 L730,500 L600,170 Z'))

export const gusset = () => svg('A gusset: a small diamond let in under the arm to give room to move',
  shape('cloth', 'outline', 'M60,120 L420,60 L700,200 L640,330 L470,300 L400,390 L420,690 H60 Z'), shape('hatch', 'outline', 'M470,300 L500,376 L400,390 L372,318 Z'), label(600, 480, 'gusset', 456, 356, -1, 46))

export const pleat = () => svg('A pleat: a fold held at the top that opens out below',
  shape('cloth', 'outline', 'M90,170 H678 L720,650 H48 Z'), shape('cloth', 'outline', 'M80,110 H688 V170 H80 Z'), ...[210, 330, 450, 570].map((x, i) => { const b = 48 + ((x - 90) / 588) * 672; return shape('hatch', 'seam', `M${x},170 L${b + 40},650 H${b - 6} Z`) + p('edge', `M${x},170 L${b - 6},650`) }),
  p('outline', 'M48,650 H720'), arrow(330, 710, 430, 710, true))

export const tuck = () => svg('Tucks: narrow folds stitched down along their length',
  shape('cloth', 'outline', 'M80,110 H688 V660 H80 Z'), ...[220, 330, 440, 550].map((x) => shape('hatch', 'edge', `M${x - 30},110 H${x} V480 H${x - 30} Z`) + p('stitch', `M${x + 8},110 V480`) + p('fine', `M${x - 26},480 C${x - 30},520 ${x - 40},560 ${x - 42},600 M${x + 4},480 C${x + 8},520 ${x + 16},560 ${x + 18},600`)))

export const easePleat = () => svg('An ease pleat: a loose fold down the centre back of a lining',
  g('translate(204,60)', shape('inside', 'outline', 'M130,30 C146,48 214,48 230,30 L350,70 C332,150 342,220 376,262 L392,640 H-32 L-16,262 C18,220 28,150 10,70 Z'), shape('cloth', 'edge', 'M116,80 C146,96 214,96 244,80 L322,104 C308,170 316,230 346,270 L360,610 H0 L14,270 C44,230 52,170 38,104 Z'), shape('hatch', 'edge', 'M180,92 H214 L226,610 H180 Z'), p('stitch', 'M218,92 V160')), label(100, 180, 'lining', 296, 260, 1, 42), label(640, 300, 'fold', 404, 330, -1, 34))

export const casing = () => svg('A casing: a tunnel of cloth with a cord or elastic running through it',
  shape('cloth', 'outline', 'M110,180 H640 V680 H110 Z'), shape('hatch', 'outline', 'M110,180 H640 V270 H110 Z'), p('stitch', 'M110,260 H640'),
  `<path d="M640,224 C700,224 720,260 712,310 C704,360 670,360 680,410 M110,224 C60,224 40,250 46,300 C52,340 76,350 66,400" fill="none" stroke="#111" stroke-width="20"/><path d="M632,224 C700,224 720,260 712,310 C704,360 670,360 680,410 M118,224 C60,224 40,250 46,300 C52,340 76,350 66,400" fill="none" stroke="#fff" stroke-width="13"/>`, p('fine', 'M140,274 v60 M200,274 v90 M270,274 v50 M340,274 v80 M410,274 v60 M480,274 v90 M550,274 v50 M610,274 v70'), p('edge', 'M640,180 V270 M110,180 V270'))

const trousers = (...b) => [shape('cloth', 'outline', TROUSERS), shape('cloth', 'outline', 'M224,50 H544 V92 H224 Z'), ...b]
export const rise = () => svg('The rise: from the crotch up to the waist', ...trousers(p('seam', 'M384,92 V330'), p('fine', 'M384,330 H680 M544,50 H680')), arrow(664, 54, 664, 326, true), text(664, 370, 'rise'))
export const fly = () => svg('The fly: the front opening of trousers', ...trousers(p('seam', 'M384,92 V330'), shape('hatch', 'edge', 'M384,92 H432 V230 C432,270 410,290 384,296 Z')), circle('edge', 400, 71, 9, '#fff'), label(660, 190, 'fly', 434, 190, -1, 28))
export const flyShield = () => svg('The fly shield: the strip behind the zip',
  shape('cloth', 'outline', 'M60,130 H330 V690 H90 Z'), shape('cloth', 'outline', 'M708,130 H470 V690 H690 Z'), shape('hatch', 'outline', 'M330,130 H470 V560 C470,600 420,610 330,610 Z'), shape('cloth', 'outline', 'M50,80 H340 V136 H50 Z'), shape('cloth', 'outline', 'M462,80 H718 V136 H462 Z'),
  p('edge', 'M330,136 L388,500 M470,136 L400,500 V600'), `<path d="M338,150 L388,490 M462,150 L400,490" fill="none" stroke="#111" stroke-width="9" stroke-dasharray="5 5" stroke-linecap="butt"/>`, rect('edge', 384, 470, 20, 34, 5, '#fff'), text(400, 740, 'shield'), p('seam', 'M400,712 V590'))
export const crotchSeam = () => svg('The crotch seam: the curved seam that joins the two legs, front waist to back waist',
  ...trousers(), `<path d="M384,92 V330" stroke="#111" stroke-width="9"/>`, label(660, 230, 'crotch', 390, 240, -1, 48), text(660, 262, 'seam', 28))
export const inseamAndOutseam = () => svg('The inseam runs down the inside of the leg, the outseam down the outside', ...trousers(p('seam', 'M384,92 V330')),
  `<path d="M384,330 L424,700 M544,92 L600,700" stroke="#111" stroke-width="9" fill="none"/>`, label(680, 440, 'outseam', 586, 500, -1, 60), text(240, 740, 'inseam', 28), p('seam', 'M292,728 L412,610'))
