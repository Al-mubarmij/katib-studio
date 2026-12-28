/**
 * THE TRASH, END TO END (ADR 0141; owner register row 34).
 *
 * The owner's words about the shipped form were "don't invent things": deleted things
 * were listed as their own rows in a section on the landing page, which is not how any
 * real trash surface works. Notion, Figma and Google Drive each put ONE fixed, named
 * entry in front of a page of its own
 * (`research/trash-and-version-history-patterns.md`, Part C).
 *
 * These run through the real provider and the real stores, because the point of this
 * unit is that the two Trash halves — documents, which already worked, and projects,
 * which did not exist — share one home and one set of actions.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { formatFor, listOfferedProjectTypes } from '@katib/packs'
import {
  createDocument,
  createProject,
  withProjectType,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { LibraryPage } from './LibraryPage'
import { AccountProvider } from '@/features/account/react/AccountContext'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { listTrash } from '@/shared/persistence/trashStore'
import { listProjectTrash } from '@/shared/persistence/projectTrashStore'
import { expectAxeClean } from '@/testA11y'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  save(document: StudioDocument): Promise<void> {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
        projectId: document.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}

class Projects implements ProjectRepository {
  readonly saved: Project[] = []
  list(): Promise<Project[]> {
    return Promise.resolve(structuredClone(this.saved))
  }
  save(project: Project): Promise<void> {
    const at = this.saved.findIndex((candidate) => candidate.id === project.id)
    if (at === -1) this.saved.push(structuredClone(project))
    else this.saved[at] = structuredClone(project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    const at = this.saved.findIndex((candidate) => candidate.id === id)
    if (at !== -1) this.saved.splice(at, 1)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function seed(): { projects: Projects; documents: Documents } {
  const projects = new Projects()
  const documents = new Documents()
  void projects.save(
    withProjectType(
      createProject({ id: 'rome', title: 'Rome’s roads', now: '2026-08-01T00:00:00.000Z' }),
      listOfferedProjectTypes()[0]!.id,
    ),
  )
  void documents.save({
    ...createDocument(formatFor('format.long-video'), {
      id: 'rome-script',
      title: 'The Appian Way',
      now: '2026-08-19T00:00:00.000Z',
    }),
    projectId: 'rome',
  })
  return { projects, documents }
}

async function openTheFrontDoor(projects = new Projects(), documents = new Documents()) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
        {/* S-4: the library's own corner reads `useAccountContext()`. */}
        <AccountProvider>
          <LibraryPage />
        </AccountProvider>
      </StudioProvider>,
    )
    return Promise.resolve()
  })
  return { projects, documents }
}

function click(element: HTMLElement): Promise<void> {
  return act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    return Promise.resolve()
  })
}

function trashCard(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>('.trash-card')
}

function rows(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('.doc-row')]
}

function titles(): (string | undefined)[] {
  return rows().map((row) => row.querySelector('.doc-title')?.textContent ?? undefined)
}

/** ⋯ ▸ Move to trash — the whole shipped gesture, at once (the library journey's row 6). */
async function deleteProjectFromCard(title: string): Promise<void> {
  await click(document.querySelector<HTMLButtonElement>(`[aria-label="More actions for ${title}"]`)!)
  const trash = [
    ...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]'),
  ].find((el) => el.querySelector('.ed-menu-label')?.textContent === 'Move to trash')!
  await click(trash)
}

/** The card opens the Trash page, which is fetched the first time (`LibraryPage.tsx`). */
async function openTrash(): Promise<void> {
  await click(trashCard()!)
  for (let tries = 0; tries < 100 && document.querySelector('.library__title') === null; tries++) {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)))
  }
}

describe('the landing page shows ONE Trash card, not a list of deleted things', () => {
  it('lists no deleted rows on the front door — only the one card, with a count', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')

    // The old inline section is gone for good.
    expect(document.querySelector('[aria-labelledby="trash-heading"]')).toBeNull()
    expect(rows()).toEqual([])
    // One card, naming itself and saying plainly how much is in it.
    expect(trashCard()?.querySelector('.library-entry__name')?.textContent).toBe('Trash')
    expect(trashCard()?.querySelector('.library-entry__count')?.textContent).toBe('1 item')
  })

  it('is a FIXED entry — it stays, saying "Empty", with nothing thrown away', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    expect(trashCard()?.querySelector('.library-entry__count')?.textContent).toBe('Empty')
  })

  it('is left off the true first run, when there is nothing at all to say', async () => {
    await openTheFrontDoor()
    expect(trashCard()).toBeNull()
  })

  it('counts a project ONCE, not once per document that went down with it', async () => {
    const { projects, documents } = seed()
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'rome-two', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'rome',
    })
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')
    expect(trashCard()?.querySelector('.library-entry__count')?.textContent).toBe('1 item')
  })

  it('is axe-clean with the card on the page', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await expectAxeClean(host!)
  })
})

