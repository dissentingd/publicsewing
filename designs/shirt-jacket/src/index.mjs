// Shirt jacket: built from ../spec.yaml (Brian; lib/coat.mjs, panels.mjs and pockets.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const ShirtJacket = spec.Design
export const { about } = spec
