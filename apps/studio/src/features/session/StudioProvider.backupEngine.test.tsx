/**
 * ADR 0115 — the automatic `.ktb` safety copy, at the provider seam.
 *
 * `backupFolderStore.test.ts` proves that module's own logic (permission wrappers,
 * rotation, the sentence function) in isolation, against real feature-detection and
 * a real (but function-free) IndexedDB round trip. This file proves the WIRING:
 * that `StudioProvider` actually calls that module at the moments ADR 0115 names —
 * a silent boot-time load + permission check, the one write-and-rotate call from
 * `save()`'s success path, and the three `backupNow()` branches — and that a
 * failing write NEVER escapes into `save()` itself.
 *
 * `backupFolderStore` is MOCKED at the module boundary (the same idiom
 * `StudioProvider.pwaUpdate.test.tsx` already uses for `registerStudioSw`), because
 * a REAL directory handle carrying live methods cannot survive a REAL IndexedDB
 * round trip in this harness — fake-indexeddb's structured clone throws on any
 * object carrying a function, confirmed directly in `backupFolderStore.test.ts`'s
 * own header comment. Mocking the module lets this file hand the provider a
 * function-bearing handle directly, in memory, exactly as a real browser would.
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

const hasDirectoryPickerSupportMock = vi.fn<() => boolean>()
const loadBackupHandleMock = vi.fn<() => Promise<{ handle: unknown; grantedAt: string } | null>>()
const queryBackupPermissionMock = vi.fn<() => Promise<'granted' | 'denied' | 'prompt'>>()
const requestBackupPermissionMock = vi.fn<() => Promise<'granted' | 'denied' | 'prompt'>>()
const pickBackupDirectoryMock = vi.fn<() => Promise<unknown>>()
const storeBackupHandleMock = vi.fn<(...args: unknown[]) => Promise<void>>()
const clearBackupHandleMock = vi.fn<() => Promise<void>>()
const writeAndRotateBackupMock = vi.fn<(...args: unknown[]) => Promise<void>>()
// Not called directly by the provider (only by the real `writeAndRotateBackup`,
// which is itself mocked above) — stubbed only so the door's own import of the full
// module shape (T1-8, `shared/persistence/studioStorage.ts`) resolves against this
// explicit mock the same way it resolves against the real module.
const rotateProjectBackupsMock = vi.fn<(...args: unknown[]) => Promise<void>>()
const recordBackupSuccessMock = vi.fn<(...args: unknown[]) => void>()
const recordBackupFailureMock = vi.fn<(...args: unknown[]) => void>()
const getLastBackupRecordMock = vi.fn<(...args: unknown[]) => object>(() => ({}))
const isBackupReminderDueMock = vi.fn<(...args: unknown[]) => boolean>(() => true)

vi.mock('@/shared/persistence/backupFolderStore', () => ({
  hasDirectoryPickerSupport: () => hasDirectoryPickerSupportMock(),
  loadBackupHandle: () => loadBackupHandleMock(),
  queryBackupPermission: () => queryBackupPermissionMock(),
  requestBackupPermission: () => requestBackupPermissionMock(),
  pickBackupDirectory: () => pickBackupDirectoryMock(),
  storeBackupHandle: (...args: unknown[]) => storeBackupHandleMock(...args),
  clearBackupHandle: () => clearBackupHandleMock(),
  writeAndRotateBackup: (...args: unknown[]) => writeAndRotateBackupMock(...args),
  rotateProjectBackups: (...args: unknown[]) => rotateProjectBackupsMock(...args),
  recordBackupSuccess: (...args: unknown[]) => recordBackupSuccessMock(...args),
  recordBackupFailure: (...args: unknown[]) => recordBackupFailureMock(...args),
  getLastBackupRecord: (...args: unknown[]) => getLastBackupRecordMock(...args),
  isBackupReminderDue: (...args: unknown[]) => isBackupReminderDueMock(...args),
}))

const downloadFileMock = vi.fn<(...args: unknown[]) => { filename: string; mime: string; content: string }>(
  () => ({ filename: '', mime: '', content: '' }),
)
vi.mock('@/shared/download', () => ({ downloadFile: (...args: unknown[]) => downloadFileMock(...args) }))

// `vi.mock` calls above are hoisted above every import (including this one) by
// Vitest itself, so a plain static import still resolves to the mocked module —
// the exact shape `StudioProvider.pwaUpdate.test.tsx` already relies on.
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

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

/** Flush pending microtasks + one real timer tick, inside `act` — the same idiom
 *  `StudioProvider.storagePersistence.test.tsx` uses for its own fire-and-forget
 *  async work. */
