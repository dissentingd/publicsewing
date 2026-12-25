// Tools: measuring, marking, cutting, sewing and pressing
import { arrow, circle, clip, closeup, ellipse, g, p, rect, shape, solid, svg, text } from './lib.mjs'

const ticks = (n, x0, dx, y, long, short, every) =>
  Array.from({ length: n }, (_, i) => `M${(x0 + i * dx).toFixed(1)},${y} v${i % every ? short : long}`).join(' ')

export const tapeMeasure = () => svg('A tape measure, partly unrolled',
  // the roll standing on its edge, then the tape running off along the table
  circle('outline', 270, 424, 182, '#fff'),
  ...[156, 130, 104, 78].map((r) => circle('seam', 270, 424, r)),
  circle('edge', 270, 424, 48, '#fff'),
  shape('cloth', 'outline', 'M270,606 C330,606 350,548 420,548 H716 V606 Z'),
  p('seam', ticks(15, 440, 19, 549, 30, 16, 5)),
  text(449, 600, '1', 22), text(544, 600, '2', 22), text(639, 600, '3', 22),
  rect('ink', 704, 547, 14, 60, 2))

export const clearRuler = () => svg('A clear ruler laid over a pattern edge, whose line shows through it',
  p('outline', 'M44,250 C240,330 470,440 724,610'),
  g('rotate(-14 384 400)',
    `<rect x="60" y="300" width="650" height="170" rx="6" fill="#fff" fill-opacity=".82"/>`, rect('outline', 60, 300, 650, 170, 6),
    p('seam', ticks(31, 85, 20, 301, 34, 18, 5)), p('fine', 'M60,370 H710 M60,410 H710 M60,440 H710 M185,340 V470 M285,340 V470 M385,340 V470 M485,340 V470 M585,340 V470'),
    ...[1, 2, 3, 4, 5].map((n) => text(85 + n * 100 + 14, 360, n, 24))),
  p('seam', 'M44,250 C240,330 470,440 724,610'))

export const frenchCurve = () => svg('A French curve set against a neckline',
  p('bold', 'M96,250 C130,420 260,560 470,600'),
  shape('cloth', 'outline', 'M120,220 C146,400 270,536 480,574 C600,594 690,540 690,440 C690,360 630,306 556,306 C500,306 462,340 462,386 C462,422 488,446 520,446 C494,470 440,470 392,436 C320,384 262,296 236,196 C222,142 170,120 138,150 C118,168 114,192 120,220 Z'),
  shape('cloth', 'edge', 'M548,360 C590,352 632,386 632,440 C632,500 584,526 530,516 C580,500 600,470 596,436 C592,406 572,390 540,392 C522,392 524,364 548,360 Z'),
  shape('cloth', 'edge', 'M176,196 C190,190 200,200 204,214 C226,300 276,384 344,444 C262,398 194,308 168,222 C164,208 166,200 176,196 Z'),
  p('seam', 'M133,262 l16,-7 M147,305 l16,-8 M166,346 l15,-10 M190,386 l14,-11 M219,424 l12,-13 M253,458 l10,-14 M291,489 l8,-15 M333,515 l6,-16 M378,536 l5,-17 M425,552 l3,-17'))

export const tailorSChalk = () => svg("Tailor's chalk and the line it has drawn on cloth",
  shape('cloth', 'outline', 'M250,190 C330,166 440,160 530,178 C566,250 596,330 610,404 C500,440 290,452 176,424 C190,340 214,260 250,190 Z'),
  p('edge', 'M176,424 C182,446 186,456 194,462 C300,486 500,474 602,440 C608,430 610,418 610,404'),
  p('seam', 'M250,190 C262,250 230,360 194,428 M530,178 C520,240 560,340 594,408'),
  `<path d="M80,560 C250,520 480,520 690,470" fill="none" stroke="#999" stroke-width="11" stroke-dasharray="26 5 14 4"/>`,
  p('outline', 'M44,640 C200,600 520,610 724,560'))

export const markingPen = () => svg('A marking pen drawing a dotted line on cloth',
  g('rotate(-38 384 384)',
    solid('<path d="M250,350 H640 Q660,350 660,384 Q660,418 640,418 H250 Z"/><path d="M250,356 L196,372 V396 L250,412 Z"/>'),
    shape('fold', 'edge', 'M196,374 L166,381 V387 L196,394 Z'),
    p('edge', 'M250,350 V418 M470,350 V418'), p('seam', 'M196,372 V396 M490,366 H640 M490,350 V366')),
  p('bold', 'M70,600 C120,606 160,590 214,528'),
  p('outline', 'M40,690 C220,640 500,690 728,640'))

