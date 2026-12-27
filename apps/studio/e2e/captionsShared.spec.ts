/**
 * CAPTIONS WITH OTHER PEOPLE IN THEM (ADR 0258, ADR 0236 §1.8): two people write one caption and both
 * have the same words, feed and counts, one of them offline for a while; a commenter and a viewer read
 * the feed and the counts, and copy. The writer's own checks are `captions.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { LANGUAGES, toCalendar, type CalendarLanguage } from './calendarSeed'
import { captionRecords, CAPTIONS, copied, holdClipboard, pasted } from './captionSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })

/** A film's card goes by its kind, and any other post's is Counts. */
const count = (page: Page) => page.getByRole('region', { name: /^(Counts|Spotlight)$/ }).locator('.ed-insp-row').filter({ hasText: 'Caption' }).locator('.ed-insp-val')
/** The caption's own section: the last of a film's, and the first of a picture's. */
const caption = (page: Page, at = 3) => page.locator('.ProseMirror [data-section-id]').nth(at)

const feed = (page: Page) => page.locator('.feed-words')

async function post(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: CalendarLanguage, title: string): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await holdClipboard(page)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
  await toCalendar(page)
  await page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: new RegExp(`^${title}$`) }) }).dblclick()
  await expect(page.locator('.feed')).toBeVisible()
  await expect(count(page)).toBeVisible()
  return page
}

async function shared(server: ShareStandIn, language: CalendarLanguage, role: 'editor' | 'commenter' | 'viewer') {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const id = await server.createProject(ana, buildProjectSeed({ ...captionRecords(language), takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}

for (const language of LANGUAGES) {
  const w = CAPTIONS[language]

  test(`${language}: two people in one caption, one of them offline for a while`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor')
    const { title } = w.spotlight
    const [one, two] = [await post(browser, server, ana, id, language, title), await post(browser, server, basma, id, language, title)]
    const before = Number.parseInt(w.spotlight.counts, 10)
    await caption(one).locator('p').last().click()
    await one.keyboard.press('End')
    await one.keyboard.type(' ONE')
    await expect(caption(two)).toContainText('ONE')
    await expect(count(two)).toHaveText(`${before + 4} of 160 characters`)

    server.cut(two.context())
    // Set before its first letter, not travelled there: Home is not the same key in every browser, and how a
    // caret crosses a line in two directions is not what this asks.
    await caption(two).locator('p').last().click()
    await caption(two).locator('p').last().evaluate((p) => getSelection()!.collapse(p, 0))
    await two.waitForTimeout(100)
    await two.keyboard.type('TWO ')
    await one.keyboard.type(' MORE')
    await expect(feed(two)).toContainText('TWO')
    await expect(feed(two)).not.toContainText('MORE')
    await expect(feed(one)).not.toContainText('TWO')
    server.restore(two.context())
    for (const page of [one, two]) await expect(feed(page)).toHaveText(`${language === 'ar' ? '\u200F' : ''}TWO ${w.spotlight.typed} ONE MORE`, { timeout: 30_000 })
    // The same words for both, in the feed, in the count and on the clipboard.
    const held: (string | null)[] = []
    for (const page of [one, two]) {
      await page.getByRole('button', { name: 'Copy caption' }).click()
      await expect(page.getByText('Caption copied.')).toBeVisible()
      held.push(await copied(page))
    }
    expect(held[0]).toBe(held[1])
    expect(await count(one).innerText()).toBe(await count(two).innerText())
  })

  for (const role of ['commenter', 'viewer'] as const)
    test(`${language}: a caption as a ${role} reads it, opens it and copies it`, async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const server = new ShareStandIn(baseURL)
      const { basma, id } = await shared(server, language, role)
      const page = await post(browser, server, basma, id, language, w.instagram.title)
      await page.getByRole('button', { name: 'more', exact: true }).click()
      await expect(count(page)).toHaveText(w.instagram.counts[0][1])
      const copy = page.getByRole('button', { name: 'Copy caption' })
      await expect(copy).toBeEnabled()
      await expect(copy).not.toHaveAttribute('aria-disabled', 'true')
      await copy.click()
      await expect(page.getByText('Caption copied.')).toBeVisible()
      expect(await copied(page)).toBe(pasted(w.instagram))
      if (role === 'viewer') {
        await caption(page, 0).locator('p').first().click()
        await page.keyboard.type('zzz')
        await expect(page.locator('.feed-words')).not.toContainText('zzz')
      }
    })
}
