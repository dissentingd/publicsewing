// Jersey pyjamas: built from ../spec.yaml (blocks/bibi.mjs, lib/knit-leg.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const JerseyPyjamas = spec.Design
export const { about } = spec
