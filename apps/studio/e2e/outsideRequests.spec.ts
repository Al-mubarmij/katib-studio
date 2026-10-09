/**
 * What the studio asks other origins for when it starts and a writer opens a project:
 * nothing (blindspots 2026-10-09, finding 5).
 *
 * The app loaded the Fraunces face from Google Fonts on every start, while the privacy
 * page said Google takes no part. `tools/check-outside-origins.mjs` reads the built files
 * for a host by name; this is the other half, the requests a real browser makes. The one
 * host beside the page's own is the studio's server, which the privacy page is about.
 */
import { expect, test } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

const OURS = /(^|\.)katibstudio\.com$/

test('the studio starts, and a project opens, with no request to another origin', async ({ page, baseURL }) => {
  const own = new URL(baseURL ?? 'http://localhost').host
  const outside = new Set<string>()
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol === 'data:' || url.protocol === 'blob:') return
    if (url.host !== own && !OURS.test(url.hostname)) outside.add(url.host)
  })

  await newProject(page)
  await typeInCanvas(page, 'A title is set in the display face.')
  await page.waitForLoadState('networkidle')

  expect([...outside]).toEqual([])
})

test('the display face is the studio’s own file', async ({ page }) => {
  const fonts: string[] = []
  page.on('response', (response) => {
    // 200 the first time, 304 once the browser holds the file.
    if (response.url().includes('fraunces') && response.status() < 400) fonts.push(new URL(response.url()).pathname)
  })
  await newProject(page)
  // The face is asked for when text first wears it; ask for it outright.
  const loaded = await page.evaluate(async () => {
    await document.fonts.load("600 32px 'Fraunces'", 'Title')
    return document.fonts.check("600 32px 'Fraunces'", 'Title')
  })
  expect(loaded).toBe(true)
  expect(fonts).toContain('/fonts/fraunces-latin.woff2')
})