export const tracingWheel = () => svg('A tracing wheel leaving a line of dots across a pattern',
  shape('cloth', 'outline', 'M60,560 L520,500 L716,600 L250,700 Z'),
  g('rotate(-34 300 470)',
    solid('<path d="M420,448 H690 Q724,448 724,470 Q724,492 690,492 H420 Q400,492 400,470 Q400,448 420,448 Z"/><path d="M404,460 H340 V480 H404 Z"/>'),
    p('edge', 'M404,448 V492'), p('outline', 'M344,460 L286,452 M344,480 L286,488')),
  g('translate(286,520)',
    p('ink', `${Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * Math.PI, b = ((i + 0.5) / 24) * 2 * Math.PI; return `${i ? 'L' : 'M'}${(78 * Math.cos(a)).toFixed(1)},${(78 * Math.sin(a)).toFixed(1)} L${(62 * Math.cos(b)).toFixed(1)},${(62 * Math.sin(b)).toFixed(1)}` }).join(' ')} Z`),
    circle('seam', 0, 0, 56, '#fff'), circle('ink', 0, 0, 10)),
  `<path d="M300,604 L640,584" fill="none" stroke="#111" stroke-width="7" stroke-dasharray="0 19" stroke-linecap="round"/>`)

const bow = (x, y, rx, ry, a) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})"/>`
export const paperScissors = () => svg('Paper scissors: straight handles, cutting a pattern along its line',
  shape('cloth', 'outline', 'M40,120 H728 V360 H40 Z'),
  p('bold', 'M384,120 V340'),
  g('translate(384,0)',
    solid(`<path d="M-58,140 C-40,230 -8,330 24,420 L70,520 L98,506 L54,400 C28,320 -20,220 -58,140 Z"/>${bow(108, 590, 62, 86, -14)}`), ellipse('outline', 110, 594, 36, 58, -14, '#fff'),
    solid(`<path d="M58,140 C40,230 8,330 -24,420 L-70,520 L-98,506 L-54,400 C-28,320 20,220 58,140 Z"/>${bow(-108, 590, 62, 86, 14)}`), ellipse('outline', -110, 594, 36, 58, 14, '#fff'),
    circle('edge', 0, 372, 13, '#fff'), p('seam', 'M-7,379 L7,365')))

export const threadSnips = () => svg('Thread snips cutting a thread end close to a seam',
  p('outline', 'M40,600 H728'), p('stitch', 'M60,622 H708'),
  `<path d="M150,600 C150,560 120,520 164,470 C196,432 170,400 200,380" fill="none" stroke="#111" stroke-width="3"/>`,
  g('rotate(-20 420 400)',
    solid('<path d="M176,392 L372,352 C500,320 640,306 694,372 C704,388 700,400 692,408 C650,350 520,366 392,396 L360,404 Z"/>'),
    solid('<path d="M176,424 L372,464 C500,496 640,510 694,444 C704,428 700,416 692,408 C650,466 520,450 392,420 L360,412 Z"/>'),
    p('seam', 'M196,394 L360,366 M196,422 L360,450'),
    circle('edge', 384, 380, 7, '#fff'), circle('edge', 384, 436, 7, '#fff')))

export const rotaryCutter = () => svg('A rotary cutter running along a ruler on a cutting mat',
  shape('cloth', 'outline', 'M70,470 L560,410 L726,610 L180,700 Z'),
  p('fine', 'M192,455 L317,677 M314,440 L453,655 M437,425 L590,632 M107,547 L614,475 M143,623 L670,543'),
  g('rotate(-40 290 470)',
    solid('<path d="M350,430 H640 Q690,430 690,470 Q690,512 640,512 H360 Q320,512 310,480 Z"/>'),
    p('seam', 'M430,452 H640 M430,490 H640')),
  circle('outline', 268, 486, 96, '#fff'), circle('fine', 268, 486, 84), circle('edge', 268, 486, 30, '#fff'), circle('ink', 268, 486, 9),
  p('bold', 'M284,584 L640,528'))

export const patternWeights = () => svg('Pattern weights holding a paper pattern flat on cloth',
  shape('inside', 'outline', 'M40,500 L300,250 H728 L640,620 H60 Z'),
  shape('cloth', 'edge', 'M150,520 L330,310 C380,340 430,330 470,296 L640,310 L570,560 H170 Z'),
  arrow(420, 530, 470, 370, true),
  ...[[262, 470], [420, 330], [566, 500]].map(([x, y]) => solid(`<ellipse cx="${x}" cy="${y}" rx="56" ry="22"/><rect x="${x - 56}" y="${y - 34}" width="112" height="34"/><ellipse cx="${x}" cy="${y - 34}" rx="56" ry="22"/>`) + ellipse('edge', x, y - 34, 56, 22) + ellipse('edge', x, y - 34, 24, 9, 0, '#444')))

