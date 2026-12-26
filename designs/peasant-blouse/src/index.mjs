// Dungaree dress: built from ../spec.yaml (lib/peasant-blouse.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const PeasantBlouse = spec.Design
export const { about } = spec
