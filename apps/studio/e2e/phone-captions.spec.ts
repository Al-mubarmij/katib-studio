/**
 * CAPTIONS, ON A PHONE (ADR 0258): the page is the caption, Preview is the feed over the whole screen,
 * and Properties has the counts and Copy caption as its own rows. The desk's half is `captions.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { CAFE, LANGUAGES } from './calendarSeed'
import { CAPTIONS, copied, holdClipboard, pasted, sidesOf, writeCaptions } from './captionSeed'
import { openDocumentMore } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, expectRows, openProjectByTouch, openProjectRow, PHONE_SIZES, toProjectScreen } from './phoneHelpers'

const shot = async (page: Page, name: string) => {
  const folder = process.env.CAPTION_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}

async function openPost(page: Page, day: string, title: string) {
  await toProjectScreen(page)
  await openProjectRow(page, 'Calendar')
  await page.locator(`.cal-dot-day[data-day="2027-03-${day}"]`).tap()
  await page.locator('.cal-phone [data-post]').filter({ has: page.getByText(title, { exact: true }) }).first().tap()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

const more = async (page: Page, row: string) => {
  const menu = await openDocumentMore(page)
  const own = menu.getByRole('menuitemcheckbox', { name: row, exact: true }).or(menu.getByRole('menuitem', { name: row, exact: true }))
  if ((await own.count()) === 0) await menu.getByRole('menuitem', { name: 'View options', exact: true }).tap()
  await page.getByRole('menuitemcheckbox', { name: row, exact: true }).or(page.getByRole('menuitem', { name: row, exact: true })).first().tap()
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = CAPTIONS[language]
      test(`${language}: the feed over the screen, opened, and the caption copied from Properties`, async ({ page }) => {
        await holdClipboard(page)
        await writeCaptions(page, language)
        await openProjectByTouch(page, CAFE[language].project)
        await openPost(page, '08', w.instagram.title)
        await expect(page.locator('.feed')).toHaveCount(0)

        await more(page, 'Preview')
        const full = page.getByRole('dialog').filter({ has: page.locator('.feed') })
        await expect(full.locator('.phone-bar__title-line').first()).toHaveText('Instagram feed')
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'the feed')
        await shot(page, `${language}-${size.width}-feed`)
        const open = full.getByRole('button', { name: 'more', exact: true })
        expect((await open.boundingBox())!.height).toBeGreaterThanOrEqual(44)
        await open.tap()
        expect(await sidesOf(full.locator('.feed-words'))).toEqual(w.instagram.sides)
        await expectNoSidewaysScroll(page, 'the feed, opened')
        await shot(page, `${language}-${size.width}-feed-open`)
        await full.getByRole('button', { name: 'Done' }).tap()
        await expect(full).toBeHidden()

        await more(page, 'Properties')
        const facts = page.getByRole('dialog')
        const group = facts.locator('section, div').filter({ has: page.getByRole('heading', { name: 'Counts' }) }).last()
        await group.scrollIntoViewIfNeeded()
        for (const [label, said] of w.instagram.counts) await expect(group.locator('.phone-item').filter({ hasText: label }).first()).toContainText(said)
        await expectRows(group.locator('.phone-item'))
        await group.getByRole('button', { name: 'Copy caption' }).scrollIntoViewIfNeeded()
        await shot(page, `${language}-${size.width}-counts`)
        await group.getByRole('button', { name: 'Copy caption' }).tap()
        await expect.poll(() => copied(page)).toBe(pasted(w.instagram))
        await expect(page.getByText('Caption copied.')).toBeVisible()
      })

      test(`${language}: a thread's room and Copy, a post at a time`, async ({ page }) => {
        await holdClipboard(page)
        await writeCaptions(page, language)
        await openProjectByTouch(page, CAFE[language].project)
        await openPost(page, '11', w.threadTitle)
        await more(page, 'Preview')
        await expect(page.locator('.feed-room')).toHaveText([...w.room])
        await shot(page, `${language}-${size.width}-thread`)
        await page.getByRole('dialog').getByRole('button', { name: 'Done' }).tap()
        await page.locator('.ProseMirror [data-section-id]').nth(2).locator('p').last().tap()
        await more(page, 'Properties')
        const copy = page.getByRole('dialog').getByRole('button', { name: 'Copy post' })
        await copy.scrollIntoViewIfNeeded()
        await expect(page.getByRole('dialog')).toContainText(w.room[2])
        await shot(page, `${language}-${size.width}-thread-properties`)
        await copy.tap()
        await expect.poll(() => copied(page)).toBe(w.thread[2])
      })
    }
  })
