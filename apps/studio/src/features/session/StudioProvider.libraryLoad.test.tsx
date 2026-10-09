/**
 * The library's read, at the provider seam (roadmap row L13).
 *
 * `keptConnection.test.ts` and `librarySummaries.test.ts` prove the stores. This file proves
 * the WIRING: a recovery that failed is run again by the next read; a Trash or a `localStorage`
 * that cannot be read never fails the library's own read; and a read that fails tells the
 * writer only what they can act on, with the action that does it (`loadFailure.ts`).
 *
 * Runs the real provider in a real (headless) React tree, the harness shape of
 * `StudioProvider.pwaUpdate.test.tsx` (each integration test file keeps its own small copy).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DocumentRepository, DocumentSummary, Project, ProjectRepository, StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { BLOCKED_BY_ANOTHER_TAB } from '@/shared/persistence/keptConnection'
import { TRASH_KEY } from '@/shared/persistence/trashStore'

vi.mock('@/shared/pwa/registerStudioSw', () => ({
  registerStudioSw: () => {},
  registerPreloadErrorRecovery: () => {},
}))

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const ROW: DocumentSummary = { id: 'doc-1', title: 'Episode 12 script', formatId: 'format.long-video', status: 'draft', updatedAt: '2026-09-26T09:00:00.000Z', wordCount: 5 }

/** The library's store, failing its list with whatever each check queues. */
let listFailures: Error[] = []
let lists = 0
const documents: DocumentRepository = {
  list: (): Promise<DocumentSummary[]> => {
    lists += 1
    const failure = listFailures.shift()
    return failure === undefined ? Promise.resolve([ROW]) : Promise.reject(failure)
  },
  get: (): Promise<StudioDocument | undefined> => Promise.resolve(undefined),
  save: (): Promise<void> => Promise.resolve(),
  delete: (): Promise<void> => Promise.resolve(),
}

let projectFailures: Error[] = []
const projectRecords = new Map<string, Project>()
const projects: ProjectRepository = {
  list: () => {
    const failure = projectFailures.shift()
    return failure === undefined ? Promise.resolve([...projectRecords.values()]) : Promise.reject(failure)
  },
  save: (project) => {
    projectRecords.set(project.id, project)
    return Promise.resolve()
  },
  delete: (id) => {
    projectRecords.delete(id)
    return Promise.resolve()
  },
}

interface Harness {
  studio: () => StudioValue
  root: Root
  container: HTMLElement
}

function mountStudio(): Harness {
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
      <StudioProvider storage={createBrowserStorage({ documents, projects })}>
        <Probe />
      </StudioProvider>,
    )
  })
  return {
    studio: () => {
      if (!latest) throw new Error('the studio never rendered')
      return latest
    },
    root,
    container,
  }
}

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

function named(name: string): Error {
  const error = new Error(name)
  error.name = name
  return error
}

let harness: Harness | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  projectRecords.clear()
  listFailures = []
  projectFailures = []
  lists = 0
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  const live = harness
  harness = null
  if (live) {
    act(() => live.root.unmount())
    live.container.remove()
  }
  vi.restoreAllMocks()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('a recovery that failed', () => {
  it('does not stop the read, and is run again by the next one', async () => {
    // The Trash's record cannot be parsed, so the recovery that reads it first fails.
    localStorage.setItem(TRASH_KEY, '{not json')
    harness = mountStudio()
    await flush()
    expect(harness.studio().documents).toEqual([ROW])
    expect(harness.studio().notice).toBeNull()

    // The Trash reads again, holding a move that was interrupted: the next read finishes it.
    // Before L13 the failed recovery was kept for the tab's life, and never ran again.
    const interrupted = { id: 'doc-gone', deletedAt: '2026-09-26T10:00:00.000Z', state: 'prepared', document: { ...ROW, id: 'doc-gone', sections: [] }, versions: [], cuts: [], takes: { anchors: [], takes: [] } }
    localStorage.setItem(TRASH_KEY, JSON.stringify({ 'doc-gone': interrupted }))
    await act(async () => {
      await harness!.studio().refreshLibrary()
    })
    expect((JSON.parse(localStorage.getItem(TRASH_KEY)!) as Record<string, { state: string }>)['doc-gone']!.state).toBe('trashed')
    expect(harness.studio().trashedDocuments.map((row) => row.id)).toEqual(['doc-gone'])
  })
})

describe('a browser that refuses localStorage', () => {
  it('still reads the library, and says nothing', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('The operation is insecure.', 'SecurityError')
    })
    harness = mountStudio()
    await flush()
    expect(harness.studio().documents).toEqual([ROW])
    expect(harness.studio().loadingLibrary).toBe(false)
    expect(harness.studio().notice).toBeNull()
  })
})

describe('a read of the library that fails', () => {
  it('says its sentence with Try again, and Try again reads it', async () => {
    listFailures = [named('UnknownError'), named('UnknownError')]
    harness = mountStudio()
    await flush()
    expect(harness.studio().documents).toEqual([])
    expect(harness.studio().notice).toMatchObject({ kind: 'error', text: expect.stringMatching(/^Sorry, your (documents|projects) could not be loaded\.$/) as string })
    expect(harness.studio().notice?.action?.label).toBe('Try again')

    listFailures = []
    const before = lists
    act(() => harness!.studio().notice!.action!.run())
    await flush()
    expect(lists).toBeGreaterThan(before)
    await act(async () => {
      await harness!.studio().refreshLibrary()
    })
    expect(harness.studio().documents).toEqual([ROW])
  })

  it('offers the newer studio when the database is newer than this tab', async () => {
    listFailures = [named('VersionError'), named('VersionError')]
    harness = mountStudio()
    await flush()
    expect(harness.studio().notice).toMatchObject({ kind: 'info', text: 'A new version of Katib Studio is ready.', sticky: true })
    expect(harness.studio().notice?.action?.label).toBe('Reload to update')
  })

  it('asks for the other tab to be closed when an older studio holds the database', async () => {
    listFailures = [named(BLOCKED_BY_ANOTHER_TAB), named(BLOCKED_BY_ANOTHER_TAB)]
    harness = mountStudio()
    await flush()
    expect(harness.studio().notice).toMatchObject({ kind: 'error', text: 'Katib Studio is open in another tab. Close the other tabs, then try again.' })
    expect(harness.studio().notice?.action?.label).toBe('Try again')
  })

  it('says nothing when the browser refuses the site its storage', async () => {
    listFailures = [named('SecurityError'), named('SecurityError')]
    projectFailures = [named('SecurityError')]
    harness = mountStudio()
    await flush()
    expect(harness.studio().notice).toBeNull()
    expect(console.error).toHaveBeenCalledWith('The library could not be read', expect.objectContaining({ name: 'SecurityError' }))
  })
})

describe('a read of the projects that fails', () => {
  it('says its sentence with Try again, which reads them', async () => {
    projectFailures = [named('UnknownError')]
    harness = mountStudio()
    await flush()
    expect(harness.studio().notice).toMatchObject({ kind: 'error', text: 'Sorry, your projects could not be loaded.' })
    expect(harness.studio().notice?.action?.label).toBe('Try again')

    projectRecords.set('p-1', { id: 'p-1', title: 'Episode 12', createdAt: '2026-09-26T09:00:00.000Z', updatedAt: '2026-09-26T09:00:00.000Z', documentIds: [], sharedMaterials: [] })
    act(() => harness!.studio().notice!.action!.run())
    await flush()
    expect(harness.studio().projects.map((project) => project.id)).toContain('p-1')
  })
})
