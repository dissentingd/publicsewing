// Kaftan: built from ../spec.yaml. Cut flat, with no block: a modern kaftan with the sleeve cut in one with the
// body, and two cut from straight panels after Tilke's plates (1922).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const Kaftan = spec.Design
export const { about } = spec
