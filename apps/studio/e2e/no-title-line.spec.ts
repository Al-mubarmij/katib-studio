/**
 * THE DOCUMENT'S NAME IS NOT A LINE OF THE PAGE, ON THE DESK (the owner's ruling, 2026-09-26).
 *
 * The owner, on the page's first line ("Script", «النص»): it is contextual, it is big, it takes
 * room nothing justifies, and it looks made up. Google Docs, Word, Pages and Scrivener show a
 * document's name in the title bar, the top bar or the binder, never as a line of the page. The
 * studio shows it in the bar above the page, after the project's name, and in the Navigator's
 * row, so the page starts with the writing (`canvas/titleOffPage.ts`). The phone's half is
 * `phone-no-title-line.spec.ts`, the tablet's `tablet-no-title-line.spec.ts`.
 *
 * What a writer does here, in English and in Arabic:
 *  · opens a project and finds the first section at the top of the page, in every lens;
 *  · walks up from the writing with ↑, ⌘↑ and Ctrl+Home, and types: the words land in the
 *    first section and the name does not change;
 *  · selects all, by ⌘A and by Edit ▸ Select All, and types: the name does not change;
 *  · finds the name: it is not in the writing, so there is nothing to find;
 *  · pastes at the top: the paste lands in the writing;
 *  · reads the name in the bar, "project / document", with the Navigator shown and hidden;
 *  · renames the document by a click on that name and by File ▸ Rename… (a field in the bar),
 *    and by the row's own Rename… (a field in the row): Enter or a click away keeps the new
 *    name, Escape the old one, and the Markdown export, which prints the name at its head,
 *    prints the new one;
 *  · on the Brief, where the bar names no document, File ▸ Rename… renames in the row;
 *  · at 1280 and 1440, gives the document a long name, and the bar shows it whole.
 */
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { wordInLanguage } from '@katib/core'
import { landingSeed, projectTypeFor } from '@katib/packs'
import { newProject } from './helpers'

const SEED = landingSeed(projectTypeFor('project.long-video'))
if (!SEED) throw new Error('the video type has no landing document')

const LANGUAGES = {
  en: {
    name: wordInLanguage({ label: SEED.title, labels: SEED.titleLabels }, 'en'),
    renamed: 'The Andalus episode',
    again: 'Notes on Cordoba',
    long: 'The Andalus episode, second cut for the client',
    longProject: 'A history of al-Andalus in six episodes',
    text: 'The river turned at the old mill.',
    word: 'river',
  },
  ar: {
    name: wordInLanguage({ label: SEED.title, labels: SEED.titleLabels }, 'ar'),
    renamed: 'حلقة عن الأندلس',
    again: 'ملاحظات عن قرطبة',
    long: 'حلقة الأندلس، النسخة الثانية للعميل بعد المراجعة',
    longProject: 'تاريخ الأندلس في ست حلقات مصورة',
    text: 'هذه فقرة عربية كاملة.',
    word: 'عربية',
  },
} as const
type Language = keyof typeof LANGUAGES

/** The lenses on the status bar, each a toggle (`statusBar.spec.ts`'s cluster). */
const LENSES = ['Focus', 'Skim', 'Shorts', 'Coverage', 'Teleprompter', 'Preview'] as const

/** Let the engine take a click's caret before the next key (`sections.spec.ts` waits the same). */
const settle = (page: Page) => page.waitForTimeout(120)

const statusButton = (page: Page, name: string) =>
  page.locator('.ed-statusbar').getByRole('button', { name, exact: true })

/** The open document's row in the Navigator. */
const documentRow = (page: Page) => page.getByRole('tree', { name: 'Project' }).locator('[aria-current="page"]')

async function openIn(page: Page, language: Language): Promise<void> {
  await newProject(page)
  if (language === 'ar') {
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Language' }).click()
    await page.getByRole('menu', { name: 'Language' }).getByRole('menuitemcheckbox', { name: 'Arabic', exact: true }).click()
  }
  await expect(documentRow(page)).toHaveText(LANGUAGES[language].name)
}

/**
 * Every place in the middle of the window where the name stands as a line of its own, less
 * the column heads of Side by side, which name each column as a tab does.
 */
