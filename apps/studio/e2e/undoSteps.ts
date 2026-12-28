/**
 * The writer's steps and what is read after each, for the checks of Undo across an act
 * (`undoAfterAnAct.spec.ts`, `phone-undo-after-an-act.spec.ts`; ADR 0014, stage 3). Not a `.spec`
 * file.
 *
 * The piece has three sections. The first quotes its material word for word, so one letter typed in
 * the quote gives Restore the source's words something to do; it holds the words Replace all looks
 * for, more than once in one paragraph, and in Arabic a stretched word for Remove tatweel; a kept
 * take waits beside it.
 */
import { expect, type Page } from '@playwright/test'
import type { MaterialPassageLink } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { caretBefore } from './readAloudEngine'
import { openLibrary, reloadInLibrary } from './library'

const QUOTE = { en: 'For ten years they kept charts that were wrong', ar: 'عشر سنوات وهم يكتبون الجداول خطأ' }

export const PIECE = {
  en: {
    project: 'The tide tables',
    titles: ['Opening', 'Middle', 'Ending'],
    bodies: [
      `The tide came in early, and the tide went out late. In the report: ${QUOTE.en}. Nobody asked about the tide again.\n\nThe second paragraph stands by itself.`,
      'The middle speaks of boats.',
      'The ending speaks of the shore.',
    ],
    quote: QUOTE.en,
    source: `The board met in June. ${QUOTE.en}. They went home.`,
    take: 'Another opening altogether, with none of the words before it.',
    /** The caret goes before these: the first in the first paragraph, between two of `find`. */
    here: ' came in early',
    second: ' stands by itself',
    middle: ' speaks of boats',
    inQuote: 'wrong',
    first: ' slowly',
    then: ' and cold',
    after: ' at last',
    letter: 'x',
    find: 'tide',
    replacement: 'water',
  },
  ar: {
    project: 'جداول المد',
    titles: ['البداية', 'الوسط', 'النهاية'],
    bodies: [
      `جاء المد باكرًا، وعاد المد متأخرًا مثل كل يـــوم. في التقرير: ${QUOTE.ar}. لم يسأل أحد عن المد بعدها.\n\nالفقرة الثانية تقف وحدها.`,
      'الوسط يحكي عن القوارب.',
      'النهاية تحكي عن الشاطئ.',
    ],
    quote: QUOTE.ar,
    source: `اجتمع المجلس في يونيو. ${QUOTE.ar}. ثم عادوا.`,
    take: 'بداية أخرى تمامًا لا تشبه ما قبلها في شيء.',
    here: ' باكرًا',
    second: ' تقف وحدها',
    middle: ' يحكي عن القوارب',
    inQuote: 'خطأ',
    first: ' بطيئًا',
    then: ' وباردًا',
    after: ' أخيرًا',
    letter: 'ن',
    find: 'المد',
    replacement: 'الماء',
  },
} as const

export type PieceLanguage = keyof typeof PIECE
export const LANGUAGES: readonly PieceLanguage[] = ['en', 'ar']
export const DOCUMENT = 'undo-doc'
const NOW = '2026-12-20T09:00:00.000Z'

/** The piece's document parts: its sections, its material and the quote's link. */
export function pieceDocument(language: PieceLanguage) {
  const words = PIECE[language]
  const end = (text: string, owner: object, id: string) => {
    const start = text.indexOf(words.quote)
    return { id, start, end: start + words.quote.length, quote: words.quote, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(start + words.quote.length, start + words.quote.length + 32), state: 'attached' as const, ...owner }
  }
  const link = {
    id: 'quote',
    material: end(words.source, { materialId: 'report' }, 'quote-m'),
    manuscript: end(words.bodies[0], { sectionId: 's1' }, 'quote-s'),
    createdAt: NOW,
    exact: true,
  } as MaterialPassageLink
  return {
    sections: words.titles.map((title, index) => ({ id: `s${index + 1}`, title, body: words.bodies[index]! })),
    materials: [{ id: 'report', title: 'Report', sources: [], body: words.source }],
    passageLinks: [link],
  }
}

/** The project written straight into this browser, and the Library read again. */
export async function writePiece(page: Page, language: PieceLanguage): Promise<void> {
  const words = PIECE[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: DOCUMENT, projectId: 'undo-project', title: words.project, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW, ...pieceDocument(language),
  })
  await putRecord(page, 'projects', {
    id: 'undo-project', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: [DOCUMENT], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', nameChosen: true, ...(language === 'ar' ? { language: 'ar' } : {}) },
  })
  const text = `${words.titles[0]}\n\n${words.bodies[0]}`
  await page.evaluate(
    ([id, value]) => localStorage.setItem('katib.takes.v1', JSON.stringify({ [id]: value })),
    [DOCUMENT, { anchors: [{ id: 'anchor', sectionId: 's1', text, currentId: null }], takes: [{ id: 'take', anchorId: 'anchor', text: words.take, preview: words.take, name: '', note: '', createdAt: NOW, state: 'kept' }] }] as const,
  )
  await reloadInLibrary(page)
}

export interface Reading {
  /** Every section on the page, in order: its id, its title and each paragraph with its formatting. */
  sections: { id: string; title: string; paragraphs: string[] }[]
  /** The caret: the section it stands in and the words of that block before it. */
  caret: { section: string; before: string }
}

