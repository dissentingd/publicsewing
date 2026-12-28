// Yoked duster: built from ../spec.yaml (Brian; lib/over-yoke.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const YokedDuster = spec.Design
export const { about } = spec
