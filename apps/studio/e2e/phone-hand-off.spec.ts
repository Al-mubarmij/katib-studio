/**
 * HAND OFF ON A PHONE, MEASURED ON SCREEN (ADR 0247 P3D; the phone design's §7.12; ADR 0246,
 * the checks first). The tutorial project's own job, at both phone windows, in the iPhone and
 * Pixel profiles: the two choice rows (delivery language, package for), only a finding that
 * would stop the folder, one card per folder with each item ticked or dimmed by what is
 * actually written, the footer's own facts, and a real run of "Make the folder" against the
 * same packet engine the desk uses. Chrome mirroring and a writer's own Arabic are checked
 * directly (`phone-frames.spec.ts`'s own way), since the tutorial's own script is English.
 * At 390×844 each screen is also kept as a picture beside its mock (`e2e-shots/p3d`, not
 * committed).
 *
 * Records: `reference/patterns/the-instruments-on-a-phone.md`, `rows-and-lists-on-a-phone.md`,
 * `controls-on-a-phone.md`, `the-overflow-menu.md`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { CAMPAIGN, writeCampaign } from './openPagesSeed'
import { PHONE_SIZES, bar, boxOf, expectBar, expectNoSidewaysScroll, openProjectByTouch, openTutorial, runPaletteCommand } from './phoneHelpers'

const group = (page: Page, heading: string) => page.locator('.phone-group').filter({ has: page.locator('.phone-group__heading', { hasText: heading }) }).first()

/**
 * Hand off through the Command palette (⌘K/Ctrl+K), which the app shell claims
 * "unconditionally, so it opens the palette from anywhere" (`AppShell.tsx`) — a real,
 * shipped, width-independent path to `file.publish`, the same command id the project
 * bar's trailing control on the desk runs. The phone's own project screen grows a
 * dedicated trailing "Hand off" act (the phone design's Part 5, wave 1B), a separate
 * unit's own files; the palette reaches the same screen without touching them.
 */
async function openHandOff(page: Page): Promise<void> {
  await openTutorial(page)
  await runPaletteCommand(page, 'Hand off')
  await expect(bar(page).getByRole('heading', { level: 1, name: 'Hand off' })).toBeVisible()
}

