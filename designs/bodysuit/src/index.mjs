// Bodysuit: built from ../spec.yaml (lib/bodysuit.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const Bodysuit = spec.Design
export const { about } = spec
