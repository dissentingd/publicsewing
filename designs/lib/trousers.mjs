// Trousers on FreeSewing's Titan block. Full legs gathered into bands below the knee, with an
// elastic waist (Walker 1909, knickerbockers and drawers; store `knickers.*`), and tailored
// legs with a waist dart, a tapered hem, a fly and pockets (ЕМКО trousers; store `trousers.*`).
import { flagThigh } from './checks.mjs'
import { stripGrain } from './grain.mjs'
import { trimmedOffset } from './outline.mjs'
import { cleanup, title } from './coat.mjs'

/**
 * One leg piece on Titan's back or front ('back' | 'front'): full, with the waist edge wide
 * enough to pull on over the seat and a `casing` for elastic; the leg falls straight (plus
 * `flare` at the outseam) to `hemY`, where it gathers into a band at `bandY`. With `hem` (a
 * depth) the leg has no band: it ends in a plain hem turned up at `hemY - hem`.
 */
export function draftGatheredLeg(sh, { which, bandY, hemY, flare, casing, hem, pocket, patchPocket, hemCurve = 0, minimumHem = 0, matchOutseam }) {
  const { points, paths, Path, Point, measurements, store, sa, macro, part } = sh
  cleanup(sh)
  macro('rmscalebox')
  for (const p in paths) delete paths[p]
  const back = which === 'back'
  const out = back ? 1 : -1 // the outseam's side (+x on the back, -x on the front)

  const crotch = back
    ? new Path().move(points.styleWaistIn).line(points.crossSeamCurveStart).curve(points.crossSeamCurveCp1, points.crossSeamCurveCp2, points.fork)
    : new Path().move(points.fork).curve(points.crotchSeamCurveCp1, points.crotchSeamCurveCp2, points.crotchSeamCurveStart).line(points.styleWaistIn)
  // Pull-on: the waist edge at least as wide as the piece across the seat (plus 4%), so it
  // passes over the hips; the elastic gathers it in
  const wIn = points.styleWaistIn
  const seatIn = crotch.intersectsY(points.seatOut.y)[0] || wIn
  const need = Math.abs(points.seatOut.x - seatIn.x) * 1.04
  const outX = wIn.x + out * Math.max(Math.abs(points.styleWaistOut.x - wIn.x), Math.abs(points.seatOut.x - wIn.x), need)
  points.wOut = new Point(outX, points.styleWaistOut.y)
  points.cIn = wIn.shift(90, casing)
  points.cOut = points.wOut.shift(90, casing)
  points.hemOut = new Point(outX + out * flare, hemY)
  // Titan's back and front forks sit at slightly different heights; give both inseams the
  // same length (from the upper-leg line), so the hem slants a few mm into the band
  points.hemIn = new Point(points.fork.x, points.fork.y + hemY - measurements.waistToUpperLeg)
  if (minimumHem > 0 && Math.abs(points.hemOut.x - points.hemIn.x) < minimumHem)
    points.hemOut = new Point(points.hemIn.x + out * minimumHem, hemY)
  if (matchOutseam) {
    const run = matchOutseam - casing
    const rise = Math.abs(points.hemOut.y - points.wOut.y)
    const dx = Math.sqrt(Math.max(0, run * run - rise * rise))
    const direction = Math.sign(points.hemOut.x - points.wOut.x) || out
    points.hemOut = new Point(points.wOut.x + direction * dx, hemY)
  }

  // A shallow curved shorts hem can be used with a plain turn-up. Its endpoints stay at the
  // balanced inseam and outseam lengths; the curve bows below the straight hem between them.
  const dx = points.hemOut.x - points.hemIn.x
  const hemEdge = hemCurve > 0
    ? new Path().move(points.hemIn).curve(
        new Point(points.hemIn.x + dx * 0.3, points.hemIn.y + hemCurve),
        new Point(points.hemIn.x + dx * 0.7, points.hemOut.y + hemCurve * 0.3),
        points.hemOut,
      )
    : new Path().move(points.hemIn).line(points.hemOut)
  // Counter-clockwise on the page
  paths.seam = back
    ? new Path().move(points.cOut).line(points.cIn).line(wIn).join(crotch).line(points.hemIn).join(hemEdge).line(points.wOut).close()
    : new Path().move(points.cIn).line(points.cOut).line(points.wOut).line(points.hemOut).join(hemEdge.clone().reverse()).join(crotch).line(points.cIn).close()
  paths.seam.addClass('fabric')
  if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
  paths.casingFold = new Path().move(wIn.shift(90, casing / 2)).line(points.wOut.shift(90, casing / 2)).addClass('help dashed')
  if (hem) {
    paths.hemFold = hemCurve > 0
      ? hemEdge.clone().translate(0, -hem).addClass('help dashed')
      : new Path().move(points.hemIn.shift(90, hem)).line(points.hemOut.shift(90, hem)).addClass('help dashed')
  } else {
    paths.gathers = new Path().move(points.hemIn.shift(90, 8)).line(points.hemOut.shift(90, 8)).addClass('mark dotted')
    points.vent = points.hemOut.shiftTowards(points.wOut, measurements.waistToKnee * 0.12)
    sh.snippets.vent = new sh.Snippet('notch', points.vent)
  }
  if (pocket) {
    const at = (down) => {
      const y = points.wOut.y + down
      const t = down / (points.hemOut.y - points.wOut.y)
      return new Point(points.wOut.x + (points.hemOut.x - points.wOut.x) * t, y)
    }
    const top = at(pocket.top)
    const bottom = at(pocket.top + pocket.length)
    sh.snippets.pocketTop = new sh.Snippet('notch', top)
    sh.snippets.pocketBottom = new sh.Snippet('notch', bottom)
    store.set(`knickers.pocket.${which}`, { opening: top.dist(bottom), top: pocket.top, length: pocket.length, depth: pocket.depth })
  }
  if (patchPocket && !back) {
    const width = Math.min(patchPocket.width, Math.abs(points.wOut.x - wIn.x) * 0.6)
    const height = patchPocket.height
    const x = (points.wOut.x + wIn.x - width) / 2
    const y = Math.max(points.wOut.y, wIn.y) + patchPocket.down
    const corner = Math.min(width * 0.18, height * 0.18)
    paths.patchPocket = new Path().move(new Point(x, y)).line(new Point(x + width, y))
      .line(new Point(x + width, y + height - corner)).line(new Point(x + width - corner, y + height))
      .line(new Point(x + corner, y + height)).line(new Point(x, y + height - corner)).close().addClass('mark dashed')
    paths.patchPocketFacing = new Path().move(new Point(x, y + patchPocket.facing)).line(new Point(x + width, y + patchPocket.facing)).addClass('help dashed')
    store.set('knickers.patchPocket', { width, height, down: patchPocket.down, facing: patchPocket.facing })
  }

  store.set(`knickers.${which}`, {
    outseam: points.wOut.dist(points.hemOut) + casing,
    inseam: points.fork.dist(points.hemIn),
    crotch: crotch.length() + casing,
    hem: Math.abs(points.hemOut.x - points.hemIn.x),
    waist: Math.abs(points.wOut.x - wIn.x),
    seat: Math.abs(points.seatOut.x - seatIn.x),
  })
  macro('grainline', { from: new Point((outX + points.fork.x) / 2, hemY - 30), to: new Point((outX + points.fork.x) / 2, 40) })
  store.cutlist.setCut({ cut: 2, from: 'fabric' })
  title(macro, { at: new Point((outX + points.fork.x) / 2, measurements.waistToKnee * 0.4), nr: back ? 2 : 1, title: back ? 'back' : 'front' })
  return part
}

