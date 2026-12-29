// Pegged skirt: built from ../spec.yaml (lib/pegged-skirt.mjs, lib/straight-skirt.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const PeggedSkirt = spec.Design
export const { about } = spec