async function nameLines(page: Page, name: string): Promise<string[]> {
  return page.evaluate((wanted) => {
    const middle = document.querySelector('.ed-centre')
    if (!middle) return ['no middle']
    const found: string[] = []
    for (const el of middle.querySelectorAll<HTMLElement>('*')) {
      if (el.closest('.ed-sbs-head')) continue
      const own = [...el.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? '')
        .join('')
        .trim()
      if (own !== wanted) continue
      // Drawn, and more than the one pixel a name for screen readers takes (`w-visually-hidden`).
      const box = el.getBoundingClientRect()
      if (el.getClientRects().length === 0 || (box.width <= 1 && box.height <= 1)) continue
      found.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`)
    }
    return found
  }, name)
}

/** The first-level headings drawn in the middle, less the page's one for screen readers. */
const drawnTopHeadings = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.ed-centre h1')]
      .filter((el) => {
        const box = el.getBoundingClientRect()
        return el.getClientRects().length > 0 && (box.width > 1 || box.height > 1)
      })
      .map((el) => el.textContent ?? ''),
  )

/** The page starts with its first section: no name above it, and its heading the first thing drawn. */
async function expectPageStartsWithTheWriting(page: Page, name: string): Promise<void> {
  const editor = page.locator('.ProseMirror').first()
  await expect(editor.locator('h1')).toHaveCount(0)
  await expect(editor.locator('.pc-title')).toHaveCount(0)
  expect(await nameLines(page, name), 'the name stands as a line in the middle').toEqual([])
  const first = await editor.evaluate((root) => {
    const shown = [...root.children].find((child) => child.getClientRects().length > 0)
    return shown?.className ?? ''
  })
  expect(first).toContain('pc-section')
}

/** The first section's heading, as the page holds it. */
const firstHeading = (page: Page) => page.locator('.ProseMirror .pc-heading-text').first()

/** Put a line in the first section's first paragraph, with the caret after it. */
async function writeInFirstSection(page: Page, text: string): Promise<void> {
  await page.locator('.ProseMirror .pc-para').first().click()
  await settle(page)
  await page.keyboard.insertText(text)
}

/** The open document's name in the bar above the page, after the project's. */
const barName = (page: Page) => page.locator('.ed-topbar .ed-document-name')

/** A new video project is named after its type until the writer renames it. */
const PROJECT_NAME = projectTypeFor('project.long-video').label

/** File ▸ Rename…, a new name typed in the field it opens in the bar, and Enter. */
async function renameFromFileMenu(page: Page, name: string): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Rename…' }).click()
  const field = page.locator('.ed-topbar').getByRole('textbox', { name: 'Document name' })
  await expect(field).toBeFocused()
  await field.fill(name)
  await field.press('Enter')
  await expect(field).toHaveCount(0)
}

for (const language of ['en', 'ar'] as const) {
  const words = LANGUAGES[language]

  test.describe(`${language}: the page`, () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('starts with the first section, in the Script lens and every other lens, and the name stays in the bar and the Navigator', async ({ page }) => {
      await openIn(page, language)
      await writeInFirstSection(page, words.text)
      await expectPageStartsWithTheWriting(page, words.name)

      // The first line of writing stands near the top of the page's scroller, with no line of
      // 61px and its rule above it (before this change the heading stood at 287px, 149px down).
      const gap = await page.evaluate(() => {
        const scroller = document.querySelector('.ed-ms-scroll')!.getBoundingClientRect()
        const heading = document.querySelector('.ProseMirror .pc-heading')!.getBoundingClientRect()
        return heading.top - scroller.top
      })
      console.log(`first line of writing: ${gap.toFixed(1)}px under the top of the page's scroller`)
      expect(gap).toBeLessThan(100)

      for (const lens of LENSES) {
        const toggle = statusButton(page, lens)
        if ((await toggle.count()) === 0 || (await toggle.getAttribute('aria-disabled')) === 'true') continue
        await toggle.click()
        await expect(toggle).toHaveAttribute('aria-pressed', 'true')
        expect(await nameLines(page, words.name), `${lens}: the name stands as a line`).toEqual([])
        expect(await drawnTopHeadings(page), `${lens}: a first-level heading on the page`).toEqual([])
        await toggle.click()
        await expect(toggle).toHaveAttribute('aria-pressed', 'false')
      }
      await expectPageStartsWithTheWriting(page, words.name)
      await expect(documentRow(page)).toHaveText(words.name)
      await expect(barName(page)).toHaveText(words.name)
    })

    test('↑, ⌘↑ and Ctrl+Home stop at the first section: typing lands in the writing and the name stays', async ({ page }) => {
      await openIn(page, language)
      await writeInFirstSection(page, words.text)
      const heading = await firstHeading(page).textContent()

      await page.keyboard.press('ArrowUp')
      await page.keyboard.press('ArrowUp')
      await page.keyboard.press('ArrowUp')
      await page.keyboard.press('ArrowUp')
      await settle(page)
      await page.keyboard.insertText('1')
      await expect(firstHeading(page)).toContainText('1')

      await page.keyboard.press('Meta+ArrowUp')
      await settle(page)
      await page.keyboard.insertText('2')
      await page.keyboard.press('Control+Home')
      await settle(page)
      await page.keyboard.press('ArrowLeft')
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Meta+ArrowUp')
      await page.keyboard.press('ArrowUp')
      await settle(page)
      await page.keyboard.insertText('3')

      // Every key landed in the first section's heading, and nowhere above it.
      const now = (await firstHeading(page).textContent()) ?? ''
      expect(now.length).toBe((heading ?? '').length + 3)
      for (const digit of ['1', '2', '3']) expect(now).toContain(digit)
      await expect(documentRow(page)).toHaveText(words.name)
      await expectPageStartsWithTheWriting(page, words.name)
    })

    test('Select all selects the writing only: typing over it, by ⌘A and by Edit ▸ Select All, leaves the name', async ({ page }) => {
      await openIn(page, language)
      await writeInFirstSection(page, words.text)

      await page.keyboard.press('Meta+a')
      await page.keyboard.press('Meta+a')
      const chosen = await page.evaluate(() => window.getSelection()?.toString() ?? '')
      expect(chosen).toContain(words.text)
      await page.keyboard.insertText('X')
      await expect(page.locator('.ProseMirror').first()).toContainText('X')
      await expect(documentRow(page)).toHaveText(words.name)
      await expectPageStartsWithTheWriting(page, words.name)

      await page.locator('.ProseMirror .pc-heading-text').first().click()
      await settle(page)
      await page.getByRole('menuitem', { name: 'Edit', exact: true }).click()
      await page.getByRole('menu', { name: 'Edit' }).getByRole('menuitem', { name: 'Select All' }).click()
      await settle(page)
      await page.keyboard.insertText('Y')
      await expect(page.locator('.ProseMirror').first()).toContainText('Y')
      await expect(documentRow(page)).toHaveText(words.name)
      await expectPageStartsWithTheWriting(page, words.name)
    })

    test('the name is not in the writing, so Find finds nothing of it, and a paste at the top lands in the writing', async ({ page }) => {
      await openIn(page, language)
      await writeInFirstSection(page, words.text)

      await page.keyboard.press('Meta+f')
      const find = page.getByRole('textbox', { name: 'Find in document' })
      await expect(find).toBeFocused()
      await find.fill(words.name)
      await expect(page.getByRole('button', { name: 'Next match' })).toBeDisabled()
      await find.fill(words.word)
      await expect(page.getByRole('button', { name: 'Next match' })).toBeEnabled()
      await page.getByRole('button', { name: 'Close find and replace' }).click()

      // A paste at the very top of the page: the first paragraph, copied with ⌘C, pasted with
      // ⌘V after ⌘↑. It lands in the first section's heading, above which there is nothing.
      await page.locator('.ProseMirror .pc-para').first().click()
      await settle(page)
      await page.keyboard.press('Meta+a')
      await page.keyboard.press('Meta+c')
      await firstHeading(page).click()
      await settle(page)
      await page.keyboard.press('Meta+ArrowUp')
      await settle(page)
      await page.keyboard.press('Meta+v')
      await expect(firstHeading(page)).toContainText(words.text)
      await expect(documentRow(page)).toHaveText(words.name)
      await expectPageStartsWithTheWriting(page, words.name)
    })

    test('the bar names the document after the project; a click, File ▸ Rename… and the row\'s Rename… rename it, and the export prints the new name', async ({ page }) => {
      await openIn(page, language)
      const bar = page.locator('.ed-topbar')
      const barField = bar.getByRole('textbox', { name: 'Document name' })

      // The bar: the project's name, a slash, the document's name.
      await expect(barName(page)).toHaveText(words.name)
      expect(await bar.locator('.ed-project-name, .ed-path-sep, .ed-document-name').allTextContents()).toEqual([
        PROJECT_NAME,
        '/',
        words.name,
      ])

      // File ▸ Rename…: the bar's name becomes a field, holding the name, selected. Escape
      // keeps the name and gives the keyboard back to it.
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Rename…' }).click()
      await expect(barField).toBeFocused()
      await expect(barField).toHaveValue(words.name)
      expect(await barField.evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd])).toEqual([
        0,
        words.name.length,
      ])
      await barField.fill(words.again)
      await barField.press('Escape')
      await expect(barField).toHaveCount(0)
      await expect(barName(page)).toHaveText(words.name)
      await expect(barName(page)).toBeFocused()

      // A click on the name opens the same field; Enter keeps what is typed.
      await barName(page).click()
      await expect(barField).toBeFocused()
      await barField.fill(words.renamed)
      await barField.press('Enter')
      await expect(barName(page)).toHaveText(words.renamed)
      await expect(documentRow(page)).toHaveText(words.renamed)
      await expectPageStartsWithTheWriting(page, words.renamed)

      // A click away keeps it too.
      await barName(page).click()
      await barField.fill(words.again)
      await page.locator('.ProseMirror .pc-para').first().click()
      await expect(barField).toHaveCount(0)
      await expect(barName(page)).toHaveText(words.again)

      // The row's own menu renames in the row: right-click, Rename…, type, Enter.
      await documentRow(page).click({ button: 'right' })
      await page.getByRole('menu', { name: 'Document' }).getByRole('menuitem', { name: 'Rename…' }).click()
      const rowField = page.getByRole('tree', { name: 'Project' }).getByRole('textbox', { name: 'Document name' })
      await expect(rowField).toBeFocused()
      await expect(barField).toHaveCount(0)
      await rowField.fill(words.renamed)
      await rowField.press('Enter')
      await expect(documentRow(page)).toHaveText(words.renamed)
      await expect(barName(page)).toHaveText(words.renamed)

      // With the Navigator hidden the name still shows, in the bar, and File ▸ Rename…
      // renames it there without bringing the Navigator back.
      await statusButton(page, 'Navigator').click()
      await expect(page.getByRole('tree', { name: 'Project' })).toHaveCount(0)
      await expect(barName(page)).toHaveText(words.renamed)
      await renameFromFileMenu(page, words.again)
      await expect(barName(page)).toHaveText(words.again)
      await expect(page.getByRole('tree', { name: 'Project' })).toHaveCount(0)
      await renameFromFileMenu(page, words.renamed)

      // The Markdown export prints the name at its head, as it did: the new one.
      const download = page.waitForEvent('download')
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menuitem', { name: 'Export', exact: true }).click()
      await page.getByRole('menuitem', { name: 'Markdown (.md)' }).click()
      const file = await (await download).path()
      expect(readFileSync(file, 'utf8').split('\n')[0]).toBe(`# ${words.renamed}`)
    })

    test('while the Brief fills the middle, the bar names no document, and File ▸ Rename… renames in the row', async ({ page }) => {
      await openIn(page, language)
      await page.getByRole('tree', { name: 'Project' }).getByRole('treeitem', { name: 'Brief', exact: true }).click()
      await expect(barName(page)).toHaveCount(0)
      await page.getByRole('menuitem', { name: 'File', exact: true }).click()
      await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Rename…' }).click()
      const rowField = page.getByRole('tree', { name: 'Project' }).getByRole('textbox', { name: 'Document name' })
      await expect(rowField).toBeFocused()
      await rowField.fill(words.renamed)
      await rowField.press('Enter')
      // The Brief's row is the current one now; the document's row is found by its document.
      await expect(page.getByRole('tree', { name: 'Project' }).locator('[data-tree-document-id]').first()).toHaveText(
        words.renamed,
      )
      // Back to the writing, and the bar names it again.
      await page.locator('.ed-topbar').getByRole('button', { name: `Back to “${words.renamed}”` }).click()
      await expect(barName(page)).toHaveText(words.renamed)
    })

    for (const width of [1280, 1440]) {
      test(`at ${width}px a long name shows whole in the bar`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await openIn(page, language)
        // The project's name is long too: the bar's longest row (a double-click renames it).
        await page.locator('.ed-topbar .ed-project-name').dblclick()
        const projectField = page.locator('.ed-topbar').getByRole('textbox', { name: 'Project name' })
        await projectField.fill(words.longProject)
        await projectField.press('Enter')
        await renameFromFileMenu(page, words.long)
        await expect(barName(page)).toHaveText(words.long)
        const shown = await barName(page).evaluate((el) => ({
          width: el.getBoundingClientRect().width,
          cut: el.scrollWidth > el.clientWidth + 1,
        }))
        console.log(
          `${language} at ${width}px: "${words.long}", ${words.long.length} characters, ${shown.width.toFixed(0)}px wide, cut off: ${shown.cut}`,
        )
        expect(shown.cut).toBe(false)
        await expectInsideTheBar(page)
      })
    }
  })
}

/** Every control of the bar stands inside the window: nothing is pushed off its end. */
async function expectInsideTheBar(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const bar = document.querySelector('.ed-topbar')!
    return bar.scrollWidth - bar.clientWidth
  })
  expect(overflow).toBeLessThanOrEqual(0)
  const handoff = await page.locator('.ed-topbar .ed-handoff').boundingBox()
  expect(handoff && handoff.x + handoff.width).toBeLessThanOrEqual(page.viewportSize()!.width)
}

test('a campaign\'s Side by side draws no line for any document\'s name on its page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  await page.getByRole('menu', { name: 'New project' }).getByRole('menuitem', { name: /Campaign/ }).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  const name = (await documentRow(page).textContent()) ?? ''
  await expectPageStartsWithTheWriting(page, name)
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  const row = page.getByRole('menu', { name: 'View' }).getByRole('menuitemcheckbox', { name: 'Side by side' })
  await row.click()
  await expect(page.locator('.ed-sbs-head').first()).toBeVisible()
  expect(await nameLines(page, name)).toEqual([])
  expect(await drawnTopHeadings(page)).toEqual([])
})
