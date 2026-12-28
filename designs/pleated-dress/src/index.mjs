// Pleated dress: built from ../spec.yaml (Brian, through the yoke template; lib/pleated-dress.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const PleatedDress = spec.Design
export const { about } = spec
