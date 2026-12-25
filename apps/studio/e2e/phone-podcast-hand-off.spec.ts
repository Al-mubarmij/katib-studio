/**
 * AN EPISODE HANDED OFF FROM A PHONE (P-3c, ADR 0238): the show's Hand off is of the episode that
 * is open, which its screen names; the show's own pages have none and say so; and those pages'
 * Properties have nothing about a recording. The desk's half is `podcastHandOff.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { openDocumentMore, writing } from './phoneDocument'
import { bar, topBarOf, expectInsideWindow, expectNoSidewaysScroll, PHONE_SIZES } from './phoneHelpers'
import { readFolder } from './podcastFolder'
import { LANGUAGES, SHOW, writeShow } from './podcastSeed'
import { RUN, runDocuments } from './runOfShowSeed'

const SHOTS = process.env.PODCAST_SHOTS
async function shot(page: Page, name: string): Promise<void> {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` })
}
const project = (page: Page) => page.locator('.phone-project-screen')
const item = (page: Page, text: string) => project(page).locator('.phone-item', { hasText: text }).first()
const handOff = (page: Page) => page.getByRole('button', { name: 'Hand off', exact: true })

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = SHOW[language]
      const r = RUN[language]
      test(`${language}: the open episode is handed off, and a page of the show is not`, async ({ page }) => {
        page.setDefaultTimeout(10_000)
        await writeShow(page, language, () => runDocuments(language))
        await page.getByText(w.show, { exact: true }).first().tap()

        // A page of the show: Properties without Takes, and no folder.
        await item(page, 'Ideas').tap()
        const line = writing(page).locator('.pc-section .pc-heading-text').first()
        await line.tap()
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
        await expect(page.locator('.phone-properties').getByText('Sources', { exact: true }).first()).toBeVisible()
        await expect(page.locator('.phone-properties').getByText(/^(Takes|Promises|Held beats)$/)).toHaveCount(0)
        await page.goBack()
        await page.goBack()
        await expect(handOff(page)).toHaveAttribute('aria-disabled', 'true')
        await topBarOf(page).getByRole('button', { name: 'More' }).tap()
        await expect(page.getByRole('menu').getByText('Open an episode to hand it off.')).toBeVisible()
        await shot(page, `${language}-${size.width}-no-folder`)
        await page.goBack()

        // The episode, and its folder.
        await item(page, r.episode).tap()
        await expect(writing(page).locator('.pc-heading-text').first()).toBeVisible()
        await page.goBack()
        await expect(handOff(page)).not.toHaveAttribute('aria-disabled', 'true')
        await handOff(page).tap()
        await expect(page.locator('.pb-phone')).toContainText(r.episode)
        await expect(page.locator('.pb-phone')).toContainText('1 document · 5 files')
        await expectNoSidewaysScroll(page, 'an episode’s hand off')
        await expectInsideWindow(page)
        await shot(page, `${language}-${size.width}-hand-off`)
        const [download] = await Promise.all([page.waitForEvent('download'), bar(page).getByRole('button', { name: 'Make the folder' }).tap()])
        const folder = await readFolder(download)
        expect(folder.name).toContain(`${w.show} · ${r.episode} — `)
        expect(folder.files.size).toBe(5)
        expect(folder.file(/teleprompter\.txt$/)).toContain(`[${r.cues[0]}]`)
        expect(folder.file(/run-of-show\.csv$/)).toContain(r.parts[1])
      })
    }
  })
