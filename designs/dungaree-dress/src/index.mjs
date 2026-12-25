// Dungaree dress: built from ../spec.yaml (lib/dungaree-dress.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const DungareeDress = spec.Design
export const { about } = spec