for (const size of PHONE_SIZES) {
  test.describe(`hand off at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('the overview: the two choice rows, one card per folder ticked by what is written, the footer facts (§7.12)', async ({ page }) => {
      await openHandOff(page)
      const top = await expectBar(page, 'Hand off', size)
      const make = top.getByRole('button', { name: /^Make the folder|^Making it…/ })
      await expect(make).toBeVisible()

      await expect(page.getByText('Delivery language')).toBeVisible()
      await expect(page.getByText('Package for')).toBeVisible()

      const scriptFolder = group(page, 'The script')
      await expect(scriptFolder.getByText('Script', { exact: true })).toBeVisible()
      await expect(scriptFolder.locator('.phone-item__check').first()).not.toHaveClass(/is-off/)

      const packagingFolder = group(page, 'The packaging')
      await expect(packagingFolder.getByText('Packaging text')).toBeVisible()
      await expect(packagingFolder.getByText('Teaser post')).toBeVisible()

      const workingNotes = group(page, 'The writer’s own material')
      await expect(workingNotes.getByText('Brief')).toBeVisible()
      await expect(workingNotes.getByText('Research')).toBeVisible()
      await expect(workingNotes.getByText('Comments')).toBeVisible()
      // The writer's own material is off by default — the one promise this view keeps
      // (ADR 0218).
      const briefRow = workingNotes.locator('.phone-item').filter({ hasText: 'Brief' }).first()
      await expect(briefRow.locator('.phone-item__check')).toHaveClass(/is-off/)

      await expect(page.getByText(/\d+ documents? · \d+ files? · about /)).toBeVisible()
      await expectNoSidewaysScroll(page, 'the Hand off overview')
    })

    test('Package for pushes an option list; choosing the Editor pack re-ticks the boxes it names (§7.12)', async ({ page }) => {
      await openHandOff(page)
      await page.getByText('Package for').tap()
      await expectBar(page, 'Package for', size)
      await expect(page.getByRole('radio', { name: 'Editor pack' })).toBeVisible()
      await expect(page.getByRole('radio', { name: 'Translator pack' })).toBeVisible()
      await expect(page.getByRole('radio', { name: 'Captioner pack' })).toBeVisible()
      await page.locator('.phone-option').filter({ has: page.getByRole('radio', { name: 'Editor pack' }) }).tap()
      await expectBar(page, 'Hand off', size)
      await expect(page.getByText('Editor pack')).toBeVisible()

      const scriptFolder = group(page, 'The script')
      // "Script with its sources" is not in the Editor pack.
      const sourcesRow = scriptFolder.locator('.phone-item').filter({ hasText: 'Script with its sources' }).first()
      await expect(sourcesRow.locator('.phone-item__check')).toHaveClass(/is-off/)
      await expectNoSidewaysScroll(page, 'the Package for screen')
    })

    test('Delivery language pushes an option list of the shipped languages (§7.12)', async ({ page }) => {
      await openHandOff(page)
      const row = page.locator('.phone-item').filter({ hasText: 'Delivery language' }).first()
      await row.locator('.phone-item__main').tap()
      await expectBar(page, 'Delivery language', size)
      await expect(page.getByRole('radio', { name: 'English' })).toBeVisible()
      await expectNoSidewaysScroll(page, 'the Delivery language screen')
    })

    test('a tap ticks and unticks a written item, moving the footer facts (§7.12)', async ({ page }) => {
      await openHandOff(page)
      const before = await page.getByText(/\d+ documents? · \d+ files? · about /).innerText()
      const scriptRow = group(page, 'The script').locator('.phone-item').filter({ hasText: 'Script', hasNotText: 'sources' }).first()
      await scriptRow.locator('.phone-item__main').tap()
      await expect(scriptRow.locator('.phone-item__check')).toHaveClass(/is-off/)
      const after = await page.getByText(/\d+ documents? · \d+ files? · about /).innerText()
      expect(after).not.toBe(before)
    })

    test('a real run: "Make the folder" writes and offers the archive, the bar says so while it works (§7.12)', async ({ page }) => {
      await openHandOff(page)
      const top = bar(page)
      const make = top.getByRole('button', { name: 'Make the folder' })
      await expect(make).not.toHaveAttribute('aria-disabled', 'true')
      const [download] = await Promise.all([page.waitForEvent('download'), make.tap()])
      expect(download.suggestedFilename()).toMatch(/\.zip$/)
      // `handoffMessage` — the same sentence the desk's own outcome prints.
      await expect(page.locator('.pb-phone__outcome')).toContainText("Your browser has it")
      await expectNoSidewaysScroll(page, 'Hand off once the folder is made')
    })

    test('mirrored as a right-to-left interface would lay it out, the overview holds what it shows (chrome mirroring, phone-frames.spec.ts\'s own way)', async ({ page }) => {
      await openHandOff(page)
      for (const direction of ['ltr', 'rtl'] as const) {
        await page.evaluate((dir) => {
          document.documentElement.dir = dir
        }, direction)
        await expectNoSidewaysScroll(page, `the Hand off overview, ${direction}`)
        const { x } = await boxOf(bar(page))
        expect(Math.abs(x)).toBeLessThanOrEqual(1)
      }
      await page.evaluate(() => {
        document.documentElement.dir = 'ltr'
      })
    })
  })
}

test('words left in square brackets are named before the folder is made, in the studio’s words for an Arabic folder too', async ({ page }) => {
  const { project, message } = CAMPAIGN.ar
  await writeCampaign(page, 'ar', { proposition: 'صندوق كل شهر بـ [السعر] ريال.' })
  await openProjectByTouch(page, project)
  await runPaletteCommand(page, 'Hand off')
  const report = group(page, 'Before you hand off')
  await expect(report).toContainText(`${message} — “عرض البيع” still has “[السعر]” in it.`)
  // It names them and stops nothing.
  await expect(report).not.toContainText('would stop the folder')
  await expect(bar(page).getByRole('button', { name: /^Make the folder/ })).toBeEnabled()
  await expectNoSidewaysScroll(page, 'the report')
})

/** Each screen at 390×844, beside its mock (not committed). */
test.describe('pictures at 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  const dir = 'e2e-shots/p3d'

  test('every screen', async ({ page }, info) => {
    mkdirSync(dir, { recursive: true })
    const shot = (name: string) => page.screenshot({ path: `${dir}/${name}-${info.project.name}.png`, fullPage: false })
    await openHandOff(page)
    await shot('58-handoff')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await shot('58b-handoff-foot')
  })
})
