// Tunic top: built from ../spec.yaml (Bibi; lib/square-yoke.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const TunicTop = spec.Design
export const { about } = spec
