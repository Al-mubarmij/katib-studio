/**
 * ADR 0113 — the service-worker update notice, at the provider seam.
 *
 * `registerStudioSw.test.ts` proves the wrapper module's own logic (it bridges
 * `virtual:pwa-register`'s callback shape without inventing one). This file proves
 * the WIRING: that `StudioProvider` registers the service worker once on mount, and
 * that a waiting update posts through the studio's ONE notice slot as a sticky
 * info notice offering the reload as the writer's own action — never an automatic
 * reload (ADR 0003/ADR 0011) — and that a registration failure never reaches the
 * writer at all.
 *
 * Runs the real provider in a real (headless) React tree, same harness shape as
 * `StudioProvider.storagePersistence.test.tsx` (each integration test file keeps
 * its own small copy rather than sharing one, per this repo's own convention).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  DocumentRepository,
  DocumentSummary,
  Project,
  ProjectRepository,
  StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

interface RegisterStudioSwHandlers {
  onNeedRefresh: (update: () => void) => void
  onRegisterError: (error: unknown) => void
}

const registerStudioSwMock = vi.fn<(handlers: RegisterStudioSwHandlers) => void>()
vi.mock('@/shared/pwa/registerStudioSw', () => ({
  registerStudioSw: (handlers: RegisterStudioSwHandlers) => registerStudioSwMock(handlers),
  // ADR 0130's preload-error recovery lives at the main.tsx/boundary seam, not here —
  // the provider never calls it (its notice slot is unmounted by the very crash it
  // would report; see StudioErrorBoundary.tsx). The export exists so nothing that
  // imports the real module breaks under this mock.
  registerPreloadErrorRecovery: () => {},
}))

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

/** A repository that never fails and holds nothing — this unit's test needs no
 *  document, only a mounted provider. */
const noDocuments: DocumentRepository = {
  list: (): Promise<DocumentSummary[]> => Promise.resolve([]),
  get: (): Promise<StudioDocument | undefined> => Promise.resolve(undefined),
  save: (): Promise<void> => Promise.resolve(),
  delete: (): Promise<void> => Promise.resolve(),
}

const projectRecords = new Map<string, Project>()
const noProjects: ProjectRepository = {
  list: () => Promise.resolve([...projectRecords.values()]),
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
      <StudioProvider storage={createBrowserStorage({ documents: noDocuments, projects: noProjects })}>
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

/**
 * Flush pending microtasks inside `act`. `refreshLibrary()` and the storage boot
 * check (ADR 0112) both resolve asynchronously right after mount, on a LATER tick
 * than the synchronous render — settling them here, before any assertion, is what
 * the sibling `StudioProvider.storagePersistence.test.tsx` does for the same reason.
 */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

let harness: Harness | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  projectRecords.clear()
  registerStudioSwMock.mockClear()
})

afterEach(() => {
  const live = harness
  harness = null
  if (live) {
    act(() => live.root.unmount())
    live.container.remove()
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('service worker registration on mount (ADR 0113)', () => {
  it('registers exactly once', async () => {
    harness = mountStudio()
    await flush()
    expect(registerStudioSwMock).toHaveBeenCalledTimes(1)
  })

  it('posts no notice at all until something actually happens', async () => {
    harness = mountStudio()
    await flush()
    expect(harness.studio().notice).toBeNull()
  })
})

describe('a waiting update (ADR 0113)', () => {
  it('posts ONE sticky info notice offering the reload as the writer\'s own action', async () => {
    harness = mountStudio()
    await flush()
    const handlers = registerStudioSwMock.mock.calls[0]![0]
    const update = vi.fn()

    act(() => {
      handlers.onNeedRefresh(update)
    })

    const notice = harness.studio().notice
    expect(notice).toMatchObject({
      kind: 'info',
      text: 'A new version of Katib Studio is ready.',
      sticky: true,
    })
    expect(notice?.action?.label).toBe('Reload to update')
  })

  it('never reloads on its own — the action must be run for update() to fire', async () => {
    harness = mountStudio()
    await flush()
    const handlers = registerStudioSwMock.mock.calls[0]![0]
    const update = vi.fn()

    act(() => {
      handlers.onNeedRefresh(update)
    })
    expect(update).not.toHaveBeenCalled()

    const notice = harness.studio().notice
    act(() => {
      notice?.action?.run()
    })
    expect(update).toHaveBeenCalledTimes(1)
  })
})

describe('a registration failure (ADR 0113)', () => {
  it('never reaches the writer — console-only, no notice', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    harness = mountStudio()
    await flush()
    const handlers = registerStudioSwMock.mock.calls[0]![0]

    act(() => {
      handlers.onRegisterError(new Error('registration blocked'))
    })

    expect(harness.studio().notice).toBeNull()
    expect(consoleError).toHaveBeenCalled()
    consoleError.mockRestore()
  })
})
