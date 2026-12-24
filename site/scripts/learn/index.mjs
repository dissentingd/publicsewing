// The Learn page's line drawings, one per entry: node scripts/learn/index.mjs [name ...] writes
// static/img/learn/<name>.svg. pocket-bag, welt and shears were drawn by hand first and set the style.
import { writeFileSync } from 'node:fs'
import * as tools from './tools.mjs'

const drawings = { ...tools }
const names = process.argv.slice(2)
for (const [key, draw] of Object.entries(drawings)) {
  const name = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
  if (names.length && !names.includes(name)) continue
  writeFileSync(new URL(`../../static/img/learn/${name}.svg`, import.meta.url), draw())
}
