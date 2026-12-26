// Cuffed infant sleepsuit on a measured flat jersey body. Front and back are separate half
// bodies; both are cut twice. A rib-faced front/inner-leg opening provides changing access.
import { stripGrain } from './grain.mjs'
import { title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'

const P = (Point, x, y) => new Point(x, y)
const common = (m, o) => {
  const waistY = m.hpsToWaistBack
  const underY = waistY - m.waistToArmpit + m.chest * 0.045
  const crotchY = waistY + m.crotchDepth + m.chest * o.nappyRoom
  const hemY = crotchY + m.inseam * o.babyLegLength
  const bodyW = Math.max(m.chest * (0.25 + o.bodyEase), m.seat * (0.25 + o.seatEase))
  const neckW = m.neck * 0.2 + 2
  const shoulderX = m.shoulderToShoulder * 0.5 + 5
  const hemW = m.ankle * (1 + o.legHemEase) * 0.5
  const innerX = bodyW * 0.25
  const outerX = innerX + hemW
  if (!(hemY > crotchY + 70 && underY > 25 && crotchY > waistY + 40)) throw new Error('baby sleepsuit proportions do not fit this size')
  return { waistY, underY, crotchY, hemY, bodyW, neckW, shoulderX, hemW, innerX, outerX }
}

export const babySuitBodyPart = ({ name, side, nr, options }) => ({
  name,
  options,
  measurements: ['chest', 'seat', 'neck', 'head', 'ankle', 'hpsToWaistBack', 'waistToArmpit', 'crotchDepth', 'inseam', 'shoulderToShoulder'],
  draft: ({ points: p, paths, Path, Point, measurements: m, options: o, store, sa, macro, part, snippets, Snippet }) => {
    const g = common(m, o)
    const front = side === 'front'
    const q = (x, y) => P(Point, x, y)
    p.neckCenter = q(0, front ? m.neck * 0.2 - 10 : 10)
    p.neckShoulder = q(g.neckW, 0)
    p.shoulder = q(g.shoulderX, 12)
    p.underarm = q(g.bodyW, g.underY)
    p.waist = q(g.bodyW, g.waistY)
    p.hip = q(g.bodyW, g.waistY + m.crotchDepth * 0.55)
    p.sideCrotch = q(g.bodyW, g.crotchY)
    p.outerHem = q(g.outerX, g.hemY)
    p.innerHem = q(g.innerX, g.hemY)
    p.fork = q(g.innerX, g.crotchY + m.chest * 0.16)
    p.centerCrotch = q(0, g.crotchY)
    const neck = new Path().move(p.neckCenter)
      .curve(q(g.neckW * 0.42, p.neckCenter.y), q(g.neckW * 0.62, 0), p.neckShoulder)
    const armhole = new Path().move(p.shoulder)
      .curve(q(g.shoulderX - 7, g.underY * 0.55), q(g.bodyW - 12, g.underY * 0.82), p.underarm)
    const sidePath = new Path().move(p.underarm).line(p.waist).curve_(p.hip, p.sideCrotch)
    const crotch = new Path().move(p.fork)
      .curve(q(g.innerX * 0.65, g.crotchY + 5), q(g.innerX * 0.3, g.crotchY), p.centerCrotch)
    const openingEnd = p.innerHem.shiftTowards(p.fork, m.ankle * o.openingAboveHem)
    // Each open edge runs half the snap facing's width past its snap line, so the two sides lap
    // by the whole of it, with the snaps down the middle
    const stand = (m.ankle * o.babyPlacketWidth) / 2
    const past = (pt) => pt.shift(180, stand)
    p.legStandTop = past(p.fork)
    p.legStandEnd = past(openingEnd)
    paths.seam = new Path().move(front ? past(p.neckCenter) : p.neckCenter).line(p.neckCenter).join(neck).line(p.shoulder).join(armhole)
      .join(sidePath).line(p.outerHem).line(p.innerHem).line(openingEnd).line(p.legStandEnd).line(p.legStandTop).line(p.fork).join(crotch)
      .line(front ? past(p.centerCrotch) : p.centerCrotch).close().addClass('fabric')
    if (sa) paths.sa = trimmedOffset(paths.seam, -sa, true).close().addClass('fabric sa')
    paths.armhole = armhole.addClass('help dashed')
    paths.waistMark = new Path().move(q(0, g.waistY)).line(p.waist).addClass('help dashed')
    if (front) {
      paths.snapOpening = new Path().move(p.neckCenter).line(p.centerCrotch).addClass('mark dashed')
      paths.legOpening = new Path().move(p.fork).line(openingEnd).addClass('mark dashed')
      const L = p.neckCenter.dist(p.centerCrotch)
      const count = Math.max(4, Math.ceil(L / 65))
      for (let i = 1; i < count; i++) {
        const y = p.neckCenter.y + (g.crotchY - p.neckCenter.y) * i / count
        snippets[`snap${i}`] = new Snippet('button', q(0, y))
      }
      store.set('babySuit.frontOpening', L)
      store.set('babySuit.legOpening', p.fork.dist(openingEnd))
    } else {
      paths.snapOpening = new Path().move(p.fork).line(openingEnd).addClass('mark dashed')
    }
    for (let i = 0; i < 3; i++) snippets[`snapLeg${i}`] = new Snippet('button', p.fork.shiftFractionTowards(openingEnd, (i + 0.5) / 3))
    store.set(`babySuit.${side}`, { armhole: armhole.length(), side: sidePath.length() + p.sideCrotch.dist(p.outerHem), inseam: p.innerHem.dist(p.fork), hem: g.hemW, bodyW: g.bodyW, neck: neck.length(), crotch: crotch.length(), head: m.head })
    store.cutlist.setCut({ cut: 2, from: 'stretch jersey' })
    macro('grainline', { from: q(g.bodyW * 0.4, g.hemY - 30), to: q(g.bodyW * 0.4, g.underY + 10) })
    title(macro, { at: q(g.bodyW * 0.5, g.waistY + 15), nr, title: side, scale: 0.5 })
    return part
  },
})

export const babySuitSleevePart = ({ name, nr, options, after }) => ({
  name, after, options,
  measurements: ['biceps', 'wrist', 'shoulderToWrist'],
  draft: ({ points: p, paths, Path, Point, measurements: m, options: o, store, sa, macro, part }) => {
    const q = (x, y) => P(Point, x, y)
    const target = (store.get('babySuit.front').armhole + store.get('babySuit.back').armhole) / 2
    const upperW = m.biceps * (0.5 + o.babySleeveEase)
    const lowerW = m.wrist * (0.5 + o.babyWristEase)
    const length = m.shoulderToWrist * o.babySleeveLength
    const cap = (h) => new Path().move(q(0, 0)).curve(q(upperW * 0.28, -h * 0.12), q(upperW * 0.78, h * 0.58), q(upperW, h))
    let lo = 8, hi = Math.max(target, upperW * 2)
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      if (cap(mid).length() < target) lo = mid
      else hi = mid
    }
    const rise = (lo + hi) / 2
    if (rise >= length * 0.65) throw new Error('sleeve cap too deep for arm length')
    p.apex = q(0, 0); p.underarm = q(upperW, rise)
    p.cuffOuter = q(lowerW, length); p.cuffFold = q(0, length)
    paths.seam = new Path().move(p.apex).join(cap(rise)).line(p.cuffOuter).line(p.cuffFold).close().addClass('fabric')
    if (sa) {
      // None along the fold: the cap meets it at a slant, so its allowance is cut off there
      const off = new Path().move(p.cuffFold).line(p.cuffOuter).line(p.underarm).join(cap(rise).reverse()).offset(sa)
      const atFold = off.intersectsX(0).filter((q) => q.y < 0).sort((a, b) => a.y - b.y)[0]
      const round = atFold ? off.split(atFold)[0] : off
      paths.sa = new Path().move(p.cuffFold).line(round.start()).join(round).line(p.apex).addClass('fabric sa')
    }
    store.set('babySuit.sleeve', { cap: cap(rise).length(), target, cuff: 2 * lowerW })
    store.cutlist.setCut({ cut: 2, from: 'stretch jersey', onFold: true })
    macro('cutonfold', { from: p.apex, to: p.cuffFold, grainline: true })
    title(macro, { at: q(upperW * 0.45, length * 0.5), nr, title: 'sleeve', scale: 0.5 })
    return part
  },
})

