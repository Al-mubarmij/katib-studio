/**
 * OLD DATA, IN EACH PROJECT TYPE (C9-2, ADR 0259 point 2). A project from before its materials were the
 * project's: materials on two pages, links between them and the words, a mark, a cut with links, a version
 * from before a material came in, a file kept on this device. It is opened, written in, given back its cut
 * and its version, linked from one page to a material of another, sent out as a file and brought in again,
 * and rid of a page for good, and every word and every link is there.
 */
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { openLibrary } from './library'
import { BEFORE, CALL_BYTES, linksOf, materialsOf, menu, pageRow, putProjectFromBefore, says, stored, TYPES, tree, typeAndSave, writing } from './oldMaterialsHelpers'
import { dragAcross } from './wordsInASource'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

for (const { id, language, formats } of TYPES) {
  const words = BEFORE[language]

  test(`${id}: opened, written in, a cut and a version restored, and a file of it added again`, async ({ page, browser, baseURL }, info) => {
    test.setTimeout(150_000)
    page.setDefaultTimeout(15_000)
    await page.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).showSaveFilePicker
    })
    const before = await putProjectFromBefore(page, language, id, formats)
    const was = await stored(page)
    const [first, second] = before.documents as [(typeof before.documents)[number], (typeof before.documents)[number], ...typeof before.documents]
    const links = { first: linksOf([first], materialsOf(was)), second: linksOf([second], materialsOf(was)) }
    /** Every material is held as it was, whatever keeps it, and its file with it. */
    const everyMaterial = async () => {
      const now = await stored(page)
      for (const one of materialsOf(was)) expect(materialsOf(now), one.title).toContainEqual(one)
      expect(now.files).toEqual(was.files)
      return now
    }
    const linksNow = async (pageId: string) => {
      const now = await everyMaterial()
      return linksOf(now.documents.filter((one) => one.id === pageId), materialsOf(now))
    }

    await page.locator('.project-card', { hasText: words.project }).locator('.project-open').click()
    await pageRow(page, words.pages[0]).click()
    await expect(writing(page)).toContainText(words.quote)
    await typeAndSave(page, 'أولًا one')
    expect(await linksNow(first.id)).toEqual(links.first)
    await pageRow(page, words.pages[1]).click()
    await expect(writing(page)).toContainText(words.letterQuote)
    await typeAndSave(page, 'ثانيًا two')
    expect(await linksNow(second.id)).toEqual(links.second)
    expect(await linksNow(first.id)).toEqual(links.first)

    // The cut comes back with its two links.
    await pageRow(page, words.pages[0]).click()
    await expect(writing(page)).toContainText(words.quote)
    await tree(page).getByRole('treeitem').filter({ hasText: /^Cuts/ }).first().click()
    await page.locator('.ed-cuts-item').getByRole('button', { name: 'Restore', exact: true }).click()
    await expect(writing(page)).toContainText(words.cutQuote)
    await page.keyboard.press('ControlOrMeta+s')
    await expect.poll(() => linksNow(first.id)).toEqual([
      ...links.first,
      `${first.title} · ${words.call} · “${words.cutQuote}” in “${words.cutQuote}” · attached attached`,
      `${first.title} · ${words.report} · under ${words.sections[2]}`,
    ].sort())

    // The version from before the report came in: its words and its link, and the report still there.
    await menu(page, 'File', /^Version history/)
    await page.getByRole('menuitem', { name: 'See version history' }).click()
    const history = page.locator('aside[aria-label="Version history"]')
    await history.locator('.ed-versions-item').filter({ has: page.locator('.vh-pick-name', { hasText: words.version }) }).locator('.vh-pick').click()
    const lens = page.locator('.vh-lens')
    await lens.getByRole('button', { name: 'Restore this version' }).click()
    await lens.getByRole('button', { name: 'Restore', exact: true }).click()
    await expect(writing(page)).toContainText(words.before.trim())
    await page.keyboard.press('ControlOrMeta+s')
    await expect.poll(() => linksNow(first.id)).toEqual([`${first.title} · ${words.call} · “${words.quote}” in “${words.quote}” · attached attached`])

    // The third page, which never had a material, has them all, and takes words from the second's letter.
    await pageRow(page, words.pages[2]).click()
    await expect(writing(page)).toContainText(words.last)
    const materials = page.locator('[data-materials-branch]')
    if ((await materials.getAttribute('aria-expanded')) !== 'true') await materials.click()
    const rows = page.locator('[data-tree-material-id]')
    await expect(rows).toHaveCount(5)
    await writing(page).locator('.pc-para').first().click()
    await rows.filter({ hasText: words.letter }).click({ button: 'right' })
    await page.locator('.ed-menu-item', { hasText: /^Read .* beside/ }).click()
    await expect(page.locator('#mr-pane .mr-page')).toContainText(words.letterQuote)
    await dragAcross(page, '#mr-pane .mr-page', words.letterQuote)
    await page.locator('.mr-selection-acts').getByRole('button', { name: /into the writing/ }).click()
    await expect(writing(page).locator('.pc-source-passage')).toHaveText(words.letterQuote)
    await page.keyboard.press('ControlOrMeta+s')
    const third = before.documents[2]!
    const across = `${third.title} · ${words.letter} · “${words.letterQuote}” in “${words.letterQuote}” · attached attached`
    await expect.poll(() => linksNow(third.id)).toEqual([across])

    // Out as a file, and into a browser that never had it.
    const download = page.waitForEvent('download')
    await menu(page, 'File', /Download a copy/)
    const path = info.outputPath('project.ktb')
    await (await download).saveAs(path)
    // An older studio would let go of the link across, and says the file is newer.
    expect((JSON.parse(readFileSync(path, 'utf8')) as { ktbFormatVersion: number }).ktbFormatVersion).toBe(2)
    const context = await browser.newContext({ baseURL: baseURL!, serviceWorkers: 'block' })
    const fresh = await context.newPage()
    await fresh.addInitScript(() => {
      delete (window as unknown as Record<string, unknown>).showOpenFilePicker
    })
    await fresh.goto('/')
    await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
    const input = fresh.locator('input[type="file"][accept=".ktb"]')
    await input.waitFor({ state: 'attached' })
    await input.setInputFiles(path)
    await expect(fresh.getByText(/Imported 3 documents/)).toBeVisible()
    const [here, there] = [await stored(page), await stored(fresh)]
    const sorted = (all: Parameters<typeof materialsOf>[0]) => materialsOf(all).map((one) => JSON.stringify(says(one))).sort()
    expect(sorted(there)).toEqual(sorted(here))
    expect(linksOf(there.documents, materialsOf(there))).toEqual(linksOf(here.documents, materialsOf(here)))
    expect(Object.values(there.files)).toContain(CALL_BYTES)
    await context.close()

    // The page the letter was stored on, deleted for good: the letter is the project's, and the link holds.
    await page.getByRole('button', { name: 'Close the materials pane' }).click()
    await pageRow(page, words.pages[1]).click()
    await expect(writing(page)).toContainText(words.letterQuote)
    await menu(page, 'File', /^Delete "/)
    await expect(pageRow(page, words.pages[1])).toHaveCount(0)
    // In Trash it still has them, and they are listed.
    await expect.poll(async () => (await stored(page)).documents.length).toBe(2)
    await expect(rows).toHaveCount(5)
    await openLibrary(page)
    await page.getByRole('button', { name: /^Trash, / }).click()
    const row = page.locator('.doc-row', { hasText: words.pages[1] })
    await row.hover()
    await row.getByRole('button', { name: 'Delete forever' }).click()
    await page.getByRole('button', { name: 'Permanently delete' }).click()
    await expect.poll(async () => (await stored(page)).projects[0]?.sharedMaterials.map(({ title }) => title).sort()).toEqual([words.letter, words.call, words.shared].sort())
    expect(await linksNow(third.id)).toEqual([across])
  })
}
