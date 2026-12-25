/**
 * A PODCAST OPENS AS ONE, ON A PHONE (P-1a, ADR 0238, drawing 12): the show's screen, a page of the
 * show's from its row, a list from its own, and a part's role in Properties. The desk's half is
 * `podcast.spec.ts`; the show is `podcastSeed.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore, tapWords, writing } from './phoneDocument'
import { expectInsideWindow, expectRows, PHONE_SIZES } from './phoneHelpers'
import { LANGUAGES, SHOW, writeShow } from './podcastSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const screen = (page: Page) => page.locator('.phone-project-screen')
const item = (page: Page, title: string) => screen(page).locator('.phone-item').filter({ has: page.locator('.phone-item__line1', { hasText: new RegExp(`^${title}$`) }) }).first()

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = SHOW[language]
      test(`${language}: the show's screen, its pages and its lists`, async ({ page }) => {
        await writeShow(page, language)
        await page.getByText(w.show, { exact: true }).first().tap()
        await expect(screen(page).locator('.phone-group__heading').first()).toHaveText('Episodes')
        // The next episodes come with the show's own part, a moment after its screen.
        await expect(item(page, w.interview)).toBeVisible()
        const lines = await screen(page).locator('.phone-item__line1').allTextContents()
        expect(lines.slice(0, 7)).toEqual([w.interview, w.solo, 'All episodes', 'Ideas', 'Guests', 'Questions', 'Episode template'])
        expect(lines.slice(-4)).toEqual(['Brief', 'Materials', 'Names and terms', 'Keywords'])
        // Ideas is the page this show was left on, and it has no Cuts, so it has no group of its own.
        await expect(screen(page).locator('.phone-group__heading')).toHaveText(['Episodes'])
        await expectRows(screen(page).locator('.phone-item'))
        await expectInsideWindow(page)
        await shot(page, `${language}-${size.width}-the-show`)

        // A list is a screen of its own, and Back leaves it.
        await item(page, 'Guests').tap()
        await expect(page.locator('.phone-project-list')).toContainText(w.guest)
        await page.goBack()
        await expect(page.locator('.phone-project-list')).toHaveCount(0)

        await item(page, 'Ideas').tap()
        await expect(page.getByRole('button', { name: `Back to “${w.show}”` })).toBeVisible()
        await expect(writing(page).locator('h2')).toHaveText([...w.ideas])
        await page.goBack()
        await item(page, w.interview).tap()
        await expect(writing(page).locator('h2')).toHaveText(w.parts.map((title, i) => (i === 1 || i === 2 ? `${w.topic}${title}` : title)))
        await tapWords(writing(page).locator('.pc-section').nth(1).locator('.pc-para').first())
        await page.waitForTimeout(250)
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
        await expect(page.locator('.phone-properties .phone-item', { hasText: 'Role' })).toContainText(w.topic)
        await shot(page, `${language}-${size.width}-a-topic`)
        const pinned = page.locator('.phone-properties .phone-item', { hasText: 'The show' })
        await pinned.scrollIntoViewIfNeeded()
        await expect(pinned.locator('.phone-item__line2')).toHaveText(w.promise)
        await expect(page.locator('.phone-properties').getByText('Promise', { exact: true })).toHaveCount(0)
      })
    }
  })
