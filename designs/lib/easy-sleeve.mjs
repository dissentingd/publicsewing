// FreeSewing's one-piece sleeve for an armhole lowered or carried past the shoulder (blocks/fit.mjs, `looseArmhole`,
// `droppedShoulder`). Given a longer armhole the library's sleeve makes its cap taller; a loose shoulder needs the
// opposite. So it's drafted for the armhole as it was, and its cap then set to the height the change calls for and
// widened until it fits. Without the settings it is the library's sleeve, untouched.
import { sleeve as librarySleeve } from '@freesewing/library'

const key = (half) => ['library', 'sleeve', `${half}ArmholeLength`]

/** The cap's height never goes below this share of what it was: flatter, the arm couldn't come down */
const LEAST = 0.4

export const easySleeve = {
  ...librarySleeve,
  draft: (sh) => {
    const { store, points, paths, options, measurements, part } = sh
    const easy = store.get(['fit', 'easy'], null)
    if (!easy) return librarySleeve.draft(sh)

    const now = { back: store.get(key('back')), front: store.get(key('front')) }
    for (const half of ['back', 'front']) store.set(key(half), easy[half].was)
    librarySleeve.draft(sh)
    for (const half of ['back', 'front']) store.set(key(half), now[half])

    // The biceps line is y 0. The underarm goes down by half of what the armhole did, the top by what the shoulder gained
    const cap = paths.sleevecap
    const was = -points.sleeveTip.y
    const height = Math.max(was + easy.drop / 2 - easy.shoulder, was * LEAST)
    const target = ((now.back + now.front) * cap.length()) / (easy.back.was + easy.front.was)
    const scaled = (sx) => {
      const path = cap.clone()
      for (const op of path.ops) {
        for (const k of ['to', 'cp1', 'cp2']) {
          if (!op[k]) continue
          op[k] = op[k].clone()
          op[k].x *= sx
          op[k].y *= height / was
        }
      }
      return path
    }
    let [lo, hi] = [0.5, 2.5]
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2
      if (scaled(mid).length() < target) lo = mid
      else hi = mid
    }
    paths.sleevecap = scaled(lo).attr('class', 'fabric', true).hide()
    for (const id in points) {
      if (points[id].y > 0.01) continue
      points[id] = points[id].clone()
      points[id].x *= lo
      points[id].y *= height / was
    }

    // Shoulder and sleeve together stay as long as they were
    points.sleeveTip = paths.sleevecap.edge('top')
    points.sleeveTop = new sh.Point(0, points.sleeveTip.y)
    points.centerWrist = points.sleeveTop.shift(-90, measurements.shoulderToWrist * (1 + options.sleeveLengthBonus) - easy.shoulder)
    for (const id of ['wristLeft', 'wristRight']) points[id] = new sh.Point(points[id].x, points.centerWrist.y)
    points.frontNotch = paths.sleevecap.shiftAlong(easy.front.lower)
    points.backNotch = paths.sleevecap.reverse().shiftAlong(easy.back.lower)
    for (const id of ['frontNotch', 'backNotch']) if (sh.snippets[id]) sh.snippets[id].anchor = points[id]
    store.set(['library', 'sleeve', 'sleevecapLength'], paths.sleevecap.length())
    store.set(['library', 'sleeve', 'sleevecapTarget'], target)
    return part
  },
}
