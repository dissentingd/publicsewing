// The apron riding skirt's waist (Mitchell 1921, "Ladies Apron Riding Skirt"), fitted to the wearer's.
// Mitchell drew it for a 26 1/2 in waist on a 40 in hip, so scaled from the hips alone it is far too
// small for most figures. His waist line, in his inches (x across, y down): the front from 8 through 3
// to 11, the wing from 20 to 21, and the back from 38 through 26 to 30, less two darts. What shapes it in
// from the hip is those darts and the tops of the side seams (8 with 38, 21 with 30).

const WAIST = { dart: 1.375, front: [[6.375, 0], [0, 2], [-3, 1]], wing: [[-11.625, -4.5], [-14.375, -7]], back: [[-7.375, 0.625], [0, 1], [7.25, 0]] }
// How far out each side seam's top may go before the seam is straight down from the hip
const ROOM = { front: 4.2, left: 1.67, right: 2, wing: 2 }
const EACH = (ROOM.front + ROOM.left + ROOM.right + ROOM.wing) / 4

/**
 * Let every dart and side seam give up the same share of its shaping until the finished waist is
 * `waist` (mm, with its ease). `x`, `y`: mm to one of Mitchell's inches across and down. Past the whole of
 * it (a waist as big as the hips) the four seam ends go on out alike; a small waist is taken in the same way.
 * Store: `skirt.apron` { dart (each back dart's width), front, left, right (mm out, of points 8, 38 and
 * 30), wingX, wingY (point 21, moved along the waist), share, finished, toKnee and toShort (round the
 * finished waist from 8 to the knee dart and to the short side seam) }; and, for an opening `opening` inches
 * down the long side seam from 38 with the hem's coordinates times `sweep`: opening (its length along the
 * seam, mm), openX, openY (its end on Part I) and backX, backY (on Part II) }. The front's edges are cut to the back's
 * length at both side seams, along their own lines: shortX, shortY (point 22) and hemX, hemY (point 10).
 */
export function draftApronWaist({ store, part }, { waist, x, y, sweep = 1, opening = 10.5 }) {
  const len = (...pts) => pts.slice(1).reduce((sum, p, i) => sum + Math.hypot((p[0] - pts[i][0]) * x, (p[1] - pts[i][1]) * y), 0)
  const [w0, w1] = WAIST.wing
  const wl = Math.hypot(w1[0] - w0[0], w1[1] - w0[1])
  const at = (s) => {
    const out = (k) => ROOM[k] * Math.min(s, 1) + EACH * Math.max(0, s - 1)
    const wing = [w1[0] + ((w1[0] - w0[0]) / wl) * out('wing'), w1[1] + ((w1[1] - w0[1]) / wl) * out('wing')]
    const [f8, f3, f11] = WAIST.front
    const [b38, b26, b30] = WAIST.back
    let dart = Math.min(2.5, Math.max(0, WAIST.dart * (1 - s))) * x
    if (dart < 5) dart = 0 // too narrow to sew
    const finished =
      len([f8[0] + out('front'), f8[1]], f3, f11) + len(w0, wing) + len([b38[0] - out('left'), b38[1]], b26, [b30[0] + out('right'), b30[1]]) - 2 * dart
    return { share: s, dart, front: out('front') * x, left: out('left') * x, right: out('right') * x, wingX: wing[0] * x, wingY: wing[1] * y, finished }
  }
  let [lo, hi] = [-0.8, 4]
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (at(mid).finished < waist) lo = mid
    else hi = mid
  }
  const found = at(hi)
  if (Math.abs(found.finished - waist) > 12) throw new Error(`apron skirt: the waist comes to ${found.finished.toFixed(0)}, not ${waist.toFixed(0)}`)
  // Round the waist from the front edge of the opening, for the band's notches
  const toKnee = len([WAIST.front[0][0] + found.front / x, 0], WAIST.front[1], WAIST.front[2])
  const toShort = toKnee + len(w0, [found.wingX / x, found.wingY / y])
  // The opening: down the shaped top of the back's edge and on along 39-43; as far down the front's, 9-10
  const lean = (14.25 * sweep - 8) / 35.875
  const back = [-7.375 * x - found.left, 0.625 * y]
  const bend = [(-8 - 6 * lean) * x, 6.625 * y]
  const length = Math.hypot(bend[0] - back[0], bend[1] - back[1]) + (opening - 6) * Math.hypot(lean * x, y)
  const out = (22 * sweep - 7.625) / 34
  const hip = [(7.625 + 7 * out) * x, 7 * y]
  const past = (length - Math.hypot(hip[0] - 6.375 * x - found.front, hip[1])) / Math.hypot(out * x, y) // inches below it
  // Mitchell's side seams match at his own measures only: across and down scale differently, and the front's
  // edges lean more than the back's. So the front's ends go to where they're as long as the back's
  const mm = ([ax, ay], [bx, by]) => Math.hypot(bx - ax, by - ay)
  const short = mm([7.25 * x + found.right, 0], [9.25 * x, 6 * y]) + mm([9.25 * x, 6 * y], [10 * x, 12 * y])
  const from21 = [-24.875 * x - found.wingX, -y - found.wingY]
  const toEnd = short / Math.hypot(...from21)
  const long = mm(back, bend) + mm(bend, [-14.25 * sweep * x, 36.5 * y])
  const toHem = (long - mm([6.375 * x + found.front, 0], hip)) / Math.hypot(out * x, y)
  store.set('skirt.apron', {
    ...found, toKnee, toShort, opening: length,
    shortX: found.wingX + from21[0] * toEnd, shortY: found.wingY + from21[1] * toEnd,
    hemX: hip[0] + out * x * toHem, hemY: hip[1] + y * toHem,
    openX: hip[0] + out * x * past, openY: hip[1] + y * past, backX: (-8 - opening * lean) * x, backY: (0.625 + opening) * y,
  })
  return part
}
