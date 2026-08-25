import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  backupFileNamesForProject,
  clearBackupHandle,
  describeAutomaticBackup,
  getLastBackupRecord,
  hasDirectoryPickerSupport,
  isBackupReminderDue,
  loadBackupHandle,
  pickBackupDirectory,
  pruneBackupFileNames,
  queryBackupPermission,
  recordBackupFailure,
  recordBackupSuccess,
  requestBackupPermission,
  rotateProjectBackups,
  storeBackupHandle,
  suggestedBackupFileName,
  writeAndRotateBackup,
  type BackupDirectoryHandle,
} from './backupFolderStore'

/** Install/remove a fake `window.showDirectoryPicker` — jsdom ships none by default,
 *  the same stub idiom `storagePersistence.test.ts` uses for `navigator.storage`. */
function stubPicker(fn?: () => Promise<unknown>): void {
  Object.defineProperty(window, 'showDirectoryPicker', {
    configurable: true,
    value: fn,
  })
}
function removePicker(): void {
  Reflect.deleteProperty(window, 'showDirectoryPicker')
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  removePicker()
})

describe('hasDirectoryPickerSupport / pickBackupDirectory', () => {
  it('is unsupported when the browser has no showDirectoryPicker at all', async () => {
    removePicker()
    expect(hasDirectoryPickerSupport()).toBe(false)
    await expect(pickBackupDirectory()).resolves.toBe('unsupported')
  })

  it('returns the chosen handle straight through', async () => {
    const handle = { kind: 'directory', name: 'MyBackups' } as unknown as BackupDirectoryHandle
    stubPicker(() => Promise.resolve(handle))
    expect(hasDirectoryPickerSupport()).toBe(true)
    await expect(pickBackupDirectory()).resolves.toBe(handle)
  })

  it('reports "cancelled" for any dismissal or rejection — never an error', async () => {
    stubPicker(() => Promise.reject(new DOMException('dismissed', 'AbortError')))
    await expect(pickBackupDirectory()).resolves.toBe('cancelled')
    stubPicker(() => Promise.reject(new Error('blocked')))
    await expect(pickBackupDirectory()).resolves.toBe('cancelled')
  })
})

describe('queryBackupPermission / requestBackupPermission', () => {
  function handleWith(overrides: Partial<BackupDirectoryHandle>): BackupDirectoryHandle {
    return { name: 'X', ...overrides } as unknown as BackupDirectoryHandle
  }

  it('reads the real grant straight through', async () => {
    const handle = handleWith({ queryPermission: () => Promise.resolve('granted') })
    await expect(queryBackupPermission(handle)).resolves.toBe('granted')
  })

  it('reports "denied" rather than throwing if queryPermission itself rejects', async () => {
    const handle = handleWith({ queryPermission: () => Promise.reject(new Error('gone')) })
    await expect(queryBackupPermission(handle)).resolves.toBe('denied')
  })

  it('requestPermission returns the real outcome straight through', async () => {
    const handle = handleWith({ requestPermission: () => Promise.resolve('prompt') })
    await expect(requestBackupPermission(handle)).resolves.toBe('prompt')
  })

  it('requestPermission reports "denied" rather than throwing on rejection', async () => {
    const handle = handleWith({ requestPermission: () => Promise.reject(new Error('gone')) })
    await expect(requestBackupPermission(handle)).resolves.toBe('denied')
  })
})

describe('storeBackupHandle / loadBackupHandle / clearBackupHandle (IndexedDB v3)', () => {
  // A PLAIN, function-free mock — a real `FileSystemDirectoryHandle` clones specially
  // at the platform level, but fake-indexeddb's structured clone (like the real
  // algorithm) refuses any object carrying a function (confirmed directly this pass:
  // it throws `DataCloneError`). The round trip below proves the DATA survives;
  // permission/write behaviour is proven above and in `ktbSave.test.ts` against
  // handles that are never round-tripped through storage.
  const plainHandle = { kind: 'directory', name: 'MyBackups' } as unknown as FileSystemDirectoryHandle

  it('round-trips the handle and its grantedAt stamp', async () => {
    expect(await loadBackupHandle()).toBeNull()
    await storeBackupHandle(plainHandle as unknown as BackupDirectoryHandle, '2026-08-26T00:00:00.000Z')
    const stored = await loadBackupHandle()
    expect(stored?.handle).toEqual(plainHandle)
    expect(stored?.grantedAt).toBe('2026-08-26T00:00:00.000Z')
  })

  it('clears the remembered handle back to null', async () => {
    await storeBackupHandle(plainHandle as unknown as BackupDirectoryHandle, '2026-08-26T00:00:00.000Z')
    await clearBackupHandle()
    expect(await loadBackupHandle()).toBeNull()
  })
})

