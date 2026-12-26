/**
 * A MONTH OF POSTS, at the desk (ADR 0258): a campaign's posts on their days, moved by dragging and by
 * the keyboard, one with no day dragged up from the foot, notes on days, and a post started on a day
 * and from a pillar. The phone's checks are `phone-calendar.spec.ts`, the tablet's
 * `tablet-calendar.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { CAFE, LANGUAGES, postsOf, storedPost, writeCafe, type CalendarLanguage } from './calendarSeed'

const day = (page: Page, date: string) => page.locator(`.cal-grid [data-day="2027-${date}"]`)
const card = (page: Page, title: string) => page.locator('.cal-stage .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: new RegExp(`^${title}$`) }) })
const inspector = (page: Page) => page.getByRole('region', { name: 'Post', exact: true })
const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()

const shot = async (page: Page, name: string) => {
  const folder = process.env.CALENDAR_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}

async function openCalendar(page: Page, language: CalendarLanguage, more = 0) {
  page.setDefaultTimeout(15_000)
  await writeCafe(page, language, { more })
  await page.locator('.project-card', { hasText: CAFE[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await treeRow(page, 'Calendar').click()
  await expect(page.locator('.cal-card').first()).toBeVisible()
}

/** Carries a card with the mouse, a little at a time, as a hand does. */
async function carry(page: Page, from: Locator, to: Locator, before?: () => Promise<void>) {
  const a = (await from.boundingBox())!
  const b = (await to.boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(a.x + a.width / 2 + 8, a.y + a.height / 2 + 8, { steps: 3 })
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 })
  await before?.()
  await page.mouse.up()
}

const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).include('.cal-stage').include('.ed-insp-card').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

