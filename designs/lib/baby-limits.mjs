// Safety restrictions at baby sizes, enforced (BUILD_QUEUE S3). A review in safety/infant-reviews.yaml can `restrict` an
// option to some of its values for a baby or toddler: Onyx must have a zip, because without one its neck hole is
// smaller than the head. `limitAtBabySizes` wraps such a design so that it can't be drafted any other way for a small
// child, whoever's measurements they are and wherever the setting came from (the menu, a saved pattern, edited
// settings); `babyMenu` leaves the other choices out of the pattern tool's menu. Used by site/src/lib/collection.mjs.

/**
 * Lengths, in mm, half way between our largest toddler set (size 3, 37 in tall) and the smallest of our older children
 * (40 1/2 in). Girths, and the head, don't tell the two apart: a toddler's are as large as a slim five-year-old's.
 */
export const BABY_BELOW = { inseam: 404, shoulderToWrist: 332, waistToKnee: 324, waistToFloor: 576, waistToHips: 60, waistToSeat: 119 }
/** Where a design asks for none of those (a bib): the head, at the largest toddler set. A slim older child may count too */
export const BABY_HEAD = 501

/** Are these a baby's or toddler's measurements? Half or more of the lengths given are shorter than an older child's */
export function isBaby(measurements = {}) {
  const given = Object.entries(BABY_BELOW).filter(([k]) => Number(measurements?.[k]) > 0)
  if (!given.length) return Number(measurements?.head) > 0 && Number(measurements.head) <= BABY_HEAD
  return given.filter(([k, most]) => Number(measurements[k]) < most).length * 2 >= given.length
}

/** The value an option has under a restriction: its own if that's allowed, else its default, else the first allowed */
const allowed = (value, dflt, allow) => (allow.includes(value) ? value : allow.includes(dflt) ? dflt : allow[0])
const dfltOf = (option) => (option.bool !== undefined ? option.bool : option.dflt)

/** The options in `options` (a setting's) that `restrict` doesn't allow: { <option>: the value to use } */
export function disallowed(Design, restrict, options = {}) {
  const out = {}
  for (const [o, { allow }] of Object.entries(restrict)) {
    const dflt = dfltOf(Design.patternConfig.options[o])
    const value = options?.[o] ?? dflt
    if (!allow.includes(value)) out[o] = allowed(value, dflt, allow)
  }
  return out
}

/** The design, unable to draft what `restrict` ({ <option>: { allow } }) rules out at a baby's or toddler's measurements */
export function limitAtBabySizes(Design, restrict) {
  const clean = (settings) => {
    if (!isBaby(settings?.measurements)) return settings
    return { ...settings, options: { ...settings.options, ...disallowed(Design, restrict, settings.options) } }
  }
  const limited = function (...sets) {
    const pattern = new Design(...sets.map(clean))
    // Sampling an option (the tool's test view) draws each value on its list: only the allowed ones
    if (sets.some((s) => isBaby(s?.measurements)))
      pattern.on('postInit', (p) => {
        for (const [o, { allow }] of Object.entries(restrict)) {
          const was = p.config.options[o]
          if (was?.list) p.config.options[o] = { ...was, list: was.list.filter((v) => allow.includes(v)) }
        }
      })
    return pattern
  }
  limited.prototype = Design.prototype
  return Object.assign(limited, Design)
}

/** The same design with only the allowed values on its menu. With one value left, or none to choose, the option is off it */
export function babyMenu(Design, restrict) {
  const options = { ...Design.patternConfig.options }
  for (const [o, { allow }] of Object.entries(restrict)) {
    const was = options[o]
    options[o] = was.list && allow.length > 1 ? { ...was, list: was.list.filter((v) => allow.includes(v)), dflt: allowed(was.dflt, was.dflt, allow) } : { ...was, menu: false }
  }
  const narrowed = function (...sets) {
    return new Design(...sets)
  }
  narrowed.prototype = Design.prototype
  return Object.assign(narrowed, Design, { patternConfig: { ...Design.patternConfig, options } })
}
