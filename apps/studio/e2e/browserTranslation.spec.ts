/**
 * A browser that translates the page must leave the studio alone.
 *
 * Chrome, Edge and Samsung Internet offer to translate an English page for a reader whose
 * browser is in Arabic. Translation rewrites the page in place: each text node is taken out
 * and two nested `<font>` elements holding the translated words are put where it was. React
 * still holds the node that was taken out, so the next change that removes or moves it throws
 * (facebook/react#11538), and ProseMirror reads a change under its page as typing.
 *
 * Playwright's Chromium has no translation service, so `translateThePage` does to the page
 * what the service does, by the service's own published rules: no offer at all on a page whose
 * head says `<meta name="google" content="notranslate">`, and no rewriting inside an element
 * marked `translate="no"` or `class="notranslate"`. A real Chrome with translation on is the
 * one thing this cannot stand in for.
 */
import { expect, test, type Page } from '@playwright/test'
import { focusCanvas, newProject, typeInCanvas } from './helpers'
import { openLibrary } from './library'

/** How many text nodes a translating browser would rewrite, having rewritten them. */
const translateThePage = (page: Page): Promise<number> =>
  page.evaluate(() => {
    if (document.querySelector('meta[name="google"][content="notranslate"]')) return 0
    const kept = (node: Node): boolean => {
      for (let el = node.parentElement; el; el = el.parentElement) {
        if (el.classList.contains('notranslate')) return true
        const mark = el.getAttribute('translate')
        if (mark === 'no') return true
        if (mark === 'yes' || mark === '') return false
      }
      return false
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const nodes: Text[] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!parent || parent.closest('script, style')) continue
      if (!node.nodeValue?.trim() || kept(node)) continue
      nodes.push(node as Text)
    }
    for (const node of nodes) {
      const outer = document.createElement('font')
      const inner = document.createElement('font')
      outer.style.verticalAlign = inner.style.verticalAlign = 'inherit'
      inner.textContent = 'مترجم'
      outer.append(inner)
      node.replaceWith(outer)
    }
    return nodes.length
  })

test.describe('a translating browser', () => {
  test('is told not to translate the studio, by the three marks browsers read', async ({ page }) => {
    await openLibrary(page)
    const marks = await page.evaluate(() => ({
      attribute: document.documentElement.getAttribute('translate'),
      className: document.documentElement.classList.contains('notranslate'),
      meta: document.querySelector('meta[name="google"]')?.getAttribute('content') ?? null,
    }))
    expect(marks).toEqual({ attribute: 'no', className: true, meta: 'notranslate' })
  })

  test('rewrites nothing, and the studio goes on working', async ({ page }) => {
    // The preview has no account server beside it; WebKit reports that refused request as
    // a page error, and it is not the studio's.
    const errors: string[] = []
    page.on('pageerror', (error) => {
      if (!error.message.includes('/api/')) errors.push(error.message)
    })
    await newProject(page)
    await typeInCanvas(page, 'The words are mine. ')

    expect(await translateThePage(page)).toBe(0)

    // The changes that take text out of the page and put other text in: typing, a menu
    // opened and closed, and the way back to the library.
    await typeInCanvas(page, 'So are these.')
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Back to the Library' }).click()
    await expect(page.getByRole('button', { name: 'New project' })).toBeVisible()
    expect(errors).toEqual([])
  })

  for (const [language, words] of [
    ['English', 'The words are mine.'],
    ['Arabic', 'هذه كلماتي أنا.'],
  ] as const) {
    test(`leaves the writer's ${language} words as written, with the browser's spelling check on`, async ({ page }) => {
      await newProject(page)
      // Put in whole, as a paste or a keyboard's word is: this check is about what a
      // translating browser does to words on the page, not about how they were typed.
      await focusCanvas(page)
      await page.keyboard.insertText(words)
      const host = page.locator('.ProseMirror').first()
      await expect(host).toHaveAttribute('translate', 'no')

      await translateThePage(page)
      // ProseMirror reads the page's changes a moment after they happen.
      await page.waitForTimeout(300)

      await expect(host).toContainText(words)
      await expect(host).not.toContainText('مترجم')
      expect(await host.evaluate((el: HTMLElement) => el.spellcheck)).toBe(true)
    })
  }
})