describe('suggestedBackupFileName / backupFileNamesForProject', () => {
  it('reuses the manual export\'s own safe base name, plus a timestamp suffix', () => {
    expect(suggestedBackupFileName('Why Chernobyl Exploded', '2026-08-26T14:32:05.123Z')).toBe(
      'Why Chernobyl Exploded — 2026-08-26 14-32-05.ktb',
    )
  })

  it('keeps every Arabic letter, exactly like the manual export\'s own sanitizer', () => {
    const name = suggestedBackupFileName('لماذا انفجرت تشيرنوبل', '2026-08-26T09:00:00.000Z')
    expect(name).toBe('لماذا انفجرت تشيرنوبل — 2026-08-26 09-00-00.ktb')
  })

  it('filters a shared folder\'s files down to this project\'s own backups only', () => {
    const names = [
      'Project A — 2026-08-25 10-00-00.ktb',
      'Project A — 2026-08-26 10-00-00.ktb',
      'Project B — 2026-08-26 11-00-00.ktb',
      'not-a-backup.txt',
    ]
    expect(backupFileNamesForProject(names, 'Project A')).toEqual([
      'Project A — 2026-08-25 10-00-00.ktb',
      'Project A — 2026-08-26 10-00-00.ktb',
    ])
  })
})

describe('pruneBackupFileNames (pure, oldest-first pruning)', () => {
  it('keeps the newest N, prunes the rest — the timestamp format sorts correctly as text', () => {
    const names = [
      'P — 2026-08-20 10-00-00.ktb',
      'P — 2026-08-26 10-00-00.ktb',
      'P — 2026-08-24 10-00-00.ktb',
      'P — 2026-08-25 10-00-00.ktb',
      'P — 2026-08-22 10-00-00.ktb',
      'P — 2026-08-23 10-00-00.ktb',
      'P — 2026-08-21 10-00-00.ktb',
    ]
    const { toKeep, toRemove } = pruneBackupFileNames(names, 5)
    expect(toKeep).toEqual([
      'P — 2026-08-26 10-00-00.ktb',
      'P — 2026-08-25 10-00-00.ktb',
      'P — 2026-08-24 10-00-00.ktb',
      'P — 2026-08-23 10-00-00.ktb',
      'P — 2026-08-22 10-00-00.ktb',
    ])
    expect(toRemove).toEqual(['P — 2026-08-21 10-00-00.ktb', 'P — 2026-08-20 10-00-00.ktb'])
  })

  it('keeps everything when there are fewer than the cap', () => {
    const names = ['P — 2026-08-26 10-00-00.ktb', 'P — 2026-08-25 10-00-00.ktb']
    expect(pruneBackupFileNames(names, 5)).toEqual({ toKeep: names, toRemove: [] })
  })

  it('defaults to keeping 5', () => {
    const names = Array.from({ length: 7 }, (_, i) => `P — 2026-08-${20 + i} 10-00-00.ktb`)
    expect(pruneBackupFileNames(names).toKeep).toHaveLength(5)
  })
})

