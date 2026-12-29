// Service frock: built from ../spec.yaml (Bent, through the suit jacket; lib/service-front.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const ServiceFrock = spec.Design
export const { about } = spec
