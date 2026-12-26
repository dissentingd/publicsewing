// A blouse gathered round the neck, with raglan sleeves (the peasant blouse): Brian's body and FreeSewing's
// fitted sleeve, cut on a raglan line by lib/raglan.mjs, then widened so the neck gathers onto elastic or
// a drawstring. The seams stay as the raglan code matched them; only the neck, hems and folds grow.
import { hidePresets } from '@freesewing/core'
import { sleeve as librarySleeve } from '@freesewing/library'
import { sleeveGrain, title } from './coat.mjs'
import { trimmedOffset } from './outline.mjs'
import { applyRaglan, placeSection } from './raglan.mjs'

/**
 * Brian's neck opened out before the body is drawn (before `coatBack` or `coatFront`): the neck point `widen` mm
 * along the shoulder, the centre `drop` mm lower. A shoulder of at least a third of its length is kept.
 */
export function draftScoopedNeck(sh, { which, widen, drop }) {
  const { points, paths, Path, Point } = sh
  const back = which === 'back'
  const [key, centre] = back ? ['backCollar', 'cbNeck'] : ['frontCollar', 'cfNeck']
  const from = points.s3CollarSplit
  const p = from.shiftTowards(points.s3ArmholeSplit, Math.min(widen, from.dist(points.s3ArmholeSplit) * 0.65))
  const c = new Point(0, Math.max(points[centre].y + drop, p.y + 12))
  paths[key] = new Path().move(p).curve(p.shift(-90, (c.y - p.y) * 0.6), c.shift(0, p.x * 0.55), c).hide()
  points.s3CollarSplit = p
  points[centre] = c
}

/**
 * A back or front on the fold, after `coatBack` or `coatFront` (with `fold`): cut along its raglan line, which
 * leaves the neck `neckShare` of the way from the neck point to the centre, and `gather` mm wider at the fold.
 * `hemSa` seam allowances at the hem; `eyelets`: a drawstring's way out, that far from centre front and below
 * the neck. Store `peasant.<which>`: { fitted, flat (the half neck's length before and with its gathers), side }
 */
export function draftGatheredRaglan(sh, { which, neckShare, gather, hemSa = 2, eyelets = 0 }) {
  const { points, paths, Path, Point, store, sa, macro, snippets, Snippet } = sh
  applyRaglan(sh, which, { neckShare, hemSa })
  const [neck, hem] = which === 'back' ? ['cbNeck', 'cbHem'] : ['cfNeck', 'edgeHem']
  points.neckFold = points[neck].shift(180, gather)
  points.hemFold = points[hem].shift(180, gather)
  const lower = new Path().move(points.hemFold).line(paths.hemBase.start())
  paths.hemBase = lower.join(paths.hemBase).hide()
  paths.saBase = paths.saBase.clone().line(points.neckFold).hide()
  paths.neckEdge = paths.saBase.split(points.raglanNeck)[1].hide()
  paths.seam = new Path().move(points.neckFold).line(points.hemFold).join(paths.hemBase).join(paths.saBase).close().addClass('fabric')
  if (sa) {
    const foot = paths.hemBase.offset(sa * hemSa)
    const rest = paths.saBase.offset(sa)
    paths.sa = new Path().move(points.hemFold).line(foot.start()).join(foot).line(rest.start()).join(rest).line(points.neckFold).addClass('fabric sa')
  } else delete paths.sa
  for (const k of ['edge', 'cf', 'bodyBase', 'neckline']) delete paths[k]
  if (eyelets > 0) snippets.eyelet = new Snippet('eyelet', points.neckFold.translate(eyelets, eyelets))
  macro('rmcutonfold')
  macro('cutonfold', { from: points.neckFold, to: points.hemFold, grainline: true })
  const flat = paths.neckEdge.length()
  store.set(`peasant.${which}`, { flat, fitted: flat - gather, gather, side: store.get(`coat.${which}`).side, shoulder: store.get(`raglan.${which}`).neck })
}

/**
 * The sleeve: both halves of the fitted sleeve and both shoulder sections in one piece. The shoulder seams' dart
 * is left open into the neck edge, and the halves are parted `gather` mm down the middle, or more where the neck
 * would not pass the wearer's head; straight from the
 * underarm to a hem `length` mm below the top of the arm, `flare` mm wider each side. The hem turns up as a casing
 * for elastic (`hemSa` allowances). Store `peasant.sleeve`: { flat, fitted (its neck edge), hem, arm (the
 * wearer's arm at the hem), underarm, cap }
 */
