/**
 * TWO PEOPLE WITH FOLDERS AND A PAGE IN TWO LANGUAGES (ADR 0259 point 12, ADR 0236): one of them offline, each
 * ties, moves, renames and takes away; both end with the same, and no page and no word is lost. And what a
 * commenter and a viewer may do.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { caretAfter } from './notebookSeed'
import { manuscript } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { marchRecords, NAMES, TIED, treeRow } from './twoLanguagesSeed'

test.use({ serviceWorkers: 'block' })
const [FIRST, SECOND, THIRD] = NAMES.emails
type Role = 'editor' | 'commenter' | 'viewer'

async function open(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: 'en' | 'ar'): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.goto(`/?project=${id}`)
  await expect(page.locator('.ProseMirror').first()).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('treeitem').first()).toBeVisible()
  return page
}
async function shared(server: ShareStandIn, language: 'en' | 'ar', role: Role, metadata: Record<string, unknown>) {
  const [ana, basma] = [server.person('ana'), server.person('basma')]
  const { project, documents } = marchRecords(language, metadata, 12)
  const id = await server.createProject(ana, buildProjectSeed({ project, documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await server.share(id, ana, basma, role)
  return { ana, basma, id }
}
const FOLDERS = { folders: { f1: 'Emails', f2: 'Ads' }, folderOrder: { f1: 'a0', f2: 'a1' }, inFolder: { 'email-0': 'f1' } }
const menu = async (page: Page, name: string, act: string) => {
  // Seen first: a menu closes when the list it was opened in moves.
  await treeRow(page, name).scrollIntoViewIfNeeded()
  await page.waitForTimeout(200)
  await treeRow(page, name).click({ button: 'right' })
  await page.getByRole('menuitem', { name: act, exact: true }).click()
}
const move = async (page: Page, name: string, folder: string) => {
  await menu(page, name, 'Move to a folder…')
  const window = page.getByRole('dialog', { name: 'Move to a folder' })
  await window.locator('label', { hasText: folder }).click()
  await window.getByRole('button', { name: 'Move', exact: true }).click()
}
/** Every page and folder, each under how deep it stands, with the folders open. */
const rows = async (page: Page) => {
  for (const folder of await page.locator('[data-tree-folder-id][aria-expanded="false"] .pt-twisty-hit').all()) await folder.click()
  return page.locator('[role="treeitem"]:is([data-tree-document-id], [data-tree-folder-id])').evaluateAll((all) => all.map((one) => `${one.getAttribute('aria-level')} ${one.querySelector('.pt-label')?.textContent}`))
}

