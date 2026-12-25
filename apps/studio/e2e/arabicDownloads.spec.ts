/**
 * A list taken from its own page is in the language the folder is (ADR 0243 §2): the project's, or
 * else the writing's. The phone's checks are `phone-arabic-downloads.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { LISTS, PROJECTS, studioWords, writeListsProject, type ProjectName } from './arabicDownloadsSeed'

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })

for (const name of Object.keys(PROJECTS) as ProjectName[]) {
  const { project, arabic } = PROJECTS[name]
  test(`${name}: every list's own file is in ${arabic ? 'Arabic' : 'English'}`, async ({ page }) => {
    await writeListsProject(page, name)
    await page.locator('.project-card', { hasText: project }).locator('.project-open').click()
    await expect(page.locator('.ProseMirror').first()).toBeVisible()
    for (const { list, buttons } of [...LISTS, { list: 'Shorts to cut', buttons: ['Download CSV'] }]) {
      if ((await treeRow(page, list).count()) === 0) await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').click()
      await treeRow(page, list).click()
      for (const button of buttons) {
        const words = await studioWords(page, name, () => page.getByRole('button', { name: button, exact: true }).click())
        if (arabic) expect.soft(words.match(/[A-Za-z]{3,}(?: [A-Za-z]+)*/g)?.filter((found) => found !== 'INSTRUCTIONS') ?? [], `${list}: ${button}`).toEqual([])
        else expect.soft(words, `${list}: ${button}`).not.toMatch(/[\u0600-\u06FF]/)
      }
    }
  })
}
