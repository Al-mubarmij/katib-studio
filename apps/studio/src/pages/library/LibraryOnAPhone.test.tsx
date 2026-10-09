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
import { WAIT_MS } from '@/testWaits'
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
import { lazyViewReady } from '@/testLazyReady'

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
  await lazyViewReady(() => document.body, '.library--phone')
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

/** Wait for a lazily fetched part to draw what `find` looks for: a wall-clock deadline, as
 *  `lazyViewReady` has it, since the first fetch in a file pays the module's transform. */
async function waitFor<T>(find: () => T | null | undefined): Promise<T> {
  const deadline = Date.now() + WAIT_MS
  while (Date.now() < deadline) {
    const found = find()
    if (found) return found
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)))
  }
  throw new Error('never drawn')
}

describe('the Library on a phone (ADR 0247 point 4; the phone design §4.1 to §4.3)', () => {
  it('is a screen named "Library", with no brand block; the first run says "No projects yet." and offers the tutorial', async () => {
    await openTheLibrary()
    expect(document.querySelector('.library--phone')).not.toBeNull()
    expect(document.querySelector('.phone-bar h1')?.textContent).toBe('Library')
    expect(document.querySelector('.library__brand')).toBeNull()
    expect(document.querySelector('.library__header')).toBeNull()
    // The first run (mock 02): no search, no header, no Trash row.
    expect(document.querySelector('.phone-library__nothing')?.textContent).toBe('No projects yet.')
    expect(document.querySelector('.library--phone [role="search"]')).toBeNull()
    expect(document.querySelector('.phone-library__head')).toBeNull()
    expect(document.querySelector('.phone-library__trash')).toBeNull()
    expect(document.querySelector('.phone-library__tutorial')?.textContent).toBe('Open the tutorial project')
    await expectAxeClean(host!)
  })

  it('puts New project in the create button, which opens the New project window on the phone\'s window sheet', async () => {
    const { projects } = await openTheLibrary()
    const create = document.querySelector<HTMLButtonElement>('.phone-create')!
    expect(create.getAttribute('aria-label')).toBe('New project')
    expect(create.getAttribute('aria-haspopup')).toBe('dialog')
    await click(create)
    const sheet = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"][aria-label="New project"]'))
    expect(sheet.classList.contains('phone-sheet--window')).toBe(true)
    // "Cancel", the title, "Create" (§4.3).
    const bar = [...sheet.querySelectorAll<HTMLElement>('.phone-sheet__head > button, .phone-sheet__head > h2')]
    expect(bar.map((part) => part.textContent?.trim())).toEqual(['Cancel', 'New project', 'Create'])
    // The kinds, each its name and the pack's line, the first ticked.
    const kinds = [...sheet.querySelectorAll<HTMLInputElement>('fieldset input[type="radio"]')]
    expect(kinds.map((radio) => radio.closest('label')?.querySelector('.phone-item__line1')?.textContent)).toEqual(
      listOfferedProjectTypes().map((type) => type.label),
    )
    expect(kinds.map((radio) => radio.closest('label')?.querySelector('.phone-item__line2')?.textContent)).toEqual(
      listOfferedProjectTypes().map((type) => type.blurb),
    )
    expect(kinds.map((radio) => radio.checked)).toEqual(listOfferedProjectTypes().map((_, index) => index === 0))
    const languageRow = sheet.querySelector<HTMLButtonElement>('.phone-choice')!
    expect(languageRow.querySelector('.phone-choice__label')?.textContent).toBe('Language')
    expect(languageRow.querySelector('.phone-choice__answer')?.textContent).toBe('English')
    expect(sheet.querySelector('select')).toBeNull()
    await expectAxeClean(host!)

    // The row pushes the languages inside the window, with Back; a tap on one comes back with it.
    await click(languageRow)
    expect(sheet.getAttribute('aria-label')).toBe('Language')
    expect(sheet.querySelector('.phone-sheet__back')?.getAttribute('aria-label')).toBe('Back to New project')
    const arabic = [...sheet.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
      (radio) => radio.closest('label')?.textContent === 'Arabic',
    )!
    await click(arabic)
    expect(sheet.getAttribute('aria-label')).toBe('New project')
    expect(sheet.querySelector('.phone-choice__answer')?.textContent).toBe('Arabic')

    await click([...sheet.querySelectorAll<HTMLButtonElement>('.phone-sheet__act')].find((b) => b.textContent === 'Create')!)
    await waitFor(() => projects.saved.length > 0 || null)
    expect(projects.saved).toHaveLength(1)
    expect(projectLanguagesOf(projects.saved[0]!)).toEqual(['ar'])
  })

  it('lists each project as a two-line row that opens it, and the Trash as the last row', async () => {
    const { projects, documents } = seed()
    await openTheLibrary(projects, documents)
    const rows = [...document.querySelectorAll<HTMLElement>('.phone-library__list > li')]
    expect(rows).toHaveLength(2)
    expect(rows[0]?.classList.contains('phone-item--2')).toBe(true)
    expect(rows[0]?.querySelector('.phone-item__main')?.getAttribute('aria-label')).toBe('Open Rome’s roads')
    expect(rows[0]?.querySelector('.phone-project__facts')?.textContent).toContain(listOfferedProjectTypes()[0]!.label)
    expect(rows[1]?.classList.contains('phone-library__trash')).toBe(true)
    expect(rows[1]?.querySelector('.phone-item__main')?.getAttribute('aria-label')).toBe('Trash, Empty')
    // The search band sits at the top of the list; signed out, there is no list header.
    expect(document.querySelector('.library--phone .phone-search[role="search"]')).not.toBeNull()
    expect(document.querySelector('.phone-library__head')).toBeNull()
    await expectAxeClean(host!)
  })

  it('opens a row’s menu from its ⋯ with the desk card’s acts, and Move to trash acts at once', async () => {
    const { projects, documents } = seed()
    await openTheLibrary(projects, documents)
    await click(document.querySelector<HTMLButtonElement>('[aria-label="More actions for Rome’s roads"]')!)
    expect(menuLabels()).toEqual(['Rename…', 'Duplicate', 'Download a copy (.ktb)…', 'Move to trash'])
    // The row is lifted over the dimmed screen (§3.3).
    expect(document.querySelector('.phone-menu-lift .phone-menu-dim')).not.toBeNull()
    await click(menuRows().find((row) => row.querySelector('.ed-menu-label')?.textContent === 'Move to trash')!)
    // No confirm on a phone: the project is in the Trash, and the list's last row says so.
    await act(() => Promise.resolve())
    expect(document.querySelector('[aria-label="Open Rome’s roads"]')).toBeNull()
    expect(document.querySelector('.phone-library__trash .phone-item__main')?.getAttribute('aria-label')).toBe('Trash, 1 item')
  })

  it('pushes the Trash as its own screen: rows of what went, a row menu, and Delete forever asking in an alert', async () => {
    const { projects, documents } = seed()
    await openTheLibrary(projects, documents)
    await click(document.querySelector<HTMLButtonElement>('[aria-label="More actions for Rome’s roads"]')!)
    await click(menuRows().find((row) => row.querySelector('.ed-menu-label')?.textContent === 'Move to trash')!)
    await act(() => Promise.resolve())
    await click(document.querySelector<HTMLButtonElement>('.phone-library__trash .phone-item__main')!)
    expect(document.querySelector('.phone-bar h1')?.textContent).toBe('Trash')
    const back = document.querySelector<HTMLButtonElement>('.phone-bar__back')!
    expect(back.getAttribute('aria-label')).toBe('Back to your projects')
    // A row of 64: the name, then what it is and when it went (§4.2).
    const row = document.querySelector<HTMLElement>('.phone-trash-row')!
    expect(row.querySelector('.phone-item__line1')?.textContent).toBe('Rome’s roads')
    expect(row.querySelector('.phone-item__line2')?.textContent).toMatch(/^Project · trashed /)
    // Its acts are in its menu and its swipe, not under its name.
    expect(row.querySelector('.doc-actions')).toBeNull()
    expect([...row.querySelectorAll('.swipe-row__act')].map((act) => act.textContent)).toEqual(['Restore'])
    await click(row.querySelector<HTMLButtonElement>('[aria-label="More actions for Rome’s roads"]')!)
    expect(menuLabels()).toEqual(['Restore', 'Delete forever'])
    await click(menuRows().find((item) => item.querySelector('.ed-menu-label')?.textContent === 'Delete forever')!)
    const alert = document.querySelector<HTMLElement>('[role="alertdialog"]')!
    expect(alert.textContent).toContain('Permanently delete project')
    expect(alert.textContent).toContain('forever. You won\'t be able to restore it.')
    expect([...alert.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Cancel', 'Permanently delete'])
    await expectAxeClean(host!)
    await click([...alert.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Cancel')!)
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
    await click(back)
    expect(document.querySelector('.phone-bar h1')?.textContent).toBe('Library')
  })
})
