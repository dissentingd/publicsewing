// Sports skirt: built from ../spec.yaml (no block; lib/knit-skirt.mjs and knit-leg.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const SportsSkirt = spec.Design
export const { about } = spec