for (const language of ['en', 'ar'] as const) {
  test(`${language}: one deletes a folder while the other moves a page into it, and one renames while the other moves`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor', FOLDERS)
    const [one, two] = [await open(browser, server, ana, id, language), await open(browser, server, basma, id, language)]
    server.cut(two.context())
    // Basma, offline: a page into Emails, and Ads has another name.
    await move(two, SECOND, 'Emails')
    await menu(two, 'Ads', 'Rename…')
    await two.keyboard.type('Ads in March')
    await two.keyboard.press('Enter')
    // Ana takes Emails away, and puts a page in Ads.
    await menu(one, 'Emails', 'Remove folder')
    await move(one, THIRD, 'Ads')
    server.restore(two.context())
    for (const page of [one, two]) await expect(treeRow(page, 'Ads in March')).toBeVisible({ timeout: 30_000 })
    await expect(treeRow(two, 'Emails')).toHaveCount(0)
    const told = await rows(one)
    await expect.poll(() => rows(two)).toEqual(told)
    // The page that went into a folder that is gone stands with those in none.
    const loose = told.find((row) => row.endsWith(` ${SECOND}`))!
    expect(told).toContain(loose)
    expect(loose.split(' ')[0]).toBe(told.find((row) => row.endsWith(` ${NAMES.english}`))!.split(' ')[0])
    expect(told).toContain(`${Number(loose.split(' ')[0]) + 1} ${THIRD}`)
  })

  test(`${language}: both tie one page to two others, and one types in the page beside the other’s`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const server = new ShareStandIn(baseURL)
    const { ana, basma, id } = await shared(server, language, 'editor', TIED)
    const [one, two] = [await open(browser, server, ana, id, language), await open(browser, server, basma, id, language)]
    // Ana writes the Arabic with the English beside it, and Basma types in the English.
    await treeRow(one, NAMES.arabic).getByRole('button', { name: /^Arabic/ }).click()
    await expect(one.locator('.ProseMirror').first()).toContainText('قهوة تليق بضيوف')
    await one.getByRole('button', { name: 'Side by side', exact: true }).click()
    await expect(one.locator('.tl-part').first()).toContainText("hasn't been roasted")
    await treeRow(two, NAMES.arabic).getByRole('button', { name: /^English/ }).click()
    await caretAfter(two.locator('.pc-section', { hasText: '89 riyals' }).locator('p').first())
    await two.keyboard.type(' Tax included.')
    await expect(one.locator('.tl-part', { hasText: '89 riyals' })).toContainText('Tax included.', { timeout: 20_000 })
    // Ana types in the Arabic meanwhile, and Basma has it.
    await caretAfter(one.locator('.pc-section', { hasText: 'بـ89 ريالًا' }).locator('p').first())
    await one.keyboard.insertText(' شامل الضريبة.')
    await two.getByRole('button', { name: 'Side by side', exact: true }).click()
    await expect(two.locator('.tl-part', { hasText: 'بـ89 ريالًا' })).toContainText('شامل الضريبة.', { timeout: 20_000 })

    // Both untie it and tie it to another, one of them offline: the last to come stands, and all three pages are there.
    const other = async (page: Page, act: string | RegExp) => {
      const row = page.getByRole('button', { name: /^Other language/ })
      await row.scrollIntoViewIfNeeded()
      await page.waitForTimeout(200)
      await row.click()
      await page.getByRole('menuitem', { name: act, exact: true }).click()
    }
    server.cut(two.context())
    await other(one, 'Remove')
    await other(one, language === 'ar' ? 'صفحة الهبوط' : 'Landing page')
    await other(two, 'Remove')
    server.restore(two.context())
    const said = (page: Page) => page.locator('.ed-insp').getByRole('button', { name: /^Other language/ }).textContent()
    await expect.poll(async () => (await said(one)) !== '', { timeout: 20_000 }).toBe(true)
    for (const page of [one, two]) await expect.poll(async () => (await rows(page)).length, { timeout: 20_000 }).toBeGreaterThan(8)
    await expect.poll(async () => JSON.stringify(await rows(one)) === JSON.stringify(await rows(two)), { timeout: 20_000 }).toBe(true)
    const names = (await rows(one)).join('\n')
    expect(names).toContain(FIRST)
    expect(names).toContain(NAMES.english)
  })

  for (const role of ['commenter', 'viewer'] as const)
    test(`${language}: a ${role} reads the two and goes from one to the other, and changes neither`, async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const server = new ShareStandIn(baseURL)
      const { basma, id } = await shared(server, language, role, { ...FOLDERS, ...TIED })
      const page = await open(browser, server, basma, id, language)
      await treeRow(page, NAMES.arabic).getByRole('button', { name: /^English/ }).click()
      await page.getByRole('button', { name: 'Side by side', exact: true }).click()
      await expect(page.locator('.tl-part').first()).toContainText('ما نحمّصها إلا')
      const write = page.getByRole('button', { name: /^Add .*, in (Arabic|English)$/ })
      await expect(write).not.toHaveCount(0)
      for (const one of await write.all()) await expect(one).toHaveAttribute('aria-disabled', 'true')
      await page.locator('.tl-part').getByText('بـ89 ريالًا').click()
      await expect(page.locator('.pc-section', { hasText: 'بـ89 ريالًا' })).toBeVisible()
      await page.getByRole('button', { name: 'Close side by side' }).click()
      await treeRow(page, 'Emails').click({ button: 'right' })
      for (const act of ['Rename…', 'Remove folder']) await expect(page.getByRole('menuitem', { name: act, exact: true })).toHaveAttribute('aria-disabled', 'true')
    })
}
