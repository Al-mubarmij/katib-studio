/**
 * Draws the tablet design's mocks (tablet-design.md, Part 9) as PNG pictures, one CSS pixel
 * a point, with the studio's own fonts and Ink tokens.
 *
 * It needs the built studio served somewhere (`pnpm --filter @katib/studio build`, then
 * `vite preview --port <port>`), because the mocks link that build's stylesheet for the
 * tokens and the font faces:
 *
 *   node docs/studio/reference/tablet-design-2026-10-09/mock-src/mock.cjs http://localhost:4391
 *
 * The screens are in `screens.cjs`; the drawing sheet is `tablet.css`.
 */
const { createRequire } = require('node:module')
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '../../../../..')
const req = createRequire(path.join(ROOT, 'apps/studio/package.json'))
const { chromium } = req('@playwright/test')
const { screens } = require('./screens.cjs')

const BASE = process.argv[2] ?? 'http://localhost:4391'
const ONLY = process.argv[3]
const OUT = path.resolve(__dirname, '../mocks')
const css = fs.readFileSync(path.join(__dirname, 'tablet.css'), 'utf8')

;(async () => {
  const index = await (await fetch(BASE + '/')).text()
  const sheets = [...index.matchAll(/href="(\/assets\/[^"]+\.css)"/g)].map((m) => m[1])
  if (sheets.length === 0) throw new Error('the built studio is not served at ' + BASE)
  const browser = await chromium.launch()
  for (const screen of screens) {
    if (ONLY && !screen.name.includes(ONLY)) continue
    const page = await browser.newPage({ viewport: { width: screen.width, height: screen.height }, deviceScaleFactor: 1 })
    const html = `<!doctype html><html lang="en" dir="ltr" data-theme="ink"><head><meta charset="utf-8">
${sheets.map((href) => `<link rel="stylesheet" href="${href}">`).join('\n')}
<style>${css}</style></head><body>
<div class="device" style="inline-size:${screen.width}px;block-size:${screen.height}px">${screen.html}
<div class="tag">${screen.name} · ${screen.width}×${screen.height}</div></div></body></html>`
    await page.route(BASE + '/__mock', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: html }))
    await page.goto(BASE + '/__mock')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(250)
    await page.screenshot({ path: path.join(OUT, screen.name + '.png') })
    await page.close()
    console.log(screen.name)
  }
  await browser.close()
})()
