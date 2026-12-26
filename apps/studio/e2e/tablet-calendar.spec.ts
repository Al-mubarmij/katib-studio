/** A MONTH OF POSTS, ON A TABLET (ADR 0258): the desk's month under a finger, a post held and carried
 *  to another day, its menu, and controls the size of a finger. The desk's checks are
 *  `calendar.spec.ts`. */
import { mkdirSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { CAFE, LANGUAGES, postsOf, storedPost, writeCafe } from './calendarSeed'
import { longPress, MIN_TARGET, TABLET_SIZES } from './phoneHelpers'

const SHOTS = process.env.CALENDAR_SHOTS

for (const size of TABLET_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of LANGUAGES)
      test(`${language}: a post held and carried to another day`, async ({ page }) => {
        const title = postsOf(language)[3]!.title
        await writeCafe(page, language)
        await page.locator('.project-card', { hasText: CAFE[language].project }).locator('.project-open').tap()
        await expect(page.locator('.ProseMirror').first()).toBeVisible()
        await page.getByRole('treeitem', { name: /^Calendar/ }).first().tap()
        const card = page.locator('.cal-stage .cal-card').filter({ has: page.getByText(title, { exact: true }) })
        const to = page.locator('.cal-grid [data-day="2027-03-17"]')
        await expect(card).toBeVisible()
        expect(await page.locator('.cal-view').evaluate((view) => view.scrollWidth - view.clientWidth)).toBe(0)
        if (SHOTS) {
          mkdirSync(SHOTS, { recursive: true })
          await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${language}-${size.width}-month.png` })
        }
        for (const control of [page.getByRole('button', { name: 'Next month' }), page.getByRole('button', { name: 'Post', exact: true }), to.locator('.cal-add'), page.getByRole('button', { name: /^No day yet/ })]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(MIN_TARGET)
        // A day's + is the whole head of its day and stays inside it.
        const day = (await to.boundingBox())!
        const add = (await to.locator('.cal-add').boundingBox())!
        expect(add.width).toBeGreaterThanOrEqual(MIN_TARGET)
        expect(add.x).toBeGreaterThanOrEqual(day.x - 1)
        expect(add.x + add.width).toBeLessThanOrEqual(day.x + day.width + 1)
        const [a, b] = [(await card.boundingBox())!, (await to.boundingBox())!]
        const [start, end] = [
          { x: a.x + a.width / 2, y: a.y + a.height / 2 },
          { x: b.x + b.width / 2, y: b.y + b.height / 2 },
        ]
        const send = (kind: string, x: number, y: number) =>
          page.evaluate(
            (at) => {
              const on = at.kind === 'pointerdown' ? document.elementFromPoint(at.x, at.y)! : window
              on.dispatchEvent(new PointerEvent(at.kind, { bubbles: true, cancelable: true, composed: true, isPrimary: true, pointerId: 7, pointerType: 'touch', button: 0, clientX: at.x, clientY: at.y }))
            },
            { kind, x, y },
          )
        await send('pointerdown', start.x, start.y)
        await page.waitForTimeout(700)
        await send('pointermove', (start.x + end.x) / 2, (start.y + end.y) / 2)
        await send('pointermove', end.x, end.y)
        await send('pointerup', end.x, end.y)
        await expect(to).toContainText(title)
        await expect.poll(async () => (await storedPost(page, 'post-3')).day).toBe('2027-03-17')
        await longPress(page, card)
        await expect(page.getByRole('menu')).toContainText('Move to…')
      })
  })
