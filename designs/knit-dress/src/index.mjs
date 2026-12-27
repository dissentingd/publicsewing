// Panelled knit dress: built from ../spec.yaml (no block; lib/knit-dress.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const KnitDress = spec.Design
export const { about } = spec
