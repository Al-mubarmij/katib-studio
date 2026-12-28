/**
 * A customer's words can be deleted for good (C9-4; ADR 0259 point 2; record
 * `deleting-a-material-for-good.md`), on the desk, each check in an English project and an Arabic
 * one: in a project of the writer's own, from the right-click to the last of her words taken off
 * the pages, with everything this browser keeps and a copy downloaded afterwards searched as text;
 * and in a shared one, where the owner deletes it for everyone and nobody else has the act. The
 * phone's walk is `phone-delete-for-good.spec.ts`, the tablet's `tablet-delete-for-good.spec.ts`.
 */
import { readFileSync } from 'node:fs'
import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { asks, done, heldInBrowser, MAHA, post, rowFor, shot, toast, VOICE, writeOver, writeOwnProject } from './deleteForGoodHelpers'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'
import { openLibrary, reloadInLibrary } from './library'

const writing = (page: Page) => page.locator('.ProseMirror').first()

async function menu(page: Page, name: string, item: RegExp): Promise<void> {
  await page.getByRole('menuitem', { name, exact: true }).click()
  await page.getByRole('menu', { name }).getByRole('menuitem', { name: item }).click()
}

/** The right-click menu of a material in the project's tree. */
async function onMaterial(page: Page, title: string): Promise<void> {
  const branch = page.locator('[data-materials-branch]')
  if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
  await page.locator('[data-tree-material-id]').filter({ hasText: title }).first().click({ button: 'right' })
}

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

