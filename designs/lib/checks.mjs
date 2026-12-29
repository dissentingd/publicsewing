// Sanity checks on the measurements a visitor enters: a warning in the pattern tool (its Flags menu)
// when one is badly out of proportion with another, which usually means a slip or the wrong units.
// The limits are well outside every size set we hold (test/measurement-checks.test.mjs checks them
// against all of them), so an unusual body shouldn't set them off. Each is a warning, never a stop.

// [measurement, compared with, lowest ratio, highest ratio]
const proportions = [
  ['neck', 'chest', 0.25, 0.7],
  ['waist', 'chest', 0.5, 1.5],
  ['seat', 'chest', 0.65, 1.6],
  ['biceps', 'chest', 0.15, 0.55],
  ['wrist', 'biceps', 0.25, 1.1],
  ['shoulderToShoulder', 'chest', 0.25, 0.7],
  ['highBust', 'chest', 0.75, 1.2],
  ['knee', 'seat', 0.2, 0.7],
  ['hpsToWaistBack', 'chest', 0.25, 0.8],
  ['waistToFloor', 'chest', 0.6, 2],
  ['hpsToWaistFront', 'hpsToWaistBack', 0.85, 1.35],
]
// Each of these has to be shorter than the next
const shorterThan = [
  ['shoulderToElbow', 'shoulderToWrist'],
  ['waistToArmpit', 'hpsToWaistBack'],
  ['waistToHips', 'waistToSeat'],
  ['waistToSeat', 'waistToKnee'],
  ['waistToKnee', 'waistToFloor'],
]
const chestRange = [300, 2200] // mm: below or above this, most likely the wrong units
const slopeRange = [0, 40] // degrees

const words = (m) =>
  m
    .replace(/^hps/, 'HPS')
    .replace(/[A-Z]/g, (c, i) => (i === 0 ? c : ` ${c.toLowerCase()}`))
    .replace(/^H p s/, 'HPS')
    .replace(/^[a-z]/, (c) => c.toUpperCase())

/** What looks wrong with these measurements (mm, shoulder slope in degrees), in plain words */
export function measurementProblems(m) {
  const out = []
  if (m.chest !== undefined && (m.chest < chestRange[0] || m.chest > chestRange[1]))
    out.push(`Chest is ${Math.round(m.chest / 10)} cm: are the units right?`)
  if (m.shoulderSlope !== undefined && (m.shoulderSlope < slopeRange[0] || m.shoulderSlope > slopeRange[1]))
    out.push(`Shoulder slope is ${m.shoulderSlope}°: about 13° is typical.`)
  for (const [a, b, low, high] of proportions) {
    if (!(a in m && b in m && m[a] > 0 && m[b] > 0)) continue
    const r = m[a] / m[b]
    if (r < low) out.push(`${words(a)} looks small beside ${words(b).toLowerCase()}.`)
    if (r > high) out.push(`${words(a)} looks large beside ${words(b).toLowerCase()}.`)
  }
  for (const [a, b] of shorterThan) {
    if (a in m && b in m && m[a] > 0 && m[b] > 0 && m[a] >= m[b]) out.push(`${words(a)} should be shorter than ${words(b).toLowerCase()}.`)
  }
  return out
}

/** Raises the warning in the pattern tool, if there's anything to say */
export function flagMeasurements({ store, measurements }) {
  const problems = measurementProblems(measurements)
  if (!problems.length) return
  store.flag.warn({
    id: 'measurementsLookWrong',
    title: 'Please check these measurements',
    desc: `${problems.join(' ')} See how to take them on the [Measure page](/measure).`,
  })
}

/** Collars a raglan sleeve can't go with: they need the shoulder seam it does away with */
export const noRaglan = ({ collarStyle }) => collarStyle === 'shawl' || collarStyle === 'ulster'

/** Says why the sleeves stay set in when raglan is chosen with one of those collars */
export function flagRaglan({ store }) {
  store.flag.warn({
    id: 'raglanNeedsCollar',
    title: 'The sleeves are still set in',
    desc: 'Raglan sleeves only work with a convertible or military collar, so this draft keeps ordinary set-in sleeves. To get raglan sleeves, change the collar setting to Convertible or Military.',
  })
}

/** Below this much room round the thigh, x the thigh, a trouser leg is likely to bind */
export const THIGH_SNUG = 0.05

/** Notes a trouser leg tight round the wearer's thigh (`room`, mm more than it), `fitted` when the setting has added all it can */
export function flagThigh({ store, measurements }, room, fitted = false) {
  if (room >= measurements.upperLeg * THIGH_SNUG) return
  const cm = Math.abs(room / 10).toFixed(1)
  store.flag.warn({
    id: 'thighTight',
    title: 'The leg may be tight at the thigh',
    desc: `${room > 0 ? `It has ${cm} cm of room` : `It's ${cm} cm smaller than your thigh`} at the top. ${
      fitted ? 'That is with all the room "Fit my thigh" can add: raise the seat ease too, and make a muslin first.' : 'Turn on "Fit my thigh" in the fit settings to add room.'
    }`,
  })
}
