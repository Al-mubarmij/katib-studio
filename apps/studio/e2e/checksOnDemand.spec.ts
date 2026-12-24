/**
 * THE CHECKS, FETCHED WHEN THEY RUN (ADR 0129, addendum of 2026-12-24 for VD-15): Review writing
 * brings them with its first press, and a press that cannot fetch them says so and offers the reload
 * that does (a browser remembers a part it could not fetch, so a second press alone never could).
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

const CHECKS = /\/assets\/checks-.*\.js$/
const review = async (page: Page) => {
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Review writing/ }).click()
}
const about = (page: Page) => page.getByRole('region', { name: 'Shelf' }).locator('.ed-findings-msg')

test.use({ serviceWorkers: 'block' })

test('the checks arrive with the first press of Review writing', async ({ page }) => {
  const fetched: string[] = []
  page.on('request', (request) => void (CHECKS.test(new URL(request.url()).pathname) && fetched.push(request.url())))
  await newProject(page)
  await typeInCanvas(page, 'It was really, basically, just a very small test. هذا النص يبدأ ، هكذا.')
  await page.waitForTimeout(300)
  expect(fetched).toEqual([])
  await review(page)
  await expect(about(page).first()).toBeVisible()
  expect(fetched).toHaveLength(1)
})

test('a press that cannot fetch them says so, and the page is left as it was', async ({ page, browserName }) => {
  await newProject(page)
  await typeInCanvas(page, 'It was really, basically, just a very small test.')
  await page.route(CHECKS, (route) => route.abort())
  await review(page)
  await expect(page.getByText('Sorry, the checks could not load.')).toBeVisible()
  await expect(page.locator('.ProseMirror').first()).toContainText('just a very small test.')
  await page.unroute(CHECKS)
  // Saved first, so the browser has nothing to warn about.
  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.getByText('Saved', { exact: false }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Reload', exact: true }).click()
  // The studio opens on the projects, as after any reload.
  await page.locator('.project-card').first().click()
  await expect(page.locator('.ProseMirror').first()).toContainText('just a very small test.')
  // Here WebKit goes on refusing what a test once blocked. From a server that failed once and then
  // answered, a reload brought the part in all three engines (measured 2026-12-24).
  if (browserName === 'webkit') return
  await review(page)
  await expect(about(page).first()).toBeVisible()
})
