/**
 * REPLIES READY TO SEND, at the desk (C10-9c, ADR 0258; drawings 07 and 08), on job 32 of the launch: what
 * people write, two wordings under each, who is called for the hard ones; sent as a page, where the word
 * somebody used finds the reply on a phone. The studio on a phone is `phone-replies.spec.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { copied, holdClipboard } from './captionSeed'
import { extractZip } from './helpers'
import { openLaunch, REPLIES, treeRow } from './launchSeed'
import { newPages, OPENING, openSending, reader, sending } from './postingSheetHelpers'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const picture = (page: Page, name: string, themes?: string[]) => shot(page, name, themes, 'C10-9')
const violations = async (page: Page, over: string) =>
  (await new AxeBuilder({ page }).include(over).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const file = (name: string) => new URL(`../e2e-shots/C10-9/${name}.png`, import.meta.url).pathname
const PRICE = 'أقل من 3 ريالات للفنجان، والتوصيل علينا. وإذا ما عجبتك، توقفها متى ما تبي.'

for (const language of ['en', 'ar'] as const) {
  test(`${language}: a reply is added with who is called, and the page finds it by the word used`, async ({ page, browser, baseURL }) => {
    test.setTimeout(90_000)
    const pages = newPages(baseURL)
    await page.context().clock.install({ time: OPENING })
    await pages.attach(page.context())
    await holdClipboard(page)
    await openLaunch(page, language, [REPLIES])
    await treeRow(page, 'الردود').click()
    const writing = page.locator('.ProseMirror')
    await writing.locator('[data-section-id="replies-12"] h2').click()
    const notes = page.getByRole('textbox', { name: /^Notes for/ })
    await expect(notes).toHaveValue('لينا، في اليوم نفسه. لا ترد ريم وحدها.')
    await writing.locator('[data-section-id="replies-1"] p').first().click()
    await expect(notes).toHaveAttribute('placeholder', 'Who to call, and by when')
    await picture(page, `${language}-replies`)
    expect(await violations(page, '.ed-insp')).toEqual([])

    // Sent as a page: the kind is Replies, because that is the page that is open.
    await openSending(page)
    await expect(sending(page).getByLabel('Page', { exact: true })).toHaveValue('replies')
    await sending(page).getByLabel('For', { exact: true }).fill('Reem')
    await sending(page).getByRole('button', { name: 'Create link' }).click()
    const url = (await sending(page).locator('.send-page-link p').textContent())!.trim()
    await picture(page, `${language}-replies-sending`, ['ink'])
    const { page: reem } = await reader(browser, pages, url, language)
    const field = reem.getByRole('searchbox')
    await expect(reem.locator('[data-reply]:visible')).toHaveCount(14)
    await reem.screenshot({ path: file(`${language}-replies-sent`) })
    expect(await violations(reem, 'body')).toEqual([])
    await field.fill('غالى')
    await expect(reem.locator('[data-reply]:visible h2')).toHaveText(['غالي على قهوة بيت'])
    await reem.screenshot({ path: file(`${language}-replies-found`) })
    await reem.locator('[data-reply]:visible').getByRole('button').first().click()
    expect(await copied(reem)).toBe(PRICE)
    await field.fill('محامي')
    await expect(reem.locator('[data-reply]:visible .notes')).toHaveText('لينا، في اليوم نفسه. لا ترد ريم وحدها.')

    // The price changes: the row says so, and Update puts it at the same address.
    await page.keyboard.press('Escape')
    await writing.locator('[data-section-id="replies-0"] p').first().click()
    await page.keyboard.press('End')
    await page.keyboard.insertText(' هذا الشهر.')
    await openSending(page)
    await expect(sending(page).locator('.send-page-list')).toContainText('1 reply changed since')
    await sending(page).getByRole('button', { name: 'Update', exact: true }).click()
    await expect(sending(page).locator('.send-page-list')).not.toContainText('changed since')
    await reem.reload()
    await reem.getByRole('searchbox').fill('بكم')
    await expect(reem.locator('[data-reply]:visible pre').first()).toContainText('هذا الشهر.')
    await reem.context().close()
  })
}

test('en: a Replies page from nothing, and both files in the folder', async ({ page, browser }) => {
  await openLaunch(page, 'en', [REPLIES])
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Add document' }).click()
  await page.getByRole('menuitem', { name: 'Add a Replies page' }).click()
  const first = page.locator('.ProseMirror [data-section-id]')
  await expect(first).toHaveCount(1)
  await first.locator('h2').click()
  await page.keyboard.insertText('متى تفتحون؟')
  await page.keyboard.press('Enter')
  await page.keyboard.insertText('الأحد 14 مارس.')
  await page.getByRole('button', { name: 'Hand off', exact: true }).click()
  const item = page.getByRole('checkbox', { name: /^Replies/ })
  await expect(item).toBeChecked()
  await item.scrollIntoViewIfNeeded()
  await picture(page, 'en-replies-hand-off', ['ink'])
  const saved = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Make the folder', exact: true }).click()
  const [out, zip] = [test.info().outputPath('folder'), test.info().outputPath('folder.zip')]
  await (await saved).saveAs(zip)
  extractZip(zip, out)
  const names = readdirSync(out, { recursive: true }).map(String)
  const html = names.find((name) => name.endsWith('replies.html'))!
  expect(names.some((name) => name.endsWith('replies.csv'))).toBe(true)
  const there = await browser.newPage({ viewport: { width: 375, height: 812 }, offline: true })
  await there.setContent(readFileSync(join(out, html), 'utf8'))
  await there.getByRole('searchbox').fill('جده')
  await expect(there.locator('[data-reply]:visible h2')).toHaveText(['توصلون جدة؟'])
  await there.getByRole('searchbox').fill('تفتحون')
  await expect(there.locator('[data-reply]:visible pre')).toHaveText('الأحد 14 مارس.')
  await there.close()
})
