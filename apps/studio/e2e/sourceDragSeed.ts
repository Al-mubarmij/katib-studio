/**
 * The project the checks of a dragged source read (VD-21, ADR 0257), in English and in Arabic, and
 * the drag itself, made with the mouse. Not a `.spec` file.
 *
 * Every project has a paragraph in each language, one line that mixes the two, a section with
 * nothing in it, and enough sections to scroll; and a source in each language.
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export type Language = 'en' | 'ar'

export const LINES = {
  en: 'The harbour kept two clocks on one wall. Nobody asked why.',
  ar: 'كان للميناء ساعتان على جدار واحد. لم يسأل أحد عن السبب.',
  mixed: 'The sign said ميناء قديم and nothing else.',
} as const

export const SOURCES = {
  en: { id: 'report', title: 'Harbour report', body: 'The board met in June. The tide tables were wrong for ten years. They went home.', quote: 'The tide tables were wrong' },
  ar: { id: 'letter', title: 'رسالة الميناء', body: 'اجتمع المجلس في يونيو. كانت جداول المد خاطئة عشر سنوات. ثم عادوا.', quote: 'كانت جداول المد خاطئة' },
} as const

export const TITLES = {
  en: { project: 'Two clocks', first: 'Opening', empty: 'To be written', more: 'Part' },
  ar: { project: 'ساعتان', first: 'البداية', empty: 'لم يكتب بعد', more: 'جزء' },
} as const

const NOW = '2026-12-20T09:00:00.000Z'

export const sectionsOf = (language: Language) => [
  { id: 's1', title: TITLES[language].first, body: `${LINES.en}\n\n${LINES.ar}\n\n${LINES.mixed}` },
  { id: 's2', title: TITLES[language].empty, body: '' },
  ...Array.from({ length: 9 }, (_, index) => ({ id: `m${index}`, title: `${TITLES[language].more} ${index + 1}`, body: `${LINES[language]}\n\n${LINES[language]}` })),
]
export const materials = Object.values(SOURCES).map(({ id, title, body }) => ({ id, title, body, sources: [] }))

export async function openDragProject(page: Page, language: Language): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'drag-one', projectId: 'drag-project', title: TITLES[language].project, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: sectionsOf(language), materials,
  })
  await putRecord(page, 'projects', {
    id: 'drag-project', title: TITLES[language].project, createdAt: NOW, updatedAt: NOW, documentIds: ['drag-one'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: 'ar' } : {}) },
  })
  await reloadInLibrary(page)
  await page.locator('.project-card', { hasText: TITLES[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

export const row = (page: Page, source: Language): Locator => page.locator(`[data-tree-material-id="${SOURCES[source].id}"]`)

export async function openBranch(page: Page): Promise<void> {
  const branch = page.locator('[data-materials-branch]')
  await expect(async () => {
    if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
    await expect(branch).toHaveAttribute('aria-expanded', 'true', { timeout: 1000 })
  }).toPass()
}

/** The source beside the writing: View ▸ Read beside ▸ its name. */
export async function readBeside(page: Page, source: Language): Promise<void> {
  // Asked for again, the material on show closes.
  if (await page.locator('#mr-pane').getByRole('heading', { name: SOURCES[source].title, exact: true }).isVisible()) return
  await page.getByRole('menuitem', { name: 'View', exact: true }).click()
  await page.getByRole('menu', { name: 'View' }).getByRole('menuitem', { name: 'Read beside', exact: true }).click()
  await page.getByRole('menuitemcheckbox', { name: SOURCES[source].title, exact: true }).click()
  await expect(page.locator('#mr-pane .mr-page')).toContainText(SOURCES[source].quote)
}

export interface Point { x: number; y: number }

