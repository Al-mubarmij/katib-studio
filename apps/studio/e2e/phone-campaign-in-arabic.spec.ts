/**
 * A CAMPAIGN'S DOCUMENTS START IN ARABIC'S OWN PARTS, ON A PHONE (C9-13, ADR 0243 §2). The desk's
 * half is `campaign-in-arabic.spec.ts`: a writer makes a Campaign in each language, adds each
 * document from the project's own screen and reads its headings; an English page set to Arabic
 * changes.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { CUT_FROM_IT, FROM_SCRATCH, expectParts, loadCampaign, partsOf } from './campaignInArabicPages'
import { PHONE_SIZES, newProjectByTouch, openStudio, openTheDocument, toProjectScreen } from './phoneHelpers'

const SHOTS = 'e2e-shots/C9-13'
const shot = async (page: Page, name: string) => {
  if (!process.env.SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  const root = page.locator('html')
  const kept = await root.getAttribute('data-theme')
  for (const theme of ['ink', 'paper']) {
    await root.evaluate((element, value) => { element.dataset.theme = value }, theme)
    await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}-${theme}.png` })
  }
  await root.evaluate((element, value) => { element.dataset.theme = value! }, kept)
}

test.beforeAll(loadCampaign)

/** From a document's page: the project's screen, its Message made the open page, and Add. */
async function add(page: Page, from: 'message' | 'scratch', label: string): Promise<void> {
  await toProjectScreen(page)
  if (from === 'message') {
    const message = page.locator('.phone-project-screen').getByRole('button', { name: 'Message', exact: true }).first()
    if (!(await message.locator('xpath=ancestor::*[contains(@class,"is-current")]').count())) {
      await message.tap()
      await toProjectScreen(page)
    }
  }
  await page.getByRole('button', { name: 'Add', exact: true }).tap()
  const menu = page.getByRole('menu', { name: 'Add' })
  if (from === 'message') {
    await menu.getByRole('menuitem', { name: /^Add document from/ }).tap()
    await page.getByRole('menuitem', { name: label, exact: true }).tap()
  } else await menu.getByRole('menuitem', { name: `Add a ${label}`, exact: true }).tap()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

for (const { code, row, size } of [
  { code: 'ar', row: 'Arabic', size: PHONE_SIZES[0] },
  { code: 'en', row: 'English', size: PHONE_SIZES[1] },
] as const)
  test.describe(`${code} at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })
    test('every document of a new Campaign starts with that language’s own parts', async ({ page }) => {
      test.setTimeout(240_000)
      page.setDefaultTimeout(15_000)
      await openStudio(page)
      await newProjectByTouch(page, 'Campaign', row)
      await expectParts(page, partsOf('format.message', code), code)
      await shot(page, `${code}-message`)
      for (const [from, pages] of [['message', CUT_FROM_IT], ['scratch', FROM_SCRATCH]] as const)
        for (const [id, label] of pages) {
          await add(page, from, label)
          await expectParts(page, partsOf(id, code), code)
          await shot(page, `${code}-${id.slice(7)}`)
        }
    })
  })

test.describe('at 375×812', () => {
  test.use({ viewport: PHONE_SIZES[0] })
  test('an English page set to Arabic takes its parts', async ({ page }) => {
    page.setDefaultTimeout(15_000)
    await openStudio(page)
    await newProjectByTouch(page, 'Campaign', 'English')
    await expectParts(page, partsOf('format.message', 'en'), 'en')
    await toProjectScreen(page)
    await page.locator('.phone-bar').first().getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitem', { name: /^Language/ }).tap()
    await page.getByRole('menuitemcheckbox', { name: 'Arabic', exact: true }).tap()
    await openTheDocument(page)
    await expectParts(page, partsOf('format.message', 'ar'), 'ar')
  })
})
