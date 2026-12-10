// A single, outseam-free leg for four-way stretch knit leggings. The front and back occupy
// opposite sides of the grainline; the two cut copies join at the inseams and crotch curves.
import { title } from './coat.mjs'

export const knitLegPart = ({ name, nr, options }) => ({
  name,
  options,
  measurements: ['waist', 'seat', 'knee', 'ankle', 'waistToSeat', 'waistToUpperLeg', 'waistToKnee', 'waistToFloor'],
  draft: ({ points: p, paths, Path, Point, measurements: m, options: o, store, sa, macro, part }) => {
    const P = (x, y) => new Point(x, y)
    const seat = m.seat * (1 + o.seatEase)
    const knee = m.knee * (1 + o.kneeEase)
    const ankle = m.ankle * (1 + o.leggingAnkleEase)
    // The elastic edge must stretch over the seat to pull on. Limit the required extension to
    // 50% even when the fabric itself stretches further.
    const waist = Math.max(m.waist * (1 + o.waistEase), seat / 1.5)
    const casing = m.waistToUpperLeg * o.leggingCasingDepth
    const hipY = casing + m.waistToSeat
    const crotchY = casing + m.waistToUpperLeg
    const kneeY = casing + m.waistToKnee
    const hemY = casing + m.waistToFloor * o.legLength
    const fForkX = -seat * (0.23 + o.leggingFrontExtension)
    const bForkX = seat * (0.27 + o.leggingBackExtension)
    const fKneeX = -knee * 0.24
    const bKneeX = knee * 0.26
    const fDx = fKneeX - fForkX
    const bDx = bForkX - bKneeX
    const frontRise = kneeY - crotchY
    const legToKnee = Math.hypot(fDx, frontRise)
    const backForkY = kneeY - Math.sqrt(Math.max(100, legToKnee ** 2 - bDx ** 2))
    if (backForkY <= hipY + 10 || hemY <= kneeY + 60) throw new Error('legging leg proportions do not fit this size')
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
    p.frontHem = P(-ankle * 0.24, hemY)
    p.backHem = P(ankle * 0.26, hemY)
    const frontCrotch = new Path().move(p.frontWaist)
      .curve(P(p.frontWaist.x - seat * 0.02, casing + (hipY - casing) * 0.5), P(p.frontHip.x + 10, hipY - 20), p.frontHip)
      .curve(P(p.frontHip.x - 10, hipY + 20), P(p.frontFork.x - 6, crotchY - 15), p.frontFork)
    const backCrotch = new Path().move(p.backFork)
      .curve(P(p.backFork.x + 8, backForkY - 15), P(p.backHip.x + 10, hipY + 20), p.backHip)
      .curve(P(p.backHip.x - 10, hipY - 20), P(p.backWaist.x + seat * 0.02, casing + (hipY - casing) * 0.5), p.backWaist)
    paths.seam = new Path().move(p.frontTop).line(p.frontWaist).join(frontCrotch)
      .line(p.frontKnee).line(p.frontHem).line(p.backHem).line(p.backKnee)
      .line(p.backFork).join(backCrotch).line(p.backTop).close().addClass('fabric')
    if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
    paths.waistFold = new Path().move(p.frontWaist).line(p.backWaist).addClass('help dashed')
    const hemDepth = m.waistToFloor * o.hemDepth
    paths.hemFold = new Path().move(P(p.frontHem.x, hemY - hemDepth)).line(P(p.backHem.x, hemY - hemDepth)).addClass('help dashed')
    paths.hipLine = new Path().move(p.frontHip).line(p.backHip).addClass('help dashed')
    paths.kneeLine = new Path().move(p.frontKnee).line(p.backKnee).addClass('help dashed')
    macro('grainline', { from: P(0, hemY - 35), to: P(0, casing + 35) })
    store.cutlist.setCut({ cut: 2, from: 'four-way stretch knit' })
    store.set('knitLeg', {
      seat: seat, knee, ankle, waist,
      frontInseam: p.frontFork.dist(p.frontKnee) + p.frontKnee.dist(p.frontHem),
      backInseam: p.backFork.dist(p.backKnee) + p.backKnee.dist(p.backHem),
      casing, hemDepth,
    })
    title(macro, { at: P(0, hipY + 40), nr, title: 'leg', scale: 0.5 })
    return part
  },
})
