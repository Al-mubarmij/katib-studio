import { expect, test } from '@playwright/test'
import { newProject } from './helpers'

/**
 * THE TUTORIAL ARRIVES WHEN A WRITER OPENS IT (ADR 0196) — the real browser half.
 *
 * `startupChunks.test.ts` proves nothing imports the tutorial's script or its
 * worked-example routine statically. Only a browser can show that a writer who never
 * opens Help never fetches them, and that a writer who does still gets the whole
 * worked example — the script, its Arabic section, the marked Short, and the marks
 * the routine performs at birth.
 */

const TUTORIAL_CHUNKS = /\/assets\/(tutorialContent|tutorialSeed)-.*\.js$/

test('writing in an ordinary project never fetches the tutorial', async ({ page }) => {
  const fetched: string[] = []
  page.on('request', (request) => {
    if (TUTORIAL_CHUNKS.test(new URL(request.url()).pathname)) fetched.push(request.url())
  })
  await newProject(page)
  await page.locator('.ProseMirror').first().click()
  await page.keyboard.type('An ordinary first line.')
  await page.waitForTimeout(500)
  expect(fetched).toEqual([])
})

test('Help ▸ Open the tutorial project fetches it and lands a finished project', async ({ page }) => {
  const fetched: string[] = []
  page.on('request', (request) => {
    if (TUTORIAL_CHUNKS.test(new URL(request.url()).pathname)) fetched.push(request.url())
  })
  await newProject(page)
  await page.getByRole('menuitem', { name: 'Help' }).click()
  await page.getByRole('menuitem', { name: 'Open the tutorial project' }).click()

  const canvas = page.locator('.ProseMirror').first()
  await expect(canvas).toContainText('coffee')
  // The Arabic section really is in the canvas — the reason the topic was chosen.
  await expect(canvas).toContainText(/[؀-ۿ]/)
  // Both chunks arrived: the script, and the routine that performs its marks.
  await expect.poll(() => fetched.map((url) => url.replace(/^.*\/assets\//, '')), { timeout: 15_000 })
    .toEqual(expect.arrayContaining([
      expect.stringContaining('tutorialContent'),
      expect.stringContaining('tutorialSeed'),
    ]))

  // And the worked example really was performed on it: the routine promotes the marked
  // section into its own Short and derives a Newsletter, so the project holds three
  // documents rather than the one the seed carries.
  await expect(page.getByRole('treeitem').filter({ hasText: /Newsletter|Short/ }).first())
    .toBeVisible()
})