/**
 * Leg band: `length` round the leg (plus a 30 mm overlap to button), cut `width` wide and
 * folded in half. `size(sh)` gives { length, width }; `enabled(options)` whether it's cut.
 */
export const legBandPart = ({ name, after, nr = 3, size, enabled = () => true }) => ({
  name,
  after,
  draft: (sh) => {
    const { paths, Path, Point, store, sa, macro, part, options } = sh
    if (!enabled(options)) return part.hide()
    const { length, width } = size(sh)
    const L = length + 30
    const W = width
    paths.seam = new Path().move(new Point(L, 0)).line(new Point(0, 0)).line(new Point(0, W)).line(new Point(L, W)).close().addClass('fabric')
    paths.fold = new Path().move(new Point(0, W / 2)).line(new Point(L, W / 2)).addClass('help dashed')
    if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
    store.set('knickers.band', { length: L - 30 })
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
    stripGrain(sh, { length: L, width: W })
    title(macro, { at: new Point(L * 0.3, W * 0.25), nr, title: 'legBand', scale: 0.3 })
    return part
  },
})

/** A breeches leg's outseam from the seat to the knee: through its thigh point, or over the swell of a large thigh */
function breechesThigh({ points, Path }, swell) {
  const seat = new Path().move(points.seatOut)
  return swell
    ? seat.curve(points.seatOutCpD, points.swellOutCp1, points.swellOut).curve(points.swellOutCp2, points.kneeOutCpU, points.kneeOut)
    : seat.curve(points.seatOutCpD, points.thighOutCp1, points.thighOut).curve(points.thighOutCp2, points.kneeOutCpU, points.kneeOut)
}

/** Its stretch down to the thigh point as the leg draws it from Titan's own `leg` (blocks/titan.mjs), before any swell: for measuring either piece */
function breechesOutseam({ Path, Point }, leg, out, { thighFlare = 0, thighAt = 0.4 }) {
  const { seatOut, seatCp, kneeCp, kneeOut, knee, fork } = leg
  const y = fork.y + (knee.y - fork.y) * thighAt
  const onLeg = new Path().move(seatOut).curve(seatCp, kneeCp, kneeOut).intersectsY(y)[0] ?? kneeOut
  const thigh = new Point(onLeg.x + out * thighFlare, y)
  return new Path().move(seatOut).curve(seatOut.shift(-90, (y - seatOut.y) / 3), thigh.shift(90, (y - seatOut.y) / 2), thigh)
}

/** The body's girth this far below the waist, on straight lines between the waist, the hips (if measured) and the seat */
export function girthBelow({ waist, hips, seat, waistToHips, waistToSeat }, y) {
  const at = [[0, waist], ...(hips ? [[waistToHips, hips]] : []), [waistToSeat, seat]]
  const i = Math.max(1, at.findIndex(([d]) => d >= y))
  const [[d0, g0], [d1, g1]] = [at[i - 1], at[i]]
  return y >= waistToSeat ? seat : g0 + ((g1 - g0) * (y - d0)) / (d1 - d0)
}

/** Room for the body along a band cut out of the leg's top (`bandBelow`) */
function bandOnBody({ points, Path, store, measurements }, { back, a, d, cs, below, deep, dartTo }) {
  const [own, both] = [back ? 'back' : 'front', store.get(['titan', 'top', 'front']) + store.get(['titan', 'top', 'back'])]
  // This piece's share of the round: the top edge's own at the top, turning into the seat's lower down
  const { seat, seatBack, waistToSeat } = measurements
  const [atTop, atSeat] = [store.get(['titan', 'top', own]) / both, (back ? seatBack : seat - seatBack) / seat]
  const share = (y) => atTop + ((atSeat - atTop) * Math.min(y - below, waistToSeat - below)) / (waistToSeat - below)
  const [top, foot] = [below, below + deep].map((y) => (girthBelow(measurements, y) * share(y)) / 2)
  const dart = back && dartTo > deep ? d * (1 - deep / dartTo) : 0
  const cp = back ? 'seatOutCp2' : 'seatOutCp1'
  const width = () => {
    const side = new Path().move(points.wOut).curve(points.wOutCp ?? points.wOut, points[cp], points.seatOut)
    return points.wIn.shiftTowards(cs, deep).dist(side.shiftAlong(Math.min(deep, side.length() * 0.95))) - dart
  }
  points.wOut = points.wOut.shift(a, Math.max(0, top - (points.wIn.dist(points.wOut) - d)))
  // The least of a change, between none and all of it, that gives the width
  const until = (set) => {
    let [lo, hi] = [0, 1]
    set(hi)
    for (let i = 0; i < 20 && width() >= foot; i++) {
      const m = (lo + hi) / 2
      set(m)
      if (width() < foot) lo = m
      else hi = m
      set(hi)
    }
  }
  // First the curve in to the seat line made fuller, its handle nearly as high as the top; then the seam curved out below the top
  const low = points[cp].clone()
  const high = points.seatOut.shift(90, (points.seatOut.y - points.wOut.y) * 0.85)
  if (width() < foot && high.y < low.y && (points.seatOut.x - points.wOut.x) * (back ? 1 : -1) > 1) until((k) => (points[cp] = low.shiftFractionTowards(high, k)))
  if (width() < foot) {
    const under = points.wOut.shiftFractionTowards(points.seatOut, 0.3)
    until((k) => (points.wOutCp = under.shift(a, k * points.wOut.dist(points.seatOut) * 0.3)))
  }
}

