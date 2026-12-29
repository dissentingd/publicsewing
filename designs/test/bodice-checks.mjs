// Checks every bodice on the Bella block (blocks/bella.mjs) must pass at every measurement set:
// a back, a front with a side bust dart and a waist dart, and a set-in sleeve; and every princess
// bodice on Noble (blocks/noble.mjs, on Bella), with checkPrincess.
// Until our operations change Bella's seams and record them in the store (`bodice.seams`, as
// lib/jacket.mjs does with `jacket.seams`), the lengths are measured along each piece's seam path.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sets, checkClean, near } from './coat-checks.mjs'

/**
 * The length of a part's seam path from point a to point b, both ends of its segments, a first.
 * Walks the segments (a split fails where a point appears twice, as Bella's waistDartRight does)
 */
export function along(part, a, b, path = 'seam') {
  const segs = part.paths[path].divide()
  const pa = part.points[a]
  const pb = part.points[b]
  assert.ok(pa && pb, `${part.name} has no point ${pa ? b : a}`)
  const at = (p, from) => segs.findIndex((s, i) => i >= from && s.end().sitsRoughlyOn(p))
  // a at the path's start: from its first segment
  const start = segs[0].start().sitsRoughlyOn(pa)
  const i = start ? -1 : at(pa, 0)
  const j = at(pb, i + 1)
  assert.ok((start || i >= 0) && j > i, `${a} to ${b} along ${path} of ${part.name}`)
  return segs.slice(i + 1, j + 1).reduce((sum, s) => sum + s.length(), 0)
}

/** Whether a point is an end of one of the seam's segments */
export const onSeam = (part, name) => part.paths.seam.divide().some((s) => s.end().sitsRoughlyOn(part.points[name]))

/** Bella's seams as drafted: lengths to compare, from the pieces' own points */
export function bellaSeams(pattern, { back, front, sleeve }) {
  const parts = pattern.parts[0]
  const b = parts[back]
  const f = parts[front]
  return {
    // The back's side seam; the front's, its two parts either side of the bust dart
    sideBack: along(b, 'waistSide', 'armhole'),
    sideFront: along(f, 'sideHem', 'bustDartBottom') + along(f, 'bustSide', 'armhole'),
    // (a reshaped neck moves the shoulder's neck end: lib/bodice.mjs stores the new length)
    shoulderBack: pattern.setStores[0].get('bodice.back', null)?.shoulder ?? b.points.hps.dist(b.points.shoulder),
    shoulderFront: pattern.setStores[0].get('bodice.front', null)?.shoulder ?? f.points.hps.dist(f.points.shoulder),
    bustDart: [along(f, 'bustDartBottom', 'bustDartTip'), along(f, 'bustDartTip', 'bustSide')],
    // (none where the waist is as big as the chest: Bella leaves the front's out on stout figures)
    frontWaistDart: onSeam(f, 'waistDartTip') ? [along(f, 'waistDartLeft', 'waistDartTip'), along(f, 'waistDartTip', 'waistDartRight')] : null,
    // (closed on a full waist too: blocks/bella.mjs)
    backWaistDart: onSeam(b, 'dartTip') ? [along(b, 'dartBottomLeft', 'dartTip'), along(b, 'dartTip', 'dartBottomRight')] : null,
    armhole: b.paths.armhole.length() + f.paths.armhole.length(),
    // (a darted head's cap is measured with its darts sewn)
    cap: sleeve ? parts[sleeve].paths.sleevecap.length() - (pattern.setStores[0].get('bodice.sleeveHead', null)?.intake ?? 0) : undefined,
  }
}

/**
 * Half a Bella piece's waist as drawn, from its centre to its side, less a waist dart only if one is
 * really there: cut into the outline, or marked inside (`paths.waistDart`). Not read from the store,
 * which could agree with a skirt and still be wrong about the piece
 */
export function drawnWaist(part) {
  const p = part.points
  const front = Boolean(p.sideHem)
  const joined = p.joinCenter && onSeam(part, 'joinSide')
  const [centre, side, l, r] = joined && !(p.hipSide && onSeam(part, 'hipSide'))
    ? [p.joinCenter, p.joinSide, p.joinDartLeft, p.joinDartRight]
    : front
      ? [p.cfHem, p.sideHem, p.waistDartLeft, p.waistDartRight]
      : [p.waistCenter, p.waistSide, p.dartBottomLeft, p.dartBottomRight]
  assert.ok(part.paths.seam.divide().some((s) => s.end().sitsRoughlyOn(side)), `${part.name}: the waist's side is on the outline`)
  const cut = l && r && [l, r].every((q) => part.paths.seam.divide().some((s) => s.end().sitsRoughlyOn(q)))
  const marked = part.paths.waistDart && !part.paths.waistDart.hidden
  if (!cut && !marked) return centre.dist(side)
  assert.ok(r.x >= l.x, `${part.name}: the waist dart's legs don't cross`)
  return centre.dist(l) + r.dist(side)
}