for (const language of LANGUAGES) {
  const w = CAFE[language]
  const posts = postsOf(language)
  const titled = (at: number) => posts[at]!.title

  test(`${language}: the month, and a post moved by dragging, to the foot and back`, async ({ page }) => {
    await openCalendar(page, language)
    await expect(page.locator('.cal-month')).toContainText(language === 'ar' ? 'مارس ٢٠٢٧' : 'March 2027')
    await expect(page.locator('.tv-counts')).toHaveText('17 posts · 1 in review · 5 approved')
    await expect(treeRow(page, 'Calendar')).toContainText('17')
    await expect(treeRow(page, 'Documents')).toContainText('2')
    await expect(day(page, '03-14')).toContainText(w.notes['2027-03-14'])
    await expect(day(page, '03-14').locator('.cal-card')).toHaveCount(1)
    await expect(day(page, '03-14').getByRole('button', { name: '3 more' })).toBeVisible()
    // The week runs the way the language does.
    const [first, second] = [(await day(page, '03-01').boundingBox())!, (await day(page, '03-02').boundingBox())!]
    expect(first.x < second.x).toBe(language === 'en')
    await card(page, titled(3)).click()
    await expect(inspector(page)).toBeVisible()
    await shot(page, `${language}-month`)
    expect(await violations(page)).toEqual([])

    await carry(page, card(page, titled(3)), day(page, '03-18'), () => shot(page, `${language}-carried`))
    await expect(day(page, '03-18')).toContainText(titled(3))
    await expect(page.locator('.cal-carried')).toHaveCount(0)
    await expect.poll(async () => (await storedPost(page, 'post-3')).day).toBe('2027-03-18')
    expect((await storedPost(page, 'post-3')).sections).toMatchObject([{ body: w.words }])

    // To the foot, and from there to another day.
    const foot = page.locator('.cal-tray')
    await carry(page, card(page, titled(3)), foot)
    await expect.poll(async () => 'day' in (await storedPost(page, 'post-3'))).toBe(false)
    await expect(foot).toContainText('No day yet3')
    await foot.getByRole('button', { name: /No day yet/ }).click({ position: { x: 50, y: 18 } })
    await carry(page, foot.locator('.cal-card', { hasText: titled(3) }), day(page, '03-25'))
    await expect(day(page, '03-25')).toContainText(titled(3))
    // Undo beside the words that say where it went.
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect(foot).toContainText(titled(3))
    await shot(page, `${language}-foot`)
  })

  test(`${language}: a post chosen, moved and opened from the keyboard`, async ({ page }) => {
    await openCalendar(page, language)
    const [forward, back] = language === 'ar' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft']
    await page.locator('.cal-grid [tabindex="0"]').focus()
    await expect(day(page, '03-01')).toBeFocused()
    await page.keyboard.press(forward)
    await expect(day(page, '03-02')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(card(page, titled(1))).toBeFocused()
    await expect(inspector(page).getByRole('textbox', { name: 'Title' })).toHaveValue(titled(1))
    await page.keyboard.press(`Alt+${forward}`)
    await expect(day(page, '03-03').locator('.cal-card')).toHaveCount(2)
    await expect(card(page, titled(1))).toBeFocused()
    await expect(page.locator('p[aria-live="polite"]').filter({ hasText: titled(1) })).toHaveCount(1)
    await page.keyboard.press('Alt+ArrowDown')
    await expect(day(page, '03-10')).toContainText(titled(1))
    await expect.poll(async () => (await storedPost(page, 'post-1')).day).toBe('2027-03-10')
    // Undo on the keyboard takes that move back, one day at a time as it was made.
    await page.keyboard.press('ControlOrMeta+z')
    await expect(day(page, '03-03')).toContainText(titled(1))
    await day(page, '03-03').focus()
    await page.keyboard.press(back)
    await page.keyboard.press('PageDown')
    await expect(page.locator('.cal-month')).toContainText(language === 'ar' ? 'أبريل' : 'April')
    await page.keyboard.press('PageUp')
    await page.keyboard.press('ArrowDown')
    await expect(card(page, titled(0))).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    // And with the mouse: one press selects, a second opens.
    await treeRow(page, 'Calendar').click()
    await card(page, titled(3)).dblclick()
    await expect(page.locator('.ProseMirror').first()).toContainText(w.words)
  })

  test(`${language}: a post started on a day, with a note on the day`, async ({ page }) => {
    await openCalendar(page, language)
    await day(page, '03-17').hover()
    await day(page, '03-17').locator('.cal-add').click()
    await expect(page.getByRole('menu').getByRole('menuitem')).toHaveCount(10)
    await shot(page, `${language}-new-post`)
    await page.getByRole('menuitem', { name: 'Add note' }).click()
    await page.keyboard.type('Ramadan 9', { delay: 10 })
    await page.keyboard.press('Enter')
    await expect(day(page, '03-17')).toContainText('Ramadan 9')
    await day(page, '03-17').locator('.cal-add').click()
    await page.getByRole('menuitem', { name: 'Instagram · Post' }).click()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    await expect(page.locator('.pc-heading').first()).toContainText(w.caption)
    await page.waitForTimeout(150)
    await page.keyboard.type('Bread', { delay: 15 })
    await expect(page.locator('.ProseMirror .pc-para').first()).toContainText('Bread')
    await shot(page, `${language}-a-post`)
    await treeRow(page, 'Calendar').click()
    await expect(day(page, '03-17').locator('.cal-card')).toContainText('Untitled')
    await expect(day(page, '03-17').locator('.cal-card')).toContainText('Unsaved')
  })

  test(`${language}: a post started from a pillar of the Message is empty and carries it`, async ({ page }) => {
    await openCalendar(page, language)
    await treeRow(page, w.message).click()
    await page.locator('.ProseMirror .pc-heading-text', { hasText: w.ideas[0] }).click()
    await page.getByRole('button', { name: 'Start post' }).click()
    await page.getByRole('menuitem', { name: 'X · Post' }).click()
    await expect(page.locator('.pc-heading').first()).not.toContainText(w.ideas[0])
    await expect(page.locator('.ProseMirror')).not.toContainText(w.words)
    await treeRow(page, 'Calendar').click()
    await page.getByLabel('Idea').selectOption(w.ideas[0])
    await page.getByRole('button', { name: /^No day yet/ }).click()
    await expect(page.locator('.cal-tray')).toContainText('Untitled')
  })

  test(`${language}: sixty posts in a month, one row of the tree, in the light`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('katib.preferences', JSON.stringify({ theme: 'paper' })))
    await openCalendar(page, language, 43)
    await expect(page.locator('.tv-counts')).toContainText('60 posts')
    await expect(page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: /^(Post|منشور) / }) })).toHaveCount(0)
    expect(await page.locator('.cal-view').evaluate((view) => view.scrollWidth - view.clientWidth)).toBe(0)
    await day(page, '03-14').getByRole('button', { name: /more$/ }).click()
    await expect(day(page, '03-14').locator('.cal-card')).toHaveCount(6)
    await shot(page, `${language}-sixty`)
    expect(await violations(page)).toEqual([])
  })
}
