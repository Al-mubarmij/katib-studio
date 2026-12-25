/** `arabicDownloads.spec.ts` on a phone, where a list's files are in its More (ADR 0243 §2). */
import { expect, test } from '@playwright/test'
import { LISTS, PROJECTS, studioWords, writeListsProject, type ProjectName } from './arabicDownloadsSeed'
import { writing } from './phoneDocument'
import { bar, openInstrument, openProjectByTouch, runMore, toProjectScreen } from './phoneHelpers'

for (const name of ['Arabic by its writing', 'set to Arabic, before a word of it'] as ProjectName[]) {
  test(`${name}: every list's own file is in Arabic`, async ({ page }) => {
    await writeListsProject(page, name)
    await openProjectByTouch(page, PROJECTS[name].project)
    await expect(writing(page)).toContainText(PROJECTS[name].body)
    await toProjectScreen(page)
    const check = async (list: string, buttons: readonly string[]) => {
      for (const button of buttons) {
        const words = await studioWords(page, name, () => runMore(page, button))
        expect.soft(words.match(/[A-Za-z]{3,}(?: [A-Za-z]+)*/g)?.filter((found) => found !== 'INSTRUCTIONS') ?? [], `${list}: ${button}`).toEqual([])
      }
    }
    await openInstrument(page, 'Deliverables')
    for (const { list, buttons } of LISTS) {
      await page.locator('.phone-instrument .phone-item').filter({ hasText: list }).first().locator('.phone-item__main').tap()
      await expect(bar(page).getByRole('heading', { level: 1, name: list, exact: true })).toBeVisible()
      await check(list, buttons)
      await bar(page).getByRole('button', { name: 'Back to Deliverables' }).tap()
    }
    await bar(page).getByRole('button', { name: /^Back to / }).tap()
    await openInstrument(page, 'Shorts to cut')
    await check('Shorts to cut', ['Download CSV'])
  })
}
