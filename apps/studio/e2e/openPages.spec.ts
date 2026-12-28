/**
 * UNSAVED WORDS STAY OPEN FROM PAGE TO PAGE, AND A PAGE MADE FROM THE MESSAGE STARTS EMPTY, at the
 * desk (ADR 0258 points 6 and 7). The writer types in five pages and saves none: each is found as
 * it was left, with its Undo, marked in the tree; one Save saves them all. In a new project the
 * first Save leaves the keys in the writing. The phone's checks are `phone-open-pages.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'
import { CAMPAIGN, LANGUAGES, stored, writeCampaign } from './openPagesSeed'
import { reloadInLibrary } from './library'

const row = (page: Page, title: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${title}$`) }) }).first()
const words = (page: Page) => page.locator('.ProseMirror .pc-section').first().locator('.pc-para').first()
const marked = (page: Page) => page.getByRole('treeitem', { name: /Unsaved$/ })
const shot = async (page: Page, name: string) => {
  const folder = process.env.OPEN_PAGES_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
async function openCampaign(page: Page, language: (typeof LANGUAGES)[number]) {
  page.setDefaultTimeout(15_000)
  await writeCampaign(page, language)
  await page.locator('.project-card', { hasText: CAMPAIGN[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}
/** A press in the first part, and words typed where it lands. */
async function typeIn(page: Page, text: string) {
  await words(page).click()
  await page.waitForTimeout(150)
  await page.keyboard.type(text, { delay: 15 })
}

for (const language of LANGUAGES) {
  const { message, emails, typed, proposition, pillar, project } = CAMPAIGN[language]

  test(`${language}: five pages typed in and not saved open again as they were left, and one Save saves them`, async ({ page }) => {
    await openCampaign(page, language)
    const pages: string[] = [...emails, message]
    const said = (title: string) => `${typed} ${pages.indexOf(title) + 1}`
    for (const title of pages) {
      await row(page, title).click()
      await typeIn(page, said(title))
      await expect(words(page)).toContainText(said(title))
    }
    await expect(marked(page)).toHaveCount(5)
    await expect(row(page, emails[0])).toHaveAccessibleName(`${emails[0]} Unsaved`)
    await shot(page, `${language}-five-unsaved`)

    // Nothing asks, and nothing was saved.
    for (const title of pages) {
      await row(page, title).click()
      await expect(words(page)).toContainText(said(title))
      await expect(page.getByText('Unsaved changes from a previous session')).toHaveCount(0)
      await expect(page.getByRole('dialog')).toHaveCount(0)
    }
    expect(Object.values(await stored(page)).join('\n')).not.toContain(typed)

    // The page's own Undo and Redo, after four other pages.
    await row(page, emails[1]).click()
    await words(page).click()
    await page.waitForTimeout(150)
    await page.keyboard.press('ControlOrMeta+z')
    await expect(words(page)).not.toContainText(said(emails[1]))
    await page.keyboard.press('ControlOrMeta+Shift+z')
    await expect(words(page)).toContainText(said(emails[1]))

    // The Hand off page says what the folder is made from.
    await page.getByRole('menuitem', { name: 'File' }).click()
    await page.getByRole('menuitem', { name: /Hand off/ }).click()
    await expect(page.locator('.pb-head__note')).toContainText('Some documents have edits you have not saved.')
    await shot(page, `${language}-hand-off`)
    await row(page, emails[1]).click()

    await page.keyboard.press('ControlOrMeta+s')
    await expect(marked(page)).toHaveCount(0)
    await expect(page.getByText('Unsaved changes')).toHaveCount(0)
    const kept = await stored(page)
    for (const title of pages) expect(kept[title]).toContain(said(title))
    await shot(page, `${language}-saved`)
  })

  test(`${language}: a page made from the Message starts empty, from the menu and the command palette`, async ({ page }) => {
    await openCampaign(page, language)
    await row(page, message).click()
    await typeIn(page, typed)
    // With the caret in the pillar.
    await page.locator('.ProseMirror .pc-section').nth(1).locator('.pc-para').first().click()
    await page.waitForTimeout(200)
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Add document', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Add document from/ }).click()
    await page.getByRole('menuitem', { name: 'Newsletter', exact: true }).click()
    const surface = page.locator('.ProseMirror').first()
    await expect(surface).not.toContainText(proposition)
    await expect(surface).not.toContainText(pillar)
    await expect(page.locator('.ProseMirror .pc-section')).not.toHaveCount(0)
    await expect(page.locator('.ProseMirror .pc-para').filter({ hasText: /\S/ })).toHaveCount(0)
    await shot(page, `${language}-made-from-the-message`)

    // The Message kept the words typed in it.
    await row(page, message).click()
    await expect(words(page)).toContainText(typed)
    await page.keyboard.press('ControlOrMeta+k')
    await page.locator('.cmdk-input').fill('Thread')
    await page.getByRole('option', { name: /Thread/ }).first().click()
    await expect(surface).not.toContainText(proposition)
    await expect(surface).not.toContainText(typed)
  })

  test(`${language}: the first Save of a new project leaves the keys in the writing, and its name can be typed over`, async ({ page }) => {
    await newProject(page, 'Campaign')
    await typeInCanvas(page, typed)
    await page.keyboard.press('ControlOrMeta+s')
    const name = page.locator('.ed-topbar').getByRole('textbox', { name: 'Project name' })
    await expect(name).toBeVisible()
    await page.keyboard.type(` ${proposition}`, { delay: 15 })
    await expect(page.locator('.ProseMirror').first()).toContainText(`${typed} ${proposition}`)
    await shot(page, `${language}-first-save`)
    // A press in the field takes the whole name, so the first letter replaces it.
    await name.click()
    await page.keyboard.type(project, { delay: 15 })
    await page.keyboard.press('Enter')
    await expect(page.locator('.ed-topbar')).toContainText(project)
  })
}

