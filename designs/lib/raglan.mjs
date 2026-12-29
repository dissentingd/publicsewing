// Raglan sleeves for the Brian-based coats (Simons, Diagram XXIII, "Shawl Collar Mackinaw
// Raglan Sleeve"). The classic pivot method: on the back and the front, a raglan line runs
// from the neckline down to the armhole notch; the shoulder section above it comes off the
// body and goes onto the sleeve, matched at the notch, with the sleeve split down its centre
// into a front and a back piece (an over-arm seam from the neck down the shoulder and arm).
import { hidePresets } from '@freesewing/core'
import { flagRaglan, noRaglan } from './checks.mjs'
import { sleeve as librarySleeve } from '@freesewing/library'
import { title, sidePath } from './coat.mjs'

/** Lower armhole, from the side seam up to the notch */
const lowerArmhole = (points, Path) =>
  new Path()
    .move(points.armhole)
    .curve(points.armholeCp2, points.armholeHollowCp1, points.armholeHollow)
    .curve(points.armholeHollowCp2, points.armholePitchCp1, points.armholePitch)

/**
 * Cut a body piece (after draftCoatBack / draftCoatFront) along its raglan line. `which` is
 * 'back' or 'front'. Rebuilds the piece's seam and stores the shoulder section for the sleeve.
 * `neckShare`: how far along the neckline (from the neck point) the raglan line starts.
 */
export function applyRaglan(sh, which, { neckShare = 0.3, hemSa = 3 } = {}) {
  const { points, paths, Path, store, sa, options } = sh
  // The spec drafts set-in sleeves with these collars; the back's raglan step only says so
  if ('collarStyle' in options && noRaglan(options)) return flagRaglan(sh)
  // The mantle's front, where the design declares that option: the whole sleeve is on the back piece
  if (which === 'front' && 'backSleeveInOne' in options && options.backSleeveInOne && options.raglanPieces === 'two') return sleevelessFront(sh, hemSa)
  const half = paths[`${which}Armhole`] // armhole notch -> shoulder
  const neck = paths[`${which}Collar`].clone() // neck point -> CB / CF
  points.raglanNeck = neck.shiftAlong(neck.length() * neckShare)
  const [toN, rest] = neck.split(points.raglanNeck)
  const A = points.armholePitch
  const N = points.raglanNeck
  paths.raglan = new Path()
    .move(A)
    .curve(A.shiftFractionTowards(N, 0.35), N.shiftFractionTowards(A, 0.3), N)
    .hide()
  // Shoulder section, counter-clockwise: notch, up the armhole, shoulder, neck, raglan back
  const section = new Path()
    .move(A)
    .join(half)
    .line(points.s3CollarSplit)
    .join(toN)
    .join(paths.raglan.reverse())
  store.set(`raglan.${which}`, {
    section,
    A,
    shoulder: points.s3ArmholeSplit,
    neckPoint: points.s3CollarSplit,
    raglanNeck: N,
    raglan: paths.raglan.length(),
    neck: toN.length(),
    shoulderSeam: points.s3CollarSplit.dist(points.s3ArmholeSplit),
  })

  const side = sidePath(points, Path)
  const lower = lowerArmhole(points, Path)
  if (which === 'back') {
    paths.saBase = side.join(lower).join(paths.raglan).join(rest).hide()
    paths.seam = new Path().move(points.cbNeck).line(points.cbHem).join(paths.hemBase).join(paths.saBase).close().addClass('fabric')
    if (sa) {
      const hem = paths.hemBase.offset(sa * hemSa)
      const off = paths.saBase.offset(sa)
      paths.sa = new Path().move(points.cbHem).line(hem.start()).join(hem).line(off.start()).join(off).line(points.cbNeck).addClass('fabric sa')
    }
  } else {
    paths.neckline = new Path().move(points.edgeNeck).line(points.cfNeck).join(rest.reverse()).hide()
    paths.saBase = side.join(lower).join(paths.raglan).join(paths.neckline.reverse()).hide()
    paths.seam = paths.edge.join(paths.hemBase).join(paths.saBase).close().addClass('fabric')
    if (sa) {
      const edge = paths.edge.offset(sa)
      const hem = paths.hemBase.offset(sa * hemSa)
      const off = paths.saBase.offset(sa)
      paths.sa = edge.line(hem.start()).join(hem).line(off.start()).join(off).line(edge.start()).addClass('fabric sa')
    }
  }
  delete sh.snippets.armholePitch
}

