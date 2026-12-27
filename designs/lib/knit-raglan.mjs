// Raglan sleeves for knit garments on FreeSewing's Bibi block (the fleece jacket). Each body piece is cut
// from a point on its neckline to a point low on its armhole; what comes off the shoulders goes to the
// sleeve, which is one piece, so there is no shoulder seam and no dart: the knit takes the shape. The
// source gives the idea; the lines, and how the pieces are matched, are ours.
import { trimmedOffset } from './outline.mjs'

const MOST = 0.8 // radians: the furthest the sleeve's underarm swings out

/** The way a path is heading at its `end` ('start' or 'end'), as a unit vector */
const heading = (path, end) => {
  // (from an end: a length measured from the far one can round past a curve's own)
  const from = end === 'start' ? path : path.reverse()
  const near = from.shiftAlong(Math.min(1, path.length() / 4))
  const [a, b] = end === 'start' ? [path.start(), near] : [near, path.end()]
  const d = a.dist(b)
  return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }
}

/** A curve from `a`, setting off halfway between the way `t` points and straight for `b` */
const sweep = (Path, a, t, b) => {
  const d = a.dist(b)
  const [x, y] = [t.x + (b.x - a.x) / d, t.y + (b.y - a.y) / d]
  const n = Math.hypot(x, y) || 1
  return new Path().move(a).curve(a.translate((x / n) * d * 0.35, (y / n) * d * 0.35), b.shiftFractionTowards(a, 0.35), b)
}

/** The angle (radians) between a raglan seam arriving at the neck and the neckline leaving it, turned by `hand` */
const turn = (raglan, neck, hand) => {
  const [u, v] = [heading(raglan, 'end'), heading(neck, 'start')]
  return hand * Math.atan2(u.x * v.y - u.y * v.x, u.x * v.x + u.y * v.y)
}

/**
 * Cut Bibi's `back` or `front` (`which`) for a raglan sleeve, after its neck is finished (`neckAllowance`, or
 * `zipFront`, whose facing is recut to end on the raglan seam). The line leaves the neck `neckShare` of
 * the way from the neck point to the centre, and meets the armhole `depth` of the way up from the underarm.
 * Store `knit.raglan.<which>`: { length, neck (what the sleeve takes of the neckline), rest, armhole (the
 * part left on the body), shoulder, turn }
 */
export function draftKnitRaglan(sh, { which, neckShare, depth }) {
  const { points, paths, snippets, store, sa, options, Path, Snippet } = sh
  const neckKey = which === 'back' ? 'backNeck' : 'frontNeck'
  const neck = paths[neckKey]
  points.raglanNeck = neck.shiftFractionAlong(neckShare)
  points.raglanNotch = paths.armhole.shiftFractionAlong(depth)
  const taken = neck.length() * neckShare
  const rest = neck.split(points.raglanNeck)[1].addClass('fabric')
  const lower = paths.armhole.split(points.raglanNotch)[0].addClass('fabric')
  const raglan = sweep(Path, points.raglanNotch, heading(lower, 'end'), points.raglanNeck).addClass('fabric')
  const shoulder = paths.shoulder.length()
  store.set(['knit', 'raglan', which], {
    length: raglan.length(), neck: taken, rest: rest.length(), armhole: lower.length(), shoulder, turn: turn(raglan, rest, 1),
  })
  paths.armhole = lower
  paths.raglan = raglan
  paths[neckKey] = rest
  delete paths.shoulder
  // Bibi marks the pitch of a set-in sleeve; this one is matched where the raglan seam starts
  for (const [k, s] of Object.entries(snippets)) if (/notch/.test(s.def) && s.anchor.y < points.armhole.y - 1) delete snippets[k]
  snippets.raglanNotch = new Snippet(which === 'back' ? 'bnotch' : 'notch', points.raglanNotch)

  const sides = paths.sideSeam1 ? [paths.sideSeam1, paths.sideSeam2] : [paths.sideSeam]
  if (sa) {
    const edge = [...sides, lower, raglan, rest].reduce((p, q) => (p ? p.join(q) : q.clone()), null)
    const foot = paths.hem.offset(sa * (options.useWaistRibbing ? 1 : 3))
    const open = which === 'front' && points.zipTop
    const off = trimmedOffset(open ? edge.join(paths.centerLine) : edge, sa)
    paths.sa = open ? foot.line(off.start()).join(off).close() : new Path().move(points[which === 'back' ? 'cbHem' : 'cfHem']).line(foot.start()).join(foot).line(off.start()).join(off).line(points[which === 'back' ? 'cbNeck' : 'cfNeck'])
    paths.sa.attr('class', 'fabric sa', true)
  }

  // The zip's facing: its inner edge now runs up to the raglan seam
  const f = which === 'front' && store.get(['knit', 'zipFacing'], null)
  if (f) {
    const up = raglan.reverse() // neck -> armhole
    const s = up.shiftAlong(Math.min(up.length() * 0.35, f.neck.dist(f.shoulder) + taken * 0.4))
    const [near] = up.split(s)
    const x = f.hem.x
    const from = points.zipFoot.shiftTowards(points.zipTop, points.zipFoot.dist(points.zipTop) * 0.7)
    const bend = from.translate(x - from.x, 0)
    const inner = new Path().move(f.hem).line(bend).curve(bend.shift(90, (bend.y - s.y) * 0.5), s.shiftFractionTowards(bend, 0.3), s)
    store.set(['knit', 'zipFacing'], {
      ...f,
      outline: new Path().move(f.top).line(f.foot).line(f.hem).join(inner).join(near.reverse()).join(rest),
      neck: points.raglanNeck.clone(),
      shoulder: s.clone(),
      neckLength: rest.length(),
    })
    store.set(['knit', 'front', 'neck'], rest.length())
    paths.facingLine = inner.clone().addClass('help dotted')
  }
}

