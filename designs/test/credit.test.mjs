// The credit printed on a pattern names the book its spec's `source` names, not another by the same author.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { readSpec } from '../lib/load-spec.mjs'
import { adaptedCredit } from '../lib/coat.mjs'

const root = new URL('../', import.meta.url)
const designs = readdirSync(root).filter((d) => existsSync(new URL(`${d}/spec.yaml`, root)))
const books = [
  [/Pattern Cutting for Menswear/, 'aldrich-menswear'],
  [/Pattern Cutting for Children/, 'aldrich-childrens'],
  [/Pattern Cutting for Women/, 'aldrich'],
]

for (const d of designs) {
  const { source } = readSpec(new URL(`${d}/spec.yaml`, root)).about
  if (!/Aldrich/.test(source ?? '')) continue
  test(`${d}: the printed credit names its Aldrich book`, () => {
    const credit = adaptedCredit(source).join(' ')
    if (/Armstrong/.test(source)) return assert.match(credit, /Armstrong.*Aldrich \(2015\).*#armstrong$/)
    const [title, anchor] = books.find(([re]) => re.test(source))
    assert.match(credit, title)
    assert.ok(credit.endsWith(`#${anchor}`), credit)
  })
}
