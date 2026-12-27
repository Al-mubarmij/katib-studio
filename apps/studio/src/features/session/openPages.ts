/**
 * THE PAGES LEFT OPEN (ADR 0258 point 7): each page of the writer's own that was left with words
 * waiting for Save, while another page shows. It keeps its words, its steps of Undo and the page
 * the canvas had, so going back shows it as it was left; its crash backup is written as it is left.
 *
 * WHAT READS AND CHANGES PAGES MEETS THEM HERE. `repository` is the studio's documents with these
 * words in place of the saved ones: Hand off, Find, a table, Export, a copy and Trash all see what
 * the writer wrote last. A change made to such a page from outside it goes to its words, as a step
 * of its Undo, and waits for Save with them. Only Save writes to the store itself.
 *
 * Precedent: Visual Studio Code's open editors. Each file with unsaved changes stays open and
 * marked, a refactor or a replace across files changes the open one's words, Save All saves each,
 * and closing the window keeps them (hot exit).
 */
import { type DocumentRepository, type StudioDocument } from '@katib/core'
import { newestFirst, readableSummary } from '@/shared/persistence/librarySummaries'
import type { StudioStorage } from '@/shared/persistence/studioStorage'
import type { EditSnapshot } from './StudioProvider'
import { recordEdit, type UndoStack } from './undoStack'

/** A page left open, and all it needs to be shown again as it was. */
export interface OpenPage {
  doc: StudioDocument
  /** The saved copy's time as this tab last read or wrote it: another one is another tab's save. */
  savedAt: string | null
  /** The version it sits on, its next save's parent. */
  versionId: string | null
  undo: UndoStack<EditSnapshot>
  /** Where its canvas stood in the one timeline of Undo (`undoRoute.ts`). */
  at: number
  /** The canvas's page and history, as the canvas gave them (`CanvasHistory.keep`). */
  canvas: unknown
}

export interface OpenPages {
  repository: DocumentRepository
  /** A page left with words that wait for Save. */
  leave: (page: OpenPage) => void
  /** The page `id` again on the screen, or no longer waiting: it is not among these now. */
  take: (id: string) => OpenPage | undefined
  get: (id: string) => OpenPage | undefined
  all: () => OpenPage[]
}

/**
 * A page's own steps, for when it is shown again. What a step did to the project's record is left
 * out, since other pages change that record meanwhile, and a step that did nothing else goes.
 */
export function stepsOfThePage(stack: UndoStack<EditSnapshot>, now: Pick<EditSnapshot, 'doc' | 'takes'>): UndoStack<EditSnapshot> {
  const own = (steps: readonly EditSnapshot[]) =>
    steps
      .filter((step, i) => {
        const next = steps[i + 1] ?? now
        return step.doc !== next.doc || step.takes !== next.takes || step.also
      })
      .map((step) => ({ ...step, project: null }))
  return { past: own(stack.past), future: own(stack.future), lastKey: null, lastAt: 0 }
}

export function openPages(
  { documents, crashBackup, takes, cuts }: Pick<StudioStorage, 'documents' | 'crashBackup' | 'takes' | 'cuts'>,
  told: (pages: OpenPage[]) => void,
): OpenPages {
  const pages = new Map<string, OpenPage>()
  const all = () => [...pages.values()]
  const take = (id: string) => {
    const page = pages.get(id)
    if (pages.delete(id)) told(all())
    return page
  }
  return {
    leave: (page) => {
      crashBackup.writeBackup(page.doc, page.doc.updatedAt)
      pages.set(page.doc.id, page)
      told(all())
    },
    take,
    get: (id) => pages.get(id),
    all,
    repository: {
      list: async () => {
        const rows = await documents.list()
        return pages.size === 0
          ? rows
          : [...rows.filter(({ id }) => !pages.has(id)), ...all().flatMap(({ doc }) => readableSummary(doc) ?? [])].sort(newestFirst)
      },
      get: async (id) => pages.get(id)?.doc ?? (await documents.get(id)),
      save: async (doc) => {
        const page = pages.get(doc.id)
        if (!page) return documents.save(doc)
        // Its words are never changed where the change could not be protected too.
        if (!crashBackup.writeBackup(doc, doc.updatedAt)) throw new Error('the change could not be protected')
        page.undo = recordEdit(
          page.undo,
          { doc: page.doc, takes: takes.readTakes(doc.id), cuts: cuts.listCuts(doc.id), project: null, pmBefore: page.at, pmAfter: page.at },
          { coalesceKey: 'from outside' },
        )
        page.doc = doc
        told(all())
      },
      delete: async (id) => {
        await documents.delete(id)
        take(id)
      },
    },
  }
}
