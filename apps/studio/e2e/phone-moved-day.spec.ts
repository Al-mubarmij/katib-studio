/**
 * A DAY THAT MOVED, AND ONE REMINDER OF EVERYTHING, ON A PHONE (ADR 0259 point 7). The desk's walk is
 * `movedDay.spec.ts`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { comeIn, shot as picture, writing } from './approveHelpers'
import { DESK, expectClean, LANGUAGES, openedBefore, said, type Case, type Language } from './askHelpers'
import { BACK, everyPage, lastText, MOVED, movedCase, moveInCalendar, PEOPLE, titleAt } from './movedDaySeed'
import { expectNoSidewaysScroll, expectTargets, toProjectScreen } from './phoneHelpers'
import type { StandInPerson } from './shareStandIn'

test.use({ serviceWorkers: 'block' })
const shot = (page: Page, name: string, themes?: readonly string[]) => picture(page, name, themes, 'L1')
const top = (page: Page) => page.getByRole('region', { name: 'Catch up' })
const lines = (page: Page, name: string) => page.getByRole('list', { name }).getByRole('listitem')

async function onAPhone(browser: Browser, all: Case, who: StandInPerson, language: Language): Promise<Page> {
  const page = await comeIn(browser, all, who, language, { ...test.info().project.use, viewport: { width: 390, height: 844 } })
  await expect(page.locator('.phone-bar').first()).toBeVisible({ timeout: 30_000 })
  await toProjectScreen(page)
  return page
}
for (const language of LANGUAGES) {
  const w = PEOPLE[language]
  test(`${language}: Reem reads the one that moved, and a tap goes to it`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const all = await movedCase(baseURL, language)
    openedBefore(all, all.reem, everyPage(language), 1)
    const desk = await comeIn(browser, all, all.noura, language, DESK)
    await expect(writing(desk)).toBeVisible({ timeout: 30_000 })
    await desk.getByRole('treeitem', { name: /^Calendar/ }).first().click()
    await moveInCalendar(desk, titleAt(language, MOVED), ['on', 'week'], language)
    await moveInCalendar(desk, titleAt(language, BACK), ['on', 'back'], language)
    const reem = await onAPhone(browser, all, all.reem, language)
    await expect(lines(reem, 'For you')).toHaveCount(1)
    const line = await said(lines(reem, 'For you'))
    expect(line).toContain('Moved from')
    expect(line).toContain(`by ${w.noura}`)
    await expectTargets(top(reem))
    await expectNoSidewaysScroll(reem, 'the project’s screen')
    await shot(reem, `${language}-moved`)
    await expectClean(reem, '.phone-project-screen', 'the project’s screen')
    await lines(reem, 'For you').getByRole('button').first().tap()
    await expect(reem.getByRole('main').getByRole('heading', { level: 1, name: titleAt(language, MOVED) })).toBeVisible()
    await toProjectScreen(reem)
    await expect(reem.locator('.phone-item').first()).toBeVisible()
    await expect(reem.getByText('Moved from')).toHaveCount(0)
  })

  test(`${language}: Noura reminds Lina of everything from her phone`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const all = await movedCase(baseURL, language)
    const noura = await onAPhone(browser, all, all.noura, language)
    await top(noura).getByRole('button', { name: 'Show all' }).tap()
    await expect(lines(noura, w.lina)).toHaveCount(3)
    await expectTargets(noura.locator('.phone-instrument'))
    await expectNoSidewaysScroll(noura, 'the whole list')
    await shot(noura, `${language}-owes`)
    await expectClean(noura, '.phone-instrument', 'the whole list')
    await noura.getByRole('button', { name: 'Remind of all' }).tap()
    await expect(noura.getByRole('button', { name: 'Reminded' })).toHaveCount(4)
    expect(all.server.mail.sent).toHaveLength(1)
    for (const ask of w.asks) expect(lastText(all)).toContain(ask)
  })
}