export const sewingMachine = () => svg('A sewing machine',
  solid('<path d="M96,560 H690 V622 H96 Z"/><path d="M150,250 Q150,206 196,206 H610 Q664,206 664,260 V560 H540 V356 H262 V430 H150 Z"/>'),
  p('edge', 'M540,560 H664 M96,560 H690'),
  // needle bar, presser foot, needle plate
  p('outline', 'M206,430 V492'), p('edge', 'M206,492 V548'), p('edge', 'M178,540 H200 M212,540 H238 M192,540 V470 H206'), p('edge', 'M160,560 H254'),
  // hand wheel, stitch dial, spool, thread
  rect('outline', 664, 268, 30, 104, 8, '#fff'), p('seam', 'M664,294 H694 M664,320 H694 M664,346 H694'),
  circle('edge', 602, 300, 28, '#fff'), p('seam', 'M602,300 V280'), circle('edge', 602, 420, 20, '#fff'), p('seam', 'M602,420 L612,408'),
  rect('edge', 460, 136, 56, 66, 4, '#fff'), p('seam', 'M460,152 H516 M460,166 H516 M460,180 H516'), p('edge', 'M488,136 V120 M450,204 H526 M450,134 H526'),
  p('seam', 'M460,160 C380,150 300,170 246,206 M178,290 V356 C178,376 206,376 206,356 V260'))

const needleShaft = (x) => [
  shape('cloth', 'outline', `M${x - 24},110 H${x + 24} V270 L${x + 12},300 V590 L${x},668 L${x - 12},590 V300 L${x - 24},270 Z`),
  p('seam', `M${x + 8},110 V270 M${x},306 V570`), ellipse('edge', x, 604, 4.5, 15, 0, '#444')]
export const machineNeedle = () => svg('Machine needles: a sharp point for wovens, a rounded ball point for knits', needleShaft(170), p('seam', 'M184,612 L372,318 M184,640 L352,592'),
  closeup(500, 236, 150, [], shape('cloth', 'outline', 'M452,60 V250 L500,352 L548,250 V60 Z'), ellipse('edge', 500, 176, 15, 48, 0, '#444')),
  closeup(500, 566, 150, [], shape('cloth', 'outline', 'M452,390 V590 C452,640 478,664 500,664 C522,664 548,640 548,590 V390 Z'), ellipse('edge', 500, 506, 15, 48, 0, '#444')),
  text(690, 246, 'Sharp', 28), text(690, 576, 'Ball', 28))

export const twinNeedle = () => svg('A twin needle, and the two rows of stitching it makes at a hem',
  solid('<path d="M206,90 H254 V230 H206 Z"/><path d="M164,230 H296 V262 H164 Z"/>'), p('seam', 'M240,90 V228'),
  ...[184, 276].map((x) => shape('cloth', 'outline', `M${x - 9},262 H${x + 9} V500 L${x},566 L${x - 9},500 Z`) + ellipse('edge', x, 512, 3.5, 11, 0, '#444')),
  shape('cloth', 'outline', 'M60,600 H708 V704 H60 Z'), p('bold', 'M184,600 V704 M276,600 V704'),
  closeup(548, 330, 156, [], p('inside', 'M380,160 H720 V500 H380 Z'), p('edge', 'M500,160 V500 M596,160 V500'), p('seam', `M500,180 ${Array.from({ length: 8 }, (_, i) => `L${i % 2 ? 500 : 596},${215 + i * 40}`).join(' ')}`)),
  text(548, 530, 'Underneath'))

export const handNeedle = () => svg('Hand needles: a long darner, a sharp and a short between',
  ...[[180, 90, 640], [384, 200, 640], [588, 330, 640]].map(([x, top, end]) =>
    shape('cloth', 'outline', `M${x - 11},${top + 24} Q${x - 11},${top} ${x},${top} Q${x + 11},${top} ${x + 11},${top + 24} C${x + 11},${top + 120} ${x + 7},${end - 90} ${x},${end} C${x - 7},${end - 90} ${x - 11},${top + 120} ${x - 11},${top + 24} Z`) + ellipse('edge', x, top + 44, 4, 26, 0, '#444')),
  text(180, 700, 'Darner'), text(384, 700, 'Sharp'), text(588, 700, 'Between'))

