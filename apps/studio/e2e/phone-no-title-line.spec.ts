/**
 * THE DOCUMENT'S NAME IS NOT A LINE OF THE PAGE, ON A PHONE (the owner's ruling, 2026-09-26).
 *
 * The desk's half, and the reasons, are `no-title-line.spec.ts`. On a phone the name is the
 * document screen's title in the top bar, and the More's Rename… turns that title into a field
 * holding the name (`a-document-menu-in-the-title.md`, row 2): the page itself starts with the
 * writing, in every lens. In English and in Arabic, at both phone sizes ADR 0247 names, and at
 * 390×844, where the first screen is measured.
 */
import { expect, test, type Page } from '@playwright/test'
import {
  CONTENT,
  LANGUAGES,
  PHONE_SIZES,
  currentDocumentRow,
  directionFor,
  directionOf,
  openProjectByTouch,
  openStudio,
  projectNamed,
  topBarOf,
} from './phoneHelpers'
import { openDocumentMore } from './phoneDocument'

/** A document name in each language, given through the top bar's Rename…. */
const NAMES = { en: 'The Andalus script', ar: 'نص حلقة الأندلس' } as const

/** The lenses, as the View group of the More names them (`commands.ts`, `view.lens.*`). The
 *  Outline is the top bar's own button (ADR 0250), and Shorts is its filter on a phone (§6.10);
 *  neither is a row here. */
const LENSES = ['Focus lens', 'Teleprompter', 'Preview', 'Side by side'] as const

const settle = (page: Page) => page.waitForTimeout(120)

/** The More's Rename…: the title becomes a field holding the name, selected; a new name, then Done. */
async function renameFromTheTitle(page: Page, from: string, to: string): Promise<void> {
  await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Rename…' }).tap()
  const field = topBarOf(page).getByRole('textbox', { name: 'Document name' })
  await expect(field).toBeFocused()
  await expect(field).toHaveValue(from)
  expect(await field.evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd])).toEqual([0, from.length])
  expect(await field.getAttribute('enterkeyhint')).toBe('done')
  const box = await field.boundingBox()
  expect(box!.height).toBeGreaterThanOrEqual(43.5)
  await field.fill(to)
  await field.press('Enter')
  await expect(field).toHaveCount(0)
}

/** Every drawn place in the page's area where the name stands as a line of its own. */
async function nameLines(page: Page, name: string): Promise<string[]> {
  return page.evaluate((wanted) => {
    const middle = document.querySelector('main.ed-manuscript')
    if (!middle) return ['no page']
    const found: string[] = []
    for (const el of middle.querySelectorAll<HTMLElement>('*')) {
      const own = [...el.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? '')
        .join('')
        .trim()
      if (own !== wanted) continue
      const box = el.getBoundingClientRect()
      if (el.getClientRects().length === 0 || (box.width <= 1 && box.height <= 1)) continue
      found.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`)
    }
    return found
  }, name)
}

async function expectPageStartsWithTheWriting(page: Page, name: string): Promise<void> {
  const editor = page.locator('.ProseMirror').first()
  await expect(editor.locator('h1')).toHaveCount(0)
  await expect(editor.locator('.pc-title')).toHaveCount(0)
  expect(await nameLines(page, name), 'the name stands as a line on the page').toEqual([])
  const first = await editor.evaluate((root) => [...root.children].find((child) => child.getClientRects().length > 0)?.className ?? '')
  expect(first).toContain('pc-section')
}

/**
 * The lens's row, pressed; false when this kind of project leaves it out or greys it. The type's
 * instruments are the document More's first rows, the page's settings are in View options
 * (the phone design's §6.9).
 */
async function pressLens(page: Page, lens: string): Promise<boolean> {
  const more = await openDocumentMore(page)
  let menu = more
  if ((await more.getByRole('menuitemcheckbox', { name: lens, exact: true }).count()) === 0) {
    await more.getByRole('menuitem', { name: 'View options', exact: true }).tap()
    menu = page.getByRole('menu', { name: 'View options' })
    await expect(menu).toBeVisible()
  }
  const row = menu.getByRole('menuitemcheckbox', { name: lens, exact: true })
  if ((await row.count()) === 0 || (await row.getAttribute('aria-disabled')) === 'true') {
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    return false
  }
  await row.tap()
  await expect(page.getByRole('menu')).toHaveCount(0)
  return true
}

for (const size of PHONE_SIZES) {
  test.describe(`at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    for (const language of LANGUAGES) {
      const words = CONTENT[language]
      const name = NAMES[language]

      test(`${language}: the page starts with the writing in every lens, and the name is the top bar's, renamed there`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProjectByTouch(page, words.title)
        const before = (await topBarOf(page).getByRole('heading', { level: 1 }).textContent()) ?? ''
        await expectPageStartsWithTheWriting(page, before)

        await renameFromTheTitle(page, before, name)
        const title = topBarOf(page).getByRole('heading', { level: 1, name })
        await expect(title).toBeVisible()
        expect(await directionOf(title)).toBe(directionFor(language))

        await page.locator('.ProseMirror .pc-para').first().tap()
        await page.keyboard.insertText(words.text)
        await expectPageStartsWithTheWriting(page, name)

        for (const lens of LENSES) {
          if (!(await pressLens(page, lens))) continue
          // The Teleprompter, Preview and Side by side are full screens with their own way
          // back (the phone design's §6.17 to §6.19); the Focus lens is pressed off in More.
          const full = page.locator('.phone-full-screen')
          if (lens !== 'Focus lens') await expect(full).toBeVisible()
          expect(await nameLines(page, name), `${lens}: the name stands as a line`).toEqual([])
          if (lens !== 'Focus lens') {
            await full.getByRole('button', { name: /^(Done|Back to )/ }).first().tap()
            await expect(full).toHaveCount(0)
          } else await expect(pressLens(page, lens)).resolves.toBe(true)
        }
        await expectPageStartsWithTheWriting(page, name)

        // The project's screen names the document by its new name.
        await topBarOf(page).getByRole('button', { name: /^Back to / }).tap()
        await expect(currentDocumentRow(page).locator('.phone-item__line1')).toHaveText(name)
      })

      test(`${language}: ↑ and ⌘↑ stop at the first section, and typing there leaves the name`, async ({ page }) => {
        await openStudio(page)
        await projectNamed(page, words.title)
        await openProjectByTouch(page, words.title)
        const heading = page.locator('.ProseMirror .pc-heading-text').first()
        const was = (await heading.textContent()) ?? ''
        await page.locator('.ProseMirror .pc-para').first().tap()
        await page.keyboard.insertText(words.text)
        await page.keyboard.press('ArrowUp')
        await page.keyboard.press('ArrowUp')
        await page.keyboard.press('ArrowUp')
        await page.keyboard.press('Meta+ArrowUp')
        await settle(page)
        await page.keyboard.insertText('1')
        await expect(heading).toHaveText(new RegExp(`^(1${was}|${was}1)$`))
        await expect(topBarOf(page).getByRole('heading', { level: 1 })).toHaveText('Script')
      })
    }
  })
}