describe('rotateProjectBackups (best-effort, never turns success into failure)', () => {
  function mockDirectory(names: string[], removeEntry: (name: string) => Promise<void>) {
    return {
      keys: () => ({
        [Symbol.asyncIterator]: async function* () {
          await Promise.resolve()
          for (const name of names) yield name
        },
      }),
      removeEntry,
    } as unknown as BackupDirectoryHandle
  }

  it('removes only this project\'s own files past the cap, oldest first', async () => {
    const names = [
      'P — 2026-08-20 10-00-00.ktb',
      'P — 2026-08-21 10-00-00.ktb',
      'P — 2026-08-22 10-00-00.ktb',
      'P — 2026-08-23 10-00-00.ktb',
      'P — 2026-08-24 10-00-00.ktb',
      'P — 2026-08-25 10-00-00.ktb',
      'Other Project — 2026-08-19 10-00-00.ktb',
    ]
    const removed: string[] = []
    const directory = mockDirectory(names, (name) => {
      removed.push(name)
      return Promise.resolve()
    })
    await rotateProjectBackups(directory, 'P', 5)
    expect(removed).toEqual(['P — 2026-08-20 10-00-00.ktb'])
  })

  it('never throws when listing fails — best-effort', async () => {
    const directory = {
      keys: () => {
        throw new Error('locked')
      },
    } as unknown as BackupDirectoryHandle
    await expect(rotateProjectBackups(directory, 'P')).resolves.toBeUndefined()
  })

  it('never throws when a removal fails — best-effort, the next rotation retries', async () => {
    const names = Array.from({ length: 6 }, (_, i) => `P — 2026-08-${20 + i} 10-00-00.ktb`)
    const directory = mockDirectory(names, () => Promise.reject(new Error('locked')))
    await expect(rotateProjectBackups(directory, 'P', 5)).resolves.toBeUndefined()
  })
})

describe('writeAndRotateBackup (composition)', () => {
  it('writes the file then rotates — both against the same directory', async () => {
    const written: string[] = []
    const removed: string[] = []
    const directory = {
      getFileHandle: (name: string) =>
        Promise.resolve({
          createWritable: () =>
            Promise.resolve({
              write: (data: string) => {
                written.push(data)
                return Promise.resolve()
              },
              close: () => Promise.resolve(),
            }),
          getFile: () => Promise.resolve(new File([], name)),
        }),
      keys: () => ({
        [Symbol.asyncIterator]: async function* () {
          await Promise.resolve()
          yield 'P — 2026-08-26 09-00-00.ktb'
        },
      }),
      removeEntry: (name: string) => {
        removed.push(name)
        return Promise.resolve()
      },
    } as unknown as BackupDirectoryHandle

    const bundle = {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: {
        id: 'p',
        title: 'P',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        documentIds: [],
        sharedMaterials: [],
      },
      documents: [],
      materials: [],
      versions: {},
    } as Parameters<typeof writeAndRotateBackup>[1]

    await writeAndRotateBackup(directory, bundle, 'P', '2026-08-26T10-00-00.000Z'.replace('-00-', ':'))
    expect(written).toHaveLength(1)
    // The one pre-existing file is older than the cap-of-5 threshold only once a 6th
    // exists; with just two files nothing is pruned yet.
    expect(removed).toEqual([])
  })
})

describe('the small per-project "last backup" record (localStorage)', () => {
  it('starts empty for a project that has never been backed up', () => {
    expect(getLastBackupRecord('p1')).toEqual({})
  })

  it('records a success, distinguishing automatic (with a folder) from manual (without)', () => {
    recordBackupSuccess('p1', '2026-08-26T10-00-00.000Z', 'automatic', 'MyBackups')
    expect(getLastBackupRecord('p1')).toMatchObject({
      lastSuccessAt: '2026-08-26T10-00-00.000Z',
      lastSuccessOrigin: 'automatic',
      lastSuccessFolderName: 'MyBackups',
    })

    recordBackupSuccess('p1', '2026-08-27T10-00-00.000Z', 'manual')
    const record = getLastBackupRecord('p1')
    expect(record).toMatchObject({
      lastSuccessAt: '2026-08-27T10-00-00.000Z',
      lastSuccessOrigin: 'manual',
    })
    // A manual export has no folder to name — the key is absent after the
    // round-trip (JSON drops `undefined`), never a stale folder from a PRIOR
    // automatic success.
    expect(record.lastSuccessFolderName).toBeUndefined()
  })

  it('records a failure independently of any success on file', () => {
    recordBackupSuccess('p1', '2026-08-26T10-00-00.000Z', 'automatic', 'MyBackups')
    recordBackupFailure('p1', '2026-08-26T11-00-00.000Z', 'disk full')
    expect(getLastBackupRecord('p1')).toMatchObject({
      lastSuccessAt: '2026-08-26T10-00-00.000Z',
      lastFailureAt: '2026-08-26T11-00-00.000Z',
      lastFailureReason: 'disk full',
    })
  })

  it('keeps each project\'s record independent', () => {
    recordBackupSuccess('p1', '2026-08-26T10-00-00.000Z', 'automatic', 'A')
    expect(getLastBackupRecord('p2')).toEqual({})
  })

  it('never throws when localStorage is blocked — best-effort like crashBackup.ts', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(() => recordBackupSuccess('p1', '2026-08-26T10-00-00.000Z', 'automatic')).not.toThrow()
    spy.mockRestore()
  })
})

