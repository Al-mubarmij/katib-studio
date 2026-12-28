/**
 * WHAT A COUNT COMES TO, at the desk (ADR 0261): two that look alike and the writer's answer, the
 * sentence, Copy, a second pile beside the first, and all of it found by Find in project, kept, and
 * read in a version. The counting is `count.spec.ts`; two people's is `countShared.spec.ts`.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { answer, bringIn, COUNT, example, LANGUAGES, newCount, paste, shot, SHORT, storedCount } from './countSeed'
import { newProject } from './helpers'
import { openLibrary } from './library'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const violations = async (page: Page, of = '.count') =>
  (await new AxeBuilder({ page }).include(of).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)

const findInProject = async (page: Page) => {
  await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Find in project/ }).click()
}

for (const language of LANGUAGES) {
  const w = COUNT[language]
  const s = SHORT[language]
  const button = (page: Page, name: string) => page.locator('.count').getByRole('button', { name, exact: true })
  /** Every one Yes but the third, which gives no price. */
  const count = async (page: Page, list: readonly string[]) => {
    for (const [n, text] of list.entries()) {
      await expect(example(page)).toHaveText(text)
      await answer(page, n === 2 ? w.no : w.yes).click()
    }
  }

  test(`${language}: repeats, a sentence, Copy, and a second pile`, async ({ page, browserName }) => {
    test.setTimeout(90_000)
    await newCount(page, language)
    await bringIn(page, language, s.flats.join('\n'))
    await button(page, w.start).click()
    await count(page, s.flats)

    // Two that look alike stand together. Joined, they are one line and the number stays.
    const [flats, cars] = [page.locator('.count-column').nth(0), page.locator('.count-column').nth(1)]
    await expect(flats.locator('.count-end__yes')).toHaveText('4')
    await expect(flats.locator('.count-pair li')).toHaveText([s.flats[0], s.flats[4]])
    await expect(flats.locator('.count-line')).toHaveCount(2)
    await shot(page, `${language}-7-two-alike`)
    expect(await violations(page)).toEqual([])
    await button(page, s.same).click()
    await expect(flats.locator('.count-pair')).toHaveCount(0)
    await expect(flats.locator('.count-line')).toHaveCount(3)
    await expect(flats).toContainText(s.once)
    await expect(flats.locator('.count-end__of')).toContainText('5')
    // The figure brings them back together, and they can be two after all.
    await flats.locator('.count-times').click()
    await expect(flats.locator('.count-pair li')).toHaveCount(2)
    await button(page, s.apart).click()
    await expect(flats.locator('.count-line')).toHaveCount(4)
    await expect(flats).not.toContainText(s.once)
    await expect(flats.locator('.count-pair')).toHaveCount(0)
    await page.keyboard.press('ControlOrMeta+z')
    await expect(flats).toContainText(s.once)

    const field = page.getByRole('textbox', { name: s.write })
    await field.pressSequentially(s.sentence)
    await expect(field).toHaveValue(s.sentence)

    // A second pile: the same question, a list of its own, and Back to the end before it has one.
    await button(page, s.add).click()
    await expect(page.locator('.count').getByRole('textbox').first()).toHaveValue(w.question)
    await page.locator('.count-foot').getByRole('button', { name: w.back }).click()
    await expect(flats).toBeVisible()
    await button(page, s.add).click()
    await paste(page.getByRole('textbox', { name: w.paste }), s.cars.join('\n'))
    await page.getByRole('textbox', { name: w.name }).fill(s.second)
    await button(page, w.start).click()
    // Gone from in the middle: the end has it unfinished, and goes on with it.
    await expect(example(page)).toHaveText(s.cars[0])
    await page.locator('.count-figure').click()
    await expect(page.locator('.count-column')).toHaveCount(2)
    await button(page, s.goOn).click()
    await count(page, s.cars)
    await expect(cars.locator('.count-end__yes')).toHaveText('3')
    await expect(page.locator('.count-pile')).toHaveCount(2)
    const [one, two] = [(await flats.boundingBox())!, (await cars.boundingBox())!]
    expect(Math.abs(one.y - two.y)).toBeLessThan(2)
    await expect(page.locator('.count-end__pile .count-side__name')).toHaveText([w.pile.split(' ')[0]!, s.second.split(' ')[0]!])
    await shot(page, `${language}-8-two-piles`)
    expect(await violations(page)).toEqual([])

    if (browserName === 'chromium') {
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
      await button(page, s.copy).click()
      await expect(page.getByText('Sentence copied.')).toBeVisible()
      const copied = (await page.evaluate(() => navigator.clipboard.readText())).split('\n')
      expect(copied[0]).toBe(s.sentence)
      expect(copied.slice(1).map((line, n) => line.startsWith(s.lines[n]!) && /20\d\d$/.test(line))).toEqual([true, true])
    }

    // Saved, left and gone back to: everything is as it was, and nothing is asked twice.
    await page.keyboard.press('ControlOrMeta+s')
    await expect.poll(async () => (await storedCount(page))?.counted?.filter((one) => one.answer).length).toBe(9)
    await openLibrary(page)
    await page.locator('.project-card .project-open').click()
    await expect(page.getByRole('textbox', { name: s.write })).toHaveValue(s.sentence)
    await expect(flats).toContainText(s.once)
    await expect(page.locator('.count-pair')).toHaveCount(0)

    // Find in project: an example cannot be changed, the question and the sentence can.
    await findInProject(page)
    const find = page.getByRole('textbox', { name: 'Find', exact: true })
    await expect(find).toBeVisible()
    await find.fill(language === 'ar' ? 'سيارة عائلية' : 'family car')
    const row = page.locator('.fp-row').first()
    await expect(row).toContainText('Example')
    await expect(row.getByRole('checkbox')).toHaveCount(0)
    await shot(page, `${language}-9-find`)
    await row.getByRole('button').dblclick()
    await expect(example(page)).toHaveText(s.cars[1])
    await findInProject(page)
    await find.fill(s.sentence)
    await page.getByRole('textbox', { name: 'Replace with' }).fill(w.question)
    await shot(page, `${language}-10-find-sentence`, ['paper'])
    await page.getByRole('button', { name: 'Replace', exact: true }).click()
    await expect(row).toHaveCount(0)
    await page.locator('.ed-tree, [role="tree"]').getByRole('treeitem', { name: w.question }).click()
    await expect(field).toHaveValue(w.question)
  })
}

test('beside a video there is no line of the Promise over a count', async ({ page }) => {
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  await newProject(page)
  const strip = page.locator('.promise-strip')
  await expect(strip).toBeVisible()
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: /^Add document/ }).first().click()
  await page.getByRole('menuitem', { name: 'Add a Count' }).click()
  await expect(page.locator('.count')).toBeVisible()
  await expect(strip).toHaveCount(0)
})
