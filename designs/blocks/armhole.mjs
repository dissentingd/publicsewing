// Where Bella's armhole ends on sloping shoulders. Bella measures it down from the shoulder's tip, so a shoulder that slopes
// more takes the whole armhole down with it: on a women's 36, 2.5 cm at 20 degrees and 5 cm at 27, though the wearer's
// armpit is where it was (3D drapes of a one-shoulder dress showed it). Here the extra drop stops at the wearer's
// own armpit (`waistToArmpit`). It never lifts the armhole above where a shoulder of LEVEL degrees puts it, the slope of
// every standard size, so those are drafted exactly as FreeSewing drafts them.

const LEVEL = 13

/** How far below the neck point a half's shoulder tip lies at a slope (degrees), as Bella places it */
function tip({ measurements: m, options: o }, side, slope) {
  const back = side === 'back'
  const x = ((m.shoulderToShoulder * (1 + o.shoulderToShoulderEase)) / 2) * (back ? 1 : o.frontShoulderWidth)
  const hps = m.neck * (back ? o.neckWidthBack : o.neckWidthFront)
  const angle = slope * (back ? o.shoulderSlopeBack : 2 - o.shoulderSlopeBack)
  return (x - hps) * Math.tan((angle * Math.PI) / 180)
}

/** The share (0-1) of the drop a steeper slope adds that is past the armpit, on the back; the front gives up the same share */
function past(sh) {
  const { measurements: m, options: o } = sh
  const level = tip(sh, 'back', LEVEL)
  const added = tip(sh, 'back', m.shoulderSlope) - level
  if (!(added > 0)) return 0
  const top = m.hpsToWaistBack * o.armholeDepth + level
  const armpit = 'waistToArmpit' in m && m.waistToArmpit > 0 ? m.hpsToWaistBack - m.waistToArmpit : top
  return Math.min(1, Math.max(0, (top + added - Math.max(top, armpit)) / added))
}

/** Bella's back or front (`side`), its armhole kept up at the armpit */
export const atArmpit = (part, side) => ({
  ...part,
  optionalMeasurements: [...(part.optionalMeasurements ?? []), 'waistToArmpit'],
  draft: (sh) => {
    const share = past(sh)
    if (share < 0.001) return part.draft(sh)
    const { measurements: m, options } = sh
    const less = share * (tip(sh, side, m.shoulderSlope) - tip(sh, side, LEVEL))
    return part.draft({ ...sh, options: { ...options, armholeDepth: options.armholeDepth - less / m.hpsToWaistBack } })
  },
})
