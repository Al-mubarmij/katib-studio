import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { PreferencesWindow } from './PreferencesWindow'

/**
 * THE PREFERENCES ▸ BACKUPS PANE'S NEW STORAGE FACTS (ADR 0114) — draw.io's
 * at-the-decision-point precedent (`local-first-data-safety.md` §4): the real facts
 * about this browser's storage, in the SAME `<dl class="pw-facts">` shape the pane
 * already uses for its crash-backup facts.
 *
 * `PreferencesWindow` is mounted directly (not through `AppShell`) — this file sits in
 * the `pages` layer and may not import from `app` (ADR 0002) — wrapped in the two
 * providers it actually reads: `PreferencesProvider` for the window chrome itself, and
 * `StudioProvider` for `storagePersisted` (ADR 0112/0114). No project needs to be open:
 * that value lives on the provider regardless of what document, if any, is active.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([])
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> {
    return Promise.resolve([...this.items.values()])
  }
  save(project: Project): Promise<void> {
    this.items.set(project.id, project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.items.delete(id)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null

/** Same stub idiom as `storagePersistence.test.ts` — jsdom ships no `navigator.storage`. */
function stubStorageManager(overrides: Partial<StorageManager>): void {
  Object.defineProperty(navigator, 'storage', {
    configurable: true,
    value: overrides,
  })
}

function removeStorageManager(): void {
  Reflect.deleteProperty(navigator, 'storage')
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  removeStorageManager()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

/** Mounts the window already open, and switches straight to Backups — the same
 *  `role="tab"` rail `paceRoute.test.tsx` drives via a plain click. */
async function openBackupsPane(): Promise<void> {
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <PreferencesProvider>
        <StudioProvider repository={new MemoryDocuments()} projectRepository={new MemoryProjects()}>
          <PreferencesWindow open={true} onClose={() => {}} shortcuts={[]} />
        </StudioProvider>
      </PreferencesProvider>,
    ),
  )
  const backupsTab = all<HTMLButtonElement>('[role="tab"]').find(
    (el) => el.textContent?.trim() === 'Backups',
  )
  if (!backupsTab) throw new Error('no "Backups" tab in the Preferences rail')
  act(() => backupsTab.click())
  // The estimate() read is async (fire-and-forget from a `useEffect`); flush it.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** The dd note immediately following a dt whose text is exactly this term. */
function factNote(term: string): string | null {
  const terms = all<HTMLElement>('.pw-fact-term')
  const dt = terms.find((el) => el.textContent === term)
  const dd = dt?.nextElementSibling
  return dd instanceof HTMLElement ? dd.textContent : null
}

describe('Preferences ▸ Backups — the new storage facts (ADR 0114)', () => {
  it('states the same three-state persisted fact the status bar reads, in plain language', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await openBackupsPane()
    expect(factNote('This browser’s storage')).toMatch(/protected from being cleared automatically/i)
  })

  it('states "may clear" when persisted() resolves false', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(false) })
    await openBackupsPane()
    expect(factNote('This browser’s storage')).toMatch(/may clear/i)
  })

  it('states plainly when the browser does not report persistence at all', async () => {
    removeStorageManager()
    await openBackupsPane()
    expect(factNote('This browser’s storage')).toMatch(/does not report/i)
  })

  it('shows plain labeled storage-used values from a real estimate() read', async () => {
    stubStorageManager({
      persisted: () => Promise.resolve(true),
      estimate: () => Promise.resolve({ usage: 12_582_912, quota: 62_277_025_792 }),
    })
    await openBackupsPane()
    expect(factNote('Storage used')).toBe('12 MB used, of about 58 GB available.')
  })

  it('states the unsupported path plainly when estimate() is absent — never a bar or a percentage', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await openBackupsPane()
    const note = factNote('Storage used') ?? ''
    expect(note).toMatch(/does not report how much storage/i)
    expect(note).not.toMatch(/%/)
  })

  it('states automatic backups as an honest absence — no mechanics, no "Back up now" button', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await openBackupsPane()
    expect(factNote('Automatic backups')).toMatch(/none yet/i)
    expect(
      all<HTMLButtonElement>('button').some((el) => el.textContent?.trim() === 'Back up now'),
    ).toBe(false)
  })

  it('leaves the existing "what is not here" prose untouched (superseded only by ADR 0115, not this unit)', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await openBackupsPane()
    expect(factNote('What is not here')).toMatch(/no autosave, no backup folder and no backup frequency/i)
  })
})
