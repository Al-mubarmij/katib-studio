/**
 * ANOTHER TAB OF THIS BROWSER (the fix after ACCT-9): what the studio shows of its stores is
 * read again when a store changes, whichever tab wrote it (`storeChanges.ts`). In a real browser,
 * because the channel between two tabs is the one thing the unit tests' two doors in one page
 * cannot prove (`anotherTab.test.tsx`). Two pages in one context are two tabs over the same
 * IndexedDB and `localStorage`, and neither is ever reloaded here.
 */
import { expect, test, type Page } from '@playwright/test'
import { focusCanvas, newProject } from './helpers'
import { openLibrary } from './library'

const WORDS = {
  en: { line: 'Written in the other tab.', name: 'Renamed in the other tab' },
  ar: { line: 'كُتب هذا في النافذة الأخرى.', name: 'مشروع عن الأندلس' },
} as const

/** A second tab of the same browser, on the front door. */
async function anotherTab(page: Page): Promise<Page> {
  const there = await page.context().newPage()
  await openLibrary(there)
  await expect(there.locator('.project-card').first()).toBeVisible()
  return there
}

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]

  test.describe(`another tab (${language})`, () => {
    test('a Save and a text size in one tab show on the other tab’s page at once', async ({ page }) => {
      await newProject(page)
      const there = await anotherTab(page)
      await there.locator('.project-card .project-open').first().click()
      await expect(there.locator('.ProseMirror').first()).toBeVisible()

      // Saved here: the other tab's page, with nothing on it waiting for Save, shows the words.
      // Arabic goes in whole, as a keyboard's composed text does; typed key by key, Firefox's
      // caret moves inside a right-to-left run as it goes (`madeOnTheAccount.spec.ts`'s idiom).
      await focusCanvas(page)
      if (language === 'ar') await page.keyboard.insertText(words.line)
      else await page.keyboard.type(words.line)
      await page.keyboard.press('ControlOrMeta+S')
      await expect(there.locator('.ProseMirror').first()).toContainText(words.line)

      // A preference set here is the other tab's too.
      await page.getByRole('menuitem', { name: 'View', exact: true }).click()
      await page.getByRole('menuitem', { name: 'Text size' }).click()
      await page.getByRole('menuitemcheckbox', { name: 'Large', exact: true }).click()
      await expect(page.locator('.ed-root')).toHaveAttribute('data-text-size', 'large')
      await expect(there.locator('.ed-root')).toHaveAttribute('data-text-size', 'large')
    })

    test('a project renamed, then moved to the Trash, in one tab does both on the other tab’s front door', async ({ page }) => {
      await newProject(page)
      await openLibrary(page)
      const there = await anotherTab(page)

      const open = page.locator('.project-card .project-open').first()
      await open.focus()
      await page.keyboard.press('F2')
      await expect(page.locator('.project-name-input')).toBeFocused()
      await page.keyboard.type(words.name)
      await page.keyboard.press('Enter')
      await expect(there.locator('.project-card .project-name').first()).toHaveText(words.name)

      // The card's quiet corner control shows on hover (`rtl.spec.ts`'s idiom).
      const card = page.locator('.project-card').first()
      await card.hover()
      await card.getByRole('button', { name: `More actions for ${words.name}` }).click()
      await page.getByRole('menuitem', { name: 'Move to trash' }).click()
      await expect(there.getByRole('button', { name: /^Trash, / })).toBeVisible()
      await expect(there.locator('.project-card .project-name', { hasText: words.name })).toHaveCount(0)
    })
  })
}
