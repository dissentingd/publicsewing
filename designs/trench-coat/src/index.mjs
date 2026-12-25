// Trench coat: built from ../spec.yaml (on the peacoat; lib/storm-flap.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const TrenchCoat = spec.Design
export const { about } = spec
