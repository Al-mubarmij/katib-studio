/**
 * ADR 0112 — persistent storage + the full-storage answer, at the provider seam.
 *
 * `storagePersistence.test.ts` proves the module's own logic (the once-per-lifetime
 * gate, the race-safe fresh re-check, the honest "unsupported"/denial reporting) in
 * isolation. This file proves the WIRING: that `StudioProvider` actually calls that
 * module at the two moments ADR 0112 names — a silent read on boot, and the one
 * gesture-tied request from `save()`'s success path — and that a `QuotaExceededError`
 * on the durable save path produces its own specific notice while every other save
 * failure keeps the generic one.
 *
 * Runs the real provider in a real (headless) React tree, same harness shape as
 * `StudioProvider.test.tsx` (each integration test file keeps its own small copy
 * rather than sharing one, per this repo's own convention).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const PERSIST_REQUESTED_KEY = 'katib.storage.persistRequested'

/** A repository whose next `save()` can be made to reject with a chosen error —
 *  everything else behaves like a plain in-memory store. */
class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  /** DOMException IS an Error, so this covers both the quota case and a plain failure. */
  failNextSaveWith: Error | null = null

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
    if (this.failNextSaveWith) {
      const error = this.failNextSaveWith
      this.failNextSaveWith = null
      return Promise.reject(error)
    }
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }

  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

const projectRecords = new Map<string, Project>()
const noProjects: ProjectRepository = {
  list: () => Promise.resolve([...projectRecords.values()]),
  save: (project) => { projectRecords.set(project.id, project); return Promise.resolve() },
  delete: (id) => { projectRecords.delete(id); return Promise.resolve() },
}

interface Harness {
  studio: () => StudioValue
  repository: MemoryDocuments
  root: Root
  container: HTMLElement
}

function mountStudio(repository: MemoryDocuments = new MemoryDocuments()): Harness {
  let latest: StudioValue | null = null

  function Probe() {
    latest = useStudio()
    return null
  }

  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => {
    root.render(
      <StudioProvider storage={createBrowserStorage({ documents: repository, projects: noProjects })}>
        <Probe />
      </StudioProvider>,
    )
  })

  return {
    studio: () => {
      if (!latest) throw new Error('the studio never rendered')
      return latest
    },
    repository,
    root,
    container,
  }
}

async function openDocument(harness: Harness): Promise<void> {
  const format = listFormats()[0]
  if (!format) throw new Error('no formats')
  await act(async () => {
    await harness.studio().createDocument(format.id, DEFAULT_PROJECT_ID)
  })
}

/** Install a fake `navigator.storage`; jsdom ships none by default. */
function stubStorageManager(overrides: Partial<StorageManager>): void {
  Object.defineProperty(navigator, 'storage', {
    configurable: true,
    value: overrides,
  })
}

function removeStorageManager(): void {
  Reflect.deleteProperty(navigator, 'storage')
}

/**
 * Flush every pending microtask (and one real zero-delay timer tick), inside `act`.
 * The persist() request is fire-and-forget on purpose (ADR 0112: never let a Firefox
 * permission dialog hold up the Save button), so the state update it eventually makes
 * lands on a LATER tick than `save()`'s own returned promise — this makes that tick
 * happen before an assertion reads the result, rather than guessing at ordering.
 */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

let harness: Harness | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  projectRecords.clear()
  // A browser that would ask the writer (Firefox, an undecided Chromium): the start's own
  // request stays silent (ACCT-5, `persistWithoutPrompting`), so these tests see Save's alone.
  Object.defineProperty(navigator, 'permissions', {
    configurable: true,
    value: { query: () => Promise.resolve({ state: 'prompt' }) },
  })
})

