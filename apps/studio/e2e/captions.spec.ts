/**
 * CAPTIONS, at the desk (ADR 0258): a post open on its caption with the feed beside it, folded and
 * opened, its counts in the platform's own unit, and the caption copied in one piece. The phone's
 * checks are `phone-captions.spec.ts`, the tablet's `tablet-captions.spec.ts`, and other people's
 * `captionsShared.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { CAFE, LANGUAGES, toCalendar, type CalendarLanguage } from './calendarSeed'
import { CAPTIONS, copied, holdClipboard, pasted, sidesOf, writeCaptions } from './captionSeed'
import { reloadInLibrary } from './library'

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
const feed = (page: Page, name: string) => page.getByRole('complementary', { name, exact: true })
const counts = (page: Page) => page.getByRole('region', { name: 'Counts', exact: true })
/** A film's card goes by its kind, and any other post's is Counts. */
const count = (page: Page, label: string, card = 'Counts') => page.getByRole('region', { name: card, exact: true }).locator('.ed-insp-row').filter({ has: page.getByText(label, { exact: true }) }).locator('.ed-insp-val')
const preview = (page: Page) => page.getByRole('button', { name: 'Preview', exact: true })

/** Safari's Tab passes buttons by unless Option is held with it. */
const tabKey = (page: Page) => (page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab')

const shot = async (page: Page, name: string) => {
  const folder = process.env.CAPTION_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}

async function openPost(page: Page, title: string) {
  await toCalendar(page)
  const card = page.locator('.cal-stage .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: new RegExp(`^${title}$`) }) })
  await card.dblclick()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

async function openProject(page: Page, language: CalendarLanguage) {
  await page.locator('.project-card', { hasText: CAFE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

async function open(page: Page, language: CalendarLanguage, title: string) {
  page.setDefaultTimeout(15_000)
  await holdClipboard(page)
  await writeCaptions(page, language)
  await openProject(page, language)
  await openPost(page, title)
}

const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).include('.feed').include('.ed-insp-card').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const words = (page: Page) => page.locator('.feed-words')
/** The words of the post, held in the page itself, from the first of its parts. */
const part = (page: Page, at: number) => page.locator('.ProseMirror [data-section-id]').nth(at)

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

for (const language of LANGUAGES) {
  const w = CAPTIONS[language]

  test(`${language}: an Instagram post, its caption folded, opened, counted and copied`, async ({ page }) => {
    await open(page, language, w.instagram.title)
    await expect(feed(page, 'Instagram feed')).toBeVisible()
    // The Navigator gives its room to the feed (drawing 02).
    if (await treeRow(page, 'Calendar').isVisible()) await page.getByRole('button', { name: 'Navigator', exact: true }).click()
    await shot(page, `${language}-instagram`)

    // Two lines, and what the browser hides under them.
    const lines = () => words(page).evaluate((p) => Math.round(p.clientHeight / parseFloat(getComputedStyle(p).lineHeight)))
    expect(await lines()).toBe(2)
    // `more` begins where the caption does, on its own side.
    const [caption, more] = [(await words(page).boundingBox())!, (await page.getByRole('button', { name: 'more', exact: true }).boundingBox())!]
    expect(Math.abs(language === 'ar' ? caption.x + caption.width - more.x - more.width : more.x - caption.x)).toBeLessThan(2)
    await page.getByRole('button', { name: 'more', exact: true }).click()
    expect(await lines()).toBeGreaterThan(5)
    expect(await words(page).evaluate((p) => p.scrollHeight - p.clientHeight)).toBeLessThanOrEqual(1)
    expect(await sidesOf(words(page))).toEqual(w.instagram.sides)
    await shot(page, `${language}-instagram-open`)
    await page.getByRole('button', { name: 'less', exact: true }).click()
    expect(await lines()).toBe(2)
    await expect(page.locator('.feed-plate__words')).toHaveText(w.onPicture)
    await expect(page.locator('.feed-plate__shows')).toHaveText(w.picture)

    // The counts, and the same number by a hand count of what is pasted.
    const text = pasted(w.instagram)
    for (const [label, said] of w.instagram.counts) await expect(count(page, label)).toHaveText(said)
    expect(w.instagram.counts[0][1]).toBe(`${[...new Intl.Segmenter(language, { granularity: 'grapheme' }).segment(text)].length} of 2,200 characters`)

    await counts(page).getByRole('button', { name: 'Copy caption' }).click()
    await expect(page.getByText('Caption copied.')).toBeVisible()
    expect(await copied(page)).toBe(text)

    // Refused, it says so, and what was copied before stays.
    await page.evaluate(() => void ((window as unknown as { heldClipboard: { refused: boolean } }).heldClipboard.refused = true))
    await counts(page).getByRole('button', { name: 'Copy caption' }).click()
    await expect(page.getByText('The caption could not be copied.')).toBeVisible()
    expect(await copied(page)).toBe(text)
  })

  test(`${language}: a post opens with the caret in its caption, and the feed follows the typing`, async ({ page }) => {
    await open(page, language, w.spotlight.title)
    await expect(feed(page, 'Snapchat Spotlight')).toBeVisible()
    await expect(count(page, 'Caption', 'Spotlight')).toHaveText(w.spotlight.counts)
    await openPost(page, w.x.title)
    await expect(feed(page, 'X post')).toBeVisible()
    await expect(page.locator('.ProseMirror').first()).toBeFocused()
    await page.keyboard.type(' 9')
    const typed = `${pasted(w.x)} ${language === 'ar' ? '٩' : '9'}`
    await expect(words(page)).toHaveText(typed, { useInnerText: true })
    // One more for the space and one for the digit, over X's own count.
    await expect(count(page, 'Words')).toHaveText(w.x.count.replace(/^\d+/, (n) => String(Number(n) + 2)))
    await expect(page.locator('.feed-plate')).toHaveCount(0)
    await counts(page).getByRole('button', { name: 'Copy post' }).click()
    await expect(page.getByText('Post copied.')).toBeVisible()
    expect(await copied(page)).toBe(typed)
    // Over the limit, in the words every count over is said in.
    await part(page, 0).locator('p').last().click()
    await page.keyboard.insertText(' x'.repeat(150))
    await expect(count(page, 'Words')).toHaveText(/^\d+ characters too many of 280\.$/)
  })

  test(`${language}: a thread, the room in each of its posts and a Copy for each`, async ({ page }) => {
    await open(page, language, w.threadTitle)
    await expect(feed(page, 'X thread')).toBeVisible()
    await expect(page.locator('.feed-room')).toHaveText([...w.room])
    await expect(counts(page)).toHaveCount(0)
    await shot(page, `${language}-thread`)
    for (const at of [0, 1, 2]) {
      await part(page, at).locator('p').last().click()
      const card = page.locator('.ed-insp-card').first()
      await expect(card.locator('.ed-insp-row').filter({ hasText: 'Length' })).toContainText(w.room[at]!)
      await card.getByRole('button', { name: 'Copy post' }).click()
      await expect.poll(() => copied(page)).toBe((language === 'ar' && at === 1 ? '\u200F' : language === 'en' && at === 1 ? '\u200E' : '') + w.thread[at]!)
    }
  })

  test(`${language}: a TikTok caption, and Stories, whose frame has no caption`, async ({ page }) => {
    await open(page, language, w.tiktok.title)
    await expect(feed(page, 'TikTok feed')).toBeVisible()
    await expect(count(page, 'Caption', 'Video')).toHaveText(w.tiktok.counts)
    await expect(page.getByRole('button', { name: 'more', exact: true })).toBeVisible()
    await shot(page, `${language}-tiktok`)
    await openPost(page, language === 'ar' ? 'تعرّفوا على سارة' : 'Meet Sara')
    await expect(feed(page, 'Instagram story')).toBeVisible()
    await expect(words(page)).toHaveCount(0)
    await expect(preview(page)).toHaveAttribute('aria-pressed', 'true')
  })

  test(`${language}: closed it stays closed, and Preview, View and Default layout bring it back`, async ({ page }) => {
    await open(page, language, w.instagram.title)
    await expect(preview(page)).toHaveAttribute('aria-pressed', 'true')
    await feed(page, 'Instagram feed').getByRole('button', { name: 'Close preview' }).click()
    await expect(page.locator('.feed')).toHaveCount(0)
    await expect(preview(page)).toHaveAttribute('aria-pressed', 'false')
    await openPost(page, w.x.title)
    await expect(count(page, 'Words')).toHaveText(w.x.count)
    await expect(page.locator('.feed')).toHaveCount(0)
    await reloadInLibrary(page)
    await openProject(page, language)
    await openPost(page, w.x.title)
    await expect(count(page, 'Words')).toHaveText(w.x.count)
    await expect(page.locator('.feed')).toHaveCount(0)
    await preview(page).click()
    await expect(feed(page, 'X post')).toBeVisible()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await preview(page).click()
    await expect(page.locator('.feed')).toHaveCount(0)
    await page.getByRole('menuitem', { name: 'View' }).click()
    await page.getByRole('menuitem', { name: 'Default layout' }).or(page.getByRole('menuitemcheckbox', { name: 'Default layout' })).click()
    await expect(feed(page, 'X post')).toBeVisible()
  })

  for (const theme of ['paper', 'ink'] as const)
    test(`${language}: by keyboard alone, with nothing for axe, in ${theme}`, async ({ page }) => {
      await page.addInitScript((chosen) => localStorage.setItem('katib.preferences', JSON.stringify({ theme: chosen })), theme)
      await open(page, language, w.instagram.title)
      await expect(count(page, 'Caption')).toBeVisible()
      expect(await violations(page)).toEqual([])
      await shot(page, `${language}-${theme}`)
      const reach = async (name: string) => {
        for (let press = 0; press < 80; press += 1) {
          if (await page.evaluate((wanted) => document.activeElement?.textContent === wanted, name)) return
          await page.keyboard.press(tabKey(page))
        }
        throw new Error(`Tab never reached ${name}`)
      }
      // The writing takes Tab only in a list, so the keyboard leaves it as every page does.
      await reach('more')
      await page.keyboard.press('Enter')
      await expect(page.getByRole('button', { name: 'less', exact: true })).toBeFocused()
      expect(await violations(page)).toEqual([])
      await reach('Copy caption')
      await page.keyboard.press('Space')
      await expect(page.getByText('Caption copied.')).toBeVisible()
      expect(await copied(page)).toBe(pasted(w.instagram))
    })

  test(`${language}: the picture's parts are added from the page, and Hand off names the one with no alt text`, async ({ page }) => {
    await open(page, language, language === 'ar' ? 'اللوحة عند الباب' : 'The poster by the door')
    await expect(count(page, 'Caption')).toBeVisible()
    await expect(count(page, 'Alt text')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'more', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Hand off', exact: true }).click()
    await expect(page.locator('.pb-preflight')).toContainText(/alt text|النص البديل/i)
    await shot(page, `${language}-hand-off`)
  })
}
