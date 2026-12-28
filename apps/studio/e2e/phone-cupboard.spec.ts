/**
 * THE CUPBOARD, ON A PHONE (C9-2, ADR 0259 point 2; jobs 6, 31 and 54). The project's screen lists its
 * materials whichever page is open; a word brings the writer to the sentence in a call, and to a cut on
 * another page, which opens whole and goes into the page that is open. The desk's walk is `cupboard.spec.ts`.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { CUPBOARD, CUPBOARD_LANGUAGES, openCupboard, picture } from './cupboard'
import { linksOf, materialsOf, stored } from './oldMaterialsHelpers'
import { bar, docked, expectInsideWindow, expectNoSidewaysScroll, expectTargets, openProjectByTouch, openProjectRow, PHONE_SIZES, toProjectScreen } from './phoneHelpers'

const violations = async (page: Page) => {
  await page.waitForTimeout(350)
  return (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
}
const whole = async (page: Page, what: string) => {
  await expectInsideWindow(page)
  await expectNoSidewaysScroll(page, what)
  expect(await violations(page), what).toEqual([])
}
const writing = (page: Page) => page.locator('.ProseMirror').first()
const places = (page: Page, group: string) => page.getByRole('region', { name: group, exact: true }).locator('.phone-item')

/** A list lies over the project's screen, which its Back uncovers. */
const leaveList = (page: Page, project: string) => page.getByRole('button', { name: `Back to “${project}”` }).last().tap()

/** These words of the material selected, across the word that was found in them, which stands lit. */
async function selectAround(page: Page, words: string): Promise<void> {
  const select = (text: string) => {
    if (getSelection()?.toString() === text) return text
    const scope = document.querySelector('.phone-material .mr-page')!
    const from = scope.textContent.indexOf(text)
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT)
    const ends: [Node, number][] = []
    let before = 0
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent!.length
      for (const at of ends.length === 0 ? [from, from + text.length] : [from + text.length]) if (at >= before && at <= before + length && (ends.length === 1 || at < before + length)) ends.push([node, at - before])
      before += length
    }
    getSelection()!.setBaseAndExtent(...ends[0]!, ...ends[1]!)
    return ''
  }
  await expect.poll(() => page.evaluate(select, words), { intervals: [100, 250, 500] }).toBe(words)
  await page.waitForTimeout(250)
}

async function find(page: Page, words: string): Promise<void> {
  if (!(await bar(page).getByRole('heading', { level: 1, name: 'Find in project' }).isVisible())) {
    await toProjectScreen(page)
    await page.locator('.phone-bar').first().getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitem', { name: 'Find in project', exact: true }).tap()
  }
  const field = page.getByRole('searchbox', { name: 'Find' }).or(page.getByRole('textbox', { name: 'Find' })).first()
  await field.tap()
  await field.fill(words)
  await field.press('Enter')
  await expect(page.locator('.phone-instrument .tv-phone__counts')).toContainText('place')
}

for (const size of PHONE_SIZES)
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, serviceWorkers: 'block' })
    for (const language of CUPBOARD_LANGUAGES) {
      const w = CUPBOARD[language]
      test(`${language}: a sentence in a call, a cut from another page, and every spelling`, async ({ page }) => {
        test.setTimeout(90_000)
        const shot = (name: string) => (size.width === 375 ? picture(page, `${language}-${name}`) : Promise.resolve())
        await openCupboard(page, language, true)
        await openProjectByTouch(page, w.project)
        await toProjectScreen(page)
        await openProjectRow(page, w.pages[1])
        await expect(writing(page)).toContainText(w.email)
        await toProjectScreen(page)
        await openProjectRow(page, 'Materials')
        await expect(page.locator('.phone-items .phone-item', { hasText: w.call })).toBeVisible()
        await shot('1-materials')
        await leaveList(page, w.project)

        await find(page, w.cupboard)
        await expect(places(page, 'Materials')).toHaveCount(1)
        await expectTargets(places(page, 'Materials').first())
        // The words stand clear of the magnifier, whichever way they run.
        const field = page.locator('.phone-search__input').first()
        expect(await field.evaluate((input) => parseFloat(getComputedStyle(input).paddingLeft))).toBeGreaterThan(25)
        await shot('2-the-cupboard')
        await whole(page, 'the places')
        await places(page, 'Materials').first().locator('.phone-item__main').tap()
        const material = page.locator('.phone-material')
        await expect(material.locator('.mr-page__found')).toHaveText(w.cupboard)
        await expect(material.locator('.mr-page__found')).toBeInViewport()
        await shot('3-her-sentence')
        await selectAround(page, w.said)
        await page.locator('.phone-docked:visible').last().getByRole('button', { name: 'Insert into the writing' }).tap()
        await expect(writing(page).locator('.pc-source-passage')).toHaveText(w.said)

        await find(page, w.deadWord)
        await expect(places(page, 'Cuts')).toContainText(w.pages[0])
        await places(page, 'Cuts').first().locator('.phone-item__main').tap()
        await expect(page.locator('.fp-phone-cut')).toContainText(w.why)
        expect(await page.locator('.fp-phone-cut').innerText()).toContain(`${w.dead}\n${w.why}`)
        await expectTargets(docked(page))
        await shot('4-the-cut')
        await whole(page, 'the cut')
        await docked(page).getByRole('button', { name: 'Insert into the writing' }).tap()
        await expect(writing(page)).toContainText(w.dead)
        await shot('5-used-here')
        await expect.poll(async () => { const now = await stored(page); return [now.documents.find(({ id }) => id === 'page-1')!.sections.length, now.cuts['page-1']!.length] }).toEqual([1, 1])

        // From there, its own page's cuts.
        await find(page, w.deadWord)
        await places(page, 'Cuts').first().locator('.phone-item__main').tap()
        await page.locator('.phone-instrument .phone-item', { hasText: w.pages[0] }).locator('.phone-item__main').tap()
        await expect(page.locator('.phone-cuts').getByRole('heading', { level: 1, name: 'Cuts' })).toBeVisible()
        await expect(page.locator('.phone-cuts .phone-item')).toContainText(w.dead)
        await leaveList(page, w.project)

        await find(page, w.find)
        for (const name of w.findIn) await expect(places(page, name).first(), name).toBeVisible()
        await shot('6-every-spelling')
        await whole(page, 'every spelling')

        // Saved, with her words linked to the call.
        await toProjectScreen(page)
        await openProjectRow(page, w.pages[1])
        await writing(page).locator('p').first().tap()
        const save = page.getByRole('button', { name: 'Save', exact: true })
        if (await save.count()) await save.first().tap()
        await expect.poll(async () => { const now = await stored(page); return linksOf(now.documents, materialsOf(now)) }).toEqual([`${w.pages[1]} · ${w.call} · “${w.said}” in “${w.said}” · attached attached`])
      })
    }
  })