for (const language of ['en', 'ar'] as const) {
  const words = MAHA[language]
  test.describe(`a customer's recording, deleted for good (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    test.setTimeout(120_000)

    test('leaves the writer’s own project, its versions, this browser and a later copy; the words on the pages are the writer’s', async ({ page }, info) => {
      await page.addInitScript(() => {
        delete (window as unknown as Record<string, unknown>).showSaveFilePicker
      })
      await writeOwnProject(page, language)
      await page.locator('.project-card', { hasText: words.project }).locator('.project-open').click()
      await expect(writing(page)).toContainText(words.quote)
      // A version with the recording in it, and a step to undo.
      await writing(page).locator('.pc-para').first().click()
      await page.keyboard.press('End')
      await page.keyboard.insertText(' .')
      await page.keyboard.press('ControlOrMeta+s')
      await expect(page.getByText(/Saved/).first()).toBeVisible()
      expect(await heldInBrowser(page, [words.sentence, VOICE])).toEqual([words.sentence, VOICE])

      await onMaterial(page, words.material)
      await shot(page, `${language}-menu`)
      await page.getByRole('menuitem', { name: rowFor(language) }).click()
      const window = asks(page)
      await expect(window).toContainText('It cannot be undone.')
      await expect(window).toContainText('A copy somebody has already downloaded still has it.')
      await expect(window).toContainText('Words you quoted from it stay in earlier versions of your pages.')
      await expect(window).toContainText('in 2 places')
      const places = window.getByRole('listitem')
      await expect(places).toHaveCount(2)
      await expect(places.nth(0)).toContainText(words.quote)
      await expect(places.nth(1)).toContainText(words.pasted)
      await shot(page, `${language}-asks`)

      // Cancel changes nothing.
      await window.getByRole('button', { name: 'Cancel' }).click()
      await expect(window).toHaveCount(0)
      expect(await heldInBrowser(page, [words.sentence])).toEqual([words.sentence])

      await onMaterial(page, words.material)
      await page.getByRole('menuitem', { name: rowFor(language) }).click()
      await asks(page).getByRole('button', { name: 'Delete for good' }).click()
      await expect(done(page)).toContainText('Its words are still on your pages, in 2 places.')
      await shot(page, `${language}-done`)
      await expect.poll(() => heldInBrowser(page, [words.sentence, VOICE, 'maha.m4a'])).toEqual([])

      // The second page, by its place, and her words taken out of it.
      await done(page).getByRole('listitem').nth(1).getByRole('button').click()
      await expect(writing(page)).toContainText(words.pasted)
      await expect(toast(page)).toContainText('are still on the pages')
      await shot(page, `${language}-stays`)
      await writeOver(page, words.instead)
      await toast(page).getByRole('button', { name: 'Show' }).click()
      await expect(done(page).getByRole('listitem')).toHaveCount(1)
      await done(page).getByRole('listitem').first().getByRole('button').click()
      await expect(writing(page)).toContainText(words.quote)
      await writeOver(page, words.instead)
      await expect(toast(page)).toContainText('are on the pages now')

      // Undo gives the writing back, and nothing of the recording.
      await menu(page, 'Edit', /^Undo/)
      await expect(writing(page)).toContainText(words.quote)
      expect(await heldInBrowser(page, [words.sentence])).toEqual([])
      const branch = page.locator('[data-tree-material-id]')
      await expect(branch.filter({ hasText: words.material })).toHaveCount(0)
      await expect(branch.filter({ hasText: words.kept })).toHaveCount(1)

      const download = page.waitForEvent('download')
      await menu(page, 'File', /Download a copy/)
      const path = info.outputPath('project.ktb')
      await (await download).saveAs(path)
      const file = readFileSync(path, 'utf8')
      expect(file).toContain(words.kept)
      for (const gone of [words.sentence, 'maha.m4a', Buffer.from(VOICE).toString('base64').slice(0, 12)]) expect(file).not.toContain(gone)

      await reloadInLibrary(page)
      await expect(page.locator('body')).not.toBeEmpty()
      await page.waitForTimeout(1_000)
      expect(await heldInBrowser(page, [words.sentence, VOICE])).toEqual([])
    })

    test('leaves a second tab of the project, with a page typed in and not saved', async ({ context, page }) => {
      await writeOwnProject(page, language)
      await page.locator('.project-card', { hasText: words.project }).locator('.project-open').click()
      await expect(writing(page)).toContainText(words.quote)
      const other = await context.newPage()
      await openLibrary(other)
      await other.locator('.project-card', { hasText: words.project }).locator('.project-open').click()
      await expect(writing(other)).toContainText(words.quote)
      await writing(other).locator('.pc-para').first().click()
      await other.keyboard.insertText('+')
      await page.bringToFront()
      await onMaterial(page, words.material)
      await page.getByRole('menuitem', { name: rowFor(language) }).click()
      await asks(page).getByRole('button', { name: 'Delete for good' }).click()
      await expect(done(page)).toBeVisible()
      const branch = other.locator('[data-materials-branch]')
      if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
      await expect(other.locator('[data-tree-material-id]').filter({ hasText: words.material })).toHaveCount(0)
      await expect(writing(other)).toContainText('+')
      await other.keyboard.press('ControlOrMeta+s')
      await other.waitForTimeout(1_000)
      await expect.poll(() => heldInBrowser(other, [words.sentence, VOICE])).toEqual([])
    })

    test('leaves a shared project for everyone, by its owner’s act alone, and a person who was offline', async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const noura = server.person(language === 'ar' ? 'نورة' : 'Noura', 'noura@example.com')
      const sami = server.person(language === 'ar' ? 'سامي' : 'Sami', 'sami@example.com')
      const { body, ...parts } = post(language)
      const id = await server.createProject(noura, projectSeed({ project: words.project, document: words.post, heading: words.section, body }, undefined, parts))
      await server.share(id, noura, sami, 'editor')
      const open = async (person: StandInPerson): Promise<{ context: BrowserContext; page: Page }> => {
        const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: { width: 1440, height: 900 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
        server.signIn(context, person)
        await server.attach(context)
        const page = await context.newPage()
        await page.goto(`/?project=${id}`)
        await expect(writing(page)).toContainText(words.quote)
        return { context, page }
      }
      const owner = await open(noura)
      const editor = await open(sami)
      expect(server.holds(id, words.sentence)).toBe(true)

      // An editor has no such act, in the menu or anywhere.
      await onMaterial(editor.page, words.material)
      await expect(editor.page.getByRole('menuitem', { name: /^Remove/ })).toBeVisible()
      await expect(editor.page.getByRole('menuitem', { name: /for good/ })).toHaveCount(0)
      await editor.page.keyboard.press('Escape')

      // Sami goes offline, writes on the page and opens the transcript.
      server.cut(editor.context)
      await writing(editor.page).locator('.pc-para').first().click()
      await editor.page.keyboard.press('End')
      await editor.page.keyboard.insertText(' +++')
      await expect(writing(editor.page)).toContainText('+++')
      await editor.page.locator('[data-tree-material-id]').filter({ hasText: words.material }).first().click()
      await expect(editor.page.locator('.mr-page').first()).toContainText(words.sentence)

      await onMaterial(owner.page, words.material)
      await owner.page.getByRole('menuitem', { name: rowFor(language) }).click()
      await expect(asks(owner.page)).toContainText('for everyone in it')
      await expect(asks(owner.page)).toContainText('The server keeps a copy of it for up to 30 days more.')
      await shot(owner.page, `${language}-shared-asks`)

      // With no connection it says so, and nothing has gone.
      server.cut(owner.context)
      await asks(owner.page).getByRole('button', { name: 'Delete for good' }).click()
      await expect(asks(owner.page).getByRole('alert')).toContainText('Sorry, it could not be deleted.')
      await shot(owner.page, `${language}-shared-failed`)
      expect(server.holds(id, words.sentence)).toBe(true)
      server.restore(owner.context)
      await expect(async () => {
        await asks(owner.page).getByRole('button', { name: 'Delete for good' }).click()
        await expect(done(owner.page)).toBeVisible({ timeout: 2_000 })
      }).toPass({ timeout: 30_000 })
      expect(server.holds(id, words.sentence)).toBe(false)
      await expect.poll(() => heldInBrowser(owner.page, [words.sentence]), { timeout: 15_000 }).toEqual([])

      server.restore(editor.context)
      await expect(editor.page.locator('[data-tree-material-id]').filter({ hasText: words.material })).toHaveCount(0, { timeout: 40_000 })
      await expect(editor.page.locator('.mr-page')).toHaveCount(0)
      // What he wrote arrives; the recording does not come with it, nor by Undo.
      await expect(writing(owner.page)).toContainText('+++', { timeout: 20_000 })
      await expect(writing(owner.page)).toContainText(words.quote)
      await editor.page.keyboard.press('ControlOrMeta+z')
      await editor.page.waitForTimeout(1_000)
      expect(server.holds(id, words.sentence)).toBe(false)
      await expect.poll(() => heldInBrowser(editor.page, [words.sentence]), { timeout: 15_000 }).toEqual([])
      await owner.context.close()
      await editor.context.close()
      server.close()
    })
  })
}
