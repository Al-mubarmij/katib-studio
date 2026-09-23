import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { EditorPage } from './EditorPage'

/**
 * THE HONEST STORAGE-STATUS FACT (ADR 0114, placement superseded by ADR 0162).
 *
 * ADR 0114 put a terse always-on "Storage protected / Storage at risk" chip in the
 * status bar AND the same sentence in Preferences ▸ Backups. ADR 0162 removed the chip:
 * the fact has one home now, the pane where the writer is already reading what protects
 * their work and can act on it. So this file guards two things — that the bar carries no
 * storage item, and that the STATUS ITSELF is correct and stays correct, which is what
 * every surface showing it depends on.
 *
 * The page is mounted directly rather than through `AppShell` — this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002). The status is
 * read from the provider through the `Probe`, not from rendered chrome, because after ADR
 * 0162 the editor renders none of it.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({
        id: doc.id,
        title: doc.title,
        formatId: doc.formatId,
        status: doc.status,
        updatedAt: doc.updatedAt,
        wordCount: 0,
        projectId: doc.projectId,
      })),
    )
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
let latest: StudioValue | null = null

/** Install a fake `navigator.storage`; jsdom ships none by default — same idiom as
 *  `storagePersistence.test.ts` and `StudioProvider.storagePersistence.test.tsx`. */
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
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  removeStorageManager()
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function q<T extends Element>(selector: string): T | null {
  return host?.querySelector<T>(selector) ?? null
}

async function openScript(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    ),
  )
  await act(async () => {
    await studio().createProjectOfType('project.long-video')
  })
}

/** Flushes a pending microtask/timer tick inside `act` — the same helper
 *  `StudioProvider.storagePersistence.test.tsx` uses for the same reason: the boot
 *  check's own promise resolves a tick after mount, not synchronously with it. */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

describe('the honest storage-status fact (ADR 0114; placement ADR 0162)', () => {
  it('the status bar carries NO always-on storage item', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(false) })
    await openScript()
    await flush()
    // The control: the bar itself is up and its neighbour item renders, so a null
    // below means "no storage item" rather than "no status bar".
    expect(q('.ed-statusbar-saved')).not.toBeNull()
    expect(q('.ed-statusbar-storage')).toBeNull()
    // And the words are gone with it — not merely the class.
    expect(host?.textContent ?? '').not.toMatch(/storage (at risk|protected)/i)
  })

  it('still resolves the real answer, which is what Preferences ▸ Backups reads', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(false) })
    await openScript()
    await flush()
    expect(studio().storagePersisted).toBe(false)
  })

  it('holds null until the boot check resolves — never a guess', async () => {
    // A `persisted()` that never resolves keeps the status at its initial `null` for
    // the life of the test: deterministic, not a timing race.
    stubStorageManager({ persisted: () => new Promise(() => {}) })
    await openScript()
    await flush()
    expect(studio().storagePersisted).toBeNull()
  })

  it('reports unsupported when there is no navigator.storage — never "denied"', async () => {
    removeStorageManager()
    await openScript()
    await flush()
    expect(studio().storagePersisted).toBe('unsupported')
  })

  /**
   * ADR 0114 ADDENDUM (owner report, 2026-09-03: "why is there and when will it
   * disappear"). The status was read once at boot and once after the first successful
   * Save, and nowhere else — so a writer refused at boot kept the stale answer for the
   * rest of the session even after the browser actually granted it. Chrome grants
   * silently on its own criteria, one of which is whether the site has been INSTALLED
   * (`research/local-first-data-safety.md` §1), so the two moments that can carry a new
   * answer now re-run the SILENT check, which never prompts.
   */
  it('follows a grant that arrives while the writer was away, without a reload', async () => {
    let granted = false
    stubStorageManager({ persisted: () => Promise.resolve(granted) })
    await openScript()
    await flush()
    expect(studio().storagePersisted).toBe(false)

    // The browser grants it while the tab is in the background.
    granted = true
    // Still stale until something asks again — the control for the assertion below.
    expect(studio().storagePersisted).toBe(false)

    act(() => {
      window.document.dispatchEvent(new Event('visibilitychange'))
    })
    await flush()
    expect(studio().storagePersisted).toBe(true)
  })

  it('follows the grant that installing the app earns, on the appinstalled event itself', async () => {
    let granted = false
    stubStorageManager({ persisted: () => Promise.resolve(granted) })
    await openScript()
    await flush()
    expect(studio().storagePersisted).toBe(false)

    granted = true
    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    await flush()
    expect(studio().storagePersisted).toBe(true)
  })
})