/** A garment on Bella goes round the wearer's waist (Bella's own doesn't once the waist is as big as the chest) */
export function checkWaist(pattern, back, front) {
  const parts = pattern.parts[0]
  const body = pattern.settings[0].measurements.waist
  const waist = 2 * (drawnWaist(parts[back]) + drawnWaist(parts[front]))
  assert.ok(waist > body, `finished waist ${waist.toFixed(0)} on a body of ${body}`)
}

export function checkBodice(pattern, names) {
  const store = checkClean(pattern)
  const s = store.get('bodice.seams', null) ?? bellaSeams(pattern, names)
  near(s.sideBack, s.sideFront, 0.5, 'side seams')
  near(s.bustDart[0], s.bustDart[1], 0.5, 'bust dart legs')
  if (s.frontWaistDart) near(s.frontWaistDart[0], s.frontWaistDart[1], 0.5, 'front waist dart legs')
  if (s.backWaistDart) near(s.backWaistDart[0], s.backWaistDart[1], 0.5, 'back waist dart legs')
  // The back shoulder is eased onto the front, by up to 5% or 6 mm (Bella eases it about 4.6 mm,
  // which is more than 5% of a shoulder narrowed by a wide neck)
  assert.ok(s.shoulderBack >= s.shoulderFront - 0.5 && s.shoulderBack <= Math.max(s.shoulderFront * 1.05, s.shoulderFront + 6), `shoulders ${s.shoulderBack.toFixed(1)} vs ${s.shoulderFront.toFixed(1)}`)
  // The sleeve cap fits the armhole. Bella fits its cap to the armhole plus sleevecapEase (0 by
  // default) to within 2 mm either way, at every size we have; a design may add up to 5% ease
  if (s.cap !== undefined) assert.ok(s.cap >= s.armhole - 2 && s.cap <= s.armhole * 1.05 + 2, `sleeve cap ${s.cap.toFixed(1)} vs armhole ${s.armhole.toFixed(1)}`)
  return store
}

/**
 * Noble's princess seams as drafted (blocks/noble.mjs): the dart Bella had at the waist runs on
 * up to the shoulder or the armhole (`dartPosition`), cutting back and front each in two.
 * Noble's back pieces keep Bella's whole back as their `seam` path: their own outlines are
 * `insideSeam` and `outsideSeam`
 */
export function nobleSeams(pattern, prefix = 'noble') {
  const parts = pattern.parts[0]
  const bi = parts[`${prefix}.backInside`]
  const bo = parts[`${prefix}.backOutside`]
  const fi = parts[`${prefix}.frontInside`]
  const fo = parts[`${prefix}.frontOutside`]
  const to = 'armholeDartInside' in fi.points && onSeam(fi, 'armholeDartInside') ? 'armhole' : 'shoulder'
  return {
    backPrincess: [bi.paths.princess.length(), bo.paths.dart.length()],
    frontPrincess: [along(fi, 'waistDartLeft', `${to}DartInside`), along(fo, `${to}DartOutside`, 'waistDartRight')],
    sideBack: along(bo, 'waistSide', 'armhole', 'outsideSeam'),
    sideFront: along(fo, 'sideHem', 'armhole'),
  }
}

/** checkClean for Noble: each piece's allowance lies outside its own outline, not its `seam` */
const outline = { backInside: 'insideSeam', backOutside: 'outsideSeam' }
export function checkNobleClean(pattern) {
  const store = pattern.setStores[0]
  assert.deepEqual(store.logs.error, [], 'errors')
  assert.deepEqual(store.logs.warn, [], 'warnings')
  for (const [p, part] of Object.entries(pattern.parts[0])) {
    for (const [id, pt] of Object.entries(part.points)) assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y), `${p}.${id} is not a number`)
    const seam = part.paths[outline[p.split('.').pop()] ?? 'seam']
    if (part.hidden || !seam || !part.paths.sa) continue
    const a = seam.bbox()
    const b = part.paths.sa.bbox()
    const outside = ['x', 'y'].every((k) => b.topLeft[k] <= a.topLeft[k] + 0.01 || b.bottomRight[k] >= a.bottomRight[k] - 0.01)
    assert.ok(outside, `${p}: seam allowance is not outside the seam`)
  }
  return store
}

/** `prefix`: the design's part names, `<prefix>.backInside` and so on (its spec's `about.id`) */
export function checkPrincess(pattern, prefix) {
  checkNobleClean(pattern)
  const s = nobleSeams(pattern, prefix)
  near(s.backPrincess[0], s.backPrincess[1], 0.5, 'back princess seam')
  near(s.frontPrincess[0], s.frontPrincess[1], 2, 'front princess seam')
  near(s.sideBack, s.sideFront, 0.5, 'side seams')
}