export const pins = () => svg('Pins holding two layers of cloth together along a seam',
  shape('inside', 'outline', 'M60,190 H708 V600 H60 Z'), shape('cloth', 'outline', 'M60,220 H690 V600 H60 Z'), p('stitch', 'M60,290 H690'),
  ...[160, 330, 500].map((x) => [p('outline', `M${x + 10},150 V262 M${x + 10},330 V412`), p('fine', `M${x + 10},262 V330`), circle('outline', x + 10, 138, 17, '#fff'), p('seam', `M${x + 4},262 h12 M${x + 4},330 h12`)]))

export const thread = () => svg('A spool of thread',
  p('outline', 'M480,462 C640,462 700,520 640,580 C580,640 470,600 540,680 C570,710 640,700 700,690'),
  solid('<path d="M250,150 H518 V196 H250 Z"/><path d="M250,560 H518 V606 H250 Z"/><path d="M286,196 H482 V560 H286 Z"/>'),
  p('edge', 'M250,196 H518 M250,560 H518'), p('seam', Array.from({ length: 21 }, (_, i) => `M286,${218 + i * 16} L482,${210 + i * 16}`).join(' ')),
  ellipse('edge', 384, 150, 134, 22, 0, '#fff'), ellipse('edge', 384, 150, 34, 8, 0, '#444'))

export const serger = () => svg('A serger, fed by several cones of thread, and the edge it makes',
  ...[210, 290, 370, 450].map((x) => shape('cloth', 'edge', `M${x - 14},70 H${x + 14} L${x + 30},180 H${x - 30} Z`) + p('fine', `M${x - 19},100 H${x + 19} M${x - 23},128 H${x + 23} M${x - 27},156 H${x + 27} M${x},180 V240`)),
  solid('<path d="M150,190 H510 V214 H150 Z"/><path d="M130,250 Q130,240 150,240 H520 Q548,240 548,270 V500 H110 V450 H250 V360 H130 Z"/>'),
  p('edge', 'M250,360 H548 M330,240 V360'), p('seam', 'M170,262 V340 M210,262 V340 M250,262 V340 M290,262 V340'), rect('outline', 548, 300, 24, 84, 7, '#fff'),
  p('outline', 'M196,360 V430'), p('edge', 'M176,440 H216'), circle('edge', 440, 430, 24, '#fff'), p('seam', 'M440,430 V414'),
  closeup(600, 592, 130, [], p('cloth', 'M440,440 H760 V592 H440 Z'), p('outline', 'M440,592 H760'), p('edge', 'M440,520 H760'),
    p('seam', Array.from({ length: 12 }, (_, i) => `M${450 + i * 28},592 L${462 + i * 28},520 L${478 + i * 28},592`).join(' '))),
  p('outline', 'M40,560 H440'))

export const seamRipper = () => svg('A seam ripper: its long point slides under a stitch, and the blade in the fork cuts it',
  shape('cloth', 'outline', 'M40,470 H728 V700 H40 Z'), p('bold', 'M40,560 H196 M420,560 H728'),
  g('rotate(-28 300 560)',
    solid('<path d="M520,506 H800 V614 H520 Q486,614 486,560 Q486,506 520,506 Z"/><path d="M420,538 H490 V582 H420 Z"/>'),
    shape('cloth', 'outline', 'M424,534 H392 C330,534 260,546 170,566 C250,578 306,580 334,592 C350,602 346,620 330,622 C316,646 380,654 398,622 C408,604 412,586 424,586 Z'),
    p('fold', 'M334,592 C350,602 346,620 330,622 C346,616 362,598 346,586 Z'), circle('ink', 326, 632, 13), p('seam', 'M540,534 H780')),
  `<path d="M196,560 C230,494 330,494 420,560" fill="none" stroke="#111" stroke-width="4.5"/>`)

export const thimble = () => svg('A thimble on a finger, pushing a needle',
  shape('cloth', 'outline', 'M700,250 C600,240 520,250 440,262 V506 C520,516 600,530 700,520'),
  p('seam', 'M620,300 C634,350 634,420 620,470'),
  shape('cloth', 'outline', 'M470,240 L300,270 C230,284 206,330 206,384 C206,440 230,486 300,500 L470,530 Z'), p('edge', 'M446,244 V526'),
  p('ink', [[250, 330], [250, 384], [250, 438], [292, 306], [292, 358], [292, 410], [292, 462], [336, 296], [336, 340], [336, 384], [336, 428], [336, 474], [382, 300], [382, 344], [382, 388], [382, 432], [382, 476]].map(([x, y]) => `M${x - 6},${y} a6,6 0 1 0 12,0 a6,6 0 1 0 -12,0`).join(' ')),
  shape('cloth', 'outline', 'M206,376 H100 L34,384 L100,392 H206 Z'), ellipse('edge', 176, 384, 18, 3, 0, '#444'))