/**
 * A tailored leg on Titan's back or front ('back' | 'front'), fitted at the knee (`fitKnee`).
 * - `dart`: a waist dart this wide at `dartAt` (a fraction of the waist from CB/CF), `dartLength`
 *   long, square to the waist. The sewn waist stays Titan's: the dart opens the waist at CB/CF
 *   (`dartFrom: 'centre'`, up to Titan's own shaping there, straightening the crotch seam) and
 *   the rest at the outseam, which then curves out from the seat line to meet it.
 * - `legStance`: for a wearer who stands with the feet apart (positive) or close together: the hem moved this far
 *   toward the outseam (or the inseam), and all below the fork slanted evenly with it, the crease and grain too.
 *   The seams keep their lengths, so the hem tilts a little. Give both pieces the same. Not with a straight
 *   outseam or shorts.
 * - `fitThigh`, `thighEase`: room for a large thigh, when the wearer's `upperLeg` is known. Titan drafts the leg from the
 *   seat. If the two pieces, level with the crotch point, come to less than the thigh and this much ease, the shortfall
 *   is added: a quarter at each crotch point, up to 3% of the thigh (the seat seam grows with it), and the rest on the
 *   outseams, in a curve that leaves the waist and the knee where they are and lets the seat line out half as much. At
 *   most 10% of the thigh. Give both pieces the same. A leg still tight raises a note (`lib/checks.mjs`). Store:
 *   `trousers.thigh` { room, added }.
 *   Not with a straight outseam.
 * - `bandBelow`: for a band cut out of the leg's own top, how far below the waist that top is. Neither edge of the band, `bandDeep`
 *   deep, is then cut smaller than the body where it lies: the outseam's top corner moves out, and its curve below down to
 *   the seat line is made fuller, by what's missing. The body between the waist, the hips (if measured) and the seat is taken as straight.
 *   `dartTo`: how far down the dart is closed.
 * - `matchOutseam`: the other piece's outseam length; the waist corner moves up or down to match.
 * - `hemWidth`: the hem's width as a fraction of the knee's; `hemSag`: the hem curves this far
 *   down (back) or up (front) at the crease; `hemSa`: the hem allowance, in seam allowances.
 * - `turnUp`: a cuff bottom this deep (Simons 1916, Diagrams F and G): below the hem line the piece
 *   runs on for the cuff, as much again folded under it, and half that again to hem; its sides go
 *   out by an eighth of the depth at the cuff's fold and at the raw edge, so it folds up to fit the
 *   leg. The hem is then straight (`hemSag` is ignored); its allowance is a single one. Also on a
 *   breeches leg carried to the ankle (jodhpurs).
 * - `stand` (front, with `fly`): the front edge this far past CF, down to the end of the fly.
 * - `fly`, `flyLength` (front): the fly's stitching line, `fly` in from CF, `flyLength` down.
 * - `sideZip`: a side opening (Simons 1945, Diagram 39), the zip's end notched this far down the
 *   outseam (on both pieces; sewn in the left leg only), for trousers with no fly.
 * - `pocketTop`, `pocketLength`, `pocketWidth`, `pocketDepth`: an on-seam side pocket in the
 *   outseam (`trousers.pockets.side`, for a `weltBag` part).
 * - `backPocket`, `backPocketBelow`, `backPocketWelt` (back): a jetted pocket this long, its
 *   mouth this far below the waist, centred on the dart (`trousers.pockets.back`).
 * - Breeches (with `cuffBelow`): the leg flares out at the outseam by `thighFlare` at `thighAt`
 *   (a fraction of the way from the fork to the knee), fits Titan's knee, narrows to `calfW` round
 *   `calfBelow` under the knee and `cuffW` round at the hem, `cuffBelow` under it (each width
 *   split back/front by `share`, this piece's part). With `openingBelow`, the outseam opens from
 *   the hem up to that far under the knee, with `buttons` buttonholes `buttonInset` in on the
 *   front; `openingLength` (on the back) measures its top that far up the outseam from the hem instead,
 *   to match the front's where the outseams differ. `openingShift` (both pieces): the outseam from the knee down moved this far toward
 *   the front (narrowing the forepart, widening the back), so the opening runs down the shin.
 * - `pleats` (front): the dart's width laid as this many pleats at the waist instead (give
 *   `dartLength: 0`), `pleatSpacing` apart, the first at the dart's place; notched, with fold lines.
 * - `bandRise`: a continuous waistband, the leg cut on this far above the waist (Simons 1945,
 *   Diagram 10): squared up from the waist at the outseam and CF, the back's seat seam carried
 *   straight on up, the dart's legs on to the top
 *   (the vee open to it), the pleats' marks and the fly from the top. The waist seam's measures
 *   (`waist`, `outseam`, `crotch`) stay the waist's; `band` is the top edge, less any dart.
 * - `shortInseam`: shorts (Simons 1945, Diagrams 21, 35, 41): the leg cut off straight across this
 *   far below the crotch (measured up from the floor by the wearer's inseam, so back and front match);
 *   `matchInseam` (the back): its cut moved so its inseam is this long, the front's; `cutFlare`: the inseam flaring this far out at the hem from about half
 *   way down (his 1 1/2 in, R to S). Not with breeches or a straight outseam. With `turnUp` the cuff runs on below the cut.
 * - `straightOutseam`: the outseam a straight line from the hem corner out past the seat to the
 *   waist (Simons' one-piece overall), so back and front can be cut in one (`legInOnePart`); the
 *   pieces' paths go to `trousers.paths.<which>`, the waist Titan's own as `fit` in its store.
 */
