/** The documents the checks of a line with no letters read, on the desk and on a phone. Not a `.spec` file. */
import type { Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'

const NOW = '2026-12-20T09:00:00.000Z'

interface Seed {
  id: string
  project: string
  title: string
  body: string
  starts: 'left' | 'right'
  metadata: Record<string, unknown>
}

const ARABIC = { title: 'الفيضان', body: 'ارتفع النهر في الليل.\n\n1986.' }

export const DOCUMENTS: Record<string, Seed> = {
  English: { id: 'en', project: 'The flood', title: 'The flood', body: 'The river rose at night.\n\n1986.', starts: 'left', metadata: {} },
  'Arabic by its writing': { id: 'ar', project: 'فيضان النهر', ...ARABIC, starts: 'right', metadata: {} },
  'Arabic by its project': { id: 'ar-set', project: 'فيضان الوادي', ...ARABIC, starts: 'right', metadata: { language: ['ar'] } },
}

export async function writeEmptyLines(page: Page, seed: Seed): Promise<void> {
  const { id, title, body } = seed
  await putRecord(page, 'documents', {
    id, projectId: `${id}-project`, title: seed.project, formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
    sections: [
      { id: 's1', title, body, threads: [title] },
      { id: 's2', title: '', body: '' },
      { id: 's3', title, body: body.split('\n\n')[0] },
    ],
    heldBeats: [{ id: 'h1', sectionId: 's2', durationSeconds: 2, createdAt: NOW }],
    promises: [{ id: 'p1', setupSectionId: 's2', label: title, createdAt: NOW }],
  })
  await putRecord(page, 'projects', {
    id: `${id}-project`, title: seed.project, createdAt: NOW, updatedAt: NOW, documentIds: [id], sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video', ...seed.metadata },
  })
}

/** The lines with no letters, and the title over them, each with the side of the page it starts from. */
export const linesOf = (page: Page) =>
  page.evaluate(() => {
    const shown = (el: Element | null | undefined): el is HTMLElement => el instanceof HTMLElement && el.getClientRects().length > 0
    const sections = [...document.querySelectorAll('.pc-section')]
    const column = sections[0]!.getBoundingClientRect()
    /** The side a box of words is nearer to; an empty line's is where its caret would stand. */
    const side = (el: HTMLElement) => {
      const own = document.createRange()
      own.selectNodeContents(el)
      const box = el.textContent?.trim() ? own.getBoundingClientRect() : el.getBoundingClientRect()
      if (!el.textContent?.trim()) return getComputedStyle(el).direction === 'rtl' ? 'right' : 'left'
      return box.left - column.left < column.right - box.right ? 'left' : 'right'
    }
    const [first, second, third] = sections
    const title = second!.querySelector('.pc-heading-text')!
    const found: [string, Element | null | undefined][] = [
      ['Keywords', document.querySelector('.ed-lanes')],
      ['title', first!.querySelector('.pc-heading-text')],
      ['number', first!.querySelectorAll('.pc-para')[1]],
      ['empty title', title],
      ...[...second!.querySelectorAll('.pc-promise, .pc-held-beat, .ed-section-line__words')].map((badge): [string, Element] => ['badge', badge]),
      ['empty paragraph', second!.querySelector('.pc-para')],
      ['new paragraph', third!.querySelectorAll('.pc-para')[1]],
      ['Add section', document.querySelector('.ed-add-section')],
    ]
    return found.flatMap(([what, el]) => (shown(el) ? [{ what, starts: what === 'empty title' ? (getComputedStyle(el).direction === 'rtl' ? 'right' : 'left') : side(el) }] : []))
  })
