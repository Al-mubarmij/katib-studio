/**
 * ASK, AND CATCH UP, ON A TABLET (C9-7, ADR 0259 point 7): the desk's list and Inspector, by touch. The
 * desk's walk is `askAndCatchUp.spec.ts`.
 */
import { expect, test, type Locator } from '@playwright/test'
import { shot as picture, writing } from './approveHelpers'
import { CASE, catchUpRow, comeIn, day, expectClean, group, LANGUAGES, openedBefore, question, said, sharedCase } from './askHelpers'
import { expectNoSidewaysScroll, expectTargets } from './phoneHelpers'
import { TABLET } from './tabletHelpers'

test.use({ serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: the list, a line’s day and a reminder, by touch`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const w = CASE[language]
    const all = await sharedCase(baseURL, language, {
      change: ({ page, email }, { reem, lina, sami }) => {
        page.comments = [question(page, 1, w.price, { body: w.ask, author: { id: reem.id, name: w.reem }, for: { id: lina.id, name: w.lina }, by: day(-2) })]
        email.comments = [question(email, 0, w.words.email, { body: w.note, author: { id: sami.id, name: w.sami }, for: { id: reem.id, name: w.reem } })]
      },
    })
    openedBefore(all, all.reem, ['page', 'strings', 'email', 'brief'], 1)
    const reem = await comeIn(browser, all, all.reem, language, { ...test.info().project.use, viewport: TABLET.landscape11 })
    await expect(writing(reem)).toBeVisible({ timeout: 30_000 })
    await catchUpRow(reem).tap()
    const waits = group(reem, 'From others').getByRole('listitem')
    expect(await said(waits)).toBe(`${w.ask} ${w.lina} · ${w.page} · ${w.sections[1][0]} 2 days late Remind`)
    expect(await said(group(reem, 'For you').getByRole('listitem'))).toBe(`${w.note} ${w.sami} asks · ${w.email}`)
    await expectTargets(reem.locator('.cu-view'))
    await expectNoSidewaysScroll(reem, 'the list')

    // The facts begin under the title, whoever is named first.
    const inkOf = (line: Locator) => line.evaluate((element) => {
      const words = document.createRange()
      words.selectNodeContents(element)
      return words.getBoundingClientRect()
    })
    // On the title's side: the right under an Arabic one (ADR 0243 point 8).
    const [title, under] = await Promise.all([inkOf(waits.locator('.cu-line__title')), inkOf(waits.locator('.w-meta').first())])
    expect(Math.abs(language === 'ar' ? title.right - under.right : title.x - under.x)).toBeLessThan(4)

    // A tap beside the title chooses the line, and its day is changed in Properties.
    await waits.locator('.w-meta').last().scrollIntoViewIfNeeded()
    const box = (await waits.boundingBox())!
    await reem.touchscreen.tap(box.x + box.width * 0.86, box.y + 6)
    const facts = reem.getByRole('complementary', { name: 'Properties' }).getByRole('region', { name: 'Question' })
    await expect(facts).toContainText(w.ask)
    await expectTargets(facts)
    await shot(`${language}-list`)
    await expectClean(reem, '.cu-view', 'the list')
    await facts.getByLabel('By', { exact: true }).fill(day(0))
    await expect(waits).toContainText('by today')
    await waits.getByRole('button', { name: 'Remind' }).tap()
    await expect(waits.getByRole('button', { name: 'Reminded' })).toBeDisabled()

    // Upright, the list has the width it needs.
    await reem.setViewportSize(TABLET.portrait11)
    await expectNoSidewaysScroll(reem, 'the list, upright')
    await shot(`${language}-upright`, ['ink'])
    await group(reem, 'For you').getByRole('button').first().tap()
    await expect(writing(reem)).toContainText(w.words.email)

    async function shot(name: string, themes?: readonly string[]) {
      await picture(reem, name, themes, 'C9-7')
    }
  })
