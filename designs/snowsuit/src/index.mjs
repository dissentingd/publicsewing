// Snowsuit: built from ../spec.yaml (no block; lib/snowsuit.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const Snowsuit = spec.Design
export const { about } = spec
