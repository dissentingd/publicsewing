// FreeSewing's Bella (womenswear bodice block: a back with a waist dart, a front with a side bust
// dart and a waist dart, and a one-piece sleeve) under PublicSewing's landmark names. Its own
// names (hps, shoulder, armhole, cfNeck, cbNeck, cfHem, waistDart*, bustDart*, ...) are used as
// they are. test/bodice-checks.mjs measures its seams (BUILD_QUEUE B1, 2026-11-10).
import { back as bellaBack, frontSideDart, sleeve } from '@freesewing/bella'
import { atArmpit } from './armhole.mjs'
import { fittedBella } from './fit.mjs'

// Bella's halves, the armhole kept up at the armpit on sloping shoulders (blocks/armhole.mjs)
const capped = { back: atArmpit(bellaBack, 'back'), front: atArmpit(frontSideDart, 'front') }

/**
 * How much Bella's front (drafted after the back, from the figures it left in the store) would come up
 * short of the waist, per half body: 0 or less while its waist dart is open. Drafts it on scratch data.
 */
function shortfall(sh) {
  const noted = {}
  const points = {}
  const none = () => {}
  capped.front.draft({
    ...Object.fromEntries(['Point', 'Path', 'utils', 'options', 'measurements'].map((k) => [k, sh[k]])),
    points,
    paths: {},
    sa: 0,
    complete: false,
    macro: none,
    log: { info: none, warn: none, error: none, debug: none },
    part: { name: 'bella.frontSideDart' },
    store: { get: (k) => noted[k] ?? sh.store.get(k), set: (k, v) => (noted[k] = v), cutlist: { addCut: none }, flag: { warn: none, info: none } },
  })
  // (the dart's legs cross when it's negative)
  return points.waistDartLeft.x - points.waistDartRight.x
}

/**
 * Bella's waist, let out on a full figure. Bella fits the waist by the front's waist dart; when the
 * waist is about as big as the chest that dart closes and Bella leaves the rest out, so the waist
 * comes out smaller than the body. The back, drafted first, takes up what will be missing: its own
 * waist dart closes, then the side seams go out, back and front alike. The front reads its side seam
 * from the back's figures in the store (`sideSeamLength`, `backHemLength`, `sideReduction`), so it
 * follows. A figure whose front dart stays open is drafted exactly as FreeSewing drafts it.
 */
const back = {
  ...capped.back,
  draft: (sh) => {
    const drafted = capped.back.draft(sh)
    const { points, paths, Path, store, sa } = sh
    // (1 mm is left short, so the front's dart stays shut rather than opening as a sliver)
    const missing = shortfall(sh) - 1
    if (missing <= 0) return drafted

    const { waistCenter, dartBottomCenter: mid, dartTip: tip, armhole } = points
    const width = points.dartBottomLeft.dist(points.dartBottomRight)
    // (a dart left under 4 mm wide isn't worth sewing)
    const kept = width - missing < 4 ? 0 : width - missing
    const out = (missing - (width - kept)) / 2
    points.dartBottomLeft = mid.shift(180, kept / 2)
    points.dartBottomRight = points.dartBottomLeft.rotate(180, mid)
    points.dartLeftCp = points.dartBottomLeft.shift(90, tip.dy(points.dartBottomLeft) / 2)
    points.dartRightCp = points.dartLeftCp.clone()
    points.dartRightCp.x = points.dartBottomRight.x
    points.waistSide = points.waistSide.shift(waistCenter.angle(points.waistSide), out)
    points.waistSideCp2 = points.waistSide.shift(90, armhole.dy(points.waistSide) / 2)

    // The outline again, as Bella draws it; the allowance runs straight across the dart
    const outline = (dart) => {
      const p = new Path().move(points.cbNeck).curve_(points.cbNeckCp2, waistCenter)
      if (dart) p.line(points.dartBottomLeft).curve_(points.dartLeftCp, tip)._curve(points.dartRightCp, points.dartBottomRight)
      else if (kept) p.line(points.dartBottomLeft).line(points.dartBottomRight)
      return p
        .line(points.waistSide)
        .curve_(points.waistSideCp2, armhole)
        .curve(points.armholeCp2, points.armholePitchCp1, points.armholePitch)
        .curve_(points.armholePitchCp2, points.shoulder)
        .line(points.hps)
        ._curve(points.cbNeckCp1, points.cbNeck)
        .close()
    }
    paths.seam = outline(kept > 0).attr('class', 'fabric')
    paths.saBase = outline(false).hide()
    if (sa) paths.sa = paths.saBase.offset(sa).attr('class', 'fabric sa')
    store.set('sideSeamLength', new Path().move(points.waistSide).curve_(points.waistSideCp2, armhole).length())
    store.set('backHemLength', waistCenter.dist(points.dartBottomLeft) + points.dartBottomRight.dist(points.waistSide))
    store.set('sideReduction', armhole.x - points.waistSide.x)
    return drafted
  },
}

export const bella = {
  parts: { ...fittedBella({ back, front: capped.front }), sleeve },
  landmarks: {
    underarm: 'armhole', // side seam meets the armhole
    neckPoint: 'hps', // shoulder seam meets the neckline
    shoulderTip: 'shoulder', // shoulder seam meets the armhole
    sideWaist: ['waistSide', 'sideHem'], // side seam at the waist: the back's name, then the front's
    cfWaist: 'cfHem', // the front ends at the waist
  },
}
