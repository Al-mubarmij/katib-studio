/**
 * A PAGE MADE FROM THE MESSAGE STARTS EMPTY, AND THE WORDS OF EACH PAGE ARE KEPT AS THE WRITER GOES
 * FROM ONE TO ANOTHER, ON A PHONE (ADR 0258 points 6 and 7), where a page saves as it changes
 * (ADR 0247 point 7). The desk's checks are `openPages.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { CAMPAIGN, LANGUAGES, stored, writeCampaign } from './openPagesSeed'
import { openProjectByTouch, runPaletteCommand, toProjectScreen } from './phoneHelpers'

const words = (page: Page) => page.locator('.ProseMirror .pc-section').first().locator('.pc-para').first()
const documentRow = (page: Page, title: string) => page.locator('.phone-project-screen .phone-document-row').filter({ hasText: title }).locator('.phone-item__main').first()
const shot = async (page: Page, name: string) => {
  const folder = process.env.OPEN_PAGES_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
async function typeIn(page: Page, text: string) {
  await words(page).tap()
  await page.waitForFunction(() => !!document.activeElement?.closest('.ProseMirror'))
  await page.waitForTimeout(150)
  await page.keyboard.type(text, { delay: 10 })
  await expect(words(page)).toContainText(text)
}
async function goTo(page: Page, title: string) {
  await toProjectScreen(page)
  await documentRow(page, title).tap()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

for (const language of LANGUAGES) {
  const { project, message, emails, typed, proposition } = CAMPAIGN[language]

  test(`${language}: words typed in page after page are there again, and saved`, async ({ page }) => {
    await writeCampaign(page, language)
    await openProjectByTouch(page, project)
    for (const [i, title] of emails.entries()) {
      await goTo(page, title)
      await typeIn(page, `${typed} ${i}`)
    }
    for (const [i, title] of emails.entries()) {
      await goTo(page, title)
      await expect(words(page)).toContainText(`${typed} ${i}`)
      await expect(page.getByText('Unsaved changes from a previous session')).toHaveCount(0)
    }
    for (const [i, title] of emails.entries()) await expect.poll(async () => (await stored(page))[title]).toContain(`${typed} ${i}`)
    await toProjectScreen(page)
    await shot(page, `${language}-project`)
  })

  test(`${language}: a page made from the Message starts empty, from Add and from the command palette`, async ({ page }) => {
    await writeCampaign(page, language)
    await openProjectByTouch(page, project)
    await goTo(page, message)
    await toProjectScreen(page)
    await page.getByRole('button', { name: 'Add', exact: true }).tap()
    await page.getByRole('menu', { name: 'Add' }).getByRole('menuitem', { name: /^Add document from/ }).tap()
    await page.getByRole('menuitem', { name: 'Newsletter', exact: true }).tap()
    const surface = page.locator('.ProseMirror').first()
    await expect(surface).toBeVisible()
    await expect(page.locator('.ProseMirror .pc-section')).not.toHaveCount(0)
    await expect(surface).not.toContainText(proposition)
    await expect(page.locator('.ProseMirror .pc-para').filter({ hasText: /\S/ })).toHaveCount(0)
    await shot(page, `${language}-made-from-the-message`)
    await goTo(page, message)
    await expect(words(page)).toContainText(proposition)
    await runPaletteCommand(page, 'Thread', /Thread/)
    await expect(surface).not.toContainText(proposition)
  })
}
