/**
 * The project the checks of "Needs a source" read (VD-15, ADR 0257), in English and in Arabic. Not a
 * `.spec` file.
 *
 * One section. Its first paragraph opens with a line linked to two materials, a report and an
 * interview, whose kinds the options give; then a claim with nothing under it. The second paragraph
 * ends with another claim, at the line's end. A third material has no link.
 */
import { expect, type Page } from '@playwright/test'
import type { MaterialItem, MaterialPassageLink } from '@katib/core'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

export const CLAIMS = {
  en: {
    project: 'The tide tables',
    section: 'Opening',
    linked: 'The board met in June',
    claim: 'nine harbours in ten have no tide table',
    /** The claim's last word, and its first ones, for a trim. */
    word: 'table',
    trim: 'nine harbours in ten ',
    before: '. They said that ',
    after: ', and went home.',
    second: 'Nobody told the office. ',
    last: 'The clock was an hour late',
    reason: 'Who counted them?',
    materials: { report: 'Harbour report', interview: 'The clerk', letter: 'The old letter' },
    kinds: { report: 'Report', interview: 'Interview' },
  },
  ar: {
    project: 'جداول المد',
    section: 'البداية',
    linked: 'اجتمع المجلس في يونيو',
    claim: 'تسعة موانئ من عشرة بلا جدول للمد',
    word: 'للمد',
    trim: 'تسعة موانئ من ',
    before: '. قالوا إن ',
    after: '، ثم عادوا إلى بيوتهم.',
    second: 'لم يخبر أحد المكتب. ',
    last: 'تأخرت الساعة ساعة كاملة',
    reason: 'من الذي عدّها؟',
    materials: { report: 'تقرير الميناء', interview: 'الموظف', letter: 'الرسالة القديمة' },
    kinds: { report: 'تقرير', interview: 'مقابلة' },
  },
} as const

export type ClaimsLanguage = keyof typeof CLAIMS

export const paragraphs = (language: ClaimsLanguage): [string, string] => {
  const words = CLAIMS[language]
  return [words.linked + words.before + words.claim + words.after, words.second + words.last]
}

const NOW = '2026-12-20T09:00:00.000Z'

function range(id: string, text: string, part: string) {
  const start = text.indexOf(part)
  if (start < 0) throw new Error(`not in the seed: ${part}`)
  const end = start + part.length
  return { id, start, end, quote: part, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(end, end + 32), state: 'attached' as const }
}

export interface ClaimsOptions {
  /** The materials' kinds; `false` is a project from before there were any. */
  kinds?: boolean
  links?: boolean
}

export function claimsDocument(language: ClaimsLanguage, sectionId: string, { kinds = true, links = true }: ClaimsOptions = {}) {
  const words = CLAIMS[language]
  const body = paragraphs(language).join('\n\n')
  const material = (id: 'report' | 'interview' | 'letter', kind?: string) => ({
    id, title: words.materials[id], sources: [], body: `${words.linked}.`, ...(kinds && kind ? { kind } : {}),
  }) as MaterialItem
  const link = (id: string): MaterialPassageLink => ({
    id: `link-${id}`,
    material: { ...range(`${id}-m`, `${words.linked}.`, words.linked), materialId: id },
    manuscript: { ...range(`${id}-s`, body, words.linked), sectionId },
    createdAt: NOW,
  })
  return {
    sections: [{ id: sectionId, title: words.section, body }],
    materials: [material('report', 'report'), material('interview', 'interview'), material('letter')],
    ...(links ? { passageLinks: [link('report'), link('interview')] } : {}),
  }
}

export async function writeClaimsProject(page: Page, language: ClaimsLanguage, options?: ClaimsOptions): Promise<void> {
  const words = CLAIMS[language]
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  await putRecord(page, 'documents', {
    id: 'claims-one', projectId: 'claims-project', title: words.project, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    ...claimsDocument(language, 'one-s1', options),
  })
  await putRecord(page, 'projects', {
    id: 'claims-project', title: words.project, createdAt: NOW, updatedAt: NOW, documentIds: ['claims-one'], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...(language === 'ar' ? { language: 'ar' } : {}) },
  })
  await reloadInLibrary(page)
}

/** The page's paragraphs as the writer reads them, without what the studio stands beside the words. */
export const pageText = (page: Page): Promise<string[]> =>
  page.locator('.ProseMirror .pc-para').evaluateAll((found) =>
    found.map((paragraph) => {
      const line = paragraph.cloneNode(true) as HTMLElement
      for (const beside of line.querySelectorAll('.people-caret, .ed-needs-source')) beside.remove()
      return line.textContent ?? ''
    }),
  )

/** The day a mark made now carries, as the studio writes it. */
export const today = (): string => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** Where the mark stands against the last letter of the words it follows, in CSS pixels: the gap on
 *  the side the line runs to, and how far the two lines' middles are apart. A mark with no room left
 *  on the line stands whole at the start of the next, and the gap is from that line's start. */
export const markAfterWords = (page: Page, language: ClaimsLanguage): Promise<{ gap: number; drop: number }> =>
  page.evaluate((rtl) => {
    const drawn = [...document.querySelectorAll('.ProseMirror .pc-needs-source')].filter((part) => (part.textContent ?? '').trim() !== '')
    const walk = document.createTreeWalker(drawn.at(-1)!, NodeFilter.SHOW_TEXT)
    let text = walk.nextNode()!
    while (walk.nextNode()) text = walk.currentNode
    const range = document.createRange()
    range.setStart(text, text.textContent!.length - 1)
    range.setEnd(text, text.textContent!.length)
    const letter = range.getBoundingClientRect()
    const button = document.querySelector('.ProseMirror .ed-needs-source')!
    const mark = button.getBoundingClientRect()
    // Firefox gives a rect for each run of one direction, so the brackets have their own beside Arabic.
    const parts = [...button.getClientRects()]
    if (parts.some((part) => part.top > parts[0]!.bottom - 2 || part.bottom < parts[0]!.top + 2)) throw new Error('the mark is broken over two lines')
    // The comma or stop after the mark keeps to its line.
    const next = document.createTreeWalker(button.closest('.pc-para')!, NodeFilter.SHOW_TEXT)
    let end: Node = button
    while (end.lastChild) end = end.lastChild
    next.currentNode = end
    const after = next.nextNode()
    if (/^[.,،؛؟!?;:]/.test(after?.textContent ?? '')) {
      range.setStart(after!, 0)
      range.setEnd(after!, 1)
      if (range.getBoundingClientRect().top > mark.bottom - 2) throw new Error('the comma left the mark’s line')
    }
    const line = button.closest('.pc-para')!.getBoundingClientRect()
    const wrapped = mark.top > letter.bottom - 2
    const from = wrapped ? line : { left: letter.right, right: letter.left }
    const middle = (box: DOMRect) => box.top + box.height / 2
    return {
      gap: rtl ? from.right - mark.right : mark.left - from.left,
      drop: wrapped ? (mark.top - letter.bottom < letter.height ? 0 : Infinity) : Math.abs(middle(mark) - middle(letter)),
    }
  }, language === 'ar')
