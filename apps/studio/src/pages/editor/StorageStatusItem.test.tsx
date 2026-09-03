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
import { EditorPage } from './EditorPage'

/**
 * THE HONEST STORAGE-STATUS STATUS-BAR ITEM (ADR 0114) — mounted the real editor page
 * the same way `TargetsAndOutline.test.tsx` does, with a stubbed `navigator.storage` so
 * every state `storagePersisted` can hold (`true` / `false` / `'unsupported'` / `null`)
 * is driven directly rather than raced against a real timer.
 *
 * The page is mounted directly rather than through `AppShell` — this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002).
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
      <StudioProvider repository={new MemoryDocuments()} projectRepository={new MemoryProjects()}>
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

describe('the honest storage-status status-bar item (ADR 0114)', () => {
  it('renders nothing before the boot-time check resolves — null is never a spinner or a guess', async () => {
    // A `persisted()` that never resolves keeps `storagePersisted` at its initial
    // `null` for the life of the test — deterministic, not a timing race.
    stubStorageManager({ persisted: () => new Promise(() => {}) })
    await openScript()
    expect(q('.ed-statusbar-saved')).not.toBeNull() // the neighbour item IS up
    expect(q('.ed-statusbar-storage')).toBeNull()
  })

  it('resolves to "Storage status unknown" when there is no navigator.storage at all', async () => {
    removeStorageManager()
    await openScript()
    await flush()
    // The label lives in the BasisCard's own trigger (a <summary>); its hidden panel
    // carries more text than the label alone, so the label is read from the trigger
    // specifically rather than the whole item's `textContent`.
    expect(q('.ed-statusbar-storage .basis-card__trigger')?.textContent).toBe(
      'Storage status unknown',
    )
  })

  it('reads "Storage protected" once persisted() resolves true', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await openScript()
    await flush()
    expect(q('.ed-statusbar-storage .basis-card__trigger')?.textContent).toBe('Storage protected')
  })

  it('reads "Storage at risk" once persisted() resolves false', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(false) })
    await openScript()
    await flush()
    expect(q('.ed-statusbar-storage .basis-card__trigger')?.textContent).toBe('Storage at risk')
  })

  it('carries the fuller honest sentence in a BasisCard, not a new tooltip mechanism', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await openScript()
    await flush()
    const details = q<HTMLDetailsElement>('.ed-statusbar-storage')
    // BasisCard renders a native <details>/<summary> disclosure (ADR 0079) — reusing
    // it, rather than a hand-rolled popover, is exactly what this unit's guard
    // obligation asks for.
    expect(details?.tagName).toBe('DETAILS')
    expect(details?.querySelector('.basis-card__formula')?.textContent).toMatch(
      /protected from being cleared automatically/i,
    )
    // Never oversold as blanket safety (the corpus entry's own explicit warning).
    expect(details?.querySelector('.basis-card__formula')?.textContent).not.toMatch(/\bsafe\b/i)
  })

  it('states the honest "unsupported" sentence — never "denied"', async () => {
    removeStorageManager()
    await openScript()
    await flush()
    const formula = q('.ed-statusbar-storage .basis-card__formula')?.textContent ?? ''
    expect(formula).toMatch(/does not report/i)
    expect(formula).not.toMatch(/denied/i)
  })

  it('opens upward, like the runtime-target item beside it — the status bar sits at the window\'s bottom', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(false) })
    await openScript()
    await flush()
    expect(q('.ed-statusbar-storage')?.classList.contains('basis-card--open-up')).toBe(true)
  })
  /**
   * ADR 0114 ADDENDUM (owner report, 2026-09-03: "why is there and when will it
   * disappear"). The status was read once at boot and once after the first successful
   * Save, and nowhere else — so a writer refused at boot read "Storage at risk" for the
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
    expect(q('.ed-statusbar-storage .basis-card__trigger')?.textContent).toBe('Storage at risk')

    // The browser grants it while the tab is in the background.
    granted = true
    // Still stale until something asks again — the control for the assertion below.
    expect(q('.ed-statusbar-storage .basis-card__trigger')?.textContent).toBe('Storage at risk')

    act(() => {
      window.document.dispatchEvent(new Event('visibilitychange'))
    })
    await flush()
    expect(q('.ed-statusbar-storage .basis-card__trigger')?.textContent).toBe('Storage protected')
  })

  it('follows the grant that installing the app earns, on the appinstalled event itself', async () => {
    let granted = false
    stubStorageManager({ persisted: () => Promise.resolve(granted) })
    await openScript()
    await flush()
    expect(q('.ed-statusbar-storage .basis-card__trigger')?.textContent).toBe('Storage at risk')

    granted = true
    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })
    await flush()
    expect(q('.ed-statusbar-storage .basis-card__trigger')?.textContent).toBe('Storage protected')
  })

  it('tells the writer what moves it, rather than only that a risk exists', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(false) })
    await openScript()
    await flush()
    const formula = q('.ed-statusbar-storage .basis-card__formula')?.textContent ?? ''
    expect(formula).toMatch(/may clear/i)
    // The owner's own question, answered in place: what changes this.
    expect(formula).toMatch(/installing this as an app/i)
    // Still never a promise that installing grants it — the decision stays the
    // browser's, and overselling persist() is what the corpus warns about by name.
    expect(formula).toMatch(/browsers decide this themselves/i)
    expect(formula).not.toMatch(/\bwill be protected\b/i)
  })
})
