/**
 * A CAMPAIGN'S DOCUMENTS START IN ARABIC'S OWN PARTS (C9-13, ADR 0243 §2). The phone's half is
 * `phone-campaign-in-arabic.spec.ts`.
 *
 * A writer makes a Campaign in Arabic and opens each document it can hold: its headings are the
 * parts an Arabic copywriter writes that piece from, each running right to left, with no English
 * word on the page. One made in English starts as it always did, and set to Arabic it changes,
 * except for a heading the writer has given their own words.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'
import { CUT_FROM_IT, FROM_SCRATCH, expectParts, loadCampaign, partsOf, retitle } from './campaignInArabicPages'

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

test.use({ viewport: { width: 1440, height: 900 } })
test.beforeAll(loadCampaign)

const LANGUAGES = [
  { code: 'ar', row: 'Arabic' },
  { code: 'en', row: 'English' },
] as const

async function inFileMenu(page: Page, ...rows: (string | RegExp)[]): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  for (const name of rows) await page.getByRole('menuitem', { name, exact: true }).click()
}

async function setLanguage(page: Page, row: string): Promise<void> {
  await inFileMenu(page, 'Language')
  await page.getByRole('menu', { name: 'Language' }).getByRole('menuitemcheckbox', { name: row, exact: true }).click()
}

const openMessage = (page: Page) =>
  page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^(Message|الرسالة)$/ }) }).first().click()

for (const { code, row } of LANGUAGES) {
  test(`${code}: every document of a new Campaign starts with that language's own parts`, async ({ page }) => {
    test.setTimeout(180_000)
    page.setDefaultTimeout(15_000)
    await newProject(page, 'Campaign')
    await setLanguage(page, row)
    await expectParts(page, partsOf('format.message', code), code)
    await expect(page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: code === 'ar' ? /^الرسالة$/ : /^Message$/ }) }).first()).toBeVisible()
    await shot(page, `${code}-message`)
    for (const [id, label] of CUT_FROM_IT) {
      await inFileMenu(page, 'Add document', /^Add document from/, label)
      await expectParts(page, partsOf(id, code), code)
      await shot(page, `${code}-${id.slice(7)}`)
      if (id === 'format.x-thread') break
      await openMessage(page)
      await expectParts(page, partsOf('format.message', code), code)
    }
    for (const [id, label] of FROM_SCRATCH) {
      await inFileMenu(page, 'Add document', `Add a ${label}`)
      await expectParts(page, partsOf(id, code), code)
      await shot(page, `${code}-${id.slice(7)}`)
    }
  })
}

test('an English page set to Arabic takes its parts, keeps what the writer wrote, and lists its roles in Arabic', async ({ page }) => {
  page.setDefaultTimeout(15_000)
  await newProject(page, 'Campaign')
  await setLanguage(page, 'English')
  await inFileMenu(page, 'Add document', /^Add document from/, 'Sales page')
  await expectParts(page, partsOf('format.sales-page', 'en'), 'en')

  // The lead gets the writer's own heading, and the page is no longer the studio's.
  const headings = page.locator('.ProseMirror .pc-heading-text')
  await retitle(page, headings.nth(1), 'لماذا يبرد خبزك؟')
  await setLanguage(page, 'Arabic')
  await expect(headings).toHaveText(['العنوان الرئيسي', 'لماذا يبرد خبزك؟', 'القسم', 'آراء العملاء', 'العرض', 'الدعوة لاتخاذ إجراء'])
  // Beside the writer's words, the part's job in Arabic.
  await expect(page.locator('.ProseMirror .pc-marker')).toHaveText(['الافتتاحية'])
  await shot(page, 'changed-to-arabic')

  // The Inspector's Role goes by the same words.
  await headings.nth(1).click()
  const properties = page.locator('.ed-statusbar').getByRole('button', { name: 'Properties', exact: true })
  if ((await properties.getAttribute('aria-pressed')) !== 'true') await properties.click()
  const role = page.getByRole('combobox', { name: 'Role', exact: true })
  await expect(role.locator('option:checked')).toHaveText('الافتتاحية')
  expect((await role.locator('option').allTextContents()).filter((word) => /\p{Script=Latin}/u.test(word))).toEqual(['No role'])
  await shot(page, 'role')

  // One undo takes back the language and the words it brought.
  await page.keyboard.press('ControlOrMeta+z')
  await expect(headings.first()).toHaveText('Headline')
  await expect(headings.nth(1)).toHaveText('لماذا يبرد خبزك؟')
})
