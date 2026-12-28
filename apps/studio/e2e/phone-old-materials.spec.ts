/**
 * OLD DATA ON A PHONE (C9-2, ADR 0259 point 2): a project from before its materials were the project's, opened by
 * touch, written in, all its materials read from a page that never had one, and its cut given back with both links.
 * The whole of it, a version, a file and a page deleted for good, is the desk's walk (`oldMaterials.spec.ts`).
 */
import { expect, test } from '@playwright/test'
import { BEFORE, linksOf, materialsOf, putProjectFromBefore, shot, stored, TYPES, writing } from './oldMaterialsHelpers'
import { openProjectByTouch, openProjectRow, toProjectScreen } from './phoneHelpers'

for (const { id, language, formats } of [TYPES[0], TYPES[1]])
  test.describe(id, () => {
    test.use({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' })
    test('every word and every link is there', async ({ page }) => {
      test.setTimeout(90_000)
      page.setDefaultTimeout(15_000)
      const words = BEFORE[language]
      const before = await putProjectFromBefore(page, language, id, formats)
      const was = await stored(page)
      const first = before.documents[0]!
      const links = linksOf([first], materialsOf(was))
      const linksNow = async () => {
        const now = await stored(page)
        for (const one of materialsOf(was)) expect(materialsOf(now), one.title).toContainEqual(one)
        expect(now.files).toEqual(was.files)
        return linksOf(now.documents.filter((one) => one.id === first.id), materialsOf(now))
      }
      const save = async () => {
        await page.keyboard.press('ControlOrMeta+s')
        await expect.poll(async () => (await stored(page)).documents.find((one) => one.id === first.id)?.updatedAt).not.toBe(first.updatedAt)
      }

      await openProjectByTouch(page, words.project)
      await toProjectScreen(page)
      await openProjectRow(page, words.pages[2])
      await expect(writing(page)).toContainText(words.last)
      await toProjectScreen(page)
      await openProjectRow(page, 'Materials')
      const rows = page.locator('.phone-materials .phone-item')
      await expect(rows).toHaveCount(5)
      await shot(page, `${language}-old-materials`)
      await rows.filter({ hasText: words.letter }).locator('.phone-item__main').tap()
      await expect(page.locator('.phone-material .mr-page')).toContainText(words.letterQuote)
      await page.goBack()
      await expect(rows).toHaveCount(5)
      await page.goBack()

      await openProjectRow(page, words.pages[0])
      await expect(writing(page)).toContainText(words.quote)
      await writing(page).locator('.pc-para').first().tap()
      await writing(page).locator('.pc-para').first().evaluate((line) => getSelection()!.setPosition(line, line.childNodes.length))
      await page.waitForTimeout(100)
      await page.keyboard.insertText(' أولًا one')
      await save()
      expect(await linksNow()).toEqual(links)

      await toProjectScreen(page)
      await openProjectRow(page, 'Cuts')
      await page.locator('.phone-cuts .phone-item__main').first().tap()
      await page.locator('.phone-cuts--cut').getByRole('button', { name: 'Restore', exact: true }).tap()
      await expect(writing(page)).toContainText(words.cutQuote)
      await page.keyboard.press('ControlOrMeta+s')
      await expect.poll(linksNow).toEqual([
        ...links,
        `${first.title} · ${words.call} · “${words.cutQuote}” in “${words.cutQuote}” · attached attached`,
        `${first.title} · ${words.report} · under ${words.sections[2]}`,
      ].sort())
    })
  })
