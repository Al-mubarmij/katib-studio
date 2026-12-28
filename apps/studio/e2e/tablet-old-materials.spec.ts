/**
 * OLD DATA ON A TABLET (C9-2, ADR 0259 point 2), upright and on its side, by touch: a project from before its
 * materials were the project's has all of them on a page that never had one, and its cut comes back with both
 * links. The whole of it is the desk's walk (`oldMaterials.spec.ts`).
 */
import { expect, test } from '@playwright/test'
import { BEFORE, linksOf, materialsOf, pageRow, putProjectFromBefore, shot, stored, TYPES, tree, writing } from './oldMaterialsHelpers'

for (const [{ id, language, formats }, width, height] of [[TYPES[0], 744, 1133], [TYPES[1], 1366, 1024]] as const)
  test.describe(`${id}, ${width}×${height}`, () => {
    test.use({ viewport: { width, height }, serviceWorkers: 'block' })
    test('every word and every link is there', async ({ page }) => {
      test.setTimeout(90_000)
      page.setDefaultTimeout(15_000)
      const words = BEFORE[language]
      const before = await putProjectFromBefore(page, language, id, formats)
      const was = await stored(page)
      const first = before.documents[0]!
      const linksNow = async () => {
        const now = await stored(page)
        for (const one of materialsOf(was)) expect(materialsOf(now), one.title).toContainEqual(one)
        expect(now.files).toEqual(was.files)
        return linksOf(now.documents.filter((one) => one.id === first.id), materialsOf(now))
      }
      await page.locator('.project-card', { hasText: words.project }).locator('.project-open').tap()
      await expect(writing(page)).toBeVisible()
      const open = async (title: string, text: string) => {
        if (!(await tree(page).isVisible())) await page.getByRole('button', { name: 'Show navigator' }).first().tap()
        await pageRow(page, title).tap()
        await expect(writing(page)).toContainText(text)
      }
      await open(words.pages[2], words.last)
      const branch = page.locator('[data-materials-branch]')
      if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.tap()
      const rows = page.locator('[data-tree-material-id]')
      await expect(rows).toHaveCount(5)
      await rows.filter({ hasText: words.letter }).tap()
      await expect(page.locator('.mr-page')).toContainText(words.letterQuote)
      await shot(page, `${language}-old-letter`)

      await open(words.pages[0], words.quote)
      await tree(page).getByRole('treeitem').filter({ hasText: /^Cuts/ }).first().tap()
      await page.locator('.ed-cuts-item').getByRole('button', { name: 'Restore', exact: true }).tap()
      await expect(writing(page)).toContainText(words.cutQuote)
      await page.locator('.phone-bar').getByRole('button', { name: 'Save', exact: true }).tap()
      await expect.poll(linksNow).toEqual([
        ...linksOf([first], materialsOf(was)),
        `${first.title} · ${words.call} · “${words.cutQuote}” in “${words.cutQuote}” · attached attached`,
        `${first.title} · ${words.report} · under ${words.sections[2]}`,
      ].sort())
    })
  })
