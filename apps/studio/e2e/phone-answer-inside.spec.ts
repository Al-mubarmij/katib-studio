/**
 * AN ANSWER GIVEN IN THE STUDIO MOVES A POST'S STAGE, ON A PHONE (C10-9, ADR 0258 point 15): Lina says yes
 * at the post's foot, and Noura's month has it. The desk's walk is `answerInside.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { comeIn, shot, team } from './approveHelpers'
import { cafeRecords, LANGUAGES, postsOf } from './calendarSeed'
import { openProjectRow, toProjectScreen } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: a yes at a post's foot is Approved in the month`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const post = postsOf(language)[3]!
    const all = await team(baseURL, language, 'commenter', cafeRecords(language) as never)
    const inDay = (page: Page) => page.locator('.cal-phone [data-post]').filter({ has: page.getByText(post.title, { exact: true }) }).first()
    const onAPhone = async (who: 'noura' | 'lina') => {
      const page = await comeIn(browser, all, all[who], language, { ...test.info().project.use, viewport: { width: 390, height: 844 } })
      await expect(page.locator('.phone-bar').first().getByRole('button', { name: /^Back to / })).toBeVisible({ timeout: 30_000 })
      await toProjectScreen(page)
      await openProjectRow(page, 'Calendar')
      await page.locator(`.cal-dot-day[data-day="${post.day}"]`).tap()
      await expect(inDay(page)).toBeVisible()
      return page
    }
    const [noura, lina] = [await onAPhone('noura'), await onAPhone('lina')]
    await expect(inDay(noura)).toContainText('In review')
    await inDay(lina).tap()
    await expect(lina.locator('.ProseMirror').first()).toBeVisible()
    await lina.getByRole('group', { name: 'Answers' }).getByRole('button', { name: 'Approve' }).tap()
    await expect(lina.getByRole('group', { name: 'Answers' })).toContainText('Approved,')
    await expect(noura.getByText(`“\u2068${post.title}\u2069” is approved.`)).toBeVisible()
    await expect(inDay(noura)).toContainText('Approved')
    await shot(noura, `${language}-answer-month`, ['ink', 'paper'], 'C10-9')
    await shot(lina, `${language}-answer-foot`, ['ink'], 'C10-9')
  })
