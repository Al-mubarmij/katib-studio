/**
 * A PAGE FOR A CREATOR, at the desk (C10-9d, ADR 0258 point 19; drawings 09 and 10), on job 33 of the launch:
 * Dana's page and her four posts, sent as one link with nothing else of the client's on it; her answers on
 * the posts; a fact mended and sent again. The studio on a phone is `phone-creator.spec.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { shot } from './approveHelpers'
import { answersHeld, approves, asksFor, count, fold, post } from './approvePostsHelpers'
import { copied, holdClipboard } from './captionSeed'
import { extractZip } from './helpers'
import { DANA, openLaunch, treeRow } from './launchSeed'
import { later, newPages, OPENING, openPost, openSending, reader, sending, sideways, violations } from './postingSheetHelpers'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const picture = (page: Page, name: string, themes?: string[]) => shot(page, name, themes, 'C10-9')
const file = (name: string) => new URL(`../e2e-shots/C10-9/${name}.png`, import.meta.url).pathname
/** Her page, from a post, whose preview had the Navigator's place. */
async function toDana(page: Page): Promise<void> {
  if (!(await treeRow(page, 'دانة').isVisible())) await page.getByRole('button', { name: 'Navigator', exact: true }).click()
  await treeRow(page, 'دانة').click()
}

for (const language of ['en', 'ar'] as const) {
  test(`${language}: a post is given to a creator, who sees one page and her own posts, and answers`, async ({ page, browser, baseURL }) => {
    test.setTimeout(90_000)
    const pages = newPages(baseURL)
    await page.context().clock.install({ time: OPENING })
    await pages.attach(page.context())
    await holdClipboard(page)
    await openLaunch(page, language, DANA)

    // The fourth is made hers among its facts.
    await treeRow(page, 'Calendar').click()
    await expect(page.locator('.cal-card').first()).toBeVisible()
    await openPost(page, 'الافتتاح')
    const creator = page.getByLabel('Creator', { exact: true })
    await creator.selectOption({ label: 'دانة' })
    await picture(page, `${language}-post-of-a-creator`, ['ink'])
    await page.keyboard.press('ControlOrMeta+s')
    await toDana(page)
    const hers = page.getByRole('region', { name: 'Posts', exact: true })
    await expect(hers.getByRole('listitem')).toHaveCount(4)
    await picture(page, `${language}-creator`)
    expect(await violations(page, '.ed-insp')).toEqual([])

    // Her page is what is open, so her page is what is sent.
    await openSending(page)
    await expect(sending(page).getByLabel('Page', { exact: true })).toHaveValue('creator')
    await sending(page).getByLabel('For', { exact: true }).fill('Dana')
    await sending(page).getByRole('button', { name: 'Create link' }).click()
    const url = (await sending(page).locator('.send-page-link p').textContent())!.trim()
    await picture(page, `${language}-creator-sending`, ['ink'])
    await page.keyboard.press('Escape')

    const { page: dana } = await reader(browser, pages, url, language)
    await expect(dana.locator('article')).toHaveCount(4)
    await dana.screenshot({ path: file(`${language}-creator-sent`) })
    await dana.screenshot({ path: file(`${language}-creator-sent-whole`), fullPage: true })
    expect(await violations(dana)).toEqual([])
    expect(await sideways(dana)).toBe(0)
    const whole = await dana.locator('body').textContent()
    for (const secret of ['89 ريالًا في الشهر، كيس', 'من نحن', 'Omar', 'عمر', 'Staff meal']) expect(whole).not.toContain(secret)
    const code = dana.locator('.told [data-text]')
    await code.getByRole('button').click()
    expect(await copied(dana)).toBe('DANA10')
    // Her page's words are Arabic, so the page is, in either project.
    await approves(dana, 1, 'ar', 'دانة')
    await asksFor(dana, 3, 'ar', 'أبغى أبدأ من الباب.')
    await dana.screenshot({ path: file(`${language}-creator-answered`) })
    expect(answersHeld(pages).map(({ on, said }) => [on, said])).toEqual([['1', 'approved'], ['3', 'change']])

    // The daily one says what is not so. The word is mended, hers is left, and the same address has it.
    await hers.getByRole('button', { name: /يوم واحد/ }).click()
    const caption = page.locator('.ProseMirror [data-section-id="daily-3"] p').last()
    await caption.click({ clickCount: 3 })
    await page.keyboard.insertText('نحمّصها كل أربعاء، تجنن.')
    await expect(caption).toHaveText('نحمّصها كل أربعاء، تجنن.')
    await toDana(page)
    await later(pages, 60_000, page, dana)
    await openSending(page)
    await expect(sending(page).locator('.send-page-list')).toContainText('1 post changed since')
    await expect(sending(page).locator('.send-page-list')).toContainText('2 answers')
    await sending(page).getByRole('button', { name: 'Update', exact: true }).click()
    await expect(sending(page).locator('.send-page-list')).not.toContainText('changed since')
    await page.keyboard.press('Escape')
    await expect(hers).toContainText(/In review/)
    await dana.reload()
    await expect(post(dana, 2)).toContainText('نحمّصها كل أربعاء، تجنن.')
    await expect(fold(post(dana, 1))).toBeVisible()
    await expect(count(dana, 'موافقة')).toBeVisible()
    await dana.context().close()

    // Which draft was agreed, by whom and when, stays with the post.
    await hers.getByRole('button', { name: /أول كيس/ }).click()
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' }).click()
    await page.getByRole('menuitem', { name: 'See version history' }).click()
    await expect(page.locator('aside[aria-label="Version history"]')).toContainText('Approved by دانة')
    await picture(page, `${language}-creator-agreed`, ['ink'])
  })
}

test('ar: a creator page from nothing, and her page alone in the folder', async ({ page, browser }) => {
  await openLaunch(page, 'ar', DANA)
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Add document' }).click()
  await page.getByRole('menuitem', { name: 'Add a Creator page' }).click()
  await expect(page.locator('.ProseMirror [data-section-id] h2')).toHaveText(['الرسالة', 'الحقائق', 'ما لا يُقال', 'التنويه', 'الكود'])
  await treeRow(page, 'دانة').click()
  await page.getByRole('button', { name: 'Hand off', exact: true }).click()
  const item = page.getByRole('checkbox', { name: /^Creator page/ })
  await expect(item).toBeChecked()
  await item.scrollIntoViewIfNeeded()
  await picture(page, 'ar-creator-hand-off', ['ink'])
  // The empty page is not in the folder.
  await page.getByRole('checkbox', { name: /^Untitled Creator page/ }).uncheck()
  const saved = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Make the folder', exact: true }).click()
  const [out, zip] = [test.info().outputPath('folder'), test.info().outputPath('folder.zip')]
  await (await saved).saveAs(zip)
  extractZip(zip, out)
  const names = readdirSync(out, { recursive: true }).map(String)
  expect(names.filter((name) => /\/creators\/.+\.html$/.test(name))).toHaveLength(1)
  expect(names.filter((name) => /\/creators\/.+\.docx$/.test(name))).toHaveLength(1)
  const there = await browser.newPage({ viewport: { width: 375, height: 812 }, offline: true })
  await there.setContent(readFileSync(join(out, names.find((name) => /\/creators\/.+\.html$/.test(name))!), 'utf8'))
  await expect(there.locator('article')).toHaveCount(3)
  await expect(there.locator('button')).toHaveCount(0)
  await there.screenshot({ path: file('ar-creator-file'), fullPage: true })
  await there.close()
})
