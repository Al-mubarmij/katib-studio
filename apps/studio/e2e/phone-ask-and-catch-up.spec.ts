/**
 * ASK, AND CATCH UP, ON A PHONE (C9-7, ADR 0259 point 7; jobs 3, 38, 48 and 56 of the campaign): Lina,
 * the client, opens the studio for the list of what waits for her and nothing else, answers one thing
 * and leaves the rest; Reem asks and reminds from hers. The desk's walk is `askAndCatchUp.spec.ts`.
 * Record: `reference/patterns/ask-and-catch-up.md`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { comeIn, shot as picture, writing } from './approveHelpers'
import { CASE, day, expectClean, LANGUAGES, openedBefore, question, said, sharedCase, type Case, type Language } from './askHelpers'
import { withKeyboard } from './onScreenKeyboard'
import { documentBar } from './phoneDocument'
import { expectNoSidewaysScroll, expectTargets, openProjectRow, selectWordsIn, toProjectScreen } from './phoneHelpers'
import type { StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
const shot = (page: Page, name: string, themes?: readonly string[]) => picture(page, name, themes, 'C9-7')

/** Somebody's phone, on the project's own screen. */
async function onAPhone(browser: Browser, all: Case, who: StandInPerson | null, language: Language): Promise<Page> {
  const page = await comeIn(browser, all, who, language, { ...test.info().project.use, viewport: { width: 390, height: 844 } })
  await expect(page.locator('.phone-bar').first()).toBeVisible({ timeout: 30_000 })
  await toProjectScreen(page)
  return page
}
/** The list over the project's own lists. */
const top = (page: Page) => page.getByRole('region', { name: 'Catch up' })
const lines = (page: Page, name: string) => page.getByRole('list', { name }).getByRole('listitem')
const all3 = async (page: Page, name: string) => Promise.all((await lines(page, name).all()).map(said))

for (const language of LANGUAGES) {
  const w = CASE[language]

  test(`${language}: what waits for Lina, first by its day, and one answered`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const all = await sharedCase(baseURL, language, {
      change: ({ page, email }, { reem, lina }) => {
        const asks = { author: { id: reem.id, name: w.reem }, for: { id: lina.id, name: w.lina } }
        page.comments = [question(page, 0, w.headline, { ...asks, body: w.yes, by: day(3) }), question(page, 1, w.price, { ...asks, body: w.ask, by: day(1), holds: ['strings'] })]
        email.comments = [question(email, 0, w.words.email, { ...asks, body: w.note })]
      },
    })
    const lina = await onAPhone(browser, all, all.lina, language)
    await expect(lines(lina, 'For you')).toHaveCount(3)
    const [first, second, third] = await all3(lina, 'For you')
    expect(first).toBe(`${w.ask} ${w.reem} asks · ${w.page} · ${w.sections[1][0]} · holds up ${w.strings} by tomorrow`)
    expect(second).toContain(w.yes)
    // One with no day comes after those that have one.
    expect(third).toBe(`${w.note} ${w.reem} asks · ${w.email}`)
    await expectTargets(top(lina))
    await expectNoSidewaysScroll(lina, 'the project’s screen')
    await shot(lina, `${language}-for-you`)
    await expectClean(lina, '.phone-project-screen', 'the project’s screen')

    // A press goes to the words, with the question open over them.
    await lines(lina, 'For you').first().getByRole('button').first().tap()
    await expect(documentBar(lina)).toBeVisible()
    const sheet = lina.locator('.phone-comments-sheet').first()
    await expect(sheet).toContainText(w.ask)
    await expect(sheet).toContainText('by tomorrow')
    await shot(lina, `${language}-question`, ['ink'])
    await sheet.locator('textarea[aria-label="Reply"]').fill(w.answer)
    await sheet.getByRole('button', { name: 'Reply', exact: true }).last().tap()
    await expect(sheet).toContainText(w.answer)
    await sheet.getByRole('button', { name: 'Close' }).tap()
    await toProjectScreen(lina)
    await expect(lines(lina, 'For you')).toHaveCount(2)
    expect((await all3(lina, 'For you'))[0]).toContain(w.yes)
  })

  test(`${language}: Reem asks from her phone, reads the whole list, and reminds`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const all = await sharedCase(baseURL, language, {
      change: ({ strings }, { reem, lina }) => {
        strings.comments = [question(strings, 0, w.words.strings, { body: w.yes, author: { id: reem.id, name: w.reem }, for: { id: lina.id, name: w.lina }, by: day(-1) })]
      },
    })
    openedBefore(all, all.reem, ['page', 'strings', 'email', 'brief'], 3)
    const reem = await onAPhone(browser, all, all.reem, language)
    await expect(lines(reem, 'From others')).toHaveCount(1)
    expect((await all3(reem, 'From others'))[0]).toBe(`${w.yes} ${w.lina} · ${w.strings} 1 day late`)
    await withKeyboard(reem)

    await openProjectRow(reem, w.page)
    await expect(writing(reem)).toContainText(w.price)
    await writing(reem).getByText(w.price).first().tap()
    await selectWordsIn(reem, '.ProseMirror', w.price)
    await reem.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Add comment' }).tap()
    const box = reem.locator('.phone-comments-sheet--new')
    await box.locator('textarea[aria-label="Comment"]').fill(w.ask)
    await box.getByRole('button', { name: 'Ask somebody' }).tap()
    await expect(box.getByLabel('For', { exact: true })).toBeFocused()
    await box.getByLabel('For', { exact: true }).fill(w.lina)
    await box.getByLabel('By', { exact: true }).fill(day(0))
    await expectTargets(box)
    await shot(reem, `${language}-ask`)
    await expectClean(reem, '.phone-comments-sheet--new', 'the box')
    await box.getByRole('button', { name: 'Comment', exact: true }).tap()

    await toProjectScreen(reem)
    await expect(lines(reem, 'From others')).toHaveCount(2)
    await top(reem).getByRole('button', { name: 'Show all' }).tap()
    await expect(reem.getByRole('heading', { level: 1, name: 'Catch up' })).toBeVisible()
    // Both are Lina's, so they stand under her name.
    const late = reem.getByRole('region', { name: 'From others' }).getByRole('list', { name: w.lina }).getByRole('listitem').first()
    await expect(late).toContainText('1 day late')
    await expectTargets(reem.locator('.phone-instrument'))
    await expectNoSidewaysScroll(reem, 'the whole list')
    await shot(reem, `${language}-all`)
    await expectClean(reem, '.phone-instrument', 'the whole list')
    await late.getByRole('button', { name: 'Remind' }).tap()
    await expect(late.getByRole('button', { name: 'Reminded' })).toBeDisabled()
    // A name in an email's line is set apart with marks nobody sees (ADR 0243 point 7).
    expect(all.server.mail.sent.at(-1)!.text.replace(/[\u2066-\u2069]/g, '')).toContain(`${w.reem} is waiting for your answer`)
  })
}

