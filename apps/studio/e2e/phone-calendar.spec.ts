/**
 * A MONTH OF POSTS, ON A PHONE (ADR 0258, drawing 06): the month's days with a dot for each post and
 * their list under them, a post carried to another day by a held finger and by Move to…, and one
 * started on the day tapped. The desk's half is `calendar.spec.ts`.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { CAFE, LANGUAGES, postsOf, storedPost, writeCafe, type CalendarLanguage } from './calendarSeed'
import { openDocumentMore } from './phoneDocument'
import { expectInsideWindow, expectNoSidewaysScroll, expectRows, expectTargets, longPress, openProjectByTouch, openProjectRow, PHONE_SIZES, toProjectScreen } from './phoneHelpers'

const shot = async (page: Page, name: string) => {
  const folder = process.env.CALENDAR_SHOTS
  if (!folder) return
  mkdirSync(folder, { recursive: true })
  await page.waitForTimeout(350)
  await page.screenshot({ path: `${folder}/${test.info().project.name}-${name}.png` })
}
const dot = (page: Page, date: string) => page.locator(`.cal-dot-day[data-day="2027-${date}"]`)
const row = (page: Page, title: string) => page.locator('.cal-phone [data-post]').filter({ has: page.getByText(title, { exact: true }) })
const act = (page: Page, name: string) => page.getByRole('menuitem', { name }).or(page.getByRole('menuitemradio', { name })).or(page.getByRole('menuitemcheckbox', { name })).first().tap()

async function openCalendar(page: Page, language: CalendarLanguage) {
  await writeCafe(page, language)
  await openProjectByTouch(page, CAFE[language].project)
  await toProjectScreen(page)
  await openProjectRow(page, 'Calendar')
  await expect(page.locator('.cal-dot-day').first()).toBeVisible()
}

/** A finger held on a post, then carried to a day and let go, as the events a touch screen sends. */
async function carryByFinger(page: Page, from: Locator, to: Locator, before?: () => Promise<void>) {
  const a = (await from.boundingBox())!
  const b = (await to.boundingBox())!
  const start = { x: a.x + a.width / 2, y: a.y + a.height / 2 }
  const end = { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  const send = (type: string, at: { x: number; y: number }) =>
    page.evaluate(
      ([kind, x, y]) => {
        const on = kind === 'pointerdown' ? document.elementFromPoint(x, y)! : window
        on.dispatchEvent(new PointerEvent(kind, { bubbles: true, cancelable: true, composed: true, isPrimary: true, pointerId: 7, pointerType: 'touch', button: kind === 'pointermove' ? -1 : 0, clientX: x, clientY: y }))
      },
      [type, at.x, at.y] as const,
    )
  await send('pointerdown', start)
  await page.waitForTimeout(700)
  for (let step = 1; step <= 6; step += 1) await send('pointermove', { x: start.x + ((end.x - start.x) * step) / 6, y: start.y + ((end.y - start.y) * step) / 6 })
  await before?.()
  await send('pointerup', end)
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = CAFE[language]
      const posts = postsOf(language)
      const titled = (at: number) => posts[at]!.title

      test(`${language}: the month and its posts, one moved by a finger and one by Move to…`, async ({ page }) => {
        await openCalendar(page, language)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(language === 'ar' ? 'مارس ٢٠٢٧' : 'March 2027')
        await expect(dot(page, '03-14').locator('.cal-dot-day__dots span')).toHaveCount(3)
        await expect(dot(page, '03-16').locator('.cal-dot-day__dots span')).toHaveCount(0)
        expect((await dot(page, '03-01').boundingBox())!.x < (await dot(page, '03-02').boundingBox())!.x).toBe(language === 'en')
        await dot(page, '03-14').tap()
        const first = page.locator('.cal-phone section').first()
        await expect(first).toContainText(w.notes['2027-03-14'])
        await expect(first.locator('[data-post]')).toHaveCount(4)
        await expectRows(page.locator('.cal-phone .phone-item'))
        await expectTargets(page.locator('.cal-dots'))
        await expectTargets(page.locator('.tv-phone__pickers'))
        await expectInsideWindow(page)
        await expectNoSidewaysScroll(page, 'Calendar')
        await shot(page, `${language}-${size.width}-month`)

        await carryByFinger(page, row(page, titled(9)), dot(page, '03-16'), () => shot(page, `${language}-${size.width}-carried`))
        await expect(dot(page, '03-16').locator('.cal-dot-day__dots span')).toHaveCount(1)
        await expect.poll(async () => (await storedPost(page, 'post-9')).day).toBe('2027-03-16')
        await expect(page.locator('.cal-carried')).toHaveCount(0)

        // Held and let go where it was: its menu, with the date picker and the stage.
        await longPress(page, row(page, titled(8)))
        await shot(page, `${language}-${size.width}-menu`)
        await act(page, 'Move to…')
        const picker = page.getByLabel(`Day of “${titled(8)}”`)
        await picker.fill('2027-03-19')
        await expect(dot(page, '03-19').locator('.cal-dot-day__dots span')).toHaveCount(1)
        await expect.poll(async () => (await storedPost(page, 'post-8')).day).toBe('2027-03-19')
        await picker.press('Escape')
        await longPress(page, row(page, titled(10)))
        await act(page, 'Stage')
        await act(page, 'In review')
        await expect(row(page, titled(10))).toContainText('In review')
      })

      test(`${language}: a post started on the day tapped, and its facts in Properties`, async ({ page }) => {
        await openCalendar(page, language)
        await dot(page, '03-17').tap()
        await expect(page.locator('.cal-phone section').first()).toContainText('No posts on this day.')
        await page.getByRole('button', { name: 'New post' }).tap()
        await shot(page, `${language}-${size.width}-new`)
        await act(page, 'Instagram')
        await act(page, 'Carousel')
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
        await openDocumentMore(page)
        await act(page, 'Properties')
        const facts = page.getByRole('dialog')
        await expect(facts).toContainText(language === 'ar' ? /١٧ مارس/ : /March 17/)
        await facts.getByText('Pinned').scrollIntoViewIfNeeded()
        await shot(page, `${language}-${size.width}-properties`)
      })
    }
  })
