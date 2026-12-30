/**
 * WRITE FROM IT, at the desk (ADR 0261): a count becomes a video or a podcast that opens with the
 * writer's sentence, the sentence opens the count as it stood that day, and the folder carries it; one
 * kept beside a piece puts its sentence in that piece, or goes into another project. The count itself is
 * `count.spec.ts` and `count-end.spec.ts`; a phone's is `phone-write-from-it.spec.ts`.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { answer, CAME, COUNT, countedShort, LANGUAGES, newCount, shot, SHORT, storedDocuments, writeFromIt } from './countSeed'
import { extractZip, newProject } from './helpers'
import { openLibrary } from './library'
import { stored } from './oldMaterialsHelpers'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const violations = async (page: Page, of: string) =>
  (await new AxeBuilder({ page }).include(of).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
const tree = (page: Page) => page.getByRole('tree', { name: 'Project' })
const file = async (page: Page, name: RegExp) => {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name }).first().click()
}
const window_ = (page: Page) => page.getByRole('dialog', { name: 'Write from it' })
const linked = (page: Page) => page.locator('.ProseMirror .pc-source-passage')
const saved = async (page: Page) => {
  // Pressed in the same moment as a change, on a slow machine, it can come before the change: the page then says it is unsaved, and is saved by the next.
  await expect(async () => {
    await page.keyboard.press('ControlOrMeta+s')
    await expect(page.locator('.ed-statusbar')).toContainText(/Saved/, { timeout: 2000 })
  }).toPass()
}

for (const language of LANGUAGES) {
  const w = COUNT[language]
  const s = SHORT[language]

  test(`${language}: a count becomes a video, and its sentence opens it`, async ({ page }, info) => {
    test.setTimeout(120_000)
    await newCount(page, language)
    await countedShort(page, language)
    await page.getByRole('textbox', { name: s.write }).fill(s.sentence)
    await writeFromIt(page, language).click()
    const window = window_(page)
    await expect(window.getByRole('radio')).toHaveCount(4)
    await expect(window.getByRole('radio', { name: 'YouTube video' })).toBeChecked()
    await expect(window.getByRole('combobox', { name: 'Language' })).toHaveValue(language)
    await expect(window.getByRole('button', { name: 'Add to a project…' })).toBeDisabled()
    await shot(page, `${language}-11-write-from-it`)
    expect(await violations(page, '[role="dialog"]')).toEqual([])
    await window.getByRole('button', { name: 'Create' }).click()

    // The script, with the sentence in its first part and what it rests on beside it.
    await expect(linked(page)).toHaveText(s.sentence)
    const pane = page.locator('.mr-pane')
    await expect(pane.locator('.proof--number')).toContainText(CAME[language])
    await expect(pane.locator('.proof--pile')).toContainText(w.pile)
    await expect(pane.locator('.proof--example')).toHaveCount(5)
    await shot(page, `${language}-12-in-the-piece`)
    expect(await violations(page, '.mr-pane')).toEqual([])

    // The pane closed, the count is in the tree, and the sentence opens the proof again at its number.
    const close = pane.getByRole('button', { name: /^Close/ })
    await close.click()
    await expect(tree(page).getByRole('treeitem', { name: w.question })).toBeVisible()
    await shot(page, `${language}-12-in-the-tree`, ['paper'])
    await linked(page).click({ modifiers: ['ControlOrMeta'] })
    await expect(pane.locator('.mr-page__found').first()).toBeVisible()
    // What is selected on the page is what the material's text has there.
    await expect.poll(() => page.evaluate(() => getSelection()?.toString().trim())).toBe(CAME[language])

    // It is read here, and never typed in: the one Edit is the menu bar's.
    await pane.getByRole('button', { name: /^More actions for / }).click()
    await expect(page.getByRole('menuitem', { name: /^Remove / })).toBeVisible()
    await expect(page.getByRole('menuitem', { name: 'Edit', exact: true })).toHaveCount(1)
    await page.keyboard.press('Escape')

    // An answer changed in the count since then changes nothing here.
    await close.click()
    await saved(page)
    await tree(page).getByRole('treeitem', { name: w.question }).click()
    await page.locator('.count-line__go').first().click()
    await answer(page, w.no).click()
    await expect(page.locator('.count-end__yes')).toHaveText('3')
    await saved(page)

    // Hand off, pressed on the count's own page: the piece's folder, with the count as it was.
    await page.getByRole('button', { name: 'Hand off', exact: true }).click()
    const row = page.locator('.pb-item').filter({ hasText: 'What was counted and when' })
    await expect(row.getByRole('checkbox')).toBeChecked()
    await expect(page.locator('.pb-scope')).toHaveCount(0)
    await row.scrollIntoViewIfNeeded()
    await shot(page, `${language}-13-hand-off`, ['paper'])
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Make the folder' }).click()])
    const zip = info.outputPath('folder.zip')
    await download.saveAs(zip)
    const out = info.outputPath('folder')
    extractZip(zip, out)
    const files = execFileSync('find', [out, '-name', '*count*.html'], { encoding: 'utf8' }).trim().split('\n')
    expect(files).toHaveLength(1)
    const html = readFileSync(files[0]!, 'utf8')
    expect(html).toContain(`>${CAME[language]}</p>`)
    for (const text of s.flats) expect(html).toContain(text)
    const sheet = await page.context().newPage()
    await sheet.goto(`file://${files[0]!}`)
    if (process.env.COUNT_SHOTS) await sheet.screenshot({ path: `${process.env.COUNT_SHOTS}/${info.project.name}-${language}-14-count-page.png`, fullPage: true })
    await sheet.close()

    // One project, of the new kind.
    await openLibrary(page)
    await expect(page.locator('.project-card')).toHaveCount(1)
    await expect(page.locator('.project-card')).toContainText('YouTube video')
  })

  test(`${language}: a count becomes a podcast, and is whole in a copy and in a duplicate`, async ({ page, browser, baseURL }, info) => {
    test.setTimeout(120_000)
    await page.addInitScript(() => {
      delete (globalThis as unknown as Record<string, unknown>).showSaveFilePicker
    })
    await newCount(page, language)
    await countedShort(page, language)
    // No sentence: the plain line of what was counted is there in its place.
    await writeFromIt(page, language).click()
    await window_(page).getByRole('radio', { name: 'Podcast' }).check()
    await window_(page).getByRole('button', { name: 'Create' }).click()
    await expect(linked(page)).toContainText(s.lines[0])
    await expect(page.locator('.mr-pane .proof__came')).toHaveText('4')
    await shot(page, `${language}-15-a-podcast`, ['paper'])
    await saved(page)
    // Each page with the materials its words are linked to, which are its project's (ADR 0259 point 4).
    const kept = async (on: Page) => {
      const { documents, projects } = await stored(on)
      return documents
        .map(({ formatId, projectId, materials = [], passageLinks = [] }) => {
          const all = [...materials, ...(projects.find(({ id }) => id === projectId)?.sharedMaterials ?? [])]
          const named = all.filter(({ id }) => passageLinks.some(({ material }) => material.materialId === id))
          return [formatId, named.map(({ title, body, proof }) => [title, body, proof]), passageLinks.map(({ material, manuscript }) => [material.quote, manuscript.quote])]
        })
        .sort((a, b) => String(a[0]).localeCompare(String(b[0])))
    }
    const was = await kept(page)
    expect(was.map(([formatId]) => formatId)).toEqual(['format.count', 'format.podcast-ideas', 'format.podcast-questions', 'format.podcast-solo', 'format.podcast-template'])
    expect(JSON.stringify(was)).toContain('"qnpd-heeee-he"')

    const download = page.waitForEvent('download')
    await file(page, /Download a copy/)
    const path = info.outputPath('project.ktb')
    await (await download).saveAs(path)
    const elsewhere = await browser.newContext({ baseURL: baseURL! })
    const fresh = await elsewhere.newPage()
    await fresh.addInitScript(() => {
      delete (globalThis as unknown as Record<string, unknown>).showOpenFilePicker
    })
    await openLibrary(fresh)
    await fresh.getByRole('button', { name: /Add a Project Copy/ }).click()
    const input = fresh.locator('input[type="file"][accept=".ktb"]')
    await input.waitFor({ state: 'attached' })
    await input.setInputFiles(path)
    await expect(fresh.getByText(/Imported 5 documents/)).toBeVisible()
    expect(await kept(fresh)).toEqual(was)
    await elsewhere.close()

    await openLibrary(page)
    await page.locator('.project-card').hover()
    await page.getByRole('button', { name: /^More actions for/ }).press('Enter')
    await page.getByRole('menuitem', { name: 'Duplicate', exact: true }).press('Enter')
    await page.getByRole('dialog', { name: 'Duplicate project' }).getByRole('button', { name: 'Duplicate', exact: true }).click()
    await expect(page.locator('.project-card')).toHaveCount(2)
    await expect.poll(async () => (await kept(page)).filter(([formatId]) => formatId === 'format.podcast-solo')).toEqual([was[3], was[3]])
  })

  test(`${language}: a count becomes a campaign`, async ({ page }) => {
    const s = SHORT[language]
    await newCount(page, language)
    await countedShort(page, language)
    await page.getByRole('textbox', { name: s.write }).fill(s.sentence)
    await writeFromIt(page, language).click()
    const window = page.getByRole('dialog', { name: 'Write from it' })
    await window.getByRole('radio', { name: 'Campaign' }).check()
    await window.getByRole('button', { name: 'Create' }).click()
    await expect(linked(page)).toHaveText(s.sentence)
    await expect(page.locator('.mr-pane .proof--number')).toContainText(CAME[language])
    await expect(page.getByRole('textbox', { name: 'Project name' }).or(page.getByText('Campaign', { exact: true })).first()).toBeVisible()
    await shot(page, `${language}-18-a-campaign`, ['paper'])
    await page.getByRole('button', { name: 'Hand off', exact: true }).click()
    await expect(page.locator('.pb-item').filter({ hasText: 'What was counted and when' }).getByRole('checkbox')).toBeChecked()
  })

  test(`${language}: a count beside a video goes into its script, and into another project`, async ({ page }) => {
    test.setTimeout(120_000)
    page.setDefaultTimeout(15_000)
    await openLibrary(page)
    await page.getByRole('button', { name: 'New project' }).click()
    const kinds = page.getByRole('dialog', { name: 'New project' })
    await kinds.getByRole('radio', { name: 'Podcast' }).check()
    await kinds.getByRole('button', { name: 'Create' }).click()
    await page.getByRole('button', { name: /Library/ }).first().click()
    await newProject(page)
    await page.locator('.ProseMirror').first().click()
    await page.keyboard.insertText('One line already here.')
    await expect(page.locator('.ProseMirror').first()).toContainText('One line already here.')
    await saved(page)
    await file(page, /^Add document/)
    await page.getByRole('menuitem', { name: 'Add a Count' }).click()
    await countedShort(page, language)
    await page.getByRole('textbox', { name: s.write }).fill(s.sentence)
    await saved(page)
    await writeFromIt(page, language).click()
    const window = window_(page)
    await expect(window.getByRole('radio')).toHaveCount(1)
    await expect(window.getByRole('combobox')).toHaveCount(0)
    await shot(page, `${language}-16-into-a-document`, ['paper'])
    await window.getByRole('button', { name: 'Add', exact: true }).click()
    await expect(linked(page)).toHaveText(s.sentence)
    await expect(page.locator('.ProseMirror').first()).toContainText('One line already here.')
    await expect(page.locator('.mr-pane .proof__came')).toHaveText('4')
    // One Undo takes the sentence, its link and the proof back.
    await page.locator('.ProseMirror').first().press('ControlOrMeta+z')
    await expect(linked(page)).toHaveCount(0)
    await expect(page.locator('.ProseMirror').first()).not.toContainText(s.sentence)
    await expect(page.locator('.mr-pane .proof__came')).toHaveCount(0)
    await page.keyboard.press('ControlOrMeta+Shift+z')
    await expect(linked(page)).toHaveText(s.sentence)
    await saved(page)

    // The count is as it was, and a copy of it goes into the podcast.
    if (await page.locator('.mr-pane').count()) await page.locator('.mr-pane').getByRole('button', { name: /^Close/ }).click()
    await tree(page).getByRole('treeitem', { name: w.question }).click()
    await writeFromIt(page, language).click()
    await window.getByRole('button', { name: 'Add to a project…' }).click()
    const other = page.getByRole('dialog', { name: 'Add to a project' })
    await expect(other.getByRole('radio')).toHaveCount(1)
    await shot(page, `${language}-17-add-to-a-project`, ['paper'])
    expect(await violations(page, '[role="dialog"]')).toEqual([])
    await other.getByRole('button', { name: 'Back' }).click()
    await window.getByRole('button', { name: 'Add to a project…' }).click()
    await other.getByRole('button', { name: 'Add', exact: true }).click()
    await expect(page.getByRole('banner')).toContainText('Podcast')
    await expect(page.locator('.count-end__yes')).toHaveText('4')
    await expect(page.getByRole('textbox', { name: s.write })).toHaveValue(s.sentence)
    const counts = (await storedDocuments(page)).filter(({ formatId }) => formatId === 'format.count')
    expect(counts.map(({ title }) => title)).toEqual([w.question, w.question])
    expect(counts.map(({ counted }) => counted?.map(({ text, answer: said }) => [text, said]))[1]).toEqual(counts[0]!.counted?.map(({ text, answer: said }) => [text, said]))
    expect(new Set(counts.flatMap(({ counted }) => counted?.map(({ id }) => id))).size).toBe(10)
  })
}