/** As testBodice, for princess bodices on Noble */
export function testPrincess(label, Design, prefix, variants = { default: {} }, extra) {
  for (const [variant, options] of Object.entries(variants)) {
    for (const [set, measurements] of Object.entries(sets)) {
      test(`${label} ${variant}: ${set}`, () => {
        const pattern = new Design({ measurements, options, sa: 10 }).draft()
        checkPrincess(pattern, prefix)
        extra?.(pattern)
      })
    }
  }
}

/**
 * One test per variant and size set. `names`: the design's part names for the back, front and
 * sleeve (`sleeve` left out for a sleeveless design). `extra(pattern)` adds the design's own checks
 */
export function testBodice(label, Design, names, variants = { default: {} }, extra) {
  for (const [variant, options] of Object.entries(variants)) {
    for (const [set, measurements] of Object.entries(sets)) {
      test(`${label} ${variant}: ${set}`, () => {
        const pattern = new Design({ measurements, options, sa: 10 }).draft()
        checkBodice(pattern, names)
        extra?.(pattern)
      })
    }
  }
}

/**
 * A dress on Bella (lib/bodice.mjs): the bodice checks, and the skirt sewn to it. A straight or
 * A-line skirt's waist equals the bodice's (darts closed); a gathered one is at least 20% longer.
 * The skirt's side seams match, its darts' legs match, and the zip notch is on centre back below
 * the waist. `prefix`: the design's part names
 */
export function checkDress(pattern, prefix) {
  const parts = pattern.parts[0]
  const sleeve = parts[`${prefix}.sleeve`]
  const store = checkBodice(pattern, { back: `${prefix}.back`, front: `${prefix}.front`, sleeve: sleeve && !sleeve.hidden ? `${prefix}.sleeve` : undefined })
  for (const which of ['front', 'back']) {
    const w = store.get(`bodice.waist.${which}`)
    const k = store.get(`bodice.skirt.${which}`)
    if (k.dartLegs) near(k.dartLegs[0], k.dartLegs[1], 0.5, `${which} skirt dart legs`)
    if (pattern.settings[0].options?.skirtStyle === 'gathered') assert.ok(k.waist >= w.seam * 1.2 - 0.01, `${which} gathers ${k.waist.toFixed(0)} into ${w.seam.toFixed(0)}`)
    else near(k.waist, w.seam, 0.5, `${which} waist seam, skirt to bodice`)
    // The length the skirt is cut to is the bodice's real edge (a wrap's front runs past CF)
    const past = which === 'front' ? (store.get('bodice.wrap', null)?.overlap ?? 0) : 0
    near(drawnWaist(parts[`${prefix}.${which}`]), w.seam - past, 0.5, `${which} bodice waist as drawn`)
  }
  checkWaist(pattern, `${prefix}.back`, `${prefix}.front`)
  near(store.get('bodice.skirt.front').side, store.get('bodice.skirt.back').side, 1, 'skirt side seams')
  return store
}

/** One test per variant and size set, for a dress on Bella; `extra(pattern)` adds the design's own */
export function testDress(label, Design, prefix, variants = { default: {} }, extra) {
  for (const [variant, options] of Object.entries(variants)) {
    for (const [set, measurements] of Object.entries(sets)) {
      test(`${label} ${variant}: ${set}`, () => {
        const pattern = new Design({ measurements, options, sa: 10 }).draft()
        checkDress(pattern, prefix)
        extra?.(pattern)
      })
    }
  }
}

// The bent sleeve: its dart closes, the two underarm edges sew together, and the straight sleeve's cap and wrist are kept
export function checkBentSleeve(pattern, name) {
  const o = pattern.settings[0].options
  if (o.sleeveShape !== 'elbow' || !(o.sleeves === true || o.sleeves === 'long')) return
  const { points: p, paths } = pattern.parts[0][name]
  const s = pattern.setStores[0].get('bodice.sleeve')
  near(s.underarm[0], s.underarm[1], 0.5, 'underarm edges, the dart sewn')
  near(s.dart.legs[0], s.dart.legs[1], 0.1, 'elbow dart legs')
  assert.ok(s.dart.width > 5 && s.dart.width < s.dart.length, `a dart that can be sewn: ${s.dart.width.toFixed(0)} wide, ${s.dart.length.toFixed(0)} long`)
  assert.ok(p.elbowDartTip.x < p.sleeveTip.x, 'the dart stays in the back half')
  assert.ok(p.elbowDartTop.y > p.bicepsLeft.y + 20 && p.elbowDartBottom.y < p.wristLeft.y - 20, 'the elbow is between the underarm and the wrist')
  assert.ok((p.wristLeft.x + p.wristRight.x) / 2 > p.sleeveTip.x + 2, 'the wrist comes forward')
  near(p.elbowNotch.dist(p.wristRight), p.elbowDartBottom.dist(p.wristLeft), 0.5, 'the front notch meets the dart')
  near(s.hem, pattern.settings[0].measurements.wrist * (1 + o.cuffEase), 0.5, 'the wrist keeps its width')
  near(s.cap, paths.sleevecap.length(), 0.1, 'the cap is the block’s')
}
