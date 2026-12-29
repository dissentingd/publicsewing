// Khaki knickerbockers: built from ../spec.yaml (Titan, through the boys' knickers; lib/knee-band.mjs).
import { loadSpec } from '../../lib/load-spec.mjs'

const spec = loadSpec(new URL('../spec.yaml', import.meta.url))

export const KhakiKnickerbockers = spec.Design
export const { about } = spec