test.describe('at 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the first line of writing stands just under the bar, and the first screen holds more of it', async ({ page }) => {
    await openStudio(page)
    await projectNamed(page, CONTENT.en.title)
    await openProjectByTouch(page, CONTENT.en.title)
    await page.locator('.ProseMirror .pc-para').first().tap()
    await page.keyboard.insertText(
      'The river turned at the old mill and the town grew up along its bend, street by street, each house leaning a little toward the water. '.repeat(8),
    )
    await page.evaluate(() => {
      ;(document.activeElement as HTMLElement | null)?.blur()
      document.querySelector('.ed-ms-scroll')?.scrollTo(0, 0)
    })
    await settle(page)
    const measured = await page.evaluate(() => {
      const bar = document.querySelector('.phone-bar')!.getBoundingClientRect()
      const scroller = document.querySelector('.ed-ms-scroll')!.getBoundingClientRect()
      const counter = document.querySelector('.phone-counter')
      const bottom = Math.min(scroller.bottom, window.innerHeight, counter ? counter.getBoundingClientRect().top : Infinity)
      const root = document.querySelector('.ProseMirror')!
      const lines = new Set<number>()
      for (const block of root.querySelectorAll<HTMLElement>('.pc-heading-text, .pc-para')) {
        const range = document.createRange()
        range.selectNodeContents(block)
        const rects = [...range.getClientRects()].filter((rect) => rect.height > 0)
        for (const rect of rects.length > 0 ? rects : [block.getBoundingClientRect()]) {
          if (rect.top >= scroller.top - 0.5 && rect.bottom <= bottom + 0.5) lines.add(Math.round(rect.top))
        }
      }
      return {
        barBottom: bar.bottom,
        pageTop: scroller.top,
        firstLine: root.querySelector('.pc-heading')!.getBoundingClientRect().top,
        lines: lines.size,
      }
    })
    console.log(
      `390×844: first line of writing at ${measured.firstLine.toFixed(1)}px, ${(measured.firstLine - measured.pageTop).toFixed(1)}px under the page's top (bar ends at ${measured.barBottom}px); ${measured.lines} lines of writing on the first screen`,
    )
    // Before, the name's line and its rule stood above it: the first line was at 203.5px,
    // 106.5px under the page's top, and 21 lines of this text showed above the readout.
    expect(measured.firstLine - measured.pageTop).toBeLessThan(60)
    expect(measured.lines).toBeGreaterThanOrEqual(23)
  })
})
