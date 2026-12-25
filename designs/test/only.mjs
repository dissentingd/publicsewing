// Tests that go over every design go over `only(designs)`: all of them, or, when TEST_DESIGNS names some
// (tools/affected.mjs, on a pull request), just those a change can affect.
const wanted = process.env.TEST_DESIGNS?.split(/[\s,]+/).filter(Boolean)

// A long test over something else (FreeSewing's designs) is shared out by TEST_PART, "2/12" the second twelfth
const [part, parts] = (process.env.TEST_PART ?? '1/1').split('/').map(Number)
export const share = (list) => list.filter((_, i) => i % parts === part - 1)

export const only = (designs) => (wanted ? designs.filter((d) => wanted.includes(d)) : designs)
