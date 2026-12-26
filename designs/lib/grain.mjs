// Grain lines for the small pieces: which way each kind lies on the cloth, and an arrow that fits it.

/** A strip `length` along x by `width`: the arrow runs its length, the cloth's firm way (a band, cuff, belt, placket or facing) */
export function stripGrain({ macro, Point }, { length, width }) {
  const y = width * 0.78 // below the title and off a fold at the middle
  macro('grainline', { from: new Point(length * 0.12, y), to: new Point(length * 0.88, y) })
}

/**
 * The slope of a welt pocket's opening on its garment (radians from level), from its place in the store: two
 * ends (`x0`...), a `rise` over its length, or level
 */
export const openingSlope = ({ x0, y0, x1, y1, rise, len }) => (x0 !== undefined ? Math.atan2(y1 - y0, x1 - x0) : rise ? Math.atan2(-rise, len) : 0)

/**
 * A piece drawn with a pocket's opening along x (a welt or its bag), `length` by `depth`: the arrow is the garment's
 * own grain, straight up and down on the wearer, so it slants as the opening does. Welts are cut in mirrored pairs,
 * so each side finds its own.
 */
export function pocketGrain({ macro, Point }, { length, depth, slope = 0 }) {
  const [dx, dy] = [Math.sin(slope), Math.cos(slope)]
  // As long as fits round its middle, right of the title
  const half = Math.min(Math.abs(dy) > 0.01 ? (depth * 0.42) / Math.abs(dy) : Infinity, Math.abs(dx) > 0.01 ? (length * 0.24) / Math.abs(dx) : Infinity)
  const [x, y] = [length * 0.7, depth / 2]
  macro('grainline', { from: new Point(x + dx * half, y + dy * half), to: new Point(x - dx * half, y - dy * half) })
}

/**
 * A piece can be cut down after its arrow is drawn (a breeches leg, the back of a strapless dress): an upright arrow
 * that then runs off the piece, or is squeezed too short to use, is drawn again on what is left of it, where the piece is tallest if its own place is
 * gone. Runs as each piece is finished, like the cutting label.
 */
function fit(pattern) {
  const part = pattern.parts[pattern.activeSet][pattern.activePart]
  if (!part || part.hidden || !part.paths.seam) return
  const line = Object.entries(part.paths).find(([k]) => /grainline/i.test(k))?.[1]
  if (!line || Math.abs(line.start().x - line.end().x) > 0.5) return
  const seam = part.paths.seam
  const [low, high] = [Math.max(line.start().y, line.end().y), Math.min(line.start().y, line.end().y)]
  // The tallest stretch of the piece at an x
  const span = (x) => {
    const ys = [...new Set(seam.intersectsX(x).map((p) => Math.round(p.y * 100) / 100))].sort((a, b) => a - b)
    let best = null
    for (let i = 0; i + 1 < ys.length; i += 2) if (!best || ys[i + 1] - ys[i] > best[1] - best[0]) best = [ys[i], ys[i + 1]]
    return best && { x, top: best[0], bottom: best[1] }
  }
  const box = seam.bbox()
  const inside = low <= box.bottomRight.y && high >= box.topLeft.y && line.start().x >= box.topLeft.x && line.start().x <= box.bottomRight.x
  const tall = (s) => (s ? s.bottom - s.top : 0)
  // (one squeezed to nothing between its margins at a small size is drawn again too)
  if (inside && (low - high > 20 || low - high > tall(span(line.start().x)) * 0.3)) return
  const width = box.bottomRight.x - box.topLeft.x
  const own = line.start().x > box.topLeft.x && line.start().x < box.bottomRight.x ? span(line.start().x) : null
  const others = [0.3, 0.4, 0.5, 0.6, 0.7].map((share) => span(box.topLeft.x + width * share))
  const widest = others.reduce((a, b) => (tall(b) > tall(a) ? b : a), null)
  const at = tall(own) > tall(widest) * 0.5 ? own : widest
  if (!at) return
  const inset = Math.min(30, tall(at) * 0.12)
  const { macro, Point } = part.shorthand()
  macro('grainline', { from: new Point(at.x, at.bottom - inset), to: new Point(at.x, at.top + inset) })
}

export const grainPlugin = { name: 'publicsewing-grain', version: '1.0.0', hooks: { postPartDraft: fit } }
