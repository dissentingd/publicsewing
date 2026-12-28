// FreeSewing's Titan (trouser block) under PublicSewing's landmark names. Titan's other names
// (knee, kneeIn, kneeOut, floor, ...) are used as they are.
import { back, front } from '@freesewing/titan'

/** The top edge tipped: down at the centre front by `by`, up as much at the centre back, on the centre seam's own line */
function dip({ points }, back, by) {
  if (!by) return
  const start = back ? points.crossSeamCurveStart : points.crotchSeamCurveStart
  const top = points.styleWaistIn
  points.styleWaistIn = back ? start.shiftOutwards(top, by) : top.shiftTowards(start, Math.min(by, top.dist(start) * 0.8))
}

/**
 * Titan lowers the leg's top edge from the wearer's waist to leave room for a band, by its own `waistbandWidth`: about
 * 3% of waist to floor, rounded to an elastic's width. A design that sews on a band of its own `waistbandHeight` sets
 * `bandRoom`: the leg is then lowered by just that much, so that the band's top is at the waist. Not with a band cut on
 * to the leg (`continuousBand`), which stands above it. Store: `trousers.lowered`, how much further that is than Titan's
 * 3%, for what is measured from the leg's top but belongs at a place on the body (lib/trousers.mjs).
 *
 * A band cut out of the leg's own top needs no room. There `waistDrop` says how far below the waist the top sits at the
 * side, as a share of waist to seat, and `waistDip` how much lower it is at the centre front than at the centre back.
 */
const withBandRoom = (part) => ({
  ...part,
  draft: (sh) => {
    const { options, absoluteOptions, measurements, store } = sh
    const on = (name) => name in options && options[name]
    if (on('bandRoom') && !on('continuousBand')) {
      absoluteOptions.waistbandWidth = measurements.waistToFloor * options.waistbandHeight
      store.set('trousers.lowered', measurements.waistToFloor * (options.waistbandHeight - 0.03))
    }
    if (!('waistDrop' in options)) return part.draft(sh)
    absoluteOptions.waistbandWidth = Math.max(measurements.waistToSeat * options.waistDrop, 0.01) // (FreeSewing takes no 0 here)
    store.set('trousers.lowered', absoluteOptions.waistbandWidth - measurements.waistToFloor * 0.03)
    const out = part.draft(sh)
    dip(sh, part.name.endsWith('back'), (measurements.waistToSeat * (options.waistDip ?? 0)) / 2)
    return out
  },
})

// (Titan drafts one leg from the other: both must be the lowered ones)
const wrapped = new Map([back, front].map((part) => [part, withBandRoom(part)]))
const swap = (list) => (Array.isArray(list) ? list.map((p) => wrapped.get(p) ?? p) : (wrapped.get(list) ?? list))
for (const part of wrapped.values()) for (const key of ['from', 'after']) if (part[key]) part[key] = swap(part[key])

/** How wide a drafted leg is level with the crotch point: its share of the thigh (`titan.thigh`, and `titan.leg`, the curve it's measured on, for `trouserLeg`'s `fitThigh`) */
const measureThigh = (part, side) => {
  const { draft } = part
  part.draft = (sh) => {
    const out = draft(sh)
    const { points, Path, store } = sh
    const seam = new Path().move(points.seatOut)
    if (side === 'back') seam.curve(points.seatOutCp1, points.kneeOutCp2, points.kneeOut)
    else seam.curve(points.seatOutCp2, points.kneeOutCp1, points.kneeOut)
    const at = seam.intersectsY(points.fork.y)[0]
    if (at) store.set(['titan', 'thigh', side], Math.abs(at.x - points.fork.x))
    store.set(['titan', 'top', side], points.styleWaistIn.dist(points.styleWaistOut)) // its share of the top edge, for `trouserLeg`'s `bandBelow`
    const cps = side === 'back' ? ['seatOutCp1', 'kneeOutCp2'] : ['seatOutCp2', 'kneeOutCp1']
    store.set(['titan', 'leg', side], Object.fromEntries(Object.entries({ seatOut: 'seatOut', seatCp: cps[0], kneeCp: cps[1], kneeOut: 'kneeOut', knee: 'knee', fork: 'fork' }).map(([k, p]) => [k, points[p].clone()])))
    return out
  }
}
measureThigh(wrapped.get(back), 'back')
measureThigh(wrapped.get(front), 'front')

export const titan = {
  parts: { back: wrapped.get(back), front: wrapped.get(front) },
  landmarks: {
    crotchPoint: 'fork', // inseam meets the crotch seam
    waistIn: 'styleWaistIn', // waist at CB / CF
    waistOut: 'styleWaistOut', // waist at the outseam
    sideSeat: 'seatOut', // outseam at the seat line
  },
}
