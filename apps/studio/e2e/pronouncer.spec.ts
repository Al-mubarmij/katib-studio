/**
 * WHERE THE PRONOUNCER STANDS, in a real browser (ADR 0161).
 *
 * The pronunciation guide is drawn INSIDE the prompter's reading line, right after the
 * word it belongs to — the broadcast/VO at-first-mention form
 * (`research/pronunciation-guides.md` §A2). Two things about that placement only a real
 * layout engine can show, and jsdom structurally cannot (HANDOFF constraint 7): that
 * "after the word" comes out right in BOTH directions — to the right of an English word,
 * to the LEFT of an Arabic one, with the parentheses still around the respelling rather
 * than flipped — and that the pronouncer is one unbreakable box, because a respelling
 * hyphenates its syllables (`chur-NOH-bil`) and every hyphen is a line-break opportunity:
 * before `white-space: nowrap` an Arabic line at 48pt really did split one into `(chur-`
 * on one reading line and `NOH-bil)` on the next.
 *
 * The placement arithmetic itself is pinned in `export.test.ts` (core) and
 * `TeleprompterLens.lineSegments.test.ts` (the cut), and the count exclusion in
 * `ReadAndRecord.integration.test.tsx`. This file only asserts what pixels say.
 */
import { expect, test, type Page } from '@playwright/test'
import { focusCanvas, newProject, typeInCanvas } from './helpers'

/** Select a word by its offsets, the way a mouse drag ends up — a real DOM selection. */
async function selectWord(page: Page, needle: string, start: number, end: number) {
  await focusCanvas(page)
  await page.evaluate(
    ({ start, end, needle }) => {
      const walker = document.createTreeWalker(
        document.querySelector('.ProseMirror')!,
        NodeFilter.SHOW_TEXT,
      )
      let node: Node | null = null
      while (walker.nextNode()) {
        if ((walker.currentNode.textContent ?? '').includes(needle)) {
          node = walker.currentNode
          break
        }
      }
      if (!node) throw new Error(`no text node holding ${needle}`)
      const range = document.createRange()
      range.setStart(node, start)
      range.setEnd(node, end)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      document.dispatchEvent(new Event('selectionchange'))
    },
    { start, end, needle },
  )
}

/** The writer's own route: the toolbar action, then the respelling in the term's entry. */
async function addPronouncer(page: Page, respelling: string) {
  await page
    .getByRole('toolbar', { name: 'Formatting' })
    .getByRole('button', { name: 'Add pronunciation guide', exact: true })
    .click()
  await page.getByRole('button', { name: 'View Pronunciation' }).click()
  await page.getByLabel('Say it like').first().fill(respelling)
}

/** Every box the guide occupies, plus its neighbours — one rect means it never broke. */
const geometry = (page: Page) =>
  page.locator('.tp-line').first().evaluate((el) => {
    const guide = el.querySelector('.tp-guide') as HTMLElement
    const word = guide.previousElementSibling as HTMLElement
    const box = (node: Element) => {
      const rect = node.getBoundingClientRect()
      return { left: rect.left, right: rect.right, rects: node.getClientRects().length }
    }
    return { guide: box(guide), word: box(word), line: box(el), text: el.textContent ?? '' }
  })

test('English: the pronouncer stands to the RIGHT of its word, with the line reading on after it', async ({
  page,
}) => {
  await newProject(page)
  await typeInCanvas(page, 'The reactor is hot today.')
  await selectWord(page, 'reactor', 4, 11)
  await addPronouncer(page, 'ree-AK-tor')
  await page.getByRole('button', { name: 'Teleprompter' }).click()

  const line = page.locator('.tp-line').first()
  await expect(line.locator('.tp-guide')).toHaveText('(ree-AK-tor)')
  const { guide, word, line: box, text } = await geometry(page)
  expect(text).toContain('The reactor(ree-AK-tor) is hot today.')
  expect(guide.rects).toBe(1)
  expect(guide.left).toBeGreaterThanOrEqual(word.right - 2)
  // Not at the end of the line: the words still to be read run on past it.
  expect(guide.right).toBeLessThan(box.right - 2)
})

test('Arabic: the pronouncer stands to the LEFT of its word — after it, in the reading direction', async ({
  page,
}) => {
  await newProject(page)
  // Arabic is put in with `insertText`, not per key: Firefox scatters per-key Arabic at
  // word boundaries (`rtl.spec.ts`, OPEN-QUESTIONS B12), so the word to select was never
  // whole. That is not what this file is about.
  await focusCanvas(page)
  await page.keyboard.insertText('كان موقع تشيرنوبل هو المكان اليوم.')
  await selectWord(page, 'تشيرنوبل', 9, 17)
  await addPronouncer(page, 'chur-NOH-bil')
  await page.getByRole('button', { name: 'Teleprompter' }).click()

  const line = page.locator('.tp-line').first()
  await expect(line.locator('.tp-guide')).toHaveText('(chur-NOH-bil)')
  const { guide, word, line: box } = await geometry(page)
  expect(guide.rects).toBe(1)
  // RTL: "after the word" is to its LEFT, and the rest of the sentence continues further
  // left again — so the guide is inside the line, never flush against its edge.
  expect(guide.right).toBeLessThanOrEqual(word.left + 2)
  expect(guide.left).toBeGreaterThan(box.left + 2)
})