export const iron = () => svg('A steam iron pressing a seam open',
  p('outline', 'M40,600 H728'), p('edge', 'M40,584 H140'),
  shape('cloth', 'outline', 'M110,584 C130,500 220,420 350,404 H620 C650,404 664,430 668,470 L682,584 Z'),
  p('edge', 'M124,546 H678'),
  shape('cloth', 'outline', 'M330,406 C330,300 380,250 470,250 H620 C666,250 676,280 660,310 L640,404 H590 L606,330 C610,312 604,306 590,306 H478 C420,306 392,340 388,404 Z'),
  circle('edge', 476, 464, 32, '#fff'), p('seam', 'M476,464 L494,444'),
  p('seam', 'M90,520 C70,500 104,486 84,462 M60,540 C40,520 72,506 52,482'),
  p('outline', 'M664,290 C710,280 700,200 740,170'))

export const pressCloth = () => svg('A press cloth between the iron and the fabric',
  shape('inside', 'outline', 'M40,560 L170,440 H728 L620,640 H40 Z'),
  shape('cloth', 'outline', 'M150,560 C190,520 230,500 260,476 C400,466 540,490 660,470 C630,520 600,550 580,592 C440,600 300,580 150,560 Z'),
  p('stitch', 'M176,556 C210,524 240,506 268,488 C400,480 530,500 638,484 C612,528 590,552 572,580 C440,586 310,570 176,556'),
  g('translate(150,50) scale(.72)',
    shape('cloth', 'outline', 'M110,584 C130,500 220,420 350,404 H620 C650,404 664,430 668,470 L682,584 Z'), p('edge', 'M124,546 H678'),
    shape('cloth', 'outline', 'M330,406 C330,300 380,250 470,250 H620 C666,250 676,280 660,310 L640,404 H590 L606,330 C610,312 604,306 590,306 H478 C420,306 392,340 388,404 Z')),
  text(380, 556, 'press cloth', 26), text(160, 616, 'fabric', 26))

export const tailorSHam = () => svg("A tailor's ham with a dart laid over its curve",
  shape('cloth', 'outline', 'M100,470 C90,330 230,230 400,240 C560,250 680,330 684,440 C688,560 560,620 400,616 C240,612 108,590 100,470 Z'),
  p('edge', 'M100,470 C220,540 560,540 684,440'),
  p('fine', 'M190,310 L240,524 M300,256 L330,538 M420,242 L420,540 M530,264 L510,532 M620,322 L590,508 M130,400 C260,460 540,450 676,400 M180,320 C300,370 510,360 640,330'),
  shape('cloth', 'outline', 'M250,170 C330,250 470,250 560,190 L600,390 C500,440 380,450 286,420 Z'),
  p('edge', 'M404,232 L432,390 L452,230'), p('seam', 'M432,390 V404'))

export const sleeveBoard = () => svg('A sleeve board with a sleeve pulled over it',
  shape('cloth', 'outline', 'M90,250 H640 C700,250 716,280 716,300 C716,320 700,350 640,350 H90 C66,350 50,330 50,300 C50,270 66,250 90,250 Z'),
  p('edge', 'M56,322 C62,360 74,374 96,374 H640 C700,374 716,340 714,310'),
  shape('cloth', 'outline', 'M100,374 H180 V560 H100 Z'), p('edge', 'M150,374 V560'),
  shape('cloth', 'outline', 'M60,560 H640 L690,600 H40 Z'), p('edge', 'M40,600 V626 H690 V600'),
  shape('cloth', 'outline', 'M330,226 L744,240 V372 L330,404 C314,360 314,270 330,226 Z'), ellipse('edge', 330, 315, 15, 88, 0, '#e4e4e2'), p('stitch', 'M352,316 L744,306'))

export const clapper = () => svg('A clapper held down on a steamed seam',
  shape('inside', 'outline', 'M40,600 L150,500 H728 L640,600 Z'), p('seam', 'M100,556 H680 M120,540 H690 M84,570 H664'),
  shape('cloth', 'outline', 'M150,430 Q150,380 210,380 H610 Q660,380 660,430 V500 Q660,548 610,548 H210 Q150,548 150,500 Z'),
  p('seam', 'M156,470 H654'), p('fine', 'M190,408 C300,396 420,420 620,404 M200,440 C330,430 470,452 630,436 M190,516 C330,500 470,528 620,510'),
  arrow(300, 210, 300, 340), arrow(510, 210, 510, 340))
