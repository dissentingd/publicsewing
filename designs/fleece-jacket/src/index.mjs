// fleece jacket: built from ../spec.yaml (Bibi; lib/knit.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const FleeceJacket = spec.Design
export const { about } = spec
