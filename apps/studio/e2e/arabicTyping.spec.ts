/**
 * Arabic typed a key at a time comes out as typed (D-B12).
 *
 * Three lines a writer types: an Arabic sentence, a line with English and digits in it,
 * and Arabic with its marks (tashkeel). Each goes in three ways, in Chromium, Firefox and
 * WebKit, and is read back letter for letter, with nothing landing in a heading.
 *
 *  · THE KEYS OF AN ARABIC KEYBOARD, 50 ms apart: what a desk keyboard set to Arabic
 *    sends, a keydown and a keypress for each letter (`arabicKeys.ts`).
 *  · INSERTED A CHARACTER AT A TIME, 50 ms apart: `page.keyboard.type`, which inserts a
 *    character the US layout does not hold. In Firefox that is the commit of an input
 *    method's composition, the way a phone's keyboard sends its words.
 *  · THE SAME WITH NO GAP. This is the one that broke, in Firefox only, every time: the
 *    caret went back to the start of the paragraph, so the words came out in the wrong
 *    order. With a gap it broke only on a busy machine.
 *
 * The cause was the page's own guard, not Firefox and not ProseMirror. The page writes
 * each change out and the studio hands the document back; the guard knew only its last
 * write, so an earlier one coming back late was taken for an outside change and the page
 * was put back to it (`canvas/useProseCanvas.ts`, the guard;
 * `docs/studio/research/arabic-typing-firefox-late-echo.md`).
 */
import { expect, test, type Page } from '@playwright/test'
import { pressArabic } from './arabicKeys'
import { focusCanvas, newProject } from './helpers'

const SAMPLES = {
  'an Arabic sentence': 'هذه فقرة عربية كاملة تكتب من اليمين إلى اليسار.',
  'Arabic with English and digits': 'كتبت الحلقة في Katib Studio ثم أرسلتها إلى المحرر يوم 12 مارس.',
  'Arabic with tashkeel': 'إِنَّ الكِتَابَةَ صَنْعَةٌ تُتْقَنُ بِالمِرَانِ.',
} as const

const WAYS = {
  'the keys of an Arabic keyboard, 50 ms apart': (page: Page, text: string) => pressArabic(page, text, 50),
  'inserted a character at a time, 50 ms apart': (page: Page, text: string) => page.keyboard.type(text, { delay: 50 }),
  'inserted a character at a time, no gap': (page: Page, text: string) => page.keyboard.type(text),
} as const

const BLOCKS = '.ProseMirror .pc-heading-text, .ProseMirror .pc-para'

/** Every heading and paragraph on the page, in order, as the writer reads them. */
const blocks = (page: Page) =>
  page.evaluate((selector) =>
    [...document.querySelectorAll(selector)].map(
      (el) => `${el.classList.contains('pc-para') ? 'paragraph' : 'heading'}: ${el.textContent ?? ''}`,
    ),
    BLOCKS,
  )

for (const [sample, text] of Object.entries(SAMPLES)) {
  for (const [way, type] of Object.entries(WAYS)) {
    test(`${sample}, ${way}`, async ({ page }) => {
      // Up to 62 keys, each its own trip to the browser and back.
      test.setTimeout(180_000)
      await newProject(page)
      await focusCanvas(page)
      const before = await blocks(page)
      // The click put the caret in one empty paragraph; the line belongs there, whole.
      const at = await page.evaluate((selector) => {
        const anchor = getSelection()?.anchorNode
        const here = anchor instanceof Element ? anchor : anchor?.parentElement
        const paragraph = here?.closest('.pc-para')
        return paragraph ? [...document.querySelectorAll(selector)].indexOf(paragraph) : -1
      }, BLOCKS)
      expect(at).toBeGreaterThanOrEqual(0)
      expect(before[at]).toBe('paragraph: ')

      await type(page, text)

      const expected = [...before]
      expected[at] = `paragraph: ${text}`
      await expect.poll(() => blocks(page)).toEqual(expected)
      // The caret ends after the last letter: the next key carries on from there.
      await page.keyboard.press('!')
      expected[at] = `paragraph: ${text}!`
      await expect.poll(() => blocks(page)).toEqual(expected)
    })
  }
}
