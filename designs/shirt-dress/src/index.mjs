// Shirt dress: built from ../spec.yaml (the dress shirt, on Brian).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const ShirtDress = spec.Design
export const { about } = spec
