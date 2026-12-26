// Bathrobe: built from ../spec.yaml (lib/robe.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const Bathrobe = spec.Design
export const { about } = spec
