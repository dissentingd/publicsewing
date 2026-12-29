// FreeSewing's Noble (princess bodice block, on Bella: Bella's darts run on into princess seams to
// the shoulder or the armhole, `dartPosition`) under PublicSewing's landmark names. Its own names
// (hps, shoulder, armhole, cfNeck, cbNeck, cfHem, waistSide, sideHem, ...) are used as they are.
// Its back pieces keep Bella's whole back as their `seam` path; their outlines are `insideSeam`
// and `outsideSeam`. test/bodice-checks.mjs (checkPrincess) checks it (BUILD_QUEUE B4, 2026-11-10).
import { back, frontSideDart } from '@freesewing/bella'
import { backInside, backOutside, frontInside, frontOutside } from '@freesewing/noble'
import { atArmpit } from './armhole.mjs'
import { fittedBella } from './fit.mjs'

// Noble cuts its panels from Bella's back and front: given Bella with the figure settings already made
// (blocks/fit.mjs), its princess seams follow. Without them it's drafted exactly as FreeSewing drafts it
const bella = fittedBella({ back: atArmpit(back, 'back'), front: atArmpit(frontSideDart, 'front') })

/**
 * Noble starts a seam, or halves the armhole, at a share of the armhole's length. FreeSewing finds no point there
 * when that falls a tenth of a millimetre or so short of where the armhole's two curves meet, and the draft fails.
 * The upper curve's handle is then moved a millimetre, which carries the point off the join.
 */
export const steady = (part, front) => ({
  ...part,
  draft: (sh) => {
    const { points, Path, options } = sh
    const armhole = options.dartPosition === 'armhole'
    const at = armhole ? options.armholeDartPosition : 0.5
    const found = () =>
      new Path()
        .move(points.shoulder)
        ._curve(points.armholePitchCp2, points.armholePitch)
        .curve(points.armholePitchCp1, points.armholeCp2, points.armhole)
        .shiftFractionAlong(at)
    if (front || armhole) for (let i = 0; i < 5 && !found(); i++) points.armholePitchCp2 = points.armholePitchCp2.shift(180, 1)
    return part.draft(sh)
  },
})
const backPoints = steady({ ...backInside.from, from: bella.back }, false)
const frontPoints = steady({ ...frontInside.from, from: bella.front }, true)

export const noble = {
  parts: {
    backInside: { ...backInside, from: backPoints },
    backOutside: { ...backOutside, from: backPoints },
    frontInside: { ...frontInside, from: frontPoints },
    frontOutside: { ...frontOutside, from: frontPoints },
  },
  landmarks: {
    underarm: 'armhole', // side seam meets the armhole (on the outside pieces)
    neckPoint: 'hps', // shoulder seam meets the neckline (on the inside pieces)
    shoulderTip: 'shoulder', // shoulder seam meets the armhole
    sideWaist: ['waistSide', 'sideHem'], // side seam at the waist: the back's name, then the front's
    cfWaist: 'cfHem',
  },
}
