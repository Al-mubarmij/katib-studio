/**
 * A NOTE TURNED INTO SOMETHING, ON A PHONE (ADR 0262 NB-2, drawing 05): from the page's More a note is a
 * thread or a post, is copied, opened in X and marked as published, and is in Published after that.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openLibrary } from './library'
import { errorsOf, inXsBox, LANGUAGES, pageOf, shot, THREAD, typeLines, watchOut, wentOut } from './notebookSeed'
import { topBarOf } from './phoneHelpers'
import { chooseFrom, draw } from './pictureHelpers'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })
/** A menu's rows are walked by the arrow keys, which axe does not count as reaching what scrolls (`a11y.spec.ts`). */
const axe = async (page: Page, not: string[] = []) => expect((await new AxeBuilder({ page }).disableRules(not).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)).toEqual([])
const plain = (text: string | null | undefined) => text?.replace(/[\u200e\u200f\u061c]/g, '')

async function write(page: Page, lines: readonly string[]) {
  await openLibrary(page)
  await page.getByRole('button', { name: 'New note' }).tap()
  await typeLines(page, lines)
  await expect(pageOf(page).locator('p')).toHaveText([...lines])
  await page.waitForTimeout(1200)
}
const more = (page: Page) => topBarOf(page).getByRole('button', { name: /^More/ }).tap()
const row = (page: Page, name: string | RegExp) => page.getByRole('menuitem', { name }).or(page.getByRole('menuitemcheckbox', { name })).or(page.getByRole('dialog').getByRole('button', { name })).first()

for (const language of LANGUAGES) {
  const lines = THREAD[language]
  test(`${language}: a thread from the page's More, each post counted, and out of the way`, async ({ page }) => {
    const errors = errorsOf(page)
    await watchOut(page)
    await write(page, lines)
    await more(page)
    await shot(page, `${language}-more`)
    await axe(page, ['scrollable-region-focusable'])
    await row(page, /^Turn into/).tap()
    await page.waitForTimeout(400)
    await shot(page, `${language}-turn-into`)
    await row(page, 'X · Thread').tap()
    await expect(pageOf(page).locator('.nt-post')).toHaveCount(4)
    await expect(pageOf(page).locator('.nt-count__of')).toHaveText(lines.map((line) => `${[...line].length} / 280`))
    await page.waitForTimeout(500)
    await shot(page, `${language}-thread`)
    await axe(page)
    await pageOf(page).getByRole('button', { name: 'Join' }).first().tap()
    await expect(pageOf(page).locator('.nt-post')).toHaveCount(3)
    expect((await pageOf(page).getByRole('button', { name: 'Join' }).first().boundingBox())!.height).toBeGreaterThanOrEqual(44)

    await more(page)
    await row(page, 'Copy post 1').tap()
    expect(plain((await wentOut(page)).copied[0])).toBe(`${lines[0]}\n\n${lines[1]}`)
    await more(page)
    await row(page, 'Open in X').tap()
    expect(plain(inXsBox((await wentOut(page)).opened[0]))).toBe(lines[2])
    await more(page)
    await row(page, 'Mark as published').tap()

    // The list, without it; and Published, with it.
    await expect(topBarOf(page).getByRole('heading', { name: 'Notebook' })).toBeVisible()
    await expect(page.locator('.phone-note')).toHaveCount(0)
    await page.getByRole('button', { name: /^Published/ }).tap()
    await expect(topBarOf(page).getByRole('heading', { name: 'Published' })).toBeVisible()
    await expect(page.locator('.phone-note')).toContainText('X · Thread')
    await expect(page.locator('.phone-note')).toContainText('today')
    await page.waitForTimeout(400)
    await shot(page, `${language}-published`)
    await axe(page)
    // Opened from there, Back goes there; and once more, the notes.
    await page.locator('.phone-note button').first().tap()
    await expect(pageOf(page).locator('.nt-post')).toHaveCount(3)
    await topBarOf(page).getByRole('button', { name: /^Back to/ }).tap()
    await expect(topBarOf(page).getByRole('heading', { name: 'Published' })).toBeVisible()
    await topBarOf(page).getByRole('button', { name: 'Back to the Notebook' }).tap()
    await topBarOf(page).getByRole('button', { name: 'Back to the Library' }).tap()
    await expect(page.getByRole('button', { name: 'Notebook, 1 published' })).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('one post, and a note moved into a project of its own', async ({ page }) => {
  const errors = errorsOf(page)
  await write(page, [THREAD.en[0]])
  await more(page)
  await row(page, /^Turn into/).tap()
  await page.waitForTimeout(400)
  await row(page, 'X · Post').tap()
  await expect(pageOf(page).locator('.nt-count__of')).toHaveText(`${THREAD.en[0].length} / 280`)
  await page.waitForTimeout(400)
  await shot(page, 'post')
  // Its picture, from its Properties.
  await more(page)
  await row(page, 'Properties').tap()
  await page.getByRole('button', { name: 'Picture None' }).tap()
  await chooseFrom(page, page.getByRole('button', { name: 'Choose a file…' }), 'drawer.jpg', 'image/jpeg', await draw(page, { width: 1200, height: 800 }))
  await expect(page.getByRole('button', { name: /^Picture drawer/ })).toBeVisible()
  await page.waitForTimeout(400)
  await shot(page, 'post-picture')
  await page.getByRole('button', { name: 'Hide properties' }).tap()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await more(page)
  await expect(row(page, /^Turn into/)).toContainText('X · Post')
  await shot(page, 'post-more')
  await row(page, 'Move to a project…').tap()
  const sheet = page.getByRole('dialog', { name: 'Move to a project' })
  await expect(sheet.getByRole('radio', { name: 'Campaign' })).toBeVisible()
  await page.waitForTimeout(400)
  await shot(page, 'move')
  await axe(page)
  await sheet.getByText('Campaign').tap()
  await sheet.getByRole('button', { name: 'Move' }).tap()
  await expect(pageOf(page)).toContainText(THREAD.en[0])
  await page.waitForTimeout(400)
  await shot(page, 'moved')
  expect(errors).toEqual([])
})
