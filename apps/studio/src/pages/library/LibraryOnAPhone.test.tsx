/**
 * THE LIBRARY ON A PHONE (ADR 0247 point 4; `journeys/the-library-on-a-phone.md`).
 *
 * Under 600px the library is the stack's first screen: a top bar named "Library" with no
 * brand block, search at the top of one list of full-width rows, the Trash the list's last
 * row pushing its own screen, a row's acts from its ⋮, and New project the create button,
 * which opens the New project window as a sheet (ADR 0243). The desk's library is pinned by
 * `LibraryFrontDoor.test.tsx`, which runs with no `matchMedia` and so at the expanded width.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatFor, listOfferedProjectTypes } from '@katib/packs'
import {
  createDocument,
  createProject,
  projectLanguagesOf,
  withProjectType,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { LibraryPage } from './LibraryPage'
import { NewProjectWindow } from './NewProjectWindow'
import { AccountProvider } from '@/features/account/react/AccountContext'
import { StudioProvider } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { expectAxeClean } from '@/testA11y'
import { COMPACT_QUERY } from '@/shared/useCompactShell'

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

/** A phone's window: the compact query matches, nothing else does. */
function stubPhoneWidth() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === COMPACT_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  stubPhoneWidth()
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

function seed() {
  const projects = new Projects()
  const documents = new Documents()
  const script = formatFor('format.long-video')
  void projects.save(
    withProjectType(
      createProject({ id: 'rome', title: 'Rome’s roads', now: '2026-08-01T00:00:00.000Z' }),
      listOfferedProjectTypes()[0]!.id,
    ),
  )
  void documents.save({
    ...createDocument(script, { id: 'rome-script', title: 'Script', now: '2026-08-19T00:00:00.000Z' }),
    projectId: 'rome',
  })
  return { projects, documents }
}

async function openTheLibrary(projects = new Projects(), documents = new Documents()) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents, projects })}>
        <AccountProvider>
          <LibraryPage />
          {/* The shell mounts the New project window beside the library (`AppShell.tsx`). */}
          <NewProjectWindow />
        </AccountProvider>
      </StudioProvider>,
    )
    return Promise.resolve()
  })
  // The phone's library is its own chunk (`LibraryPage.tsx`), fetched on the first render.
  for (let tries = 0; tries < 100 && document.querySelector('.library--phone') === null; tries++) {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)))
  }
  return { projects, documents }
}

function click(element: HTMLElement): Promise<void> {
  return act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    return Promise.resolve()
  })
}

function menuRows(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')]
}

function menuLabels(): (string | null)[] {
  return menuRows().map((row) => row.querySelector('.ed-menu-label')?.textContent ?? null)
}