export function gatheredSleevePart({ name, after, nr, size, hemSa = 2.5 }) {
  return {
    name,
    from: librarySleeve,
    after,
    hide: hidePresets.HIDE_TREE,
    options: { libraryFitSleeve: true },
    measurements: ['biceps', 'wrist', 'shoulderToWrist', 'head'],
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, snippets, Snippet, measurements, part } = sh
      for (const p in paths) if (p !== 'sleevecap') delete paths[p]
      for (const s in snippets) delete snippets[s]
      macro('rmtitle')
      macro('rmgrainline')
      const { gather, length, flare } = size(sh)
      const [front, back] = [placeSection(sh, 'front'), placeSection(sh, 'back')]
      if (!front || !back) throw new Error('the shoulder sections do not meet the sleeve')
      // The front half is on the right; each moves out by half the gathers
      const out = (path, by) => {
        const next = new Path()
        for (const op of path.ops) {
          if (op.type === 'move') next.move(op.to.translate(by, 0))
          else if (op.type === 'line') next.line(op.to.translate(by, 0))
          else if (op.type === 'curve') next.curve(op.cp1.translate(by, 0), op.cp2.translate(by, 0), op.to.translate(by, 0))
        }
        return next
      }
      const [pf, pb] = ['front', 'back'].map((k) => store.get(`peasant.${k}`))
      const edge = (by) => new Path().move(front.raglanNeck.translate(by, 0)).curve(front.hps.translate(by, 0), back.hps.translate(-by, 0), back.raglanNeck.translate(-by, 0))
      // At least enough for the opened neck to pass the head with a tenth to spare, whatever the gathers chosen
      let g = gather / 2
      while (2 * (pf.flat + pb.flat + edge(g).length()) < measurements.head * 1.1) g += 2
      const frontRaglan = out(front.afterArm.reverse().split(front.raglanNeck)[0], g) // notch -> neck
      const backRaglan = out(back.afterArm.split(back.raglanNeck)[1], -g) // neck -> notch
      points.neckFront = front.raglanNeck.translate(g, 0)
      points.neckBack = back.raglanNeck.translate(-g, 0)
      paths.neckEdge = edge(g).hide()
      points.underarmFront = points.bicepsRight.translate(g, 0)
      points.underarmBack = points.bicepsLeft.translate(-g, 0)
      const y = Math.max(points.sleeveTip.y + length, points.bicepsRight.y + measurements.shoulderToWrist * 0.06)
      points.hemFront = new Point(points.underarmFront.x + flare, y)
      points.hemBack = new Point(points.underarmBack.x - flare, y)
      paths.hemBase = new Path().move(points.hemBack).line(points.hemFront).hide()
      paths.saBase = new Path().move(points.hemFront).line(points.underarmFront).join(out(front.cap, g)).join(frontRaglan)
        .join(paths.neckEdge).join(backRaglan).join(out(back.cap, -g)).line(points.hemBack).hide()
      paths.seam = paths.hemBase.join(paths.saBase).close().addClass('fabric')
      if (sa) {
        const foot = paths.hemBase.offset(sa * hemSa)
        const rest = trimmedOffset(paths.saBase, sa) // (the raglan seam turns inward at the notch)
        paths.sa = foot.line(rest.start()).join(rest).line(foot.start()).addClass('fabric sa')
      }
      // The back's raglan seam has two notches, the front's one
      snippets.front = new Snippet('notch', points.frontNotch.translate(g, 0))
      snippets.back = new Snippet('bnotch', points.backNotch.translate(-g, 0))
      // The wearer's arm at the hem: between the biceps and the wrist
      const down = Math.min(1, Math.max(0, (y - points.bicepsRight.y) / (points.sleeveTip.y + measurements.shoulderToWrist - points.bicepsRight.y)))
      store.set('peasant.sleeve', {
        flat: paths.neckEdge.length(),
        fitted: pf.shoulder + pb.shoulder,
        hem: paths.hemBase.length(),
        arm: measurements.biceps + (measurements.wrist - measurements.biceps) * down,
        underarm: [points.hemBack.dist(points.underarmBack), points.hemFront.dist(points.underarmFront)],
        cap: [front.cap.length(), back.cap.length()],
        raglan: [frontRaglan.length(), backRaglan.length()],
      })
      const ps = store.get('peasant.sleeve')
      // Round the whole neck: as it would lie without gathers, and as cut
      store.set('peasant.neck', { fitted: 2 * (pf.fitted + pb.fitted + ps.fitted), flat: 2 * (pf.flat + pb.flat + ps.flat) })
      points.neckTop = paths.neckEdge.shiftFractionAlong(0.5)
      sleeveGrain({ macro, Point, cap: paths.neckEdge, from: points.neckTop, side: points.neckBack, hem: y })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      title(macro, { at: new Point(points.neckTop.x + 15, points.bicepsRight.y * 0.9 + y * 0.1), nr, title: 'sleeve', scale: 0.5 })
      return part
    },
  }
}
