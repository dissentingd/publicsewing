// More gores in a princess-seamed jacket (lib/jacket.mjs) with an under-arm panel and a second front seam: Sheifer's
// corset coat of 1908. Three more seams on each side, each run from the top of a panel to its hem and taking in a little
// at the waist: down the back from the shoulder, down the side from the underarm, and down the front from the armhole
// past the bust. Run after `jacketLayout`, whose `extra` counts these seams' suppression and flare in.
// With `third`, his 22-piece coat: one more seam from the shoulder in the front and one in the back.
// Store: `jacket.panels` gains goreBack, underArmBack and armFront (and goreBackLining), and with `third` outerMiddle and
// outerBack (and outerBackLining); `jacket.seams.gores`.
import { segments, stretch } from './jacket.mjs'
import { eased, levelsOf } from './lining-ease.mjs'

const unit = (a, b) => {
  const d = a.dist(b)
  return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }
}

/**
 * { hipDepth, length, front: { rise (0-1 up the armhole), suppression }, side: { suppression },
 *   back: { at (0-1 of the back panel's shoulder), waist (0-1 of its waist), suppression },
 *   liningEase: as the layout's, whose lines for the lining are cut along the seams as the panels are,
 *   third: { front, back: the suppression of each of the two further seams } or nothing }, mm
 */
