/**
 * A TRANSLATION'S ROWS KEEP THEIR PLACE, ON THE DESK (ADR 0053). Typed with the keyboard, a letter at a
 * time, because the fault it guards moved the words at the first letter: a paragraph translated before
 * the ones above it, and one emptied to be written again, stay beside their own paragraph, now and
 * after a save and a reload. The phone's is `phone-translation-rows.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { DUBBED, writeDubbedProject } from './dubbingSeed'
import { reloadInLibrary } from './library'

const treeRow = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) })
const field = (page: Page, section: string, paragraph: number) => page.getByRole('textbox', { name: `${section}, paragraph ${paragraph}, in this language`, exact: true })

async function translations(page: Page, language: 'en' | 'ar'): Promise<void> {
  await page.locator('.project-card', { hasText: DUBBED[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  if ((await treeRow(page, 'Translations').count()) === 0) await treeRow(page, 'Deliverables').locator('.pt-twisty-hit').click()
  await treeRow(page, 'Translations').click()
  await expect(page.getByRole('heading', { level: 1, name: 'Translations' })).toBeVisible()
}

test.use({ viewport: { width: 1440, height: 900 } })

for (const language of ['en', 'ar'] as const) {
  test(`${language}: a later paragraph first, and one emptied and written again`, async ({ page }) => {
    const words = DUBBED[language]
    const [section] = words.sections
    await writeDubbedProject(page, language)
    await translations(page, language)

    // The second of five is emptied, and the ones after it stay.
    await field(page, section, 2).fill('')
    for (const at of [3, 4]) await expect(field(page, section, at)).toHaveValue(words.lines[at - 1]!)
    await field(page, section, 2).pressSequentially('one two')
    await expect(field(page, section, 2)).toHaveValue('one two')
    await expect(field(page, section, 3)).toHaveValue(words.lines[2])

    // Enter at the end of a middle row starts a line in it, for the words typed next.
    await field(page, section, 3).click()
    // Not End: in Firefox it stops inside a line that holds both directions.
    await field(page, section, 3).evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(el.value.length, el.value.length))
    await page.keyboard.press('Enter')
    await page.keyboard.type('three')
    await expect(field(page, section, 3)).toHaveValue(`${words.lines[2]}\nthree`)
    await expect(field(page, section, 4)).toHaveValue(words.lines[3])
    await field(page, section, 3).fill(words.lines[2])

    // A new language, its fourth paragraph first.
    await page.getByRole('combobox', { name: 'Add a language' }).selectOption('es')
    await field(page, section, 4).click()
    await page.keyboard.type('no oímos nada')
    await expect(field(page, section, 4)).toHaveValue('no oímos nada')
    for (const at of [1, 2, 3, 5]) await expect(field(page, section, at)).toHaveValue('')

    await page.keyboard.press('ControlOrMeta+s')
    await expect(page.getByText(/^Saved/).first()).toBeVisible()
    await reloadInLibrary(page)
    await translations(page, language)
    await page.getByRole('button', { name: 'Spanish', exact: true }).click()
    await expect(field(page, section, 4)).toHaveValue('no oímos nada')
    await expect(field(page, section, 2)).toHaveValue('')
  })
}