test('closing the tab warns of a page left open, and a reload offers its words back', async ({ page, browserName }) => {
  await openCampaign(page, 'en')
  const { emails, typed } = CAMPAIGN.en
  await row(page, emails[0]).click()
  await typeIn(page, typed)
  await row(page, emails[1]).click()
  await expect(row(page, emails[0])).toHaveAccessibleName(`${emails[0]} Unsaved`)
  const asked = new Promise<string>((resolve) => page.once('dialog', (dialog) => { resolve(dialog.type()); void dialog.accept() }))
  await reloadInLibrary(page)
  if (browserName === 'chromium') expect(await asked).toBe('beforeunload')
  await page.locator('.project-card', { hasText: CAMPAIGN.en.project }).locator('.project-open').click()
  await row(page, emails[0]).click()
  const bar = page.getByRole('status').filter({ hasText: 'Unsaved changes from a previous session' })
  await expect(bar).toBeVisible()
  await bar.getByRole('button', { name: /^Restore/ }).click()
  await expect(words(page)).toContainText(typed)
})

test('another page opened: Findings lists its own words, and the tree fills its row however it was opened', async ({ page }) => {
  await openCampaign(page, 'en')
  await row(page, 'Message').click()
  await typeIn(page, 'It was really, basically, just very good. ')
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Review writing/ }).click()
  const found = page.getByRole('region', { name: 'Shelf' }).locator('.ed-findings-msg')
  await expect(found.filter({ hasText: /really|basically/ }).first()).toBeVisible()
  await expect(row(page, 'Message')).toHaveAttribute('aria-selected', 'true')
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Add document', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Add document from/ }).click()
  await page.getByRole('menuitem', { name: 'Meta ad', exact: true }).click()
  await expect(row(page, 'Meta ad')).toHaveAttribute('aria-selected', 'true')
  await expect(row(page, 'Message')).toHaveAttribute('aria-selected', 'false')
  await expect(found.filter({ hasText: /really|basically/ })).toHaveCount(0)
  await shot(page, 'findings-of-the-page-open')
  // Back on the first page they are there again, unasked.
  await row(page, 'Message').click()
  await expect(found.filter({ hasText: /really|basically/ }).first()).toBeVisible()
})
