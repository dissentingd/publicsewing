// Straight skirt: built from ../spec.yaml (lib/straight-skirt.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const StraightSkirt = spec.Design
export const { about } = spec