async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/**
 * Wait for a fire-and-forget backup to actually reach the disk writer.
 *
 * `flush()` above is one timer tick, and one tick was enough until ADR 0190 put a dynamic
 * `import()` in the automatic-backup path (`@/shared/persistence/ktbArchive`, loaded only
 * when a file is really being written). A module load is not a microtask and the FIRST one
 * is not even the same cost as the next — the module cache makes every later test in this
 * file faster than the first — so any fixed number of ticks is a number that will be wrong
 * on somebody's machine. This waits for the CONDITION instead, and returns the moment it
 * holds.
 */
async function settled(check: () => void): Promise<void> {
  await act(async () => {
    await vi.waitFor(check)
  })
}

function connectedHandle(name = 'MyBackups'): { handle: { name: string }; grantedAt: string } {
  return { handle: { name }, grantedAt: '2026-08-26T00:00:00.000Z' }
}

let harness: Harness | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  projectRecords.clear()
  vi.clearAllMocks()
  hasDirectoryPickerSupportMock.mockReturnValue(true)
  loadBackupHandleMock.mockResolvedValue(null)
  queryBackupPermissionMock.mockResolvedValue('granted')
  requestBackupPermissionMock.mockResolvedValue('granted')
  writeAndRotateBackupMock.mockResolvedValue(undefined)
  getLastBackupRecordMock.mockReturnValue({})
  isBackupReminderDueMock.mockReturnValue(true)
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

describe('boot: load the remembered folder + permission check (ADR 0115)', () => {
  it('stays "none" when no folder was ever remembered', async () => {
    loadBackupHandleMock.mockResolvedValue(null)
    harness = mountStudio()
    await flush()
    expect(harness.studio().backupFolderStatus).toEqual({ kind: 'none' })
  })

  it('is "unsupported" when this browser has no File System Access at all', async () => {
    hasDirectoryPickerSupportMock.mockReturnValue(false)
    harness = mountStudio()
    await flush()
    expect(harness.studio().backupFolderStatus).toEqual({ kind: 'unsupported' })
    expect(loadBackupHandleMock).not.toHaveBeenCalled()
  })

  it('is "active" when a remembered folder still has permission granted', async () => {
    loadBackupHandleMock.mockResolvedValue(connectedHandle('MyBackups'))
    queryBackupPermissionMock.mockResolvedValue('granted')
    harness = mountStudio()
    await flush()
    expect(harness.studio().backupFolderStatus).toEqual({ kind: 'active', name: 'MyBackups' })
  })

  it('is "paused" + raises ONE reconnect banner when permission has reverted to "prompt", until it is reconnected', async () => {
    loadBackupHandleMock.mockResolvedValue(connectedHandle('MyBackups'))
    queryBackupPermissionMock.mockResolvedValue('prompt')
    harness = mountStudio()
    await flush()
    expect(harness.studio().backupFolderStatus).toEqual({
      kind: 'paused',
      name: 'MyBackups',
      reason: 'prompt',
    })
    // A function that stopped is a banner that stays until it runs again (ADR 0237 C-4).
    expect(harness.studio().banner?.text).toBe('Backups are paused until you reconnect “\u2068MyBackups\u2069”.')
    expect(harness.studio().banner?.action?.label).toBe('Reconnect backup folder')
    expect(harness.studio().notice).toBeNull()
    // Reconnecting brings backups back, and the banner comes down with its problem.
    await act(async () => {
      harness!.studio().banner!.action!.run()
      await Promise.resolve()
    })
    await flush()
    expect(harness.studio().backupFolderStatus).toEqual({ kind: 'active', name: 'MyBackups' })
    expect(harness.studio().banner).toBeNull()
  })

  it('is "paused" with NO notice when permission is flatly denied', async () => {
    loadBackupHandleMock.mockResolvedValue(connectedHandle('MyBackups'))
    queryBackupPermissionMock.mockResolvedValue('denied')
    harness = mountStudio()
    await flush()
    expect(harness.studio().backupFolderStatus).toEqual({
      kind: 'paused',
      name: 'MyBackups',
      reason: 'denied',
    })
    expect(harness.studio().notice).toBeNull()
    expect(harness.studio().banner).toBeNull()
  })
})

