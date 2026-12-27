// Wrap top: built from ../spec.yaml (Bella; lib/bodice.mjs and lib/wrap-top.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const WrapTop = spec.Design
export const { about } = spec