export const babySuitGussetPart = ({ name, nr, options, after }) => ({
  name, after, options,
  draft: ({ paths, Path, Point, store, sa, macro, part }) => {
    const q = (x, y) => P(Point, x, y)
    const crotch = store.get('babySuit.front').crotch
    const width = crotch * 0.7
    const height = Math.sqrt(crotch ** 2 - width ** 2)
    paths.seam = new Path().move(q(0, 0)).line(q(width, height)).line(q(0, 2 * height)).line(q(-width, height)).close().addClass('fabric')
    if (sa) paths.sa = paths.seam.offset(-sa).addClass('fabric sa')
    store.cutlist.setCut({ cut: 1, from: 'stretch jersey' })
    store.set('babySuit.gusset', { edge: Math.hypot(width, height) })
    macro('grainline', { from: q(0, 2 * height - 15), to: q(0, 15) })
    title(macro, { at: q(0, height), nr, title: 'gusset', scale: 0.4 })
    return part
  },
})

const band = (name, nr, after, options, kind) => ({
  name, after, options,
  measurements: ['ankle', 'wrist'],
  draft: ({ paths, Path, Point, measurements: m, options: o, store, sa, macro, part }) => {
    const q = (x, y) => P(Point, x, y)
    const front = store.get('babySuit.front')
    const back = store.get('babySuit.back')
    const length = kind === 'cuff'
      ? (front.hem + back.hem) * (1 - o.babyCuffStretch)
      : kind === 'wristCuff'
        ? store.get('babySuit.sleeve').cuff * (1 - o.babyWristCuffStretch)
        : kind === 'frontFacing'
          ? store.get('babySuit.frontOpening')
          : store.get('babySuit.legOpening')
    const width = kind === 'cuff'
      ? m.ankle * o.babyCuffHeight * 2
      : kind === 'wristCuff'
        ? m.wrist * o.babyWristCuffHeight * 2
        : m.ankle * o.babyPlacketWidth * 2
    paths.seam = new Path().move(q(0, 0)).line(q(length, 0)).line(q(length, width)).line(q(0, width)).close().addClass('fabric')
    if (sa) paths.sa = paths.seam.offset(-sa).addClass('fabric sa')
    paths.fold = new Path().move(q(0, width / 2)).line(q(length, width / 2)).addClass('help dashed')
    store.cutlist.setCut({ cut: kind === 'legFacing' ? 4 : 2, from: kind.endsWith('Facing') ? 'stretch jersey' : 'stretch rib' })
    store.set(`babySuit.${kind}`, { length, width })
    // A facing lies along its length; a rib cuff across it, so it stretches round the wrist or ankle
    if (kind.endsWith('Facing')) stripGrain({ macro, Point }, { length, width })
    else macro('grainline', { from: q(length * 0.2, width * 0.9), to: q(length * 0.2, width * 0.1) })
    title(macro, { at: q(length / 2, width / 2), nr, title: kind, scale: 0.35 })
    return part
  },
})

export const babySuitCuffPart = ({ name, nr, options, after }) => band(name, nr, after, options, 'cuff')
export const babySuitWristCuffPart = ({ name, nr, options, after }) => band(name, nr, after, options, 'wristCuff')
export const babySuitFrontFacingPart = ({ name, nr, options, after }) => band(name, nr, after, options, 'frontFacing')
export const babySuitLegFacingPart = ({ name, nr, options, after }) => band(name, nr, after, options, 'legFacing')
