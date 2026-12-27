// Safari jacket: built from ../spec.yaml (Brian; lib/coat.mjs and pockets.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const SafariJacket = spec.Design
export const { about } = spec
