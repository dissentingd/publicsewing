// Swing coat: built from ../spec.yaml (no block; lib/swing.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const SwingCoat = spec.Design
export const { about } = spec