export function draftTrouserLeg(sh, args) {
  const { which, dart = 0, dartAt = 0.4, dartFrom = 'side', hemWidth = 1, hemSag = 0, hemSa = 4, nr } = args
  const { points, paths, Path, Point, store, sa, macro, part, snippets, Snippet } = sh
  cleanup(sh)
  macro('rmscalebox')
  // Darts, fly and side zip end at a place on the body: under a deeper band they start lower, and are that much shorter
  const lowered = store.get('trousers.lowered', 0)
  const dartLength = args.dartLength > 0 ? Math.max(args.dartLength - lowered, 20) : 0
  const back = which === 'back'
  const out = back ? 1 : -1 // the outseam's side

  // Waist and dart
  const wIn0 = points.styleWaistIn
  const wOut0 = points.styleWaistOut
  const W = wIn0.dist(wOut0)
  const d = Math.max(0, dart)
  const a = wIn0.angle(wOut0)
  const down = a + (Math.cos((a * Math.PI) / 180) > 0 ? -90 : 90)
  const cs = back ? points.crossSeamCurveStart : points.crotchSeamCurveStart
  const atSeat = new Path().move(wIn0).line(cs).curve(...(back ? [points.crossSeamCurveCp1, points.crossSeamCurveCp2] : [points.crotchSeamCurveCp2, points.crotchSeamCurveCp1]), points.fork).intersectsY(points.seatOut.y)[0]
  const room = atSeat ? Math.max(0, out * (wIn0.x - atSeat.x)) : 0
  const dCentre = dartFrom === 'centre' ? Math.min(d, room) : 0
  points.wIn = wIn0.shift(a + 180, dCentre)
  points.wOut = wOut0.shift(a, d - dCentre)
  if (args.bandBelow !== undefined) bandOnBody(sh, { back, a, d, cs, below: args.bandBelow, deep: args.bandDeep, dartTo: args.dartTo })
  const wIn = points.wIn
  points.dartIn = wIn.shift(a, (W + d) * dartAt - d / 2)
  points.dartOut = points.dartIn.shift(a, d)
  points.dartTip = wIn.shift(a, (W + d) * dartAt).shift(down, d > 0 ? dartLength : 0)

  // Hem: narrowed from the knee, curved at the crease
  const halfKnee = Math.abs(points.kneeOut.x - points.knee.x)
  points.hemOut = points.floor.shift(back ? 0 : 180, halfKnee * hemWidth)
  points.hemIn = points.floor.shift(back ? 180 : 0, halfKnee * hemWidth)
  const { turnUp = 0 } = args
  const sag = turnUp > 0 ? 0 : (back ? 1 : -1) * hemSag * (4 / 3)
  points.hemCp1 = points.hemIn.shiftFractionTowards(points.hemOut, 1 / 3).shift(-90, sag)
  points.hemCp2 = points.hemIn.shiftFractionTowards(points.hemOut, 2 / 3).shift(-90, sag)
  // Breeches: fitted below the knee to a cuff, flared at the thigh
  const br = args.cuffBelow > 0
  if (br) {
    const { calfBelow, calfW, cuffBelow, cuffW, share = 0.5, calfShare = share, cuffShare = share, thighFlare = 0, thighAt = 0.4 } = args
    const cx = points.knee.x
    const calfY = points.knee.y + calfBelow
    const cuffY = points.knee.y + cuffBelow
    points.calfOut = new Point(cx + (out * calfW * calfShare) / 2, calfY)
    points.calfIn = new Point(cx - (out * calfW * calfShare) / 2, calfY)
    points.hemOut = new Point(cx + (out * cuffW * cuffShare) / 2, cuffY)
    points.hemIn = new Point(cx - (out * cuffW * cuffShare) / 2, cuffY)
    points.hemCp1 = points.hemIn.shiftFractionTowards(points.hemOut, 1 / 3)
    points.hemCp2 = points.hemIn.shiftFractionTowards(points.hemOut, 2 / 3)
    const ty = points.fork.y + (points.knee.y - points.fork.y) * thighAt
    const onLeg = new Path().move(points.seatOut).curve(back ? points.seatOutCp1 : points.seatOutCp2, back ? points.kneeOutCp2 : points.kneeOutCp1, points.kneeOut).intersectsY(ty)[0] ?? points.kneeOut
    points.thighOut = new Point(onLeg.x + out * thighFlare, ty)
    points.thighOutCp1 = points.thighOut.shift(90, (ty - points.seatOut.y) / 2)
    points.thighOutCp2 = points.thighOut.shift(-90, (points.knee.y - ty) / 2)
    points.seatOutCpD = points.seatOut.shift(-90, (ty - points.seatOut.y) / 3)
    // Front buttoning: from the knee down, `openingShift` taken off the forepart's outseam side
    // and added to the back's, so the seam (and the opening) runs down the front of the shin
    // (`kneeShift`: less than that at the knee, and in proportion between)
    const s = args.openingShift ?? 0
    if (s) {
      const atKnee = args.kneeShift ?? s
      for (const [k, by] of [['kneeOut', atKnee], ['calfOut', atKnee + (s - atKnee) * (calfBelow / cuffBelow)], ['hemOut', s]]) points[k] = points[k].shift(0, by)
      points.hemCp1 = points.hemIn.shiftFractionTowards(points.hemOut, 1 / 3)
      points.hemCp2 = points.hemIn.shiftFractionTowards(points.hemOut, 2 / 3)
    }
    points.kneeOutCpU = points.kneeOut.shift(90, (points.knee.y - ty) / 3)
  }
  let hem = new Path().move(points.hemIn).curve(points.hemCp1, points.hemCp2, points.hemOut)
  // The cuff below the hem corners; drawn again when a shorts leg moves them up
  const turnUpHem = () => {
    const w = turnUp / 8
    const at = (p, sign, k, out) => new Point(p.x + (out ? sign * w : 0), p.y + k * turnUp)
    const sIn = Math.sign(points.hemIn.x - points.hemOut.x)
    points.cuffIn = at(points.hemIn, sIn, 1, true)
    points.cuffOut = at(points.hemOut, -sIn, 1, true)
    points.underIn = at(points.hemIn, sIn, 2, false)
    points.underOut = at(points.hemOut, -sIn, 2, false)
    points.rawIn = at(points.hemIn, sIn, 2.5, true)
    points.rawOut = at(points.hemOut, -sIn, 2.5, true)
    const cuff = new Path().move(points.hemIn).line(points.cuffIn).line(points.underIn).line(points.rawIn).line(points.rawOut).line(points.underOut).line(points.cuffOut).line(points.hemOut)
    paths.hemLine = new Path().move(points.hemIn).line(points.hemOut).addClass('mark dotted').addText('turn up', 'center text-sm')
    paths.cuffFold = new Path().move(points.cuffIn).line(points.cuffOut).addClass('help dashed')
    paths.underFold = new Path().move(points.underIn).line(points.underOut).addClass('help dashed')
    return cuff
  }
  if (turnUp > 0) hem = turnUpHem()
  const hemAllowance = turnUp > 0 ? 1 : hemSa

  // Room for a large thigh
  let swell = false
  if (args.thighEase !== undefined && !args.straightOutseam && 'upperLeg' in sh.measurements) {
    const { upperLeg } = sh.measurements
    // (a breeches leg's outseam runs through its own thigh point, a little off Titan's curve level with the crotch point)
    const width = (side) => {
      const leg = store.get(['titan', 'leg', side])
      const at = br && breechesOutseam(sh, leg, side === 'back' ? 1 : -1, args).intersectsY(leg.fork.y)[0]
      return at ? Math.abs(at.x - leg.fork.x) : store.get(['titan', 'thigh', side])
    }
    const drafted = width('front') + width('back')
    const added = args.fitThigh ? Math.min(Math.max(upperLeg * (1 + args.thighEase) - drafted, 0), upperLeg * 0.1) : 0
    const room = drafted + added - upperLeg
    store.set('trousers.thigh', { room, added })
    if (!back) flagThigh(sh, room, args.fitThigh)
    if (added > 0) {
      const inner = Math.min(added / 4, upperLeg * 0.03)
      const outer = added / 2 - inner
      const move = (names, by) => names.forEach((k) => (points[k] = points[k].shift(0, by)))
      // The outseam cut level with the crotch point, and that place moved out with its curve on both sides
      const [seatCp, kneeCp] = back ? ['seatOutCp1', 'kneeOutCp2'] : ['seatOutCp2', 'kneeOutCp1']
      if (br) {
        // Fullest level with the crotch point, and from there one curve to the knee, past the thigh point
        const upper = new Path().move(points.seatOut).curve(points.seatOutCpD, points.thighOutCp1, points.thighOut)
        const at = upper.intersectsY(points.fork.y)[0]
        if (at) {
          const [above, below] = upper.split(at).map((p) => p.ops[1])
          Object.assign(points, { swellOut: at.clone(), swellOutCp1: above.cp2.clone(), swellOutCp2: at.shift(at.angle(below.cp1), (points.knee.y - at.y) / 3), seatOutCpD: above.cp1.clone() })
          move(['swellOut', 'swellOutCp1', 'swellOutCp2'], out * outer)
          move(['seatOut', 'seatOutCp1', 'seatOutCp2', 'seatOutCpD'], (out * outer) / 2)
          swell = true
        }
      }
      const seam = new Path().move(points.seatOut).curve(points[seatCp], points[kneeCp], points.kneeOut)
      const at = br ? null : seam.intersectsY(points.fork.y)[0]
      if (at) {
        const [above, below] = seam.split(at).map((p) => p.ops[1])
        Object.assign(points, { thighOut: at.clone(), thighOutCp1: above.cp2.clone(), thighOutCp2: below.cp1.clone(), seatOutCpT: above.cp1.clone(), kneeOutCpT: below.cp2.clone() })
        move(['thighOut', 'thighOutCp1', 'thighOutCp2'], out * outer)
        move(['seatOut', 'seatOutCp1', 'seatOutCp2', 'seatOutCpT'], (out * outer) / 2)
        swell = true
      }
      // The crotch point; the back's a hair up or down as well, so that both inseams grow alike
      const fork = back ? ['fork', 'forkCp2', 'crossSeamCurveCp2'] : ['fork', 'forkCp1', 'crotchSeamCurveCp1']
      const inside = () => new Path().move(points.fork).curve(points[fork[1]], points[back ? 'kneeInCp1' : 'kneeInCp2'], points.kneeIn).length()
      const was = inside()
      move(fork, -out * inner)
      if (!back) store.set(['titan', 'thigh', 'inseam'], inside() - was)
      else for (let i = 0; i < 4; i++) {
        const long = inside() - was - store.get(['titan', 'thigh', 'inseam'])
        for (const k of fork) points[k] = points[k].shift(-90, long)
      }
    }
  }

  // Seams: outseam from the waist down (always through the seat line), inseam from the fork
  // down, crotch from the waist
  const straight = Boolean(args.straightOutseam) && !br
  let su
  if (straight) {
    // Lean the line out enough to clear both the seat and the waist corner
    const lean = (q) => (out * (q.x - points.hemOut.x)) / (points.hemOut.y - q.y)
    const k = Math.max(lean(points.seatOut), lean(points.wOut))
    const dy = points.hemOut.y - points.wOut.y
    points.wOut = new Point(points.hemOut.x + out * k * dy, points.wOut.y)
    su = points.hemOut.angle(points.wOut)
  }
  const top = () => points.wOutCp ?? points.wOut // (`bandBelow` may curve it out below the top)
  const drawOutseam = () =>
    straight
      ? new Path().move(points.wOut).line(points.hemOut)
      : br
      ? new Path()
          .move(points.wOut)
          ._curve(back ? points.seatOutCp2 : points.seatOutCp1, points.seatOut)
          .join(breechesThigh(sh, swell))
          .line(points.calfOut)
          .line(points.hemOut)
      : swell
      ? new Path()
          .move(points.wOut)
          .curve(top(), back ? points.seatOutCp2 : points.seatOutCp1, points.seatOut)
          .curve(points.seatOutCpT, points.thighOutCp1, points.thighOut)
          .curve(points.thighOutCp2, points.kneeOutCpT, points.kneeOut)
          .line(points.hemOut)
      : back
      ? new Path().move(points.hemOut).line(points.kneeOut).curve(points.kneeOutCp2, points.seatOutCp1, points.seatOut).curve(points.seatOutCp2, top(), points.wOut).reverse()
      : new Path().move(points.wOut).curve(top(), points.seatOutCp1, points.seatOut).curve(points.seatOutCp2, points.kneeOutCp1, points.kneeOut).line(points.hemOut)
  // Leg stance: the leg slanted from the fork down. A leg that leans is as long as it was, so each seam
  // keeps its length: the hem's corners move up or down a little for it, and nothing above the fork changes
  const { legStance = 0 } = args
  const creaseTop = new Point(points.floor.x, points.fork.y)
  if (legStance && !straight) {
    const drawInseam = () => {
      const p = back
        ? new Path().move(points.fork).curve(points.forkCp2, points.kneeInCp1, points.kneeIn)
        : new Path().move(points.fork).curve(points.forkCp1, points.kneeInCp2, points.kneeIn)
      return (br ? p.line(points.calfIn) : p).line(points.hemIn)
    }
    const [insideWas, outsideWas] = [drawInseam().length(), drawOutseam().length()]
    const reach = points.floor.y - points.fork.y
    for (const k in points) {
      const p = points[k]
      if (p.y > points.fork.y) points[k] = p.shift(0, (out * legStance * (p.y - points.fork.y)) / reach)
    }
    let [dIn, dOut] = [0, 0]
    for (let i = 0; i < 4; i++) {
      const [x, y] = [insideWas - drawInseam().length(), outsideWas - drawOutseam().length()]
      points.hemIn = points.hemIn.shift(-90, x)
      points.hemOut = points.hemOut.shift(-90, y)
      dIn += x
      dOut += y
    }
    points.hemCp1 = points.hemCp1.shift(-90, (2 * dIn + dOut) / 3)
    points.hemCp2 = points.hemCp2.shift(-90, (dIn + 2 * dOut) / 3)
    hem = turnUp > 0 ? turnUpHem() : new Path().move(points.hemIn).curve(points.hemCp1, points.hemCp2, points.hemOut)
  }
  const creaseAt = (y) => new Point(creaseTop.x + ((points.floor.x - creaseTop.x) * (y - creaseTop.y)) / (points.floor.y - creaseTop.y), y)
  // Shorts: everything below `shortInseam` under the fork cut off
  // (at the same height on back and front, whose forks differ: the full inseam's length above the floor, less this)
  const fullInseam = sh.measurements.inseam ?? points.floor.y - points.fork.y
  let cutY = !straight && !br && args.shortInseam > 0 ? Math.max(points.floor.y - fullInseam + args.shortInseam, points.fork.y + 10) : null
  const cutFlare = Math.max(0, args.cutFlare ?? 0)
  // The inseam cut off at height y, flaring `cutFlare` out from half way down
  const fullIn = (back
    ? new Path().move(points.fork).curve(points.forkCp2, points.kneeInCp1, points.kneeIn)
    : new Path().move(points.fork).curve(points.forkCp1, points.kneeInCp2, points.kneeIn)
  ).line(points.hemIn)
  const cutInseam = (y) => {
    const at = fullIn.intersectsY(y)[0] ?? fullIn.end()
    const upper = fullIn.split(at)[0]
    if (!(cutFlare > 0)) return { path: upper, hemIn: at }
    const mid = upper.shiftAlong(upper.length() * 0.5)
    const hemIn = at.shift(back ? 180 : 0, cutFlare)
    return { path: upper.split(mid)[0].line(hemIn), hemIn }
  }
  // `matchInseam` (the back): its cut moved up or down so its inseam is the front's length (their forks
  // and floors differ by a few millimetres); the outseam is then matched at the waist as usual
  if (cutY !== null && args.matchInseam > 0 && cutY < points.hemIn.y) {
    let [lo, hi] = [points.fork.y + 10, points.hemIn.y - 1]
    if (cutInseam(lo).path.length() < args.matchInseam && cutInseam(hi).path.length() > args.matchInseam) {
      for (let i = 0; i < 40; i++) {
        const m = (lo + hi) / 2
        if (cutInseam(m).path.length() < args.matchInseam) lo = m
        else hi = m
      }
      cutY = (lo + hi) / 2
    }
  }
  const drawFull = drawOutseam
  const drawCut = () => {
    const o = drawFull()
    const at = cutY !== null && cutY < o.end().y ? o.intersectsY(cutY)[0] : null
    return at ? o.split(at)[0] : o
  }
  let outseam = drawCut()
  // True this outseam to the other piece's at the waist corner (`matchOutseam`)
  for (let i = 0; args.matchOutseam && i < 3; i++) {
    points.wOut = straight ? points.hemOut.shift(su, args.matchOutseam) : points.wOut.shift(-90, outseam.length() - args.matchOutseam)
    outseam = drawCut()
  }
  let inseam, crotch
  if (back) {
    inseam = new Path().move(points.fork).curve(points.forkCp2, points.kneeInCp1, points.kneeIn)
    crotch = new Path().move(wIn).line(points.crossSeamCurveStart).curve(points.crossSeamCurveCp1, points.crossSeamCurveCp2, points.fork)
  } else {
    inseam = new Path().move(points.fork).curve(points.forkCp1, points.kneeInCp2, points.kneeIn)
    crotch = new Path().move(wIn).line(points.crotchSeamCurveStart).curve(points.crotchSeamCurveCp2, points.crotchSeamCurveCp1, points.fork)
  }
  if (br) inseam = inseam.line(points.calfIn)
  inseam = inseam.line(points.hemIn)
  const cut = cutY !== null && cutY < points.hemIn.y
  if (cut) {
    const c = cutInseam(cutY)
    points.hemIn = c.hemIn
    inseam = c.path
    points.hemOut = outseam.end()
    hem = turnUp > 0 ? turnUpHem() : new Path().move(points.hemIn).line(points.hemOut)
  }
  let waist = new Path().move(points.wOut).line(points.dartOut).line(points.dartTip).line(points.dartIn).line(wIn)

  // A continuous waistband: the leg carried on up `bandRise` past the waist
  const bandRise = straight ? 0 : Math.max(0, args.bandRise ?? 0)
  let crotchCut = crotch
  let outseamCut = outseam
  let topIn = wIn
  let topOut = points.wOut
  if (bandRise > 0) {
    const up = down + 180
    // Where the line through p in direction ang meets the waist line moved up by bandRise
    const L0 = wIn.shift(up, bandRise)
    const L1 = points.wOut.shift(up, bandRise)
    const meet = (p, q) => {
      const [x1, y1, x2, y2] = [p.x, p.y, q.x, q.y]
      const [x3, y3, x4, y4] = [L0.x, L0.y, L1.x, L1.y]
      const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
      if (Math.abs(den) < 1e-9) return p.shift(up, bandRise)
      const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
      return new Point(x1 + t * (x2 - x1), y1 + t * (y2 - y1))
    }
    // Squared up from the waist, as Simons' 12 and 13; the back's seat seam carried on up its own line (3 to 18)
    points.bandIn = back ? meet(crotch.shiftAlong(Math.min(20, crotch.length() / 4)), wIn) : wIn.shift(up, bandRise)
    points.bandOut = points.wOut.shift(up, bandRise)
    topIn = points.bandIn
    topOut = points.bandOut
    if (d > 0 && dartLength > 0) {
      points.bandDartOut = meet(points.dartTip, points.dartOut)
      points.bandDartIn = meet(points.dartTip, points.dartIn)
      waist = new Path().move(topOut).line(points.bandDartOut).line(points.dartTip).line(points.bandDartIn).line(topIn)
    } else {
      waist = new Path().move(topOut).line(topIn)
    }
    crotchCut = new Path().move(topIn).line(wIn).join(crotch)
    outseamCut = new Path().move(topOut).line(points.wOut).join(outseam)
    paths.waistLine = new Path().move(wIn).line(points.wOut).addClass('mark dashed').addText('waist', 'center text-sm')
    snippets.bandWaistIn = new Snippet('notch', wIn)
    snippets.bandWaistOut = new Snippet('notch', points.wOut)
  }

  // `stand` (front, with a fly): the front edge runs this far past CF down to the end of the fly, to
  // lap as the front of a bodice sewn to the waist does
  let standing = false
  if (!back && args.stand > 0 && args.fly > 0) {
    const L = Math.min(args.flyLength, crotch.length() * 0.9)
    const end = crotch.shiftAlong(L)
    const [upper, lower] = crotch.split(end)
    const inwardX = points.wOut.x - wIn.x
    const side = (upper.offset(args.stand).start().x - wIn.x) * inwardX < 0 ? 1 : -1
    const edge = upper.offset(side * args.stand)
    points.standTop = edge.start()
    points.standEnd = edge.end()
    crotchCut = new Path().move(points.standTop).join(edge).line(end).join(lower)
    waist = waist.line(points.standTop)
    topIn = points.standTop
    standing = true
  }

  // Back: waist > crotch > inseam > hem > outseam; front the other way round
  paths.seam = (back
    ? waist.clone().join(crotchCut).join(inseam).join(hem).join(outseamCut.reverse())
    : outseamCut.clone().join(hem.reverse()).join(inseam.reverse()).join(crotchCut.reverse()).join(waist.reverse())
  ).close().addClass('fabric')
  if (sa) {
    const straightWaist = new Path().move(topOut).line(topIn)
    const segs = back
      ? [[straightWaist, 1], [crotchCut, 1], [inseam, 1], [hem, hemAllowance], [outseamCut.reverse(), 1]]
      : [[outseamCut, 1], [hem.reverse(), hemAllowance], [inseam.reverse(), 1], [crotchCut.reverse(), 1], [straightWaist.reverse(), 1]]
    let o
    for (const [p, k] of segs) {
      const off = standing ? trimmedOffset(p, sa * k) : p.offset(sa * k)
      o = o ? o.line(off.start()).join(off) : off
    }
    paths.sa = o.close().addClass('fabric sa')
  }
  // `keepOutline`: the outline's seams for an operation that cuts the leg up after this one (jeans)
  if (args.keepOutline) store.set(`trousers.outline.${which}`, { waist, crotch: crotchCut, inseam, hem, outseam: outseamCut, hemAllowance })
  paths.crease = new Path().move(cut ? creaseAt(cutY) : points.floor).line(creaseTop).addClass('help dashed')
  if (!straight && !cut) snippets.knee = new Snippet('notch', points.kneeOut)
  if (!cut) snippets.kneeIn = new Snippet('notch', points.kneeIn)

  // Scout trousers: the back is shortened by sewing a shallow V across the knee.
  // The V and the pleat at the hem are construction marks; the cut retains the intake.
  if (back && br && args.backKneeV > 0) {
    const y = points.knee.y + (points.calfOut.y - points.knee.y) * 0.22
    const kOut = outseam.intersectsY(y)[0]
    const kInUpper = inseam.intersectsY(y - args.backKneeV / 2)[0]
    const kInLower = inseam.intersectsY(y + args.backKneeV / 2)[0]
    if (kOut && kInUpper && kInLower) {
      points.kneeVUpper = kInUpper
      points.kneeVLower = kInLower
      points.kneeVTip = kOut
      paths.kneeV = new Path().move(kInUpper).line(kOut).line(kInLower).addClass('mark dashed')
      snippets.kneeVUpper = new Snippet('notch', kInUpper)
      snippets.kneeVLower = new Snippet('notch', kInLower)
    }
  }
  if (back && br && args.backHemPleat > 0) {
    const centre = points.hemIn.shiftFractionTowards(points.hemOut, 0.5)
    const a = centre.shift(180, args.backHemPleat / 2)
    const b = centre.shift(0, args.backHemPleat / 2)
    points.hemPleatIn = a
    points.hemPleatOut = b
    paths.hemPleat = new Path().move(a).line(a.shift(90, args.backHemPleat * 2)).move(b).line(b.shift(90, args.backHemPleat * 2)).addClass('mark dashed')
    snippets.hemPleatIn = new Snippet('notch', a)
    snippets.hemPleatOut = new Snippet('notch', b)
  }

  const info = {
    outseam: outseam.length(),
    inseam: inseam.length(),
    crotch: crotch.length(),
    waist: straight ? wIn.dist(points.wOut) - d : W,
    dart: d,
    dartAtSide: d - dCentre,
    hem: points.hemIn.dist(points.hemOut),
    ...(args.keepFit ? { fit: W } : {}),
    ...(bandRise > 0
      ? { band: topIn.dist(topOut) - (points.bandDartIn && points.bandDartOut ? points.bandDartIn.dist(points.bandDartOut) : d), bandRise }
      : {}),
  }

  // Pleats: the waist is straight (a zero-length dart); notch each pleat's two edges
  const { pleats = 0, pleatSpacing = 0 } = args
  if (pleats > 0 && d > 0) {
    const w = d / pleats
    const start = (W + d) * dartAt - d / 2
    const step = Math.min(w + pleatSpacing, (W + d - start - 20) / pleats)
    for (let i = 0; i < pleats; i++) {
      const p0 = wIn.shift(a, start + i * step).shift(down + 180, bandRise)
      const p1 = p0.shift(a, w)
      snippets[`pleat${i}a`] = new Snippet('notch', p0)
      snippets[`pleat${i}b`] = new Snippet('notch', p1)
      paths[`pleat${i}`] = new Path().move(p0).line(p0.shift(down, 60 + bandRise)).move(p1).line(p1.shift(down, 60 + bandRise)).addClass('mark dashed')
    }
    info.pleats = pleats
  }

  // Side pocket in the outseam: notches at the mouth's ends
  const { pocketTop = 0, pocketLength = 0, pocketWidth = 0, pocketDepth = 0 } = args
  if (pocketLength > 0) {
    points.pocketTop = outseam.shiftAlong(pocketTop)
    points.pocketBottom = outseam.shiftAlong(pocketTop + pocketLength)
    snippets.pocketTop = new Snippet('notch', points.pocketTop)
    snippets.pocketBottom = new Snippet('notch', points.pocketBottom)
    info.pocket = pocketTop + pocketLength
    if (!back) {
      const pockets = store.get('trousers.pockets', null) ?? {}
      store.set('trousers.pockets', { ...pockets, side: { len: pocketWidth, bag: pocketTop + pocketLength + pocketDepth } })
    }
  }

  // Side opening (Simons 1945, Diagram 39): a zip in the left outseam, its end notched `sideZip`
  // down the outseam from its top (the band's top when the band is cut on)
  const sideZip = args.sideZip > 0 ? args.sideZip - lowered : 0
  if (sideZip > 0 && !straight) {
    points.sideZip = outseam.shiftAlong(Math.min(sideZip, outseam.length() * 0.6))
    snippets.sideZip = new Snippet('notch', points.sideZip)
    info.sideZip = outseam.split(points.sideZip)[0].length()
  }

  // Breeches opening: the outseam left open from the hem up to `openingBelow` under the knee;
  // buttonholes along the front's edge (the back's edge takes a button stand)
  const { openingBelow, openingLength, buttons = 0, buttonInset = 0 } = args
  if (br && openingBelow !== undefined) {
    const top = openingLength ? outseam.shiftAlong(outseam.length() - openingLength) : outseam.intersectsY(points.knee.y + openingBelow)[0]
    if (top) {
      points.openingTop = top
      snippets.openingTop = new Snippet('notch', top)
      info.opening = outseam.length() - outseam.split(top)[0].length()
      const inward = back ? 180 : 0
      for (let i = 0; !back && i < buttons; i++) {
        const t = (i + 0.5) / buttons
        const y = top.y + (points.hemOut.y - top.y) * t
        const at = outseam.intersectsY(y)[0]
        if (!at) continue
        points[`buttonhole${i}`] = at.shift(inward, buttonInset)
        snippets[`buttonhole${i}`] = new Snippet('buttonhole', points[`buttonhole${i}`]).attr('data-rotate', 90)
      }
    }
  }

  // Fly: the stitching line, `fly` in from CF, curving into the crotch seam at `flyLength`
  const { fly = 0, flyLength = 0 } = args
  if (!back && fly > 0 && flyLength > 0) {
    const L = Math.min(flyLength - lowered, crotch.length() * 0.9)
    const inward = wIn.angle(points.wOut)
    points.flyBottom = crotch.shiftAlong(L)
    points.flyTop = bandRise > 0 ? topIn.shift(inward, fly) : wIn.shift(inward, fly)
    points.flyTurn = crotch.shiftAlong(Math.max(L - fly, 0)).shift(inward, fly)
    paths.fly = new Path().move(points.flyTop).line(points.flyTurn).curve_(points.flyTurn.shift(-90, fly * 0.6), points.flyBottom).addClass('mark dashed')
    snippets.flyBottom = new Snippet('notch', points.flyBottom)
    info.fly = L + bandRise
    info.flyWidth = fly
  }

  // Jetted back pocket, centred on the dart
  const { backPocket = 0, backPocketBelow = 0, backPocketWelt = 0 } = args
  if (back && backPocket > 0) {
    const c = wIn.shift(a, (W + d) * dartAt).shift(down, backPocketBelow)
    const len = Math.min(backPocket, W * 0.8)
    points.backPocketIn = c.shift(a + 180, len / 2)
    points.backPocketOut = c.shift(a, len / 2)
    paths.backPocket = new Path().move(points.backPocketIn).line(points.backPocketOut).addClass('mark')
    const pockets = store.get('trousers.pockets', null) ?? {}
    store.set('trousers.pockets', { ...pockets, back: { len, welt: backPocketWelt, bag: len * 1.3 } })
  }

  if (straight) store.set(`trousers.paths.${which}`, { waist, crotch, inseam, hem, outseam, fly: paths.fly, hemSa })
  store.set(`trousers.${which}`, info)
  // Shorts: the grainline and title on the cut leg, not down to the floor and knee
  const bottomY = cut ? cutY : points.floor.y
  macro('grainline', { from: creaseAt(bottomY - 30), to: creaseTop })
  store.cutlist.setCut({ cut: 2, from: 'fabric' })
  title(macro, { at: new Point(points.knee.x, cut ? (points.fork.y + cutY) / 2 : (points.fork.y + points.knee.y) / 2), nr: nr ?? (back ? 2 : 1), title: which })
  return part
}