afterEach(() => {
  const live = harness
  harness = null
  if (live) {
    act(() => live.root.unmount())
    live.container.remove()
  }
  removeStorageManager()
  Reflect.deleteProperty(navigator, 'permissions')
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('the boot-time silent check (ADR 0112)', () => {
  it('reports "unsupported" when the browser has no navigator.storage at all', async () => {
    removeStorageManager()
    harness = mountStudio()
    await flush()
    expect(harness.studio().storagePersisted).toBe('unsupported')
  })

  it('populates a real grant straight through, true or false, without ever calling persist()', async () => {
    const persist = vi.fn(() => Promise.resolve(true))
    stubStorageManager({ persisted: () => Promise.resolve(true), persist })
    harness = mountStudio()
    await flush()
    expect(harness.studio().storagePersisted).toBe(true)
    expect(persist).not.toHaveBeenCalled()
  })
})

describe('the one gesture-tied persist() request, from save()\'s success path (ADR 0112)', () => {
  it('asks on the first successful Save, then never again in the same lifetime', async () => {
    const persist = vi.fn(() => Promise.resolve(false))
    stubStorageManager({ persisted: () => Promise.resolve(false), persist })
    harness = mountStudio()
    await openDocument(harness)

    await act(async () => { await harness?.studio().save() })
    await flush()
    expect(persist).toHaveBeenCalledTimes(1)
    // Denial is recorded HONESTLY as false — never silently dropped or retried.
    expect(harness.studio().storagePersisted).toBe(false)

    await act(async () => { await harness?.studio().save() })
    await flush()
    expect(persist).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(PERSIST_REQUESTED_KEY)).toBe('true')
  })

  it('skips the request entirely when storage is already persisted', async () => {
    const persist = vi.fn(() => Promise.resolve(true))
    stubStorageManager({ persisted: () => Promise.resolve(true), persist })
    harness = mountStudio()
    await openDocument(harness)

    await act(async () => { await harness?.studio().save() })
    await flush()
    expect(persist).not.toHaveBeenCalled()
    expect(harness.studio().storagePersisted).toBe(true)
    // Nothing to gate — no "we asked" flag is written for a request that never ran.
    expect(localStorage.getItem(PERSIST_REQUESTED_KEY)).toBeNull()
  })

  it('a fresh provider mount honors a flag already set and never calls persist()', async () => {
    localStorage.setItem(PERSIST_REQUESTED_KEY, 'true')
    const persist = vi.fn(() => Promise.resolve(true))
    stubStorageManager({ persisted: () => Promise.resolve(false), persist })
    harness = mountStudio()
    await openDocument(harness)

    await act(async () => { await harness?.studio().save() })
    await flush()
    expect(persist).not.toHaveBeenCalled()
    expect(harness.studio().storagePersisted).toBe(false)
  })
})

describe('quota resilience on the durable save path (ADR 0112)', () => {
  it('answers a QuotaExceededError with the specific full-storage banner', async () => {
    harness = mountStudio()
    await openDocument(harness)
    harness.repository.failNextSaveWith = new DOMException(
      'The quota has been exceeded.',
      'QuotaExceededError',
    )

    await act(async () => { await harness?.studio().save() })
    // Work at risk is a banner that stays until a save works, never a toast (ADR 0237 C-4).
    const banner = harness.studio().banner
    expect(harness.studio().notice).toBeNull()
    expect(banner?.kind).toBe('error')
    expect(banner?.text).toMatch(/browser's storage for Katib Studio is full/)
    expect(banner?.text).toMatch(/Download a copy \(\.ktb\)…/)
    expect(banner?.action?.label).toBe('Try again')
  })

  it('keeps the generic banner for every other save failure, until a save works', async () => {
    harness = mountStudio()
    await openDocument(harness)
    harness.repository.failNextSaveWith = new Error('the disk was unplugged')

    await act(async () => { await harness?.studio().save() })
    const banner = harness.studio().banner
    expect(banner).toMatchObject({ kind: 'error', text: 'Sorry, your changes could not be saved.' })
    expect(banner?.action?.label).toBe('Try again')

    // A toast arriving meanwhile takes the toast's own slot and never the banner's.
    act(() => harness?.studio().showNotice({ kind: 'info', text: 'Line saved.' }))
    expect(harness.studio().notice?.text).toBe('Line saved.')
    expect(harness.studio().banner?.text).toBe('Sorry, your changes could not be saved.')
    act(() => harness?.studio().dismissNotice())
    expect(harness.studio().banner?.text).toBe('Sorry, your changes could not be saved.')

    // Try again runs the save; once it works, the banner comes down with its problem. (This
    // browser has no backup folder, so the first save that works raises that banner next.)
    await act(async () => {
      harness!.studio().banner!.action!.run()
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(harness.studio().banner?.text).not.toBe('Sorry, your changes could not be saved.')
    expect(harness.studio().dirty).toBe(false)
  })

  it('a DOMException with a DIFFERENT name still gets the generic banner', async () => {
    harness = mountStudio()
    await openDocument(harness)
    harness.repository.failNextSaveWith = new DOMException('aborted', 'AbortError')

    await act(async () => { await harness?.studio().save() })
    expect(harness.studio().banner?.text).toBe('Sorry, your changes could not be saved.')
  })
})
