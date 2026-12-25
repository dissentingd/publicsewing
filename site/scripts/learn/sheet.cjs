// A contact sheet of the drawings, to look them over: node sheet.cjs out.png name ... (needs Playwright)
const { chromium } = require('playwright')
const { readFileSync } = require('fs')
const { join } = require('path')
;(async () => {
  const [out, ...names] = process.argv.slice(2)
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1500, height: 400 } })
  const img = (n) => `data:image/svg+xml;base64,${readFileSync(join(__dirname, '../../static/img/learn', `${n}.svg`)).toString('base64')}`
  await page.setContent(`<body style="margin:0;background:#bbb;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font:16px sans-serif">${names.map((n) => `<div><img src="${img(n)}" style="width:100%;display:block">${n}</div>`).join('')}</body>`)
  await page.screenshot({ path: out, fullPage: true })
  await browser.close()
})()
