// Waist cincher: built from ../spec.yaml on lib/corset.mjs, drafted from the body's girths with no block.
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const WaistCincher = spec.Design
export const { about } = spec
