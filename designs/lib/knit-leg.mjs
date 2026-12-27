// A single, outseam-free leg for four-way stretch knit leggings. The front and back occupy
// opposite sides of the grainline; the two cut copies join at the inseams and crotch curves. A leg that
// ends above the knee is cut off on the lines from the fork to it, both inseams the same length; the
// knee points are then the hem's. Cut once a side, the piece goes the whole way round the knee and ankle. One that
// ends between them is cut off on the taper. `heelStretch`: how far the ankle may stretch over the heel
// (0-1); it's drawn wider where that isn't enough. `material`: what it's cut from. `shorts`: a leg that always ends
// above the knee, `shortsInseam` (an option) of the way there from the fork, its waist edge plain for a band.
import { title } from './coat.mjs'

export const knitLegPart = ({ name, nr, options, heelStretch = 0.7, material = 'four-way stretch knit', shorts = false, enabled = () => true }) => ({
  name,
  options,
  measurements: ['waist', 'seat', 'knee', ...(shorts ? [] : ['ankle', 'heel']), 'waistToSeat', 'waistToUpperLeg', 'waistToKnee', 'waistToFloor'],
  draft: ({ points: p, paths, Path, Point, measurements: m, options: o, store, sa, macro, part }) => {
    if (!enabled(o)) return part.hide()
    const P = (x, y) => new Point(x, y)
    const seat = m.seat * (1 + o.seatEase)
    const [front, back] = [0.48, 0.52]
    const knee = m.knee * (1 + o.kneeEase)
    const ankle = shorts ? knee : Math.max(m.ankle * (1 + o.leggingAnkleEase), m.heel / (1 + heelStretch))
    // The elastic edge must stretch over the seat to pull on. Limit the required extension to
    // 50% even when the fabric itself stretches further.
    // That is the wearer's own seat, however closely the leg is cut to it, or the leg's where it's bigger
    // (but not on shorts, whose waist is their skirt's too).
    const waist = Math.max(m.waist * (1 + o.waistEase), (shorts ? m.seat : Math.max(m.seat, seat)) / 1.5)
    const casing = shorts ? 0 : m.waistToUpperLeg * o.leggingCasingDepth
    const hipY = casing + m.waistToSeat
    const crotchY = casing + m.waistToUpperLeg
    const kneeY = casing + m.waistToKnee
    const hemY = shorts ? crotchY + Math.max(38, (kneeY - crotchY) * o.shortsInseam) : casing + m.waistToFloor * o.legLength
    const fForkX = -seat * (0.23 + o.leggingFrontExtension)
    const bForkX = seat * (0.27 + o.leggingBackExtension)
    const fKneeX = -knee * front
    const bKneeX = knee * back
    const fDx = fKneeX - fForkX
    const bDx = bForkX - bKneeX
    const frontRise = kneeY - crotchY
    // The leg reaches the ankle's width at the ankle, not at a cropped hem above it
    const ankleY = casing + m.waistToFloor * 0.95
    const hem = hemY < ankleY ? ankle + ((knee - ankle) * (ankleY - hemY)) / (ankleY - kneeY) : ankle
    const short = shorts || hemY < kneeY + 60
    // The back fork sits where the whole back inseam, fork to hem, is as long as the front's
    const lower = (share) => (short ? 0 : Math.hypot((knee - hem) * share, hemY - kneeY))
    const legToKnee = Math.hypot(fDx, frontRise) + lower(front) - lower(back)
    const backForkY = kneeY - Math.sqrt(Math.max(100, legToKnee ** 2 - bDx ** 2))
    if (backForkY <= hipY + 10 || hemY <= crotchY + 30) throw new Error('legging leg proportions do not fit this size')
    p.frontTop = P(-waist * 0.24, 0)
    p.backTop = P(waist * 0.26, 0)
    p.frontWaist = P(p.frontTop.x, casing)
    p.backWaist = P(p.backTop.x, casing)
    p.frontHip = P(-seat * 0.23, hipY)
    p.backHip = P(seat * 0.27, hipY)
    p.frontFork = P(fForkX, crotchY)
    p.backFork = P(bForkX, backForkY)
    p.frontKnee = P(fKneeX, kneeY)
    p.backKnee = P(bKneeX, kneeY)
    p.frontHem = P(-hem * front, hemY)
    p.backHem = P(hem * back, hemY)
    if (short) {
      const t = Math.min(1, (hemY - crotchY) / frontRise)
      p.frontHem = p.frontFork.shiftFractionTowards(p.frontKnee, t)
      p.backHem = p.backFork.shiftFractionTowards(p.backKnee, t)
      p.frontKnee = p.frontHem.clone()
      p.backKnee = p.backHem.clone()
    }
    const frontCrotch = new Path().move(p.frontWaist)
      .curve(P(p.frontWaist.x - seat * 0.02, casing + (hipY - casing) * 0.5), P(p.frontHip.x + 10, hipY - 20), p.frontHip)
      .curve(P(p.frontHip.x - 10, hipY + 20), P(p.frontFork.x - 6, crotchY - 15), p.frontFork)
    const backCrotch = new Path().move(p.backFork)
      .curve(P(p.backFork.x + 8, backForkY - 15), P(p.backHip.x + 10, hipY + 20), p.backHip)
      .curve(P(p.backHip.x - 10, hipY - 20), P(p.backWaist.x + seat * 0.02, casing + (hipY - casing) * 0.5), p.backWaist)
    if (shorts) {
      paths.crotchFront = frontCrotch.clone().hide()
      paths.crotchBack = backCrotch.clone().hide()
    }
    paths.seam = (shorts ? frontCrotch.clone() : new Path().move(p.frontTop).line(p.frontWaist).join(frontCrotch))
      .line(short ? p.frontHem : p.frontKnee)
    if (!short) paths.seam.line(p.frontHem)
    paths.seam.line(p.backHem)
    if (!short) paths.seam.line(p.backKnee)
    paths.seam = paths.seam
      .line(p.backFork).join(backCrotch)
    if (!shorts) paths.seam.line(p.backTop)
    paths.seam = paths.seam.close().addClass('fabric')
    if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
    if (!shorts) paths.waistFold = new Path().move(p.frontWaist).line(p.backWaist).addClass('help dashed')
    const hemDepth = m.waistToFloor * o.hemDepth
    paths.hemFold = new Path().move(P(p.frontHem.x, p.frontHem.y - hemDepth)).line(P(p.backHem.x, p.backHem.y - hemDepth)).addClass('help dashed')
    paths.hipLine = new Path().move(p.frontHip).line(p.backHip).addClass('help dashed')
    if (!short) paths.kneeLine = new Path().move(p.frontKnee).line(p.backKnee).addClass('help dashed')
    macro('grainline', { from: P(0, p.frontHem.y - 35), to: P(0, casing + 35) })
    store.cutlist.setCut({ cut: 2, from: material })
    store.set('knitLeg', {
      seat, knee, ankle, hem: p.backHem.x - p.frontHem.x, waist,
      frontInseam: p.frontFork.dist(p.frontKnee) + p.frontKnee.dist(p.frontHem),
      backInseam: p.backFork.dist(p.backKnee) + p.backKnee.dist(p.backHem),
      casing, hemDepth,
    })
    title(macro, { at: P(0, hipY + 40), nr, title: 'leg', scale: 0.5 })
    return part
  },
})
