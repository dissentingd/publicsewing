// Draped wrap skirt: built from ../spec.yaml (lib/pegged-skirt.mjs, lib/straight-skirt.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const DrapedWrapSkirt = spec.Design
export const { about } = spec