describe('the Library on a phone (ADR 0247 point 4)', () => {
  it('is a screen named "Library", with no brand block and no desk header', async () => {
    await openTheLibrary()
    expect(document.querySelector('.library--phone')).not.toBeNull()
    expect(document.querySelector('.phone-bar h1')?.textContent).toBe('Library')
    expect(document.querySelector('.library__brand')).toBeNull()
    expect(document.querySelector('.library__header')).toBeNull()
    // The empty state has no "above" to point to on a phone.
    expect(document.body.textContent).toContain('No projects yet — make your first one.')
    expect(document.body.textContent).not.toContain('make your first one above')
    const tutorial = [...document.querySelectorAll<HTMLButtonElement>('.library button')].find(
      (button) => button.textContent === 'Open the tutorial project',
    )
    expect(tutorial).not.toBeUndefined()
    await expectAxeClean(host!)
  })

  it('puts New project in the create button, which opens the New project window as a sheet', async () => {
    const { projects } = await openTheLibrary()
    const create = document.querySelector<HTMLButtonElement>('.phone-create')!
    expect(create.getAttribute('aria-label')).toBe('New project')
    expect(create.getAttribute('aria-haspopup')).toBe('dialog')
    await click(create)
    const sheet = document.querySelector<HTMLElement>('[role="dialog"][aria-label="New project"]')!
    expect(sheet.classList.contains('sw-panel--sheet')).toBe(true)
    // Cancel and Create in its top bar, on either side of the title (the sheet's own bar).
    const bar = [...sheet.querySelectorAll<HTMLElement>('.sw-header > .sw-cancel, .sw-header > h2, .sw-header > .sw-confirm')]
    expect(bar.map((part) => part.textContent?.trim())).toEqual(['Cancel', 'New project', 'Create'])
    // The kinds, the first ticked, and Language as one row showing the choice.
    const kinds = [...sheet.querySelectorAll<HTMLInputElement>('input[name="np-type"]')]
    expect(kinds.map((radio) => radio.closest('label')?.querySelector('.np-choice__name')?.textContent)).toEqual(
      listOfferedProjectTypes().map((type) => type.label),
    )
    expect(kinds.map((radio) => radio.checked)).toEqual(listOfferedProjectTypes().map((_, index) => index === 0))
    const languageRow = sheet.querySelector<HTMLButtonElement>('#np-language-row')!
    expect(languageRow.textContent).toBe('Language English')
    expect(sheet.querySelector('select')).toBeNull()
    await expectAxeClean(host!)

    // The row opens the languages in place, with Back; a tap on one goes back with it.
    await click(languageRow)
    const page = sheet.querySelector<HTMLElement>('.np-page')!
    expect(page.hidden).toBe(false)
    const arabic = [...page.querySelectorAll<HTMLInputElement>('input[name="np-language"]')].find(
      (radio) => radio.closest('label')?.querySelector('.np-choice__name')?.textContent === 'Arabic',
    )!
    await act(() => {
      arabic.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      return Promise.resolve()
    })
    expect(page.hidden).toBe(true)
    expect(sheet.querySelector('#np-language-row')?.textContent).toBe('Language Arabic')

    await click([...sheet.querySelectorAll<HTMLButtonElement>('.sw-header > button')].find((b) => b.textContent === 'Create')!)
    for (let i = 0; i < 50 && projects.saved.length === 0; i++) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5))
      })
    }
    expect(projects.saved).toHaveLength(1)
    expect(projectLanguagesOf(projects.saved[0]!)).toEqual(['ar'])
  })

  it('lists each project as a full-width row that opens it, and the Trash as the last row', async () => {
    const { projects, documents } = seed()
    await openTheLibrary(projects, documents)
    const rows = [...document.querySelectorAll<HTMLElement>('.phone-list > li')]
    expect(rows).toHaveLength(2)
    expect(rows[0]?.querySelector('.phone-row__open')?.getAttribute('aria-label')).toBe('Open Rome’s roads')
    expect(rows[0]?.querySelector('.phone-row__meta')?.textContent).toContain(listOfferedProjectTypes()[0]!.label)
    expect(rows[1]?.querySelector('.phone-row__open')?.getAttribute('aria-label')).toBe('Trash, Empty')
    // The search field sits at the top of the list.
    expect(document.querySelector('.library--phone [role="search"]')).not.toBeNull()
    await expectAxeClean(host!)
  })

  it('opens a row’s menu from its ⋮ with the desk card’s acts, and Move to trash acts at once', async () => {
    const { projects, documents } = seed()
    await openTheLibrary(projects, documents)
    await click(document.querySelector<HTMLButtonElement>('[aria-label="More actions for Rome’s roads"]')!)
    expect(menuLabels()).toEqual(['Rename…', 'Duplicate', 'Download a copy (.ktb)…', 'Move to trash'])
    await click(menuRows().find((row) => row.querySelector('.ed-menu-label')?.textContent === 'Move to trash')!)
    // No confirm on a phone: the project is in the Trash, and the list's last row says so.
    await act(() => Promise.resolve())
    expect(document.querySelector('[aria-label="Open Rome’s roads"]')).toBeNull()
    expect(document.querySelector('.phone-row--trash .phone-row__open')?.getAttribute('aria-label')).toBe(
      'Trash, 1 item',
    )
  })

  it('pushes the Trash as its own screen, with Back to the library in the desk’s words', async () => {
    const { projects, documents } = seed()
    await openTheLibrary(projects, documents)
    await click(document.querySelector<HTMLButtonElement>('[aria-label="More actions for Rome’s roads"]')!)
    await click(menuRows().find((row) => row.querySelector('.ed-menu-label')?.textContent === 'Move to trash')!)
    await act(() => Promise.resolve())
    await click(document.querySelector<HTMLButtonElement>('.phone-row--trash .phone-row__open')!)
    expect(document.querySelector('.phone-bar h1')?.textContent).toBe('Trash')
    const back = document.querySelector<HTMLButtonElement>('.phone-bar__back')!
    expect(back.getAttribute('aria-label')).toBe('Back to your projects')
    // Each row still shows Restore and Delete forever, and also swipes.
    const row = document.querySelector<HTMLElement>('.doc-row.swipe-row')!
    expect([...row.querySelectorAll('.doc-actions button')].map((button) => button.textContent)).toEqual([
      'Restore',
      'Delete forever',
    ])
    await expectAxeClean(host!)
    await click(back)
    expect(document.querySelector('.phone-bar h1')?.textContent).toBe('Library')
  })
})
