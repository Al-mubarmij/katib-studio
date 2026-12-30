/**
 * A GUEST AND THEIR SHEET ON A PHONE (P-2b, ADR 0238, drawing 10): chosen in Properties, made from
 * the create button with the name to type, their page over the lower half of the episode's, and the
 * sheet with a tick for each topic. The desk's half is `guest.spec.ts`; the show is `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore } from './phoneDocument'
import { boxOf, expectBar, expectInsideWindow, expectNoSidewaysScroll, expectRows, expectTargets, MIN_TARGET, moreRows, openDeliverable, PHONE_SIZES, runMore, toProjectScreen } from './phoneHelpers'
import { ASKING, GUESTS, guestDocuments, LANGUAGES, SHOW, writeSeason, type ShowLanguage } from './podcastSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const project = (page: Page) => page.locator('.phone-project-screen')
const titles = (page: Page) => page.locator('.ProseMirror .pc-section h2 .pc-heading-text')
const sheet = (page: Page) => page.locator('.phone-properties')
const item = (page: Page, name: string) => sheet(page).locator('.phone-item').filter({ has: page.getByText(name, { exact: true }) })
const openShow = async (page: Page, language: ShowLanguage, on: readonly string[] = []) => {
  await writeSeason(page, language, guestDocuments(language, on))
  await page.getByText(SHOW[language].show, { exact: true }).first().tap()
  await expect(project(page)).toContainText('All episodes')
}
const openEpisode = async (page: Page, language: ShowLanguage, on: readonly string[] = []) => {
  await openShow(page, language, on)
  await project(page).getByText('All episodes', { exact: true }).tap()
  await page.locator('.phone-instrument .phone-item').last().tap()
  await expect(titles(page)).toHaveCount(7)
}
const properties = async (page: Page) => {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  await expect(sheet(page)).toBeVisible()
}
const clean = async (page: Page, where: string) => {
  const { violations } = await new AxeBuilder({ page }).include(where).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([])
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = GUESTS[language]
      const ask = ASKING[language]
      const [salma, omar] = w.names

      test(`${language}: a guest is chosen in Properties, and a new one is named on their page`, async ({ page }) => {
        await openEpisode(page, language)
        await properties(page)
        await item(page, 'Guest').scrollIntoViewIfNeeded()
        await expect(item(page, 'Guest')).toContainText('Choose a guest')
        await item(page, 'Guest').tap()
        await expect(item(page, salma)).toBeVisible()
        await expectRows(sheet(page).locator('.phone-item').filter({ visible: true }))
        await shot(page, `${language}-${size.width}-choose-a-guest`)
        await item(page, salma).tap()
        await expect(item(page, `Open “${salma}”`)).toBeVisible()
        await expect(item(page, omar)).toBeVisible()
        await expectInsideWindow(page)
        await item(page, 'New guest').tap()
        await expect(titles(page)).toHaveCount(4)
        await expect(sheet(page)).toHaveCount(0)
        // The name is being typed, and what is typed is it.
        await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.value)).toBe('Untitled guest')
        await shot(page, `${language}-${size.width}-a-new-guest`)
        const name = language === 'ar' ? 'ليلى حداد' : 'Layla Haddad'
        await page.keyboard.type(name)
        await page.keyboard.press('Enter')
        await expect(page.locator('.phone-document-bar')).toContainText(name)
        // Where they are: this episode, a way back to it, with both on it.
        await properties(page)
        await item(page, 'Episodes').tap()
        await item(page, ask.title).tap()
        await expect(titles(page)).toHaveCount(7)
        await properties(page)
        await item(page, 'Guest').scrollIntoViewIfNeeded()
        await expect(item(page, 'Guest')).toContainText(salma)
        await expect(item(page, 'Guest')).toContainText(name)
      })

      test(`${language}: the create button makes a guest`, async ({ page }) => {
        await openShow(page, language)
        await project(page).getByRole('button', { name: 'Add', exact: true }).tap()
        const menu = page.getByRole('menu', { name: 'Add' })
        await expect(menu.getByRole('menuitem').filter({ hasText: /^New/ })).toHaveText(['New episode', 'New idea', 'New guest', 'New folder…'])
        await expect(menu.getByRole('menuitem', { name: /Guest$/ })).toHaveCount(0)
        await menu.getByRole('menuitem', { name: 'New guest' }).tap()
        await expect(titles(page)).toHaveCount(4)
        await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.value)).toBe('Untitled guest')
      })

      test(`${language}: their page over the episode, and a line of it put in as a topic`, async ({ page }) => {
        await openEpisode(page, language, ['salma'])
        await (await openDocumentMore(page)).getByRole('menuitemcheckbox', { name: 'Guest', exact: true }).tap()
        const beside = page.getByRole('dialog', { name: salma })
        await expect(beside).toContainText(w.who)
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'a guest beside the episode')
        for (const button of await beside.getByRole('button', { name: /^Insert/ }).all()) expect((await boxOf(button)).height).toBeGreaterThanOrEqual(MIN_TARGET)
        await expect(beside.getByRole('listitem').filter({ hasText: w.talk[2] })).toContainText('In this episode')
        await shot(page, `${language}-${size.width}-a-guest-beside`)
        await clean(page, '.qb-sheet')
        await beside.getByRole('button', { name: `Insert “${w.talk[0]}”` }).tap()
        await expect(beside.getByRole('listitem').filter({ hasText: w.talk[0] })).toContainText('In this episode')
        // After the last topic, seen over the sheet, with the keyboard down.
        await expect(titles(page)).toHaveCount(8)
        await expect(titles(page).nth(5)).toHaveText(w.talk[0])
        await expect.poll(() => titles(page).nth(5).evaluate((each) => { const box = each.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight / 2 + 60 })).toBe(true)
        // And the next goes in after it.
        await beside.getByRole('button', { name: `Insert “${w.talk[1]}”` }).tap()
        await expect(titles(page).nth(6)).toHaveText(w.talk[1])
        expect(await page.evaluate(() => document.activeElement?.classList.contains('ProseMirror'))).toBe(false)
        // To the page itself; the sheet goes, and Back is the episode without it.
        await beside.getByRole('button', { name: 'More' }).tap()
        await page.getByRole('menuitem', { name: 'Open in full' }).tap()
        await expect(titles(page)).toHaveCount(4)
        await expect(beside).toHaveCount(0)
      })

      test(`${language}: the sheet, a tick for each topic, and its files`, async ({ page }) => {
        await page.addInitScript(() => {
          delete (window as unknown as Record<string, unknown>).showSaveFilePicker
          window.print = () => {
            ;(window as unknown as { __paper: string }).__paper = document.querySelector('.pr-sheet')!.innerHTML
            window.dispatchEvent(new Event('afterprint'))
          }
        })
        await openEpisode(page, language, ['salma'])
        await toProjectScreen(page)
        await openDeliverable(page, 'Guest’s sheet')
        await expectBar(page, 'Guest’s sheet', size)
        const own = page.locator('.phone-instrument')
        const topics = own.locator('.gs-paper').getByRole('listitem')
        await expect(topics).toHaveText([...ask.topics, w.talk[2]])
        for (const told of w.told) await expect(own.locator('.gs-paper')).toContainText(told)
        await expect(own).toContainText('It goes on the sheet once it has a title.')
        await expectNoSidewaysScroll(page, 'the sheet')
        await expectTargets(own)
        await shot(page, `${language}-${size.width}-the-sheet`)
        await clean(page, '.phone-instrument')
        const tick = own.locator('.phone-item').filter({ hasText: ask.topics[1] })
        await tick.scrollIntoViewIfNeeded()
        await tick.locator('.phone-item__main').tap()
        await expect(topics).toHaveText([ask.topics[0], w.talk[2]])
        await shot(page, `${language}-${size.width}-the-ticks`)
        expect(await moreRows(page)).toEqual(['Send a page…', 'Print', 'Download Word', 'Studio help'])
        await runMore(page, 'Print')
        const printed = (await (await page.waitForFunction(() => (window as unknown as { __paper?: string }).__paper)).jsonValue())!
        expect(printed).toContain(ask.topics[0])
        for (const hidden of [ask.topics[1], w.secret, w.who]) expect(printed).not.toContain(hidden)
        const download = page.waitForEvent('download')
        await runMore(page, 'Download Word')
        expect((await download).suggestedFilename()).toMatch(/\.docx$/)
        await runMore(page, 'Send a page…')
        await expect(page.getByRole('dialog', { name: 'Send a page' })).toBeVisible()
        await shot(page, `${language}-${size.width}-send-a-page`)
      })
    }
  })