test('a visitor by the link, a viewer and a project with nothing in it', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const w = CASE.en
  const all = await sharedCase(baseURL, 'en')
  await all.server.setLinkAccess(all.id, all.reem, 'commenter')
  for (const who of [null, all.hala, all.reem]) {
    const page = await onAPhone(browser, all, who, 'en')
    await expect(page.locator('.phone-item').filter({ hasText: w.strings }).first()).toBeVisible()
    await page.waitForTimeout(1000)
    await expect(top(page)).toHaveCount(0)
    await page.context().close()
  }
  // The server is asked nothing, and told nothing, by somebody with no account.
  expect(all.server.sqlite.prepare('SELECT DISTINCT user_id AS id FROM page_opened').all()).not.toContainEqual({ id: '' })
})

test('forty pages: the list is there as soon as the project is', async ({ browser, baseURL }) => {
  test.setTimeout(240_000)
  const w = CASE.ar
  const all = await sharedCase(baseURL, 'ar', {
    more: 36,
    change: ({ page }, { reem, lina }) => {
      page.comments = [question(page, 1, w.price, { body: w.ask, author: { id: reem.id, name: w.reem }, for: { id: lina.id, name: w.lina }, by: day(1) })]
    },
  })
  openedBefore(all, all.lina, ['page', 'strings'], 4)
  const lina = await onAPhone(browser, all, all.lina, 'ar')
  await expect(lines(lina, 'For you')).toHaveCount(1)
  // A slow phone: four times this machine's time for everything.
  if (test.info().project.name === 'mobile-chromium') await (await lina.context().newCDPSession(lina)).send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await lina.reload()
  const began = Date.now()
  await expect(lina.locator('.phone-item').first()).toBeVisible({ timeout: 60_000 })
  const project = Date.now() - began
  await expect(lines(lina, 'For you')).toHaveCount(1, { timeout: 60_000 })
  const list = Date.now() - began
  test.info().annotations.push({ type: 'forty pages', description: `project ${project} ms, list ${list} ms` })
  console.log(`forty pages: the project ${project} ms, the list ${list} ms`)
  expect(list - project).toBeLessThan(4000)
})