/** The place just before or after some words, inside `root`: the edge their first or last letter has. */
export async function pointAt(page: Page, root: string, words: string, side: 'before' | 'after' = 'before'): Promise<Point> {
  const point = await page.evaluate(
    ([within, target, end]) => {
      for (const element of document.querySelectorAll(within)) {
        const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) {
          const at = walk.currentNode.textContent!.indexOf(target)
          if (at < 0) continue
          const from = end === 'after' ? at + target.length - 1 : at
          const range = document.createRange()
          range.setStart(walk.currentNode, from)
          range.setEnd(walk.currentNode, from + 1)
          const box = range.getBoundingClientRect()
          const rtl = /\p{Script=Arabic}/u.test(target)
          return { x: (end === 'after') === rtl ? box.left + 0.6 : box.right - 0.6, y: box.top + box.height / 2 }
        }
      }
      return null
    },
    [root, words, side] as const,
  )
  if (!point) throw new Error(`not on screen: ${words}`)
  return point
}

export const PAGE = '.ProseMirror .pc-para'
const SOURCE = '.mr-page'

export const HOLD_MS = 250

/** Select a source's words with the mouse, and take them in the hand: the press, and the first move. */
export async function liftWords(page: Page, words: string): Promise<void> {
  const chosen = () => page.evaluate(() => getSelection()?.toString().trim())
  // Words still chosen after a drag that was given up are lifted again as they are.
  if ((await chosen()) !== words) {
    const from = await pointAt(page, SOURCE, words, 'before')
    const to = await pointAt(page, SOURCE, words, 'after')
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(to.x, to.y, { steps: 8 })
    await page.mouse.up()
  }
  await expect.poll(chosen).toBe(words)
  const middle = await page.evaluate(() => {
    const box = getSelection()!.getRangeAt(0).getClientRects()[0]!
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  })
  // The browsers tell a press on chosen words from the second half of a double click by the time.
  await page.waitForTimeout(600)
  await page.mouse.move(middle.x, middle.y)
  await page.mouse.down()
  // A Mac lifts chosen words after a short hold; moved at once, the press begins a new selection.
  await page.waitForTimeout(HOLD_MS)
  await page.mouse.move(middle.x + 6, middle.y + 6, { steps: 3 })
}

export async function liftRow(page: Page, source: Language): Promise<void> {
  await openBranch(page)
  await row(page, source).scrollIntoViewIfNeeded()
  const box = (await row(page, source).boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 6, box.y + box.height / 2 + 6, { steps: 3 })
  // What follows the drag is fetched as the first row is lifted. A browser says where the drag is all
  // the while; Playwright only as the mouse moves, so its moves wait for it.
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType('resource').some((entry) => entry.name.includes('/sourceDrag-')))).toBe(true)
  await page.waitForTimeout(100)
}

/** Carry what is in the hand to a point, with every move on the way. */
export async function carry(page: Page, to: Point): Promise<void> {
  await page.mouse.move(to.x - 12, to.y, { steps: 10 })
  await page.mouse.move(to.x, to.y, { steps: 4 })
}

export const line = (page: Page): Locator => page.locator('[data-source-drop="line"]')
export const outline = (page: Page): Locator => page.locator('[data-source-drop="section"]')

/** The paragraphs of one section, as the page has them. */
export const paragraphs = (page: Page, sectionId: string): Promise<string[]> =>
  page.locator(`.ProseMirror [data-section-id="${sectionId}"] .pc-para`).evaluateAll((all) =>
    all.map((paragraph) => {
      const copy = paragraph.cloneNode(true) as HTMLElement
      for (const caret of copy.querySelectorAll('.people-caret')) caret.remove()
      return copy.textContent ?? ''
    }),
  )

/** The left and right edges of some words on the page, and their line. */
export const boxOf = (page: Page, words: string) =>
  page.evaluate(
    ([within, target]) => {
      for (const element of document.querySelectorAll(within)) {
        const text: { node: Node; at: number }[] = []
        const walk = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) for (let at = 0; at < walk.currentNode.textContent!.length; at += 1) text.push({ node: walk.currentNode, at })
        const from = element.textContent.indexOf(target)
        if (from < 0) continue
        const range = document.createRange()
        range.setStart(text[from]!.node, text[from]!.at)
        const last = text[from + target.length - 1]!
        range.setEnd(last.node, last.at + 1)
        const box = range.getBoundingClientRect()
        return { left: box.left, right: box.right, top: box.top, bottom: box.bottom }
      }
      throw new Error(`not on the page: ${target}`)
    },
    [PAGE, words] as const,
  )