export function draftJacketGores(sh, a) {
  const { Path, Point, store } = sh
  const panels = store.get('jacket.panels')
  const seams = store.get('jacket.seams')
  const raw = { back: store.get('jacket.raw.back'), front: store.get('jacket.raw.front') }
  const slope = store.get('jacket.flare') / a.hipDepth
  const k = store.get('jacket.fitWaist', 1) // scaled as the layout's own seams were
  const go = (p, v, k) => new Point(p.x + v.x * k, p.y + v.y * k)
  const mean = (u, v) => {
    const [x, y] = [u.x + v.x, u.y + v.y]
    return { x: x / Math.hypot(x, y), y: y / Math.hypot(x, y) }
  }

  // The seam: from `top`, past `via` if there is one, to the waist at W, opened `sup` there square to the seam, so its
  // two edges are as long; then on in the direction `below`, each edge flaring as the jacket's others do.
  // `toward`: which way (+1 or -1 in x) the second edge's panel lies
  const seam = ({ top, via, W, sup, below, toward }) => {
    const d = unit(via ?? top, W)
    const n = d.y * toward > 0 ? { x: d.y, y: -d.x } : { x: -d.y, y: d.x } // toward the second panel
    const long = a.length / below.y
    const across = below.y * toward > 0 ? { x: below.y, y: -below.x } : { x: -below.y, y: below.x }
    const edge = (side) => {
      const w = go(W, n, (side * sup) / 2)
      const h = go(go(w, below, long), across, -side * slope * long)
      let path = new Path().move(top.clone())
      if (via) {
        const h = top.dist(via) / 3
        path = path.curve(go(top, unit(top, via), h), go(via, d, -h), via.clone())
      }
      return { w, h, path: path.line(w.clone()).line(h.clone()) }
    }
    return { first: edge(-1), second: edge(1) }
  }

  // Cut an outline along a seam: its hem edge ends at `hemTo`, on the second panel. Returns the two panels' outlines
  const cut = (outline, hemTo, top, { first, second }) => {
    const segs = segments(outline)
    const hem = segs.find((s) => s.op.to.dist(hemTo) < 0.01)
    if (!hem) throw new Error('gores: no hem edge there')
    const round = stretch(Path, segs, hem.op.to, hem.from) // the second panel's hem corner, up and over, to the first's
    const [b, c] = round.split(top)
    if (!b || !c || Math.abs(b.length() + c.length() - round.length()) > 0.5) throw new Error("gores: the seam's top isn't on the panel")
    return [c.line(first.h.clone()).join(first.path.reverse()), b.join(second.path.clone()).line(hem.op.to.clone())]
  }
  const pair = (s) => [s.first.path.length(), s.second.path.length()]
  const gores = {}
  // The grain (and the title) down the middle of a narrow gore, which can stand at a slant: between its two waist
  // points, along `below`
  const down = (outline, p, q, below) => {
    const m = p.shiftFractionTowards(q, 0.5)
    const shape = outline.clone().close()
    const inside = (c) => {
      const xs = shape.intersectsY(c.y).map((i) => i.x)
      return xs.length > 1 && c.x > Math.min(...xs) + 3 && c.x < Math.max(...xs) - 3
    }
    // As far up from the waist as it stays on the piece
    let up = (m.y - shape.bbox().topLeft.y) * 0.6
    while (up > 0 && !inside(go(m, below, -up))) up -= 5
    return { grain: [go(m, below, a.length * 0.85), go(m, below, -Math.max(0, up))], titleAt: go(m, below, a.length * 0.12) }
  }

  // Front: from the armhole, past the bust half way between the seams either side, to the waist half way between them
  {
    const p = panels.sideFront
    const m = p.marks
    const y = m.armhole.y - a.front.rise * (m.armhole.y - m.shoulder.y)
    const top = raw.front.scye.intersectsY(y)[0]
    const at = Math.max(raw.front.bustY, m.armhole.y + 0.2 * (m.waist.y - m.armhole.y))
    const xs = p.outline.clone().close().intersectsY(at).map((q) => q.x)
    const via = new Point((Math.min(...xs) + Math.max(...xs)) / 2, at)
    const below = mean(unit(m.secondWaist, m.hemSecond), unit(m.waist, m.hemSide))
    const s = seam({ top, via, W: m.secondWaist.shiftFractionTowards(m.waist, 0.5), sup: a.front.suppression * k, below, toward: 1 })
    const [first, second] = cut(p.outline, m.hemSide, top, s)
    panels.armFront = { outline: second, fold: false, ...down(second, s.second.w, m.waist, below), marks: { goreTop: top, goreBust: via, goreWaist: s.second.w, goreHem: s.second.h, waist: m.waist, hemSide: m.hemSide, armhole: m.armhole } }
    panels.sideFront = { ...p, outline: first, marks: { ...m, waist: s.first.w, hemSide: s.first.h, goreBust: via, armhole: top } }
    // Their lining, higher under the arm (lib/lining-ease.mjs): the layout's line for the side front, from the waist up its
    // under-arm seam and round the armhole, parted at this seam
    if (p.lining) {
      const levels = levelsOf(raw.front.scye, raw.front.waist.y)
      const up = (path) => eased(path, levels, a.liningEase, Path)
      const upper = (e) => new Path().move(e.w).join(e.path.split(e.w)[0].reverse()) // the waist up to the armhole
      const [f, g] = [up(upper(s.first)), up(upper(s.second))]
      const [low, high] = p.lining.split(f.end())
      if (!low || !high) throw new Error("gores: the seam misses the side front's lining")
      panels.sideFront.lining = f.clone().join(high)
      panels.armFront.lining = low.join(g.reverse())
      gores.armLining = [f.length(), g.length()]
    }
    // The sleeve's front mark, on whichever it falls
    const notch = p.notches?.armholeFront
    if (notch && notch[0].y > top.y) {
      panels.armFront.notches = { armholeFront: notch }
      panels.sideFront.notches = {}
    }
    gores.front = pair(s)
  }
  // Front, `third`: from the shoulder over the bust, down the middle of the middle front. (Not beside the armhole: on a
  // narrow chest its hollow leaves no room there for two gores)
  if (a.third) {
    const p = panels.middleFront
    const m = p.marks
    const xs = p.outline.clone().close().intersectsY(raw.front.bustY).map((q) => q.x)
    const via = new Point((Math.min(...xs) + Math.max(...xs)) / 2, raw.front.bustY)
    const top = m.seamTop.shiftFractionTowards(m.secondTop, 0.5)
    const below = mean(unit(m.seamWaist, m.hemSeam), unit(m.secondWaist, m.hemSecond))
    const s = seam({ top, via, W: m.seamWaist.shiftFractionTowards(m.secondWaist, 0.5), sup: a.third.front * k, below, toward: 1 })
    const [first, second] = cut(p.outline, m.hemSecond, top, s)
    panels.outerMiddle = { outline: second, fold: false, ...down(second, s.second.w, m.secondWaist, below), marks: { goreTop: top, goreBust: via, goreWaist: s.second.w, goreHem: s.second.h, secondTop: m.secondTop, secondWaist: m.secondWaist, hemSecond: m.hemSecond, joinWaist: m.secondWaist, joinHem: m.hemSecond } }
    panels.middleFront = { ...p, outline: first, ...down(first, m.seamWaist, s.first.w, below), marks: { ...m, secondTop: top, secondWaist: s.first.w, hemSecond: s.first.h, thirdWaist: s.first.w, thirdHem: s.first.h } }
    gores.thirdFront = pair(s)
  } else Object.assign(panels.middleFront.marks, { joinWaist: panels.middleFront.marks.secondWaist, joinHem: panels.middleFront.marks.hemSecond })
  // Side: from the underarm, where the back and front armholes meet, down the middle of the under-arm panel
  {
    const p = panels.underArm
    const m = p.marks
    const top = m.armhole
    const below = mean(unit(m.backWaist, m.backHem), unit(m.frontWaist, m.frontHem))
    const s = seam({ top, W: m.backWaist.shiftFractionTowards(m.frontWaist, 0.5), sup: a.side.suppression * k, below, toward: 1 })
    const [first, second] = cut(p.outline, m.frontHem, top, s)
    const { backTop, backWaist, backHem, armhole, ...front } = m
    panels.underArmBack = { outline: first, fold: false, ...down(first, backWaist, s.first.w, below), marks: { backTop, backWaist, backHem, goreTop: top, goreWaist: s.first.w, goreHem: s.first.h } }
    panels.underArm = { outline: second, fold: false, ...down(second, s.second.w, m.frontWaist, below), marks: { ...front, backTop: top, backWaist: s.second.w, backHem: s.second.h } }
    // Their lining: the layout's line runs up the front edge, round the armhole and down the back one
    if (p.lining) {
      const levels = levelsOf(raw.back.scye, raw.back.waist.y)
      const [f, g] = [s.first, s.second].map((e) => eased(e.path, levels, a.liningEase, Path))
      // (raised, the two halves of the armhole overlap by a little there: each up to the seam from its own side)
      const [front] = p.lining.split(g.start())
      const back = p.lining.reverse().split(g.start())[0]?.reverse()
      if (!front || !back) throw new Error("gores: the seam misses the under-arm panel's lining")
      panels.underArm.lining = front.join(g.clone())
      panels.underArmBack.lining = f.reverse().join(back)
      gores.sideLining = [f.length(), g.length()]
    }
    gores.side = pair(s)
  }
  // Back: from the shoulder to the waist, near the centre
  {
    const p = panels.back
    const m = p.marks
    const top = m.hps.shiftFractionTowards(m.seamTop, a.back.at)
    const cb = m.cbWaist ?? p.outline.clone().close().intersectsY(raw.back.centerWaist.y - 0.5).sort((q, r) => q.x - r.x)[0]
    const W = cb.shiftFractionTowards(m.seamWaist, a.back.waist)
    const s = seam({ top, W, sup: a.back.suppression * k, below: unit(cb, m.cbHem), toward: 1 })
    const [first, second] = cut(p.outline, m.hemSeam, top, s)
    panels.goreBack = { outline: second, fold: false, marks: { goreTop: top, goreWaist: s.second.w, goreHem: s.second.h, seamTop: m.seamTop, seamBust: m.seamBust, seamWaist: m.seamWaist, hemSeam: m.hemSeam, outerTop: m.seamTop, outerHem: m.hemSeam } }
    panels.back = { ...p, outline: first, marks: { ...m, seamBust: undefined, seamTop: top, seamWaist: s.first.w, hemSeam: s.first.h, ...(p.fold ? {} : { cbSeam: m.cbNeck.shiftFractionTowards(cb, 0.5) }) } }
    delete panels.back.marks.seamBust
    gores.back = pair(s)
    // The lining under a back seam, from the back-neck facing down, cut the same way
    const cutLining = (from, to, name, s, top, W) => {
      const l = panels[from]
      if (!l) return
      const line = new Path().move(top.clone()).line(W.clone())
      const start = l.outline.intersects(line).sort((q, r) => r.y - q.y)[0]
      if (!start) throw new Error('gores: the seam misses the back lining')
      const t = { first: { ...s.first }, second: { ...s.second } }
      for (const e of [t.first, t.second]) e.path = new Path().move(start.clone()).line(e.w.clone()).line(e.h.clone())
      const [inner, outer] = cut(l.outline, m.hemSeam, start, t)
      panels[from] = { ...l, outline: inner }
      panels[to] = { outline: outer, fold: false }
      gores[name] = pair(t)
    }
    cutLining('backLining', 'goreBackLining', 'backLining', s, top, W)
    if (a.third) {
      const g = panels.goreBack
      const q = g.marks
      const thirdTop = q.goreTop.shiftFractionTowards(q.seamTop, 0.5)
      const W = q.goreWaist.shiftFractionTowards(q.seamWaist, 0.5)
      const s = seam({ top: thirdTop, W, sup: a.third.back * k, below: mean(unit(q.goreWaist, q.goreHem), unit(q.seamWaist, q.hemSeam)), toward: 1 })
      const [first, second] = cut(g.outline, q.hemSeam, thirdTop, s)
      panels.outerBack = { outline: second, fold: false, marks: { goreTop: thirdTop, goreWaist: s.second.w, goreHem: s.second.h, seamTop: q.seamTop, seamBust: q.seamBust, seamWaist: q.seamWaist, hemSeam: q.hemSeam, outerTop: q.seamTop, outerHem: q.hemSeam } }
      panels.goreBack = { outline: first, fold: false, marks: { goreTop: q.goreTop, goreWaist: q.goreWaist, goreHem: q.goreHem, seamTop: thirdTop, seamWaist: s.first.w, hemSeam: s.first.h, thirdTop, thirdHem: s.first.h } }
      gores.thirdBack = pair(s)
      cutLining('goreBackLining', 'outerBackLining', 'outerBackLining', s, thirdTop, W)
    }
  }
  store.set('jacket.panels', panels)
  store.set('jacket.seams', { ...seams, gores })
  return sh.part
}