describe('the Trash page', () => {
  it('opens from the card, names itself, and lists the deleted project', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')
    await openTrash()

    expect(document.querySelector('.library__title')?.textContent).toBe('Trash')
    expect(titles()).toEqual(['Rome’s roads'])
    // The record's row (S-12, `deleting-a-shared-item.md`): its name and when it went there,
    // Restore and Delete forever; the Trash's Empty trash above the list.
    const row = document.querySelector<HTMLElement>('.doc-row')!
    expect(row.querySelector('.doc-trashed')?.textContent).toMatch(/ago|just now|yesterday/)
    expect([...row.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Restore', 'Delete forever'])
    expect(row.textContent).not.toContain('document')
    expect([...document.querySelectorAll('.trash-empty button')].map((button) => button.textContent)).toEqual(['Empty trash'])
    // The writer's own project stays until it is deleted: no policy is printed for it (S-12b
    // says only a shared project's 30 days).
    expect(document.querySelector('.trash-retention')).toBeNull()
  })

  it('folds a document that went down with its project into the project row', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')
    await openTrash()

    // The document IS in Trash — nothing was lost…
    expect(listTrash().map((record) => record.id)).toEqual(['rome-script'])
    // …but it does not get its own row, because restoring it alone would orphan it.
    expect(titles()).toEqual(['Rome’s roads'])
  })

  it('goes back to the projects the way every drill-down does — one named level up', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')
    await openTrash()

    const back = document.querySelector<HTMLButtonElement>('.library__back')!
    expect(back.getAttribute('aria-label')).toBe('Back to your projects')
    expect(back.querySelector('.library__back-label')?.textContent).toBe('Library')
    await click(back)
    expect(document.querySelector('.library__brand')?.textContent).toBe('Katib Studio')
  })

  it('says plainly when there is nothing in it, and invents no retention promise', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await openTrash()
    expect(document.querySelector('.library-empty')?.textContent).toBe('Nothing in Trash.')
    // ADR 0004: the studio purges nothing of the writer's own, so it must not print a 30-day
    // policy for it (only a shared project's, S-12b).
    expect(document.body.textContent).not.toContain('30 days')
  })

  it('is axe-clean with both kinds of row listed', async () => {
    const { projects, documents } = seed()
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'loose', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'a-project-that-was-deleted',
    })
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')
    await openTrash()
    await expectAxeClean(host!)
  })
})

/** A row's button, by its words, in the row that holds this name. */
function rowButton(name: string, words: string): HTMLButtonElement {
  const row = [...document.querySelectorAll<HTMLElement>('.doc-row')].find((candidate) => candidate.querySelector('.doc-title')?.textContent === name)!
  return [...row.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === words)!
}

