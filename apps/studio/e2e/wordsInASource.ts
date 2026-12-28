/** Words selected in a material as a writer selects them, for the walks that take them into the writing. */
import { expect, type Page } from '@playwright/test'

/** Select the words with the mouse, as a writer does: press on the first character and drag to the last. */
export async function dragAcross(page: Page, container: string, words: string): Promise<void> {
  const ends = await page.evaluate(
    ({ container, words }) => {
      const root = document.querySelector(container)!
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      let offset = 0
      const text = root.textContent ?? ''
      const start = text.indexOf(words)
      const end = start + words.length
      let first: DOMRect | null = null
      let last: DOMRect | null = null
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const length = node.textContent!.length
        const range = document.createRange()
        if (!first && start < offset + length) {
          range.setStart(node, start - offset)
          range.setEnd(node, start - offset + 1)
          first = range.getClientRects()[0] ?? null
        }
        if (!last && end - 1 < offset + length) {
          range.setStart(node, end - 1 - offset)
          range.setEnd(node, end - offset)
          const rects = range.getClientRects()
          last = rects[rects.length - 1] ?? null
        }
        offset += length
      }
      const rtl = getComputedStyle(root).direction === 'rtl'
      if (!first || !last) return null
      return {
        // WebKit takes a joined letter's own half for the letter after it, so the press is just outside it.
        from: { x: rtl ? first.right + 1 : first.left + 0.5, y: first.top + first.height / 2 },
        to: { x: rtl ? last.left + 0.5 : last.right - 0.5, y: last.top + last.height / 2 },
      }
    },
    { container, words },
  )
  expect(ends, `the words "${words}" are on screen`).not.toBeNull()
  await page.mouse.move(ends!.from.x, ends!.from.y)
  await page.mouse.down()
  await page.mouse.move(ends!.to.x, ends!.to.y, { steps: 12 })
  await page.mouse.up()
}

/**
 * Bring the words to the top of the pane's middle third by setting the scroller's own
 * position, as `selectionContextMenu.spec.ts` brings a paragraph into view.
 *
 * Not with the wheel. In Playwright's WebKit build, words selected in editable text
 * shortly after a scroll from the wheel, from a key such as End, or from a smooth
 * `scrollTo` leave the browser context unable to close: every step passes and the
 * teardown times out. It takes more than a few words (39 characters did it, 10 and 20 did
 * not), and a plain page with no studio code does the same. The same words selected a
 * few seconds later, or after a scroll set as here, close at once; Chromium and Firefox
 * never do it; and the page answers and takes typing throughout (MB-1, 2026-09-26). It
 * is the harness, not the studio. The drag across the words stays the writer's own.
 */
export async function scrollToWords(page: Page, words: string): Promise<void> {
  await page.locator('#mr-pane .mr-pane__body').evaluate((scroller, words) => {
    const node = scroller.querySelector('.mr-page')!.firstChild!
    const start = (node.textContent ?? '').indexOf(words)
    const range = document.createRange()
    range.setStart(node, start)
    range.setEnd(node, start + words.length)
    const box = scroller.getBoundingClientRect()
    scroller.scrollTop = scroller.scrollTop + range.getBoundingClientRect().top - (box.top + box.height / 3)
  }, words)
}