/**
 * A leg cut in one: the back as drafted, and the front laid against it along their shared
 * straight outseam (from `trousers.paths.*`, drafted with `straightOutseam`), so there's no side
 * seam. The outseam's line is marked; the fly comes with the front.
 * `fall(sh)`: { below, centre, buttons, inset } for a drop front (Simons' sailor pants): a slit on
 * the outseam's line from the waist to `below` under it, opened to a V that takes the waist back to
 * the pieces' `fit`, and a marked fold from its tip to `centre` down the crotch seam. The panel above
 * the fold drops, with `buttons` buttonholes `inset` in along the slit's front edge.
 * Store: `trousers.fall`.
 */
export const legInOnePart = ({ name, after, nr = 1, fall: fallOf = () => null }) => ({
  name,
  after,
  draft: (sh) => {
    const { points, paths, Path, Point, store, sa, macro, part, snippets, Snippet } = sh
    const B = store.get('trousers.paths.back')
    const F = store.get('trousers.paths.front')
    // Map the front so its outseam lies on the back's, its body on the other side of the line
    const [fh, fw] = [F.outseam.end(), F.outseam.start()]
    const [bh, bw] = [B.outseam.end(), B.outseam.start()]
    const unit = (a, b) => {
      const l = a.dist(b)
      return [(b.x - a.x) / l, (b.y - a.y) / l]
    }
    const uf = unit(fh, fw)
    const ub = unit(bh, bw)
    const side = (q, h, u) => Math.sign(u[0] * (q.y - h.y) - u[1] * (q.x - h.x)) || 1
    const sf = side(F.crotch.end(), fh, uf)
    const sb = side(B.crotch.end(), bh, ub)
    const nf = [-uf[1] * sf, uf[0] * sf] // into the front
    const nb = [-ub[1] * sb, ub[0] * sb] // into the back
    const T = (q) => {
      const t = (q.x - fh.x) * uf[0] + (q.y - fh.y) * uf[1]
      const d = (q.x - fh.x) * nf[0] + (q.y - fh.y) * nf[1]
      return new Point(bh.x + ub[0] * t - nb[0] * d, bh.y + ub[1] * t - nb[1] * d)
    }
    const map = (path) => {
      const out = new Path()
      for (const op of path.ops) {
        if (op.type === 'move') out.move(T(op.to))
        else if (op.type === 'line') out.line(T(op.to))
        else if (op.type === 'curve') out.curve(T(op.cp1), T(op.cp2), T(op.to))
      }
      return out
    }
    const fall = fallOf(sh)
    let [bWaist, fw2, fc, fi, fhm] = [B.waist, map(F.waist), map(F.crotch), map(F.inseam), map(F.hem)]
    let slit = []
    if (fall) {
      // Each waist cut back to its fit from the outseam's line, the V's two legs to the tip
      const cutBack = (path, fit) => new Path().move(path.shiftAlong(Math.max(path.length() - fit, 2))).line(path.end())
      bWaist = cutBack(B.waist, store.get('trousers.back').fit)
      fw2 = cutBack(fw2, store.get('trousers.front').fit)
      const tip = bw.shiftTowards(bh, fall.below)
      const T = fc.shiftAlong(Math.min(fall.centre, fc.length() * 0.5))
      slit = [new Path().move(fw2.start()).line(tip), new Path().move(tip).line(bWaist.start())]
      paths.fallFold = new Path().move(tip).line(T).addClass('mark dotted').addText('fold', 'center text-sm')
      snippets.fallTip = new Snippet('notch', tip)
      snippets.fallCentre = new Snippet('notch', T)
      for (let i = 0; i < fall.buttons; i++) {
        const at = fw2.start().shiftFractionTowards(tip, (i + 0.4) / fall.buttons)
        points[`buttonhole${i}`] = at.shiftTowards(T, fall.inset)
        snippets[`buttonhole${i}`] = new Snippet('buttonhole', points[`buttonhole${i}`])
      }
      store.set('trousers.fall', { front: slit[0].length(), back: slit[1].length(), fold: tip.dist(T), buttons: fall.buttons, waist: bWaist.length() + fw2.length() })
    }
    // Back waist > crotch > inseam > hem, then the front's hem > inseam > crotch > waist back
    const segs = [
      [bWaist, 1],
      [B.crotch, 1],
      [B.inseam, 1],
      [B.hem, B.hemSa],
      [fhm.reverse(), F.hemSa],
      [fi.reverse(), 1],
      [fc.reverse(), 1],
      [fw2.reverse(), 1],
      ...slit.map((p) => [p, 1]),
    ]
    let seam
    for (const [p] of segs) seam = seam ? seam.join(p) : p.clone()
    paths.seam = seam.close().addClass('fabric')
    if (sa) {
      // The darted waists' allowance runs straight across
      const flat = (p) => new Path().move(p.start()).line(p.end())
      let o
      for (const [p, k] of segs) {
        const off = (p === segs[0][0] || p === segs[7][0] ? flat(p) : p).offset(sa * k)
        o = o ? o.line(off.start()).join(off) : off
      }
      paths.sa = o.close().addClass('fabric sa')
    }
    paths.outseamLine = new Path().move(fall ? bw.shiftTowards(bh, fall.below) : bw).line(bh).addClass('help dashed').addText('no side seam', 'center text-sm')
    if (F.fly) paths.fly = map(F.fly).addClass('mark dashed')
    store.set('trousers.leg', { waist: B.waist.length() + F.waist.length(), outseam: bw.dist(bh) })
    // On the back's grain, square to its hem
    const gx = (B.hem.start().x + B.hem.end().x) / 2
    macro('grainline', { from: new Point(gx, B.hem.start().y - 30), to: new Point(gx, B.crotch.end().y) })
    store.cutlist.setCut({ cut: 2, from: 'fabric' })
    title(macro, { at: bh.shiftFractionTowards(bw, 0.5), nr, title: 'leg' })
    return part
  },
})

