/**
 * THE CUPBOARD, at the desk (C9-2, ADR 0259 point 2; jobs 6, 31 and 54): a call put into Materials from one
 * page is there from every page; Find in project brings the writer to a sentence in it, to a cut on another
 * page, to a section's title and to every spelling of a word; and the cut goes into the page that is open.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { CUPBOARD, CUPBOARD_LANGUAGES, openCupboard, picture } from './cupboard'
import { linksOf, materialsOf, pageRow, stored, writing } from './oldMaterialsHelpers'
import { openLibrary } from './library'
import { findInProject } from './priceNightSeed'
import { dragAcross } from './wordsInASource'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const field = (page: Page) => page.getByRole('textbox', { name: 'Find', exact: true })
const rows = (page: Page, group: string) => page.getByRole('region', { name: group, exact: true }).locator('.fp-row')
const facts = (page: Page) => page.locator('.ed-insp')
const violations = async (page: Page) => {
  await page.waitForTimeout(350)
  return (await new AxeBuilder({ page }).include('.fp-view').include('.ed-insp').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html} ${nodes[0]?.failureSummary}`)
}
const look = async (page: Page, words: string) => {
  await field(page).fill(words)
  await expect(page.locator('.fp-count')).toContainText('place')
}

for (const language of CUPBOARD_LANGUAGES) {
  const w = CUPBOARD[language]
  test(`${language}: what one page was given, every page can use and find`, async ({ page }) => {
    test.setTimeout(120_000)
    await openCupboard(page, language, false)
    await page.locator('.project-card', { hasText: w.project }).locator('.project-open').click()
    await pageRow(page, w.pages[0]).click()
    await expect(writing(page)).toContainText(w.hero)

    // Maha's call comes in while the page is open.
    await page.locator('[data-materials-branch]').hover()
    await page.getByRole('button', { name: 'Add material' }).click()
    await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
    const pane = page.locator('#mr-pane')
    await expect(pane.getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
    for (const [at, line] of w.transcript.entries()) {
      if (at > 0) await page.keyboard.press('Enter')
      await page.keyboard.insertText(line)
    }
    await page.keyboard.press('Escape')
    await pane.getByRole('heading', { level: 2 }).dblclick()
    await pane.getByRole('textbox', { name: 'Title', exact: true }).fill(w.call)
    await page.keyboard.press('Enter')
    await expect(pane.getByRole('heading', { level: 2 })).toHaveText(w.call)
    await page.getByRole('button', { name: 'Close the materials pane' }).click()
    // The headline that lost is cut from it.
    await page.locator('.ProseMirror').getByRole('heading', { name: w.headline }).hover()
    await page.getByRole('button', { name: `Remove ${w.headline}` }).click()
    await expect(writing(page)).not.toContainText(w.dead)
    await page.keyboard.press('ControlOrMeta+s')
    // The call is the project's already, and no page's.
    await expect.poll(async () => (await stored(page)).projects.map(({ sharedMaterials }) => sharedMaterials.map(({ title, body }) => [title, body]))).toEqual([[[w.call, w.transcript.join('\n')]]])
    expect((await stored(page)).documents.flatMap(({ materials }) => materials ?? [])).toEqual([])

    // JOB 6, from the fourth email: Materials has it, and "the cupboard" finds the sentence.
    await pageRow(page, w.pages[1]).click()
    await expect(writing(page)).toContainText(w.email)
    const branch = page.locator('[data-materials-branch]')
    if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
    await expect(page.locator('[data-tree-material-id]')).toHaveText([new RegExp(w.call.slice(0, 4))])
    await findInProject(page)
    await look(page, w.cupboard)
    await expect(rows(page, 'Materials')).toHaveCount(1)
    await expect(rows(page, 'Materials').locator('.fp-row__name')).toHaveText(w.call)
    await rows(page, 'Materials').locator('.fp-row__go').click()
    await expect(facts(page)).toContainText(w.said)
    expect(await violations(page)).toEqual([])
    await picture(page, `${language}-1-the-cupboard`)
    await facts(page).getByRole('button', { name: 'Open' }).click()
    await expect(page.locator('.mr-page__found')).toHaveText(w.cupboard)
    await expect(page.locator('.mr-page__found')).toBeInViewport()
    await picture(page, `${language}-2-her-sentence`)
    // Her words go into the email, linked to the call.
    await pageRow(page, w.pages[1]).click()
    await writing(page).locator('.pc-para').first().click()
    await page.keyboard.press('End')
    await page.waitForTimeout(100)
    await page.locator('[data-tree-material-id]').click({ button: 'right' })
    await page.locator('.ed-menu-item', { hasText: /^Read .* beside/ }).click()
    await expect(page.locator('#mr-pane .mr-page')).toContainText(w.said)
    await dragAcross(page, '#mr-pane .mr-page', w.said)
    await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
    await expect(writing(page).locator('.pc-source-passage')).toHaveText(w.said)
    await picture(page, `${language}-3-in-the-email`)
    await page.getByRole('button', { name: 'Close the materials pane' }).click()

    // JOB 31: the headline that was cut from the page, found from here by one word, with why, and used here.
    await findInProject(page)
    await look(page, w.deadWord)
    await expect(rows(page, 'Cuts')).toHaveCount(1)
    await expect(rows(page, 'Cuts')).toContainText(w.pages[0])
    await rows(page, 'Cuts').locator('.fp-row__go').click()
    await expect(facts(page)).toContainText(w.why)
    expect(await violations(page)).toEqual([])
    await picture(page, `${language}-4-the-cut`)
    await facts(page).getByRole('button', { name: 'Insert into the writing' }).click()
    await expect(writing(page)).toContainText(w.dead)
    await picture(page, `${language}-5-used-here`)
    await page.keyboard.press('ControlOrMeta+s')
    const bodies = async (id: string) => (await stored(page)).documents.find((one) => one.id === id)!.sections.map(({ body }) => body).join('\n')
    await expect.poll(() => bodies('page-2')).toContain(w.dead)
    // The page it came from is as it was, and keeps the cut.
    expect(await bodies('page-1')).toBe(w.hero)
    expect((await stored(page)).cuts['page-1']).toHaveLength(1)
    const kept = await stored(page)
    expect(linksOf(kept.documents, materialsOf(kept))).toEqual([`${w.pages[1]} · ${w.call} · “${w.said}” in “${w.said}” · attached attached`])

    // Opened from there, it is in its own page's tray.
    await findInProject(page)
    await look(page, w.deadWord)
    await rows(page, 'Cuts').locator('.fp-row__go').dblclick()
    await expect(page.locator('.ed-cuts-item', { hasText: w.headline }).getByRole('button', { name: 'Restore', exact: true })).toBeFocused()

    // JOB 54: every spelling, each with the page it is in; and a minute that stands in a title.
    await findInProject(page)
    await look(page, w.find)
    for (const name of w.findIn) await expect(rows(page, name).first(), name).toBeVisible()
    await picture(page, `${language}-6-every-spelling`)
    await look(page, '14:20')
    await expect(rows(page, w.pages[2])).toContainText(w.minute)
    await expect(rows(page, 'Materials')).toHaveCount(1)

    // Opened again, all of it is there.
    await openLibrary(page)
    await page.locator('.project-card', { hasText: w.project }).locator('.project-open').click()
    await pageRow(page, w.pages[1]).click()
    await expect(writing(page).locator('.pc-source-passage')).toHaveText(w.said)
    await expect(writing(page)).toContainText(w.dead)
  })
}