/** The page as the writer reads it, and where the caret stands. The writing takes the keyboard, as
 *  it has it while they write; the editor puts its caret back a moment after it does. */
export async function read(page: Page): Promise<Reading> {
  await page.evaluate(() => document.querySelector<HTMLElement>('.ProseMirror')!.focus({ preventScroll: true }))
  await page.waitForTimeout(80)
  return page.evaluate(() => {
    const words = (block: Element) => {
      const copy = block.cloneNode(true) as HTMLElement
      for (const drawn of copy.querySelectorAll('.people-caret, .ProseMirror-widget, .ProseMirror-separator, .ProseMirror-trailingBreak')) drawn.remove()
      return copy
    }
    const sections = [...document.querySelectorAll('.ProseMirror .pc-section')].map((section) => ({
      id: section.getAttribute('data-section-id') ?? '',
      title: words(section.querySelector('.pc-heading-text')!).textContent ?? '',
      paragraphs: [...section.querySelectorAll('.pc-para')].map((paragraph) => {
        const copy = words(paragraph)
        for (const strong of copy.querySelectorAll('strong')) strong.replaceWith(`**${strong.textContent}**`)
        return copy.textContent ?? ''
      }),
    }))
    const { anchorNode, anchorOffset } = getSelection()!
    const inside = anchorNode instanceof Element ? anchorNode : anchorNode?.parentElement
    const block = inside?.closest('.pc-heading-text, .pc-para')
    let before = ''
    if (block) {
      const range = document.createRange()
      range.selectNodeContents(block)
      range.setEnd(anchorNode!, anchorOffset)
      const holder = document.createElement('p')
      holder.append(range.cloneContents())
      before = words(holder).textContent ?? ''
    }
    return { sections, caret: { section: inside?.closest('.pc-section')?.getAttribute('data-section-id') ?? '', before } }
  })
}

/** The words as the document keeps them, in the page's own shape and without its formatting. */
export const plain = ({ sections }: Reading) => sections.map(({ id, title, paragraphs }) => ({ id, title, paragraphs: paragraphs.map((text) => text.replaceAll('**', '')) }))

/** The document as this browser keeps it once saved. */
export function kept(page: Page): Promise<{ id: string; title: string; paragraphs: string[] }[]> {
  return page.evaluate(async (id) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const document = await new Promise<{ sections: { id: string; title: string; body: string }[] }>((resolve, reject) => {
      const reading = db.transaction('documents').objectStore('documents').get(id)
      reading.onsuccess = () => resolve(reading.result as never)
      reading.onerror = () => reject(reading.error ?? new Error('not read'))
    })
    db.close()
    return document.sections.map((section) => ({ id: section.id, title: section.title, paragraphs: section.body.split(/\n{2,}/) }))
  }, DOCUMENT)
}

/** A phrase typed at the caret, as one step of its own: the editor's history starts a new one after
 *  half a second. */
export async function phrase(page: Page, text: string): Promise<void> {
  await page.waitForTimeout(700)
  await page.keyboard.insertText(text)
}

/** One step the writer takes. `from` is where they first put the caret, when the step starts
 *  somewhere other than where the last one ended. */
export type Step = ((page: Page) => Promise<void>) & { from?: (page: Page) => Promise<void> }

/** How a check takes the writer's last step back, puts it forward, and sees it saved. */
export interface Hands {
  undo: Step
  redo: Step
  /** The words as saved, once saving has happened. */
  saved: (page: Page, words: ReturnType<typeof plain>) => Promise<void>
}

/**
 * THE WHOLE CHECK. The writer takes the steps one at a time; then Undo as many times, and Redo as
 * many. After each, the page's words, their formatting and the saved document are what they were
 * when the page last stood there, and so is the caret: Undo leaves it where the step taken back
 * began, and Redo where it stood when that step was taken back.
 */
export async function thereAndBack(page: Page, steps: readonly Step[], hands: Hands): Promise<void> {
  const stood: Reading[] = [await read(page)]
  const began: Reading['caret'][] = []
  for (const step of steps) {
    await step.from?.(page)
    began.push((await read(page)).caret)
    await step(page)
    await expect.poll(async () => JSON.stringify((await read(page)).sections), 'the step changed the page').not.toBe(JSON.stringify(stood.at(-1)!.sections))
    stood.push(await read(page))
  }
  const stands = async (at: number, caret: Reading['caret'], what: string) => {
    await expect.poll(async () => (await read(page)).sections, `the page after ${what}`).toEqual(stood[at]!.sections)
    expect((await read(page)).caret, `the caret after ${what}`).toEqual(caret)
    await hands.saved(page, plain(stood[at]!))
  }
  for (let back = steps.length - 1; back >= 0; back -= 1) {
    await hands.undo(page)
    await stands(back, began[back]!, `Undo ${steps.length - back}`)
  }
  for (let on = 1; on <= steps.length; on += 1) {
    await hands.redo(page)
    await stands(on, began[on] ?? stood[on]!.caret, `Redo ${on}`)
  }
}

/** How long the project may take to open, on a machine busy with other builds; the checks begin
 *  after it. */
export const OPENING = { timeout: 20_000 }

/** The caret at the start of the piece's typing, the first place typed at. */
export const start = (page: Page, language: PieceLanguage, at: 'here' | 'second' | 'middle' | 'inQuote' = 'here') => caretBefore(page, PIECE[language][at])
