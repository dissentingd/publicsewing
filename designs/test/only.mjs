// Tests that go over every design go over `only(designs)`: all of them, or, when TEST_DESIGNS names some
// (tools/affected.mjs, on a pull request), just those a change can affect.
const wanted = process.env.TEST_DESIGNS?.split(/[\s,]+/).filter(Boolean)
export const only = (designs) => (wanted ? designs.filter((d) => wanted.includes(d)) : designs)