describe('isBackupReminderDue', () => {
  const now = '2026-08-26T00:00:00.000Z'

  it('is due when there is no record at all', () => {
    expect(isBackupReminderDue({}, now)).toBe(true)
  })

  it('is NOT due within the 7-day window', () => {
    expect(isBackupReminderDue({ lastSuccessAt: '2026-08-20T00:00:00.000Z' }, now)).toBe(false)
  })

  it('is due once the last success is older than 7 days', () => {
    expect(isBackupReminderDue({ lastSuccessAt: '2026-08-18T00:00:00.000Z' }, now)).toBe(true)
  })
})

describe('describeAutomaticBackup — every reachable state, one sentence function', () => {
  it('states plainly that the browser cannot offer a folder at all', () => {
    expect(describeAutomaticBackup({ kind: 'unsupported' }, {})).toMatch(
      /cannot give the studio a folder/i,
    )
  })

  it('invites choosing a folder when none is connected', () => {
    expect(describeAutomaticBackup({ kind: 'none' }, {})).toMatch(/none yet — choose a backup folder/i)
  })

  it('states a connected folder with nothing written yet', () => {
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, {})).toBe(
      'Connected to “MyBackups”. No backup written yet.',
    )
  })

  it('names the last successful automatic backup and its folder', () => {
    const record = {
      lastSuccessAt: '2026-08-26T10:00:00.000Z',
      lastSuccessOrigin: 'automatic' as const,
      lastSuccessFolderName: 'MyBackups',
    }
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, record)).toMatch(
      /^Last backup: .+ to “MyBackups”\.$/,
    )
  })

  it('never credits a MANUAL export as an automatic backup', () => {
    const record = {
      lastSuccessAt: '2026-08-26T10:00:00.000Z',
      lastSuccessOrigin: 'manual' as const,
    }
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, record)).toBe(
      'Connected to “MyBackups”. No backup written yet.',
    )
  })

  it('names a failure that is newer than the last success', () => {
    const record = {
      lastSuccessAt: '2026-08-25T10:00:00.000Z',
      lastSuccessOrigin: 'automatic' as const,
      lastFailureAt: '2026-08-26T10:00:00.000Z',
      lastFailureReason: 'disk full',
    }
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, record)).toMatch(
      /^Last backup failed .+ — disk full\.$/,
    )
  })

  it('prefers a success that is newer than an old failure', () => {
    const record = {
      lastSuccessAt: '2026-08-26T10:00:00.000Z',
      lastSuccessOrigin: 'automatic' as const,
      lastFailureAt: '2026-08-20T10:00:00.000Z',
      lastFailureReason: 'disk full (resolved)',
    }
    expect(describeAutomaticBackup({ kind: 'active', name: 'MyBackups' }, record)).toMatch(
      /^Last backup: .+ to “MyBackups”\.$/,
    )
  })

  it('states a paused folder, naming the reconnect action', () => {
    expect(
      describeAutomaticBackup({ kind: 'paused', name: 'MyBackups', reason: 'prompt' }, {}),
    ).toBe('Paused — reconnect “MyBackups” to resume automatic backups.')
  })

  it('a paused folder still names its last successful backup, if any', () => {
    const record = {
      lastSuccessAt: '2026-08-26T10:00:00.000Z',
      lastSuccessOrigin: 'automatic' as const,
    }
    expect(
      describeAutomaticBackup({ kind: 'paused', name: 'MyBackups', reason: 'denied' }, record),
    ).toMatch(/^Paused — reconnect “MyBackups” to resume automatic backups\. Last backup: .+\.$/)
  })
})
