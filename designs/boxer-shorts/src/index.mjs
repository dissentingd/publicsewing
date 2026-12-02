// Woven boxer shorts on Titan, from the pyjama trouser's gathered pull-on construction.
import { loadSpec } from '../../lib/load-spec.mjs'

const { Design, about } = loadSpec(new URL('../spec.yaml', import.meta.url))

export const BoxerShorts = Design
export { about }
