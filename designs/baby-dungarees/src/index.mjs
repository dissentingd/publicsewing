// Baby dungarees: built from ../spec.yaml (no block; lib/baby-dungarees.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const BabyDungarees = spec.Design
export const { about } = spec
