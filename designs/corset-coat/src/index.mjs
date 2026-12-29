// Corset coat: built from ../spec.yaml (Breanna, through the double-dart jacket; lib/gores.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const CorsetCoat = spec.Design
export const { about } = spec
