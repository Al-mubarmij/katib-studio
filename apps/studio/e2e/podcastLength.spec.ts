/**
 * HOW A PART IS SAID AND HOW LONG IT IS (P-1b, ADR 0238, `patterns/a-planned-length.md`; drawings
 * 04, 07 and 11): the Section card, the words after a title, the status bar and the Outline, in
 * English and Arabic; the same through a cut, a version, a project file and a shared show. The
 * phone's half is `phone-podcast-length.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { LANGUAGES, SHOW, showDocuments, showProject, withLengths, writeShow, type ShowLanguage } from './podcastSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'
import { manuscript } from './rolesSeed'
import { openLibrary } from './library'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const DESK = { width: 1440, height: 900 }
test.use({ viewport: DESK, serviceWorkers: 'block' })

const row = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const part = (page: Page, at: number) => page.locator('.ProseMirror .pc-section').nth(at)
const line = (page: Page, at: number) => part(page, at).locator('.pc-heading-note')
const length = (page: Page) => page.getByRole('textbox', { name: 'Length' })
const status = (page: Page) => page.locator('.ed-statusbar')
const openInterview = async (page: Page, language: ShowLanguage) => {
  const { interview, show } = SHOW[language]
  await page.getByText(show, { exact: true }).first().click()
  await expect(page.getByRole('treeitem').first()).toBeVisible()
  if (!(await row(page, interview).isVisible())) await row(page, 'Episodes').locator('.pt-twisty-hit').click()
  await row(page, interview).click()
  await expect(line(page, 1)).toBeVisible()
}

for (const language of LANGUAGES) {
  test(`${language}: a part is said its own way and given a time, and the episode adds them up`, async ({ page }) => {
    await writeShow(page, language)
    await openInterview(page, language)
    await expect(line(page, 0)).toHaveText(/^Word for word · ≈ 0:0\d$/)
    await expect(line(page, 1)).toHaveText('From notes')
    await expect(line(page, 3)).toHaveText(/^Word for word · ≈ 0:0\d$/)
    // Two topics and the break have no length.
    await expect(status(page)).toContainText('0 min planned, 3 with no length')
    await expect(status(page)).not.toContainText('Reading')

    // The words after a title go to its Length.
    await line(page, 1).click()
    await expect(length(page)).toBeFocused()
    await page.keyboard.type('11')
    await page.keyboard.press('Enter')
    await expect(length(page)).toHaveValue('11:00')
    await expect(line(page, 1)).toHaveText('From notes · 11:00')
    await expect(page.getByText('Words take', { exact: true })).toHaveCount(0)
    await expect(status(page)).toContainText('11 min planned, 2 with no length')

    // What cannot be read as a length says so beside itself, and Escape puts the length back.
    await length(page).fill('ten')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('alert').filter({ hasText: 'Type a length like 8 or 8:30.' })).toBeVisible()
    await expect(line(page, 1)).toHaveText('From notes · 11:00')
    await page.keyboard.press('Escape')
    await expect(length(page)).toHaveValue('11:00')
    await expect(page.getByText('Type a length like')).toHaveCount(0)

    // Said, and one Undo for each.
    const said = page.getByRole('combobox', { name: 'Said' })
    await expect(said).toHaveValue('notes')
    await said.selectOption('Unscripted')
    await expect(line(page, 1)).toHaveText('Unscripted · 11:00')
    await said.selectOption('Word for word')
    await expect(page.getByText('Words take', { exact: true })).toBeVisible()
    await length(page).fill('')
    await length(page).press('Enter')
    await expect(line(page, 1)).toHaveText(/^Word for word · ≈ 0:0\d$/)
    await expect(status(page)).toContainText('0 min planned, 2 with no length')
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Undo/ }).click()
    await expect(line(page, 1)).toHaveText('Word for word · 11:00')

    // A break: the ads' time, and its own words after it.
    await line(page, 3).click()
    await page.keyboard.type('1:30')
    await page.keyboard.press('Enter')
    await expect(line(page, 3)).toHaveText(/^Word for word · 1:3[1-9]$/)
    await shot(page, `${language}-lengths`)

    // The words stand right after the title, in the direction it is read.
    const [title, words] = [(await part(page, 1).locator('.pc-heading-text').boundingBox())!, (await line(page, 1).boundingBox())!]
    expect(language === 'ar' ? title.x - (words.x + words.width) : words.x - (title.x + title.width)).toBeLessThan(24)

    // A title keeps its name, and its words can be pressed and typed in.
    await expect(part(page, 1).getByRole('heading')).toHaveAccessibleName(new RegExp(`${SHOW[language].parts[1]}$`))
    await part(page, 1).locator('.pc-heading-text').click()
    await page.waitForTimeout(120)
    await page.keyboard.type('7')
    await expect(part(page, 1).locator('.pc-heading-text')).toHaveText(/7/)

    // The Outline's Runtime says the same time.
    await page.getByRole('menuitem', { name: 'View', exact: true }).click()
    await page.getByRole('menuitem', { name: /^Outline/ }).or(page.getByRole('menuitemcheckbox', { name: /^Outline/ })).first().click()
    await expect(page.locator('.ed-outline-cell').first()).toBeVisible()
    await page.getByRole('menuitem', { name: 'View', exact: true }).click()
    await page.getByRole('menu', { name: 'View' }).getByRole('menuitem', { name: 'Outline columns' }).click()
    await page.getByRole('menu', { name: 'Outline columns' }).getByRole('menuitemcheckbox', { name: 'Runtime', exact: true }).click()
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    const rows = page.locator('table tbody tr')
    await expect(rows.nth(1)).toContainText('11:00')
    await expect(rows.nth(1)).not.toContainText('≈')
    await expect(rows.nth(2)).not.toContainText(/\d:\d\d/)
    await shot(page, `${language}-outline`)
  })

  test(`${language}: a cut, a version and a project file keep them`, async ({ page }) => {
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).showSaveFilePicker
      delete (window as unknown as Record<string, unknown>).showOpenFilePicker
    })
    await writeShow(page, language, withLengths)
    await openInterview(page, language)
    await expect(line(page, 1)).toHaveText('Word for word · 11:00')
    const title = SHOW[language].parts[1]
    await part(page, 1).locator('.pc-heading-line').hover()
    await page.getByRole('button', { name: `Remove ${title}` }).click()
    await expect(status(page)).toContainText('8 min planned')
    await row(page, 'Cuts').click()
    await page.locator('.ed-cuts-item').filter({ hasText: title }).getByRole('button', { name: 'Restore', exact: true }).click()
    await expect(line(page, 1)).toHaveText('Word for word · 11:00')

    // The version it is in, then another length, then that version back.
    const versions = async (name: string) => {
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menuitem', { name: /^Version history/ }).click()
      await page.getByRole('menuitem', { name }).click()
    }
    await versions('Name current version…')
    const naming = page.getByRole('dialog', { name: 'Name current version' })
    await naming.getByRole('textbox').fill('Eleven')
    await naming.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(naming).toBeHidden()
    await line(page, 1).click()
    await page.keyboard.type('2')
    await page.keyboard.press('Enter')
    await expect(line(page, 1)).toHaveText('Word for word · 2:00')
    await versions('See version history')
    await page.locator('aside[aria-label="Version history"] .ed-versions-item').filter({ hasText: 'Eleven' }).locator('.vh-pick').click()
    await page.locator('.vh-lens').getByRole('button', { name: 'Restore this version' }).click()
    await page.locator('.vh-lens').getByRole('button', { name: 'Restore', exact: true }).click()
    await expect(line(page, 1)).toHaveText('Word for word · 11:00')
    await page.keyboard.press('ControlOrMeta+s')
    await expect(status(page)).toContainText('Saved')

    const download = page.waitForEvent('download')
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menuitem', { name: /Download a copy/ }).click()
    const saved = await (await download).path()
    // Only the copy is left to be opened.
    await openLibrary(page)
    await page.getByRole('button', { name: /Add a Project Copy/ }).click()
    await page.locator('input[type="file"][accept=".ktb"]').setInputFiles(saved)
    await expect(page.getByText(SHOW[language].show, { exact: true })).toHaveCount(2)
    await openInterview(page, language)
    await expect(line(page, 1)).toHaveText('Word for word · 11:00')
    await expect(line(page, 2)).toHaveText('From notes · 8:00')
  })

  test(`${language}: in a shared show a length reaches everyone, and a viewer reads it`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [ana, basma] = [server.person('ana'), server.person('basma')]
    const id = await server.createProject(ana, buildProjectSeed({ project: showProject(language), documents: withLengths(showDocuments(language)), takes: {}, cuts: {}, savedLines: [] }, manuscript))
    await server.share(id, ana, basma, 'viewer')
    const open = async (person: typeof ana) => {
      const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
      server.signIn(context, person)
      await server.attach(context)
      const page = await context.newPage()
      await page.goto(`/?project=${id}`)
      await expect(page.getByRole('treeitem').first()).toBeVisible({ timeout: 30_000 })
      if (!(await row(page, SHOW[language].interview).isVisible())) await row(page, 'Episodes').locator('.pt-twisty-hit').click()
      await row(page, SHOW[language].interview).click()
      await expect(line(page, 1)).toHaveText('Word for word · 11:00')
      return page
    }
    const [writer, reader] = [await open(ana), await open(basma)]
    await line(writer, 1).click()
    await writer.keyboard.type('12:30')
    await writer.keyboard.press('Enter')
    await writer.getByRole('combobox', { name: 'Said' }).selectOption('From notes')
    await expect(line(reader, 1)).toHaveText('From notes · 12:30')

    await line(reader, 1).click()
    await expect(length(reader)).toBeFocused()
    await expect(length(reader)).toHaveAttribute('aria-disabled', 'true')
    await expect(reader.getByRole('combobox', { name: 'Said' })).toHaveAttribute('aria-disabled', 'true')
    await reader.keyboard.type('3')
    await reader.keyboard.press('Enter')
    await expect(length(reader)).toHaveValue('12:30')
    await shot(reader, `${language}-a-viewer`)
    await writer.context().close()
    await reader.context().close()
  })
}

test('the template and the show’s pages say their words, and a video keeps its clocks', async ({ page }) => {
  await writeShow(page, 'en')
  await openInterview(page, 'en')
  await row(page, 'Episode template').click()
  await expect(line(page, 0)).toHaveText(/^Word for word/)
  // Nobody says the episode's own place, or what the guest is told: that one says where it goes.
  await expect(part(page, 1).locator('.pc-heading-note')).toHaveCount(0)
  await expect(part(page, 3).locator('.pc-heading-note')).toHaveText('On the guest’s sheet')
  await expect(status(page)).toContainText('0 words')
  await expect(status(page)).not.toContainText('min')
  await row(page, 'Ideas').click()
  await expect(part(page, 0).locator('.pc-heading-note')).toHaveCount(0)
  await expect(status(page)).not.toContainText('min')
})