/**
 * Bibi's sleeve made into a raglan one, after both body pieces' `knitRaglan`. The cap is kept up to the notches;
 * from there each edge is as long as the body's, and they close to a neck edge as long as the neckline taken
 * from the body, which meets the body's without a corner. `lift` mm is added to the underarm seam by swinging
 * the sleeve's underarm points up and out about the notches, so that the arm can be raised.
 * Store `knit.sleeve`: { raglan: { front, back }, cap: { front, back }, underarm: { front, back }, neck,
 * centre (its length down the middle), arm (the wearer's shoulder and arm) }, and `knit.neck` { half } (half the whole neckline)
 */
export function draftKnitRaglanSleeve(sh, { lift }) {
  const { points, paths, snippets, store, sa, options, macro, measurements, Path, Point, Snippet, utils } = sh
  const r = { front: store.get(['knit', 'raglan', 'front']), back: store.get(['knit', 'raglan', 'back']) }
  const cap = paths.sleevecap // front underarm -> top -> back underarm
  const side = {}
  for (const which of ['front', 'back']) {
    const front = which === 'front'
    const lower = (front ? cap : cap.reverse()).split((front ? cap : cap.reverse()).shiftAlong(r[which].armhole))[0]
    side[which] = { lower, notch: lower.end(), heading: heading(lower, 'end'), x: front ? 1 : -1 }
  }

  // Each edge climbs from its notch to a neck point `half` out from the middle, as high as its length takes it
  const edge = (which, half) => {
    const { notch, heading: t, x } = side[which]
    let [lo, hi] = [notch.y - r[which].length, notch.y]
    const to = (y) => sweep(Path, notch, t, new Point(x * half, y))
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      if (to(mid).length() > r[which].length) lo = mid
      else hi = mid
    }
    return to(hi)
  }
  // The neck edge carries on from the front's neckline to the back's: it leaves each seam at the angle left over
  const neckEdge = (f, b) => {
    const [p, q] = [f.end(), b.end()]
    const reach = p.dist(q) * 0.33
    const leave = (path, which) => {
      const u = heading(path, 'end')
      const a = side[which].x * -(Math.PI - Math.abs(r[which].turn))
      const v = { x: u.x * Math.cos(a) - u.y * Math.sin(a), y: u.x * Math.sin(a) + u.y * Math.cos(a) }
      return path.end().translate(v.x * reach, v.y * reach)
    }
    return new Path().move(p).curve(leave(f, 'front'), leave(b, 'back'), q)
  }
  const taken = r.front.neck + r.back.neck
  let half = taken / 2
  let f, b, neck
  for (let i = 0; i < 25; i++) {
    ;[f, b] = [edge('front', half), edge('back', half)]
    neck = neckEdge(f, b)
    half *= taken / neck.length()
  }

  // Swing the underarm out and up about each notch until the underarm seam is `lift` longer, or as much
  // longer as a swing of MOST allows (a shallow raglan leaves little to swing). Bibi's back and front armholes
  // differ a little, so both sides go to one length
  const about = (which, a) => (p) => {
    const { notch, x } = side[which]
    const [dx, dy, c, s] = [p.x - notch.x, p.y - notch.y, Math.cos(a), -x * Math.sin(a)]
    return new Point(notch.x + dx * c - dy * s, notch.y + dx * s + dy * c)
  }
  const seam = (which, a) => points[which === 'front' ? 'cuffRight' : 'cuffLeft'].dist(about(which, a)(side[which].lower.start()))
  const both = (pick, a) => pick(seam('front', a), seam('back', a))
  const want = Math.min(both(Math.max, 0) + lift, both(Math.min, MOST))
  const swing = (which) => {
    let [lo, hi] = [-0.3, MOST]
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      if (seam(which, mid) < want) lo = mid
      else hi = mid
    }
    const go = about(which, lo)
    const out = new Path()
    for (const op of side[which].lower.ops) {
      if (op.type === 'move') out.move(go(op.to))
      else if (op.type === 'line') out.line(go(op.to))
      else if (op.type === 'curve') out.curve(go(op.cp1), go(op.cp2), go(op.to))
    }
    return out
  }
  const [cf, cb] = [swing('front'), swing('back')]
  points.bicepsRight = cf.start().clone()
  points.bicepsLeft = cb.start().clone()
  points.raglanFront = f.end().clone()
  points.raglanBack = b.end().clone()
  points.neckTop = neck.shiftFractionAlong(0.5)
  paths.neckEdge = neck.clone().hide()
  paths.raglanFront = f.clone().hide()
  paths.raglanBack = b.clone().hide()
  paths.capFront = cf.clone().hide()
  paths.capBack = cb.clone().hide()
  delete paths.sleevecap
  delete paths.saBottom
  const top = cf.join(f).join(neck).join(b.reverse()).join(cb.reverse())
  const round = new Path().move(points.cuffRight).join(top).line(points.cuffLeft)
  paths.seam = new Path().move(points.cuffLeft).line(points.cuffRight).join(top).close().attr('class', 'fabric')
  if (sa) {
    const off = trimmedOffset(round, sa)
    const [l, rt] = [points.cuffLeft, points.cuffRight]
    if (options.useCuffRibbing) paths.sa = off.line(l.translate(-sa, sa)).line(rt.translate(sa, sa)).close()
    else {
      // A hem turned up twice as deep, shaped to lie flat inside the sleeve
      const deep = sa * 2
      const flare = Math.abs(utils.beamIntersectsY(points.bicepsRight, rt, rt.y - deep).x - rt.x)
      paths.sa = off.line(l.translate(-sa, 0)).line(l.translate(-sa - flare, deep)).line(rt.translate(sa + flare, deep)).line(rt.translate(sa, 0)).close()
    }
    paths.sa.attr('class', 'fabric sa', true)
  }
  for (const [k, s] of Object.entries(snippets)) if (/notch/.test(s.def)) delete snippets[k]
  snippets.raglanFront = new Snippet('notch', side.front.notch)
  snippets.raglanBack = new Snippet('bnotch', side.back.notch)
  macro('rmgrainline')
  macro('grainline', { from: points.centerCuff.shift(90, 10), to: new Point(0, points.neckTop.y + 15) })
  store.set(['knit', 'sleeve'], {
    raglan: { front: f.length(), back: b.length() },
    cap: { front: cf.length(), back: cb.length() },
    underarm: { front: cf.start().dist(points.cuffRight), back: cb.start().dist(points.cuffLeft) },
    neck: neck.length(),
    centre: points.centerWrist.y - points.neckTop.y,
    arm: (r.front.shoulder + r.back.shoulder) / 2 + measurements.shoulderToWrist,
  })
  store.set(['knit', 'neck'], { half: r.front.rest + r.back.rest + neck.length() })
}
