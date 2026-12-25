// Collarless jacket: built from ../spec.yaml (lib/side-panel.mjs, lib/jacket.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const CollarlessJacket = spec.Design
export const { about } = spec
