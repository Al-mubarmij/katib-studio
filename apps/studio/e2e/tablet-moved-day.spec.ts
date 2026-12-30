/** A DAY THAT MOVED, AND ONE REMINDER OF EVERYTHING, ON A TABLET (ADR 0259 point 7): the desk's list, by
 *  touch. The desk's walk is `movedDay.spec.ts`. */
import { expect, test } from '@playwright/test'
import { shot as picture, writing } from './approveHelpers'
import { catchUpRow, comeIn, DESK, expectClean, group, LANGUAGES, openedBefore } from './askHelpers'
import { everyPage, lastText, MOVED, movedCase, moveInCalendar, PEOPLE, titleAt } from './movedDaySeed'
import { expectNoSidewaysScroll, expectTargets } from './phoneHelpers'
import { TABLET } from './tabletHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: a post that moved, and Lina reminded of everything, by touch`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const w = PEOPLE[language]
    const all = await movedCase(baseURL, language)
    openedBefore(all, all.reem, everyPage(language), 1)
    const desk = await comeIn(browser, all, all.noura, language, DESK)
    await expect(writing(desk)).toBeVisible({ timeout: 30_000 })
    await desk.getByRole('treeitem', { name: /^Calendar/ }).first().click()
    await moveInCalendar(desk, titleAt(language, MOVED), ['on', 'week'], language)
    const use = { ...test.info().project.use, viewport: TABLET.landscape11 }
    for (const [who, person] of [['reem', all.reem], ['noura', all.noura]] as const) {
      const page = await comeIn(browser, all, person, language, use)
      await expect(writing(page)).toBeVisible({ timeout: 30_000 })
      await catchUpRow(page).tap()
      if (who === 'reem') await expect(group(page, 'For you').getByRole('listitem')).toContainText('Moved from')
      else await expect(group(page, 'From others').getByRole('list', { name: w.lina }).getByRole('listitem')).toHaveCount(3)
      await expectTargets(page.locator('.cu-view'))
      await expectNoSidewaysScroll(page, 'the list')
      await picture(page, `${language}-${who}`, ['paper'], 'L1')
      await expectClean(page, '.cu-view', 'the list')
      await page.setViewportSize(TABLET.portrait11)
      await expectNoSidewaysScroll(page, 'the list, upright')
      await picture(page, `${language}-${who}-upright`, ['ink'], 'L1')
      if (who === 'reem') {
        await group(page, 'For you').getByRole('button').first().tap()
        await expect(page.getByRole('main').getByRole('heading', { level: 1, name: titleAt(language, MOVED) })).toBeVisible()
      } else {
        await page.getByRole('button', { name: 'Remind of all' }).tap()
        await expect(page.getByRole('button', { name: 'Reminded' })).toHaveCount(4)
        for (const ask of w.asks) expect(lastText(all)).toContain(ask)
      }
    }
  })