/** The mantle's front (Simons 1916, p. 37, Q-3): cut straight from the neck point to the underarm */
function sleevelessFront({ points, paths, Path, store, sa, snippets }, hemSa) {
  paths.raglan = new Path().move(points.armhole).line(points.s3CollarSplit).hide()
  paths.neckline = new Path().move(points.edgeNeck).line(points.cfNeck).join(paths.frontCollar.clone().reverse()).hide()
  paths.saBase = sidePath(points, Path).join(paths.raglan).join(paths.neckline.reverse()).hide()
  paths.seam = paths.edge.join(paths.hemBase).join(paths.saBase).close().addClass('fabric')
  if (sa) {
    const edge = paths.edge.offset(sa)
    const hem = paths.hemBase.offset(sa * hemSa)
    const off = paths.saBase.offset(sa)
    paths.sa = edge.line(hem.start()).join(hem).line(off.start()).join(off).line(edge.start()).addClass('fabric sa')
  }
  store.set('mantle.front', { raglan: paths.raglan.length() })
  delete snippets.armholePitch
}

/** Rigid placement (with or without a mirror) taking `from` to `to`, then rotating by theta */
const placement = (Point, from, to, theta, mirror) => (p) => {
  const dx = (p.x - from.x) * (mirror ? -1 : 1)
  const dy = p.y - from.y
  return new Point(to.x + dx * Math.cos(theta) - dy * Math.sin(theta), to.y + dx * Math.sin(theta) + dy * Math.cos(theta))
}

/** Copy of a path with every point mapped (from another part's store into this part) */
const mapPath = (path, Path, f) => {
  let out = new Path()
  for (const op of path.ops) {
    if (op.type === 'move') out = out.move(f(op.to))
    else if (op.type === 'line') out = out.line(f(op.to))
    else if (op.type === 'curve') out = out.curve(f(op.cp1), f(op.cp2), f(op.to))
    else if (op.type === 'close') out = out.close()
  }
  return out
}

/**
 * Place `which` side's shoulder section (store `raglan.<which>`) on the sleeve: matched at that
 * side's notch with its shoulder point on the over-arm line (`centre`, the sleeve's centre line unless
 * given), above the cap, outside the sleeve. Returns { s (shoulder point), afterArm (shoulder point -> neck point -> raglan neck
 * -> notch), cap (this side's half of the cap, from the biceps to the notch), hps and
 * raglanNeck (the neck point and the raglan line's top, placed on the sleeve) }.
 */
export function placeSection({ points, paths, Path, Point, store }, which, centre = 0) {
  const r = store.get(`raglan.${which}`)
  const front = which === 'front'
  const notch = front ? points.frontNotch : points.backNotch
  const [capFront, capBack] = paths.sleevecap.split(notch) // bicepsRight (front) -> top -> bicepsLeft (back)
  const v = { x: r.shoulder.x - r.A.x, y: r.shoulder.y - r.A.y }
  let best
  for (const mirror of [false, true]) {
    const vx = mirror ? -v.x : v.x
    const rr = Math.hypot(vx, v.y)
    const phi = Math.atan2(v.y, vx)
    const c = Math.max(-1, Math.min(1, (centre - notch.x) / rr))
    for (const theta of [Math.acos(c) - phi, -Math.acos(c) - phi]) {
      const f = placement(Point, r.A, notch, theta, mirror)
      const s = f(r.shoulder)
      if (s.y > notch.y) continue
      const section = mapPath(r.section, Path, f)
      const top = section.edge('top').y
      if (!best || top < best.top) best = { f, section, top, s, theta, mirror }
    }
  }
  if (!best) return null // no such placement
  const unplace = (q) => {
    const dx = q.x - notch.x
    const dy = q.y - notch.y
    const x = dx * Math.cos(best.theta) + dy * Math.sin(best.theta)
    const y = -dx * Math.sin(best.theta) + dy * Math.cos(best.theta)
    return new Point(r.A.x + (best.mirror ? -x : x), r.A.y + y)
  }
  return { s: best.s, afterArm: best.section.split(best.s)[1], cap: front ? capFront : capBack, hps: best.f(r.neckPoint), raglanNeck: best.f(r.raglanNeck), unplace }
}

/**
 * Where the over-arm line meets the shoulders. A front made longer or shorter than the back (blocks/fit.mjs) would
 * leave the seam's two sides unequal on the sleeve's centre line, so the line's top moves across until they match.
 * 0, the centre line, on a body as FreeSewing drafts it.
 */