/** A rectangle `length` by `width` (`fold`: cut twice as wide, folded lengthwise).
 * `fastening`: { type, count, inset }, that many buttons or buttonholes along it, `inset` from its long edge, `from` and `to` as shares of its length. `options`: this piece's own. */
export const stripPart = ({ name, after, nr, label, cut = 1, fold = false, material = 'fabric', enabled = () => true, size, options, fastening }) => ({
  name,
  after,
  ...(options ? { options } : {}),
  draft: (sh) => {
    const { paths, Path, Point, store, sa, macro, snippets, Snippet, options, part } = sh
    if (!enabled(options)) return part.hide()
    const { length: L, width } = size(sh)
    const W = fold ? width * 2 : width
    paths.seam = new Path().move(new Point(L, 0)).line(new Point(0, 0)).line(new Point(0, W)).line(new Point(L, W)).close().addClass('fabric')
    if (fold) paths.fold = new Path().move(new Point(0, width)).line(new Point(L, width)).addClass('help dashed')
    if (sa) paths.sa = paths.seam.offset(sa).addClass('fabric sa')
    const { from = 0.1, to = 0.9 } = fastening ?? {}
    for (let i = 0; i < (fastening?.count ?? 0); i++) {
      snippets[`${fastening.type}${i}`] = new Snippet(fastening.type, new Point(L * (from + ((to - from) * i) / Math.max(1, fastening.count - 1)), fastening.inset))
      if (fastening.type === 'buttonhole') snippets[`buttonhole${i}`].attr('data-rotate', 90)
    }
    store.set(`trousers.strips.${name.split(".").pop()}`, { length: L, width })
    store.cutlist.setCut({ cut: typeof cut === 'function' ? cut(sh) : cut, from: material })
    stripGrain(sh, { length: L, width: W })
    title(macro, { at: new Point(L * 0.3, W * 0.25), nr, title: label, scale: Math.min(0.4, W / 200) })
    return part
  },
})