describe('the engine: save() success triggers a write, and never throws on failure', () => {
  it('writes and rotates when a folder is connected and permitted', async () => {
    loadBackupHandleMock.mockResolvedValue(connectedHandle('MyBackups'))
    harness = mountStudio()
    await openDocument(harness)
    await flush()

    await act(async () => {
      await harness?.studio().save()
    })
    await settled(() => expect(writeAndRotateBackupMock).toHaveBeenCalledTimes(1))

    expect(writeAndRotateBackupMock).toHaveBeenCalledTimes(1)
    expect(recordBackupSuccessMock).toHaveBeenCalledWith(
      DEFAULT_PROJECT_ID,
      expect.any(String),
      'automatic',
      'MyBackups',
    )
  })

  it('records a failure and keeps save() itself successful when the write rejects', async () => {
    loadBackupHandleMock.mockResolvedValue(connectedHandle('MyBackups'))
    writeAndRotateBackupMock.mockRejectedValue(new Error('disk full'))
    harness = mountStudio()
    await openDocument(harness)
    await flush()

    await act(async () => {
      await harness?.studio().save()
    })
    await settled(() => expect(recordBackupFailureMock).toHaveBeenCalled())

    expect(recordBackupFailureMock).toHaveBeenCalledWith(
      DEFAULT_PROJECT_ID,
      expect.any(String),
      'disk full',
    )
    // The SAVE itself is unaffected — no error notice from the backup's own failure.
    expect(harness.studio().notice).toBeNull()
    expect(harness.studio().dirty).toBe(false)
  })

  it('does nothing when no folder is connected yet ("none")', async () => {
    loadBackupHandleMock.mockResolvedValue(null)
    harness = mountStudio()
    await openDocument(harness)
    await flush()

    await act(async () => {
      await harness?.studio().save()
    })
    await flush()

    expect(writeAndRotateBackupMock).not.toHaveBeenCalled()
  })
})

describe('the unsupported-browser export reminder — at most once per session', () => {
  it('fires once, pointing at the manual export, when no protective copy is on record', async () => {
    hasDirectoryPickerSupportMock.mockReturnValue(false)
    getLastBackupRecordMock.mockReturnValue({})
    isBackupReminderDueMock.mockReturnValue(true)
    harness = mountStudio()
    await openDocument(harness)
    await flush()

    await act(async () => {
      await harness?.studio().save()
    })
    await flush()
    // A banner, kept until a copy is downloaded (ADR 0237 C-4).
    expect(harness.studio().banner?.text).toMatch(/can.t keep an automatic backup folder/i)
    expect(harness.studio().banner?.action?.label).toBe('Download a copy')
    expect(isBackupReminderDueMock).toHaveBeenCalledTimes(1)

    // Saving again does not raise it a second time this session.
    await act(async () => {
      await harness?.studio().save()
    })
    await flush()
    expect(isBackupReminderDueMock).toHaveBeenCalledTimes(1)

    // Download a copy is what it asks for; once a copy is written, it comes down.
    await act(async () => {
      harness!.studio().banner!.action!.run()
      await Promise.resolve()
    })
    await flush()
    expect(downloadFileMock).toHaveBeenCalledTimes(1)
    expect(harness.studio().banner).toBeNull()
    expect(harness.studio().notice).toBeNull()
  })

  it('never fires when the last protective copy is not due for one', async () => {
    hasDirectoryPickerSupportMock.mockReturnValue(false)
    isBackupReminderDueMock.mockReturnValue(false)
    harness = mountStudio()
    await openDocument(harness)
    await flush()

    await act(async () => {
      await harness?.studio().save()
    })
    await flush()
    expect(harness.studio().notice).toBeNull()
  })
})

describe('backupNow() — the three branches (ADR 0115)', () => {
  it('connected: writes immediately and reports the result', async () => {
    loadBackupHandleMock.mockResolvedValue(connectedHandle('MyBackups'))
    harness = mountStudio()
    await openDocument(harness)
    await flush()

    await act(async () => {
      await harness?.studio().backupNow()
    })
    expect(writeAndRotateBackupMock).toHaveBeenCalledTimes(1)
    expect(harness.studio().notice?.text).toBe('Backed up to “\u2068MyBackups\u2069”.')
  })

  it('no folder yet, Chromium: runs the chooser, then backs up on success', async () => {
    loadBackupHandleMock.mockResolvedValue(null)
    pickBackupDirectoryMock.mockResolvedValue({ name: 'ChosenFolder' })
    harness = mountStudio()
    await openDocument(harness)
    await flush()

    await act(async () => {
      await harness?.studio().backupNow()
    })
    expect(storeBackupHandleMock).toHaveBeenCalledTimes(1)
    expect(writeAndRotateBackupMock).toHaveBeenCalledTimes(1)
    expect(harness.studio().backupFolderStatus).toEqual({ kind: 'active', name: 'ChosenFolder' })
  })

  it('unsupported: runs the existing manual export flow instead — one shared writer', async () => {
    hasDirectoryPickerSupportMock.mockReturnValue(false)
    harness = mountStudio()
    await openDocument(harness)
    await flush()

    await act(async () => {
      await harness?.studio().backupNow()
    })
    // The manual export path (`exportProject`) is the REAL implementation here —
    // its own writer is `saveKtb`, which falls back to `downloadFile` when no
    // native Save dialog exists (jsdom has none), proving the SAME writer ran.
    expect(downloadFileMock).toHaveBeenCalledTimes(1)
    expect(writeAndRotateBackupMock).not.toHaveBeenCalled()
  })
})