function overarmCentre(sh) {
  if (!sh.store.get(['fit', 'moved'], false)) return 0
  const wrist = sh.points.centerWrist
  const gap = (x) => {
    const [f, b] = [placeSection(sh, 'front', x), placeSection(sh, 'back', x)]
    return f && b ? f.s.dist(wrist) - b.s.dist(wrist) : null
  }
  // Out from the centre line, a little at a time, on whichever side closes the gap
  const most = Math.abs(sh.points.bicepsRight.x) * 0.3
  const start = gap(0)
  for (const way of [1, -1]) {
    let last = 0
    for (let x = 2; x <= most; x += 2) {
      const g = gap(way * x)
      if (g === null) break
      if (Math.sign(g) !== Math.sign(start)) {
        let [near, far] = [last, x]
        for (let i = 0; i < 25; i++) {
          const m = (near + far) / 2
          if (Math.sign(gap(way * m)) === Math.sign(start)) near = m
          else far = m
        }
        return (way * (near + far)) / 2
      }
      if (Math.abs(g) > Math.abs(start) + 0.01) break // going the wrong way
      last = x
    }
  }
  return 0
}

/** Two allowance runs meeting at an inward corner: each cut where they cross, so they don't loop */
const joinInside = (a, b) => {
  const at = [a.intersects(b)].flat().filter(Boolean)[0]
  return at ? a.split(at)[0].join(b.split(at)[1]) : a.join(b)
}

/**
 * Back body and the whole sleeve cut as one piece, the mantle's defining construction (Simons 1916,
 * pp. 36-37). The back's top edge runs from the neck point (R) out to the sleeve's top (2), hollowed
 * a little, as long as the front's edge from the neck to the underarm (Q-3), which it's sewn to. The
 * sleeve is square to a line from there down to the underarm (3) and swings clear of the body; its
 * upper edge (2-7) is sewn to its lower one (3-6).
 * `width`: the sleeve at the top, x the front's raglan edge; `cuff`: at the wrist, x that width;
 * `hollow`: how deep the top edge is hollowed, x its straight length; `bonus`: x the arm's length.
 */
export function raglanBackSleevePart({ name, from, front, after, nr, options = {}, enabled = () => true, args, hemSa = 3 }) {
  return {
    name,
    after,
    hide: hidePresets.HIDE_TREE,
    measurements: ['shoulderToWrist'],
    options,
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, measurements, options: o, part } = sh
      if (!enabled(o)) return part.hide()
      const body = sh.context.parts[from.name]
      const length = sh.context.parts[front.name].paths.raglan.length()
      const { width, cuff, hollow, bonus } = args(sh)
      const R = body.points.s3CollarSplit.clone()
      const under = body.points.armhole.clone()

      // The top edge's straight length, so that its curve is as long as the front's edge
      const edge = (p, q) => {
        const n = { x: (q.y - p.y) * hollow * (4 / 3), y: (p.x - q.x) * hollow * (4 / 3) }
        return new Path().move(p).curve(p.shiftFractionTowards(q, 0.3).translate(n.x, n.y), p.shiftFractionTowards(q, 0.7).translate(n.x, n.y), q)
      }
      const chord = (length * length) / edge(new Point(length, 0), new Point(0, 0)).length()
      // The sleeve's top: that far from the neck point, and the sleeve's width from the underarm
      const w = length * width
      const d = R.dist(under)
      const along = (chord * chord - w * w + d * d) / (2 * d)
      const off = Math.sqrt(chord * chord - along * along)
      const [ex, ey] = [(under.x - R.x) / d, (under.y - R.y) / d]
      const top = new Point(R.x + ex * along + ey * off, R.y + ey * along - ex * off)

      // The sleeve, square to that line. The wrist is the shoulder and the arm away from the neck point
      const [vx, vy] = [(top.x - under.x) / w, (top.y - under.y) / w]
      const [ux, uy] = [-vy, vx]
      const mid = top.shiftFractionTowards(under, 0.5)
      const reach = R.dist(body.points.s3ArmholeSplit) + measurements.shoulderToWrist * (1 + bonus)
      const [mx, my] = [mid.x - R.x, mid.y - R.y]
      const b = mx * ux + my * uy
      const t = -b + Math.sqrt(b * b - (mx * mx + my * my - reach * reach))
      const wristAt = (s) => new Point(mid.x + ux * t + (s * vx * w * cuff) / 2, mid.y + uy * t + (s * vy * w * cuff) / 2)

      Object.assign(points, {
        cbNeck: body.points.cbNeck.clone(), cbHem: body.points.cbHem.clone(), hem: body.points.hem.clone(), armhole: under,
        raglanNeck: R, sleeveTop: top, overWrist: wristAt(1), underWrist: wristAt(-1),
      })
      paths.hemBase = body.paths.hemBase.clone().hide()
      const [side] = body.paths.saBase.split(body.points.armhole)
      paths.underarm = new Path().move(under).line(points.underWrist).hide()
      paths.wristHem = new Path().move(points.underWrist).line(points.overWrist).hide()
      paths.overarm = new Path().move(points.overWrist).line(top).hide()
      paths.raglan = edge(top, R).hide()
      paths.backCollar = body.paths.backCollar.clone().hide()
      paths.seam = new Path().move(points.cbNeck).line(points.cbHem)
        .join(paths.hemBase).join(side).join(paths.underarm).join(paths.wristHem).join(paths.overarm).join(paths.raglan).join(paths.backCollar)
        .close().addClass('fabric')
      if (sa) {
        const hem = paths.hemBase.offset(sa * hemSa)
        const body2 = joinInside(side.offset(sa), paths.underarm.offset(sa))
        const wrist = paths.wristHem.offset(sa * hemSa)
        const upper = joinInside(paths.overarm.join(paths.raglan).offset(sa), paths.backCollar.offset(sa))
        paths.sa = new Path().move(points.cbHem).line(hem.start()).join(hem)
          .line(body2.start()).join(body2).line(wrist.start()).join(wrist).line(upper.start()).join(upper)
          .line(points.cbNeck).addClass('fabric sa')
      }
      store.set('mantle.sleeve', { raglan: paths.raglan.length(), over: paths.overarm.length(), under: paths.underarm.length(), top: w, wrist: w * cuff })
      store.cutlist.setCut({ cut: 1, from: 'fabric', onFold: true })
      macro('cutonfold', { from: points.cbNeck, to: points.cbHem, grainline: true })
      title(macro, { at: new Point(under.x * 0.45, under.y + 80), nr, title: 'back and sleeve in one', scale: 0.55 })
      return part
    },
  }
}

