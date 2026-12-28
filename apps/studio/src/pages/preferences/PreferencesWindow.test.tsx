// ADR 0115's Backups pane can reach an active File System Access chooser, whose
// boot-time status check (`StudioProvider`'s own mount effect) reads a remembered
// folder through REAL IndexedDB (`backupFolderStore.ts` → `db.ts`) — needed only by
// the tests below that stub `window.showDirectoryPicker`; every other test in this
// file never reaches it (jsdom has no picker by default, so the check short-circuits
// before ever touching storage).
import 'fake-indexeddb/auto'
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
import { StudioProvider, useStudio } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { PreferencesWindow } from './PreferencesWindow'
import { expectAxeClean } from '@/testA11y'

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
  const testStorage = createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })
  act(() =>
    root?.render(
      <PreferencesProvider storage={testStorage}>
        <StudioProvider storage={testStorage}>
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

  it('states "Not yet", never a caution, when persisted() resolves false', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(false) })
    await openBackupsPane()
    expect(factNote('This browser’s storage')).toMatch(/^Not yet\./)
    expect(factNote('This browser’s storage')).not.toMatch(/clear|lose|risk/i)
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

  it('states the retired "no backup folder" promise\'s replacement — still no autosave', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await openBackupsPane()
    const note = factNote('What is not here') ?? ''
    expect(note).toMatch(/no autosave/i)
    expect(note).not.toMatch(/no backup folder/i)
  })
})

/**
 * THE AUTOMATIC `.KTB` SAFETY COPY (ADR 0115) — Preferences ▸ Backups goes live.
 *
 * `backupFolderStore.test.ts` proves `describeAutomaticBackup`'s own sentence logic
 * across every reachable state, including `'active'`/`'paused'` with a real
 * last-backup record — those states depend on a REAL, functional
 * `FileSystemDirectoryHandle`, which fake-indexeddb's structured clone cannot
 * round-trip (confirmed directly: it throws `DataCloneError` on any object carrying
 * a function), so they are not reachable through this real-provider harness. What
 * IS reachable here, and is exactly the wiring worth proving: the two states a
 * fresh mount can actually reach — no File System Access support at all
 * (jsdom's own default, needing no stub), and a capable-but-not-yet-connected
 * browser (`showDirectoryPicker` stubbed present, nothing stored) — and that the
 * chooser button only ever appears where it could do something.
 */
function stubDirectoryPickerSupport(): void {
  Object.defineProperty(window, 'showDirectoryPicker', {
    configurable: true,
    value: () => Promise.reject(new DOMException('cancelled', 'AbortError')),
  })
}

function removeDirectoryPickerSupport(): void {
  Reflect.deleteProperty(window, 'showDirectoryPicker')
}

describe('Preferences ▸ Backups — the automatic backup folder (ADR 0115)', () => {
  afterEach(() => {
    removeDirectoryPickerSupport()
  })

  it('states plainly that this browser cannot offer a folder, and shows no chooser', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await openBackupsPane()
    expect(factNote('Automatic backups')).toMatch(/cannot keep a backup folder/i)
    expect(
      all<HTMLButtonElement>('button').some((el) => el.textContent?.trim() === 'Choose a backup folder…'),
    ).toBe(false)
  })

  it('offers the chooser on a capable browser with nothing connected yet', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    stubDirectoryPickerSupport()
    await openBackupsPane()
    expect(factNote('Automatic backups')).toMatch(/none yet — choose a backup folder/i)
    expect(
      all<HTMLButtonElement>('button').some((el) => el.textContent?.trim() === 'Choose a backup folder…'),
    ).toBe(true)
    // Nothing is connected yet, so there is nothing to change or stop.
    expect(all<HTMLButtonElement>('button').some((el) => el.textContent?.trim() === 'Change…')).toBe(
      false,
    )
    expect(
      all<HTMLButtonElement>('button').some((el) => el.textContent?.trim() === 'Stop backing up'),
    ).toBe(false)
  })

  it('never shows the File menu\'s own "Back up now" command as a Preferences button', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    stubDirectoryPickerSupport()
    await openBackupsPane()
    expect(
      all<HTMLButtonElement>('button').some((el) => el.textContent?.trim() === 'Back up now'),
    ).toBe(false)
  })
})

describe('Preferences ▸ Appearance — its choices are a radio group (ADR 0247, PH-1)', () => {
  it('holds the radios themselves, as the APG radio group does, and passes axe on the desk', async () => {
    await openBackupsPane()
    const appearanceTab = all<HTMLButtonElement>('[role="tab"]').find(
      (el) => el.textContent?.trim() === 'Appearance',
    )
    act(() => appearanceTab?.click())
    const groups = all<HTMLElement>('[role="radiogroup"]').filter((group) => !group.closest('[hidden]'))
    expect(groups.length).toBeGreaterThan(0)
    for (const group of groups) {
      expect(group.tagName).not.toBe('UL')
      expect(group.querySelector('li')).toBeNull()
      expect(group.querySelectorAll(':scope > label > input[type="radio"]').length).toBeGreaterThan(1)
    }
    await expectAxeClean(host!)
  })
})

describe('Preferences while signed in (ACCT-5; ADR 0248 point 7)', () => {
  it('lists no Backups: the account keeps the work, and the pane has nothing to act on', async () => {
    await openBackupsPane()
    expect(all('.pw-section-title').map((el) => el.textContent)).toContain('Saving and backups')

    // Someone signs in while the window stands on Backups.
    function SignIn() {
      const { setAccountMover } = useStudio()
      return (
        <button type="button" className="sign-in-now" onClick={() => setAccountMover({ made: () => {}, move: () => Promise.reject(new Error('unused')), home: () => Promise.resolve(false) })}>
          sign in
        </button>
      )
    }
    const testStorage = createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })
    act(() =>
      root?.render(
        <PreferencesProvider storage={testStorage}>
          <StudioProvider storage={testStorage}>
            <SignIn />
            <PreferencesWindow open={true} onClose={() => {}} shortcuts={[]} />
          </StudioProvider>
        </PreferencesProvider>,
      ),
    )
    const backups = () => all<HTMLButtonElement>('[role="tab"]').find((el) => el.textContent?.trim() === 'Backups')
    act(() => backups()?.click())
    expect(all('.pw-section-title').map((el) => el.textContent)).toContain('Saving and backups')

    act(() => window.document.querySelector<HTMLButtonElement>('.sign-in-now')?.click())
    expect(backups()).toBeUndefined()
    expect(all('.pw-section-title').map((el) => el.textContent)).not.toContain('Saving and backups')
    // The window shows General instead of an empty pane.
    expect(all<HTMLButtonElement>('[role="tab"][aria-selected="true"]').map((el) => el.textContent?.trim())).toEqual(['General'])
  })
})
