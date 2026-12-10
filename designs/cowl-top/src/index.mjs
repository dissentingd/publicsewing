import { loadSpec } from '../../lib/load-spec.mjs'
const spec = loadSpec(new URL('../spec.yaml', import.meta.url))
export const CowlTop = spec.Design
export const { about } = spec