/**
 * A raglan sleeve piece ('front' or 'back' half of FreeSewing's fitted sleeve, plus that
 * side's shoulder section, matched at the notch with its shoulder point on the sleeve's
 * centre line). `which: 'one'`: both halves in one piece (Simons' one-piece raglan sleeve),
 * joined down the over-arm line, the two shoulder seams becoming a dart from the neck to a
 * point beside that line as far from both neck points. `enabled(options)` decides whether the
 * design uses this sleeve.
 */
export function raglanSleevePart({ name, after, which, nr, options = {}, hemSa = 3, enabled = () => true }) {
  return {
    name,
    from: librarySleeve,
    after,
    hide: hidePresets.HIDE_TREE,
    options: { ...options, libraryFitSleeve: true },
    draft: (sh) => {
      const { points, paths, Path, Point, store, sa, macro, snippets, options: o, part } = sh
      for (const p in paths) if (p !== 'sleevecap') delete paths[p]
      for (const s in snippets) delete snippets[s]
      macro('rmtitle')
      macro('rmgrainline')
      if (!enabled(o)) return part.hide()
      if (which === 'one') return oneSleeve(sh, nr, hemSa)
      const front = which === 'front'
      const { s: shoulderSeamStart, afterArm, cap, hps, raglanNeck } = placeSection(sh, which, overarmCentre(sh))
      points.shoulder = shoulderSeamStart
      // Named for the 3D drape (drape/raglan.yaml): the neck edge runs between them
      points.hps = hps
      points.raglanNeck = raglanNeck
      points.overarmBottom = points.centerWrist
      if (front) {
        // Counter-clockwise: wrist (front side) up the underarm, cap to the notch, raglan up to
        // the neck, neck to the neck point, shoulder seam, over-arm seam down to the wrist
        paths.saBase = new Path()
          .move(points.wristRight)
          .line(points.bicepsRight)
          .join(cap)
          .join(afterArm.reverse())
          .line(points.overarmBottom)
          .hide()
        paths.hemBase = new Path().move(points.overarmBottom).line(points.wristRight).hide()
      } else {
        paths.saBase = new Path()
          .move(points.overarmBottom)
          .line(shoulderSeamStart)
          .join(afterArm)
          .join(cap)
          .line(points.wristLeft)
          .hide()
        paths.hemBase = new Path().move(points.wristLeft).line(points.overarmBottom).hide()
      }
      paths.seam = (front ? paths.hemBase.join(paths.saBase) : paths.saBase.join(paths.hemBase)).close().addClass('fabric')
      if (sa) {
        const hem = paths.hemBase.offset(sa * 3)
        const off = paths.saBase.offset(sa)
        paths.sa = (front ? hem.line(off.start()).join(off).line(hem.start()) : off.line(hem.start()).join(hem).line(off.start())).addClass('fabric sa')
      }
      store.set(`raglan.sleeve.${which}`, {
        cap: cap.length(),
        overarm: shoulderSeamStart.dist(points.overarmBottom),
        underarm: front ? points.wristRight.dist(points.bicepsRight) : points.wristLeft.dist(points.bicepsLeft),
      })
      macro('grainline', { from: new Point(front ? 20 : -20, points.centerWrist.y - 40), to: new Point(front ? 20 : -20, points.centerBiceps.y) })
      store.cutlist.setCut({ cut: 2, from: 'fabric' })
      title(macro, { at: new Point(front ? 40 : -120, points.centerBiceps.y + 60), nr, title: `${which}Sleeve`, scale: 0.6 })
      return part
    },
  }
}

