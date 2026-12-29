// Bella on shoulders that slope more than LEVEL degrees, the slope of every standard size. Those, and any flatter, are drafted
// exactly as FreeSewing drafts them. On steeper ones two things go wrong, and are put right here:
//
// - The shoulder seams part. Bella slopes the back more than the front by a share of the slope, so the back's seam grows
//   longer than the front's: 5 mm of ease on a level women's 36, 10 mm at 20 degrees, 19 mm at 27. Here the slope is
//   shared out so that the ease stays as it was; the two together still slope as the wearer does.
// - The armhole drops. Bella measures it down from the shoulder's tip, so it goes down with it: on a women's 36, 2.4 cm at
//   20 degrees and 5.2 cm at 27, though the wearer's armpit is where it was (3D drapes of a one-shoulder dress showed
//   it). Here the extra drop stops at the wearer's own armpit (`waistToArmpit`), and never lifts the armhole above where
//   a level shoulder has it.

const LEVEL = 13

/** A half's shoulder at a slope (degrees), as Bella places it: how far its tip lies below the neck point, and the seam's length */
function shoulder({ measurements: m, options: o }, side, slope, shareBack = o.shoulderSlopeBack) {
  const back = side === 'back'
  const x = ((m.shoulderToShoulder * (1 + o.shoulderToShoulderEase)) / 2) * (back ? 1 : o.frontShoulderWidth)
  const across = x - m.neck * (back ? o.neckWidthBack : o.neckWidthFront)
  const angle = (slope * (back ? shareBack : 2 - shareBack) * Math.PI) / 180
  return { drop: across * Math.tan(angle), length: across / Math.cos(angle) }
}

/** The back's share of the slope (Bella's `shoulderSlopeBack`; 1 is even) that leaves it no more ease than on a level shoulder */
function evenShare(sh) {
  const { measurements: m, options: o } = sh
  const ease = (slope, share) => shoulder(sh, 'back', slope, share).length - shoulder(sh, 'front', slope, share).length
  const kept = ease(LEVEL, o.shoulderSlopeBack)
  let [lo, hi] = [1, o.shoulderSlopeBack]
  if (!(hi > lo) || ease(m.shoulderSlope, hi) <= kept) return hi
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (ease(m.shoulderSlope, mid) > kept) hi = mid
    else lo = mid
  }
  return lo
}

/** How much less deep (mm) each half's armhole is cut: what the back's drops past the armpit, the front's in proportion */
function lessDeep(sh, side, share) {
  const { measurements: m, options: o } = sh
  const added = (half) => shoulder(sh, half, m.shoulderSlope, share).drop - shoulder(sh, half, LEVEL).drop
  const back = added('back')
  if (!(back > 0)) return 0
  const top = m.hpsToWaistBack * o.armholeDepth + shoulder(sh, 'back', LEVEL).drop
  const armpit = 'waistToArmpit' in m && m.waistToArmpit > 0 ? m.hpsToWaistBack - m.waistToArmpit : top
  const past = Math.min(1, Math.max(0, (top + back - Math.max(top, armpit)) / back))
  return past * added(side)
}

/** Bella's back or front (`side`), drafted for sloping shoulders */
export const onSlope = (part, side) => ({
  ...part,
  optionalMeasurements: [...(part.optionalMeasurements ?? []), 'waistToArmpit'],
  draft: (sh) => {
    const { measurements: m, options } = sh
    if (!(m.shoulderSlope > LEVEL)) return part.draft(sh)
    const shoulderSlopeBack = evenShare(sh)
    const armholeDepth = options.armholeDepth - lessDeep(sh, side, shoulderSlopeBack) / m.hpsToWaistBack
    return part.draft({ ...sh, options: { ...options, shoulderSlopeBack, armholeDepth } })
  },
})
