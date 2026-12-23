/**
 * CLOSING FIND, ON THE DESK (ADR 0046; ADR 0246, the checks first).
 *
 * The job: the writer finds a word, closes Find and goes on writing there. Escape or Close gives
 * the keyboard back to the page, on the match Find was at, or where the caret was when nothing was
 * found. A writer who had gone back to the page by themself keeps their place.
 */
import { expect, test, type Page } from '@playwright/test'
import { LANGUAGES, OPENING, PIECE, writePiece } from './undoSteps'

test.use({ viewport: { width: 1440, height: 900 } })

const bar = (page: Page) => page.getByRole('search', { name: 'Find and replace' })
const body = (page: Page, index: number) => page.locator('.ProseMirror .pc-section').nth(index)
const caret = (page: Page) => page.evaluate(() => {
  const chosen = getSelection()!
  return { onPage: document.activeElement?.closest('.ProseMirror') !== null && document.activeElement !== document.body, words: chosen.toString() }
})

async function find(page: Page, words: string): Promise<void> {
  await page.keyboard.press('ControlOrMeta+f')
  const field = bar(page).getByRole('textbox', { name: 'Find in document' })
  await expect(field).toBeFocused()
  await field.fill(words)
}

for (const language of LANGUAGES) {
  test.describe(`closing Find, ${language === 'ar' ? 'an Arabic' : 'an English'} project`, () => {
    // A word the piece has, and where in it the writer begins.
    const word = PIECE[language].quote.split(' ')[0]!

    test.beforeEach(async ({ page }) => {
      await writePiece(page, language)
      await page.locator('.project-card', { hasText: PIECE[language].project }).locator('.project-open').click()
      await expect(page.locator('.ProseMirror').first()).toBeVisible(OPENING)
      await body(page, 1).locator('p').last().click()
      await page.keyboard.press('End')
      await page.waitForTimeout(80)
    })

    for (const close of ['Escape', 'Close'] as const) {
      test(`${close} leaves the match chosen on the page, and the next words are written there`, async ({ page }) => {
        await find(page, word)
        await expect(bar(page)).toContainText(/1 of \d/)
        if (close === 'Escape') await page.keyboard.press('Escape')
        else await bar(page).getByRole('button', { name: 'Close find and replace' }).click()
        await expect(bar(page)).toHaveCount(0)
        await expect.poll(() => caret(page)).toEqual({ onPage: true, words: word })
        // At once: Find's marks are off the page by now, so nothing puts the selection back.
        await page.keyboard.press(language === 'ar' ? 'ArrowLeft' : 'ArrowRight')
        await page.waitForTimeout(80)
        await page.keyboard.type('777')
        await expect(page.locator('.ProseMirror')).toContainText(`${word}777`)
      })
    }

    test('with nothing found, the caret is where it was', async ({ page }) => {
      await find(page, 'zzzz')
      await expect(bar(page)).toContainText('No results')
      await page.keyboard.press('Escape')
      await expect(bar(page)).toHaveCount(0)
      await page.waitForTimeout(80)
      await page.keyboard.type('777')
      await expect(body(page, 1).locator('p').last()).toHaveText(/777$/)
    })

    test('a writer already back on the page keeps their place', async ({ page }) => {
      await find(page, word)
      await body(page, 1).locator('p').last().click()
      await page.keyboard.press('End')
      await page.waitForTimeout(80)
      await page.keyboard.press('Escape')
      await expect(bar(page)).toHaveCount(0)
      await page.keyboard.type('777')
      await expect(body(page, 1).locator('p').last()).toHaveText(/777$/)
    })
  })
}