/** The one-piece raglan sleeve (raglanSleevePart with `which: 'one'`) */
function oneSleeve(sh, nr, hemSa = 3) {
  const { points, paths, Path, Point, store, sa, macro, snippets, Snippet, part } = sh
  const centre = overarmCentre(sh)
  const fr = placeSection(sh, 'front', centre)
  const bk = placeSection(sh, 'back', centre)
  // Each side's run from the notch up the raglan line and round the neck to its neck point
  // (the neck point: the shoulder seam's far end, the first point past the shoulder point)
  const hpsOf = (afterArm) => afterArm.ops.map((op) => op.to).find((q) => q && q.dist(afterArm.start()) > 1)
  points.hpsFront = hpsOf(fr.afterArm)
  points.hpsBack = hpsOf(bk.afterArm)
  points.raglanNeckFront = fr.raglanNeck // for the 3D drape: each raglan line's top
  points.raglanNeckBack = bk.raglanNeck
  const toNeck = fr.afterArm.reverse().split(points.hpsFront)[0] // front notch -> front neck point
  const fromNeck = bk.afterArm.split(points.hpsBack)[1] // back neck point -> back notch
  // The dart point: between the two shoulder points, moved square to the over-arm line onto
  // the line as far from both neck points, so the dart's legs match
  const [F, B] = [points.hpsFront, points.hpsBack]
  const O = new Point(centre, (fr.s.y + bk.s.y) / 2)
  const M = F.shiftFractionTowards(B, 0.5)
  const L = F.dist(B)
  const u = { x: -(B.y - F.y) / L, y: (B.x - F.x) / L } // along the perpendicular bisector
  const t = (O.x - M.x) * u.x + (O.y - M.y) * u.y
  points.dartTip = new Point(M.x + u.x * t, M.y + u.y * t)
  // Counter-clockwise: the hem, up the front underarm, the front cap, raglan and neck, the
  // dart, the back neck, raglan and cap, down the back underarm
  paths.hemBase = new Path().move(points.wristLeft).line(points.wristRight).hide()
  paths.saBase = new Path()
    .move(points.wristRight)
    .line(points.bicepsRight)
    .join(fr.cap)
    .join(toNeck)
    .line(points.dartTip)
    .line(points.hpsBack)
    .join(fromNeck)
    .join(bk.cap)
    .line(points.wristLeft)
    .hide()
  paths.seam = paths.hemBase.join(paths.saBase).close().addClass('fabric')
  if (sa) {
    const hem = paths.hemBase.offset(sa * hemSa)
    const off = paths.saBase.offset(sa)
    paths.sa = hem.line(off.start()).join(off).line(hem.start()).addClass('fabric sa')
  }
  paths.overarm = new Path().move(points.dartTip).line(points.centerWrist).addClass('help dashed')
  snippets.dartTip = new Snippet('notch', points.dartTip)
  const legs = [F.dist(points.dartTip), B.dist(points.dartTip)]
  // For the coat checks: each side's cap, "over-arm" (here the dart's legs) and underarm
  store.set('raglan.sleeve.front', { cap: fr.cap.length(), overarm: legs[0], underarm: points.wristRight.dist(points.bicepsRight) })
  store.set('raglan.sleeve.back', { cap: bk.cap.length(), overarm: legs[1], underarm: points.wristLeft.dist(points.bicepsLeft) })
  store.set('raglan.sleeve.one', { dart: legs, hem: paths.hemBase.length() })
  store.set('coat.raglanSleeveHem', paths.hemBase.length())
  macro('grainline', { from: new Point(20, points.centerWrist.y - 40), to: new Point(20, points.centerBiceps.y) })
  store.cutlist.setCut({ cut: 2, from: 'fabric' })
  title(macro, { at: new Point(40, points.centerBiceps.y + 60), nr, title: 'sleeve', scale: 0.6 })
  return part
}