describe('Restore and Delete forever, from the Trash page', () => {
  it('Restore puts the project and its documents back on the front door', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')
    await openTrash()

    await click(rowButton('Rome’s roads', 'Restore'))

    expect(projects.saved.map((project) => project.id)).toEqual(['rome'])
    expect(documents.docs.has('rome-script')).toBe(true)
    expect(listProjectTrash()).toEqual([])
    expect(listTrash()).toEqual([])
    // The page it was on is now empty, and says so rather than showing a stale row.
    expect(document.querySelector('.library-empty')?.textContent).toBe('Nothing in Trash.')
  })

  it('Delete forever asks first, with the record\'s confirmation, and then takes the documents with it', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')
    await openTrash()

    await click(rowButton('Rome’s roads', 'Delete forever'))
    // First click only asks, in the record's words for a project.
    expect(listProjectTrash()).toHaveLength(1)
    expect(document.querySelector('.doc-confirm-heading')?.textContent).toBe('Permanently delete project')
    expect(document.querySelector('.doc-confirm-text')?.textContent).toBe(
      "You're about to delete the project Rome’s roads forever. You won't be able to restore it.",
    )
    expect([...document.querySelectorAll('.doc-confirm button')].map((button) => button.textContent)).toEqual(['Cancel', 'Permanently delete'])

    await click(rowButton('Rome’s roads', 'Permanently delete'))
    expect(listProjectTrash()).toEqual([])
    // Its document goes too — a document in Trash naming a project that can never come
    // back is exactly the orphan the front door's old delete guard existed to prevent.
    expect(listTrash()).toEqual([])
    // Nothing is said of it: the record says nothing after.
    expect(document.querySelector('.toast__text')?.textContent ?? '').not.toMatch(/Erased|forever/)
  })

  it('Empty trash deletes everything there forever, once its "Delete forever" confirms it', async () => {
    const { projects, documents } = seed()
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'loose', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'a-project-that-was-deleted',
    })
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')
    await openTrash()

    await click([...document.querySelectorAll<HTMLButtonElement>('.trash-empty button')].find((button) => button.textContent === 'Empty trash')!)
    expect(listProjectTrash()).toHaveLength(1)
    await click([...document.querySelectorAll<HTMLButtonElement>('.trash-empty button')].find((button) => button.textContent === 'Delete forever')!)
    expect(listProjectTrash()).toEqual([])
    expect(listTrash()).toEqual([])
  })
})

describe('deleting a project that holds work', () => {
  it('moves the project AND its documents to Trash, and offers Undo', async () => {
    const { projects, documents } = seed()
    await openTheFrontDoor(projects, documents)
    await deleteProjectFromCard('Rome’s roads')

    expect(projects.saved).toEqual([])
    expect(documents.docs.has('rome-script')).toBe(false)
    expect(listProjectTrash().map((record) => record.id)).toEqual(['rome'])
    expect(listTrash().map((record) => record.id)).toEqual(['rome-script'])
    // The notice says what happened and offers the way back, the same shape document
    // delete has always used.
    expect(document.querySelector('.toast__text')?.textContent).toBe(
      'Moved "\u2068Rome’s roads\u2069" and its document to Trash',
    )
    const undo = document.querySelector<HTMLButtonElement>('.toast__action')
    expect(undo?.textContent).toBe('Undo')

    await click(undo!)
    expect(projects.saved.map((project) => project.id)).toEqual(['rome'])
    expect(documents.docs.has('rome-script')).toBe(true)
  })
})

/**
 * File ▸ Show deleted documents in the writer's own project (S-12,
 * `restoring-a-deleted-page-inside-a-shared-item.md`): the project's documents in the Trash, each
 * restorable from there; a shared project's are kept on the server
 * (`app/sharedProjectDeletedDocuments.test.tsx`).
 */
describe("a project's deleted documents, in the writer's own project (S-12)", () => {
  it('lists the documents of this project in the Trash, and Restore puts one back', async () => {
    const { projects, documents } = seed()
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'rome-notes', title: 'Milestones', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'rome',
    })
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'other-notes', title: 'Elsewhere', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'other',
    })
    let latest: StudioValue | null = null
    function Probe() {
      latest = useStudio()
      return null
    }
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
    await act(() => {
      root?.render(
        <StudioProvider storage={createBrowserStorage({ documents, projects })}>
          <Probe />
        </StudioProvider>,
      )
      return Promise.resolve()
    })
    const studio = () => latest!
    await act(async () => {
      await studio().deleteDocument('rome-notes')
      await studio().deleteDocument('other-notes')
    })
    expect(studio().deletedDocumentsOf('rome')).toEqual([expect.objectContaining({ id: 'rome-notes', title: 'Milestones' })])
    // S-12b: with when it went and its contents, from the writer's Trash.
    const [kept] = studio().deletedDocumentsOf('rome')
    expect(kept!.deletedAt).not.toBe('')
    expect(kept!.document.id).toBe('rome-notes')
    await act(async () => {
      await studio().restoreDeletedDocument('rome-notes')
    })
    expect(documents.docs.has('rome-notes')).toBe(true)
    expect(studio().deletedDocumentsOf('rome')).toEqual([])
    expect(studio().deletedDocumentsOf('other')).toEqual([expect.objectContaining({ id: 'other-notes', title: 'Elsewhere' })])
  })
})
