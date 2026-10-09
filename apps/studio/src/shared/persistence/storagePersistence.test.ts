import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  checkPersisted,
  formatStorageEstimate,
  persistWithoutPrompting,
  readStorageEstimate,
  requestPersist,
  requestPersistOnce,
  storagePersistedSentence,
} from './storagePersistence'

/** Install a fake `navigator.storage` for one test; jsdom ships none by default, so
 *  this is a plain, configurable own-property add/remove rather than a restore-stub. */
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
  localStorage.clear()
})

afterEach(() => {
  removeStorageManager()
})

describe('checkPersisted', () => {
  it('reports "unsupported" when the browser has no navigator.storage at all', async () => {
    removeStorageManager()
    expect('storage' in navigator).toBe(false)
    await expect(checkPersisted()).resolves.toBe('unsupported')
  })

  it('reports "unsupported" when navigator.storage exists but has no persisted()', async () => {
    stubStorageManager({})
    await expect(checkPersisted()).resolves.toBe('unsupported')
  })

  it('reads the real grant straight through, true or false', async () => {
    stubStorageManager({ persisted: () => Promise.resolve(true) })
    await expect(checkPersisted()).resolves.toBe(true)
    stubStorageManager({ persisted: () => Promise.resolve(false) })
    await expect(checkPersisted()).resolves.toBe(false)
  })

  it('reports "unsupported" rather than throwing if persisted() itself rejects', async () => {
    stubStorageManager({ persisted: () => Promise.reject(new Error('opaque origin')) })
    await expect(checkPersisted()).resolves.toBe('unsupported')
  })
})

describe('requestPersist', () => {
  it('reports "unsupported" when there is no persist() to call', async () => {
    removeStorageManager()
    await expect(requestPersist()).resolves.toBe('unsupported')
    stubStorageManager({})
    await expect(requestPersist()).resolves.toBe('unsupported')
  })

  it('returns the real request outcome straight through, true or false', async () => {
    stubStorageManager({ persist: () => Promise.resolve(true) })
    await expect(requestPersist()).resolves.toBe(true)
    stubStorageManager({ persist: () => Promise.resolve(false) })
    await expect(requestPersist()).resolves.toBe(false)
  })

  it('reports "unsupported" rather than throwing if persist() itself rejects', async () => {
    stubStorageManager({ persist: () => Promise.reject(new Error('nope')) })
    await expect(requestPersist()).resolves.toBe('unsupported')
  })
})

describe('requestPersistOnce — the gated, gesture-tied orchestration', () => {
  it('skips the request entirely when storage is already persisted', async () => {
    const persist = vi.fn(() => Promise.resolve(true))
    stubStorageManager({ persisted: () => Promise.resolve(true), persist })
    await expect(requestPersistOnce()).resolves.toBe(true)
    expect(persist).not.toHaveBeenCalled()
  })

  it('skips the request when the browser is unsupported', async () => {
    removeStorageManager()
    await expect(requestPersistOnce()).resolves.toBe('unsupported')
  })

  it('asks once, then never again — a denial is recorded honestly as false', async () => {
    const persist = vi.fn(() => Promise.resolve(false))
    stubStorageManager({ persisted: () => Promise.resolve(false), persist })

    await expect(requestPersistOnce()).resolves.toBe(false)
    expect(persist).toHaveBeenCalledTimes(1)

    // A second call in the SAME lifetime must not re-prompt — the flag it wrote is
    // exactly what a second StudioProvider.save() (or a second mount, same
    // localStorage) would see.
    await expect(requestPersistOnce()).resolves.toBe(false)
    expect(persist).toHaveBeenCalledTimes(1)
  })

  it('records a grant honestly too, and still never re-asks', async () => {
    // A real browser's persisted() reflects a grant on the very next read — the mock
    // does too, so the second call proves "no need to ask again" for the RIGHT reason
    // (already persisted), not merely because the flag happens to be set.
    let granted = false
    const persist = vi.fn(() => {
      granted = true
      return Promise.resolve(true)
    })
    stubStorageManager({ persisted: () => Promise.resolve(granted), persist })

    await expect(requestPersistOnce()).resolves.toBe(true)
    expect(persist).toHaveBeenCalledTimes(1)
    await expect(requestPersistOnce()).resolves.toBe(true)
    expect(persist).toHaveBeenCalledTimes(1)
  })

  it('honors a flag already set (e.g. by an earlier app lifetime / a fresh mount) without checking persist() again', async () => {
    localStorage.setItem('katib.storage.persistRequested', 'true')
    const persist = vi.fn(() => Promise.resolve(true))
    stubStorageManager({ persisted: () => Promise.resolve(false), persist })

    await expect(requestPersistOnce()).resolves.toBe(false)
    expect(persist).not.toHaveBeenCalled()
  })
})

describe('readStorageEstimate (ADR 0114)', () => {
  it('reports "unsupported" when the browser has no navigator.storage at all', async () => {
    removeStorageManager()
    await expect(readStorageEstimate()).resolves.toBe('unsupported')
  })

  it('reports "unsupported" when navigator.storage exists but has no estimate()', async () => {
    stubStorageManager({})
    await expect(readStorageEstimate()).resolves.toBe('unsupported')
  })

  it('reads the real usage/quota straight through', async () => {
    stubStorageManager({
      estimate: () => Promise.resolve({ usage: 12_582_912, quota: 62_277_025_792 }),
    })
    await expect(readStorageEstimate()).resolves.toEqual({
      usedBytes: 12_582_912,
      quotaBytes: 62_277_025_792,
    })
  })

  it('reports "unsupported" rather than a guessed number when either figure is missing', async () => {
    stubStorageManager({ estimate: () => Promise.resolve({ usage: 100 }) })
    await expect(readStorageEstimate()).resolves.toBe('unsupported')
  })

  it('reports "unsupported" rather than throwing if estimate() itself rejects', async () => {
    stubStorageManager({ estimate: () => Promise.reject(new Error('opaque origin')) })
    await expect(readStorageEstimate()).resolves.toBe('unsupported')
  })
})

describe('storagePersistedSentence — one honest sentence per state (ADR 0114)', () => {
  it('never claims outright safety, and never conflates unsupported with denied', () => {
    expect(storagePersistedSentence(true)).toMatch(/protected/i)
    expect(storagePersistedSentence(true)).not.toMatch(/safe/i)
    // ADR 0162 point 6 (the owner, 2026-09-27): the "false" sentence is a fact, never a
    // caution — no "clear", no "lose", no "risk".
    expect(storagePersistedSentence(false)).not.toMatch(/clear|lose|lost|risk/i)
    // ADR 0114 addendum: it answers the owner's own question — what moves this. It names
    // what browsers COUNT, and never promises that installing earns the grant.
    expect(storagePersistedSentence(false)).toMatch(/installing the studio as an app/i)
    expect(storagePersistedSentence(false)).toMatch(/browsers decide this themselves/i)
    expect(storagePersistedSentence(false)).not.toMatch(/will be protected/i)
    expect(storagePersistedSentence('unsupported')).toMatch(/does not report/i)
    expect(storagePersistedSentence(null)).toBe('Not checked yet.')
    // The four states are four different sentences — no two collapse into one.
    const sentences = [true, false, 'unsupported', null].map((s) =>
      storagePersistedSentence(s as Parameters<typeof storagePersistedSentence>[0]),
    )
    expect(new Set(sentences).size).toBe(4)
  })
})

describe('formatStorageEstimate — plain labeled values, never a bar or a percentage (ADR 0114)', () => {
  it('states unsupported plainly', () => {
    expect(formatStorageEstimate('unsupported')).toBe(
      'This browser does not report how much storage is used or available.',
    )
  })

  it('rounds to whole MB used and whole GB available', () => {
    expect(formatStorageEstimate({ usedBytes: 12_582_912, quotaBytes: 62_277_025_792 })).toBe(
      '12 MB used, of about 58 GB available.',
    )
  })

  it('never prints a misleading "0 MB" or "0 GB" for a real, small amount', () => {
    expect(formatStorageEstimate({ usedBytes: 500, quotaBytes: 500_000 })).toBe(
      '<1 MB used, of about <1 MB available.',
    )
  })

  it('never renders a percentage or any bar-shaped figure — plain labeled values only (ADR 0004)', () => {
    const text = formatStorageEstimate({ usedBytes: 12_582_912, quotaBytes: 62_277_025_792 })
    expect(text).not.toMatch(/%/)
  })
})

describe('persistWithoutPrompting — asked at each start, never where it would prompt (ACCT-5)', () => {
  /** What `navigator.permissions.query` answers for this test, or a browser that throws. */
  function stubPermission(state: PermissionState | 'throws'): void {
    Object.defineProperty(navigator, 'permissions', {
      configurable: true,
      value: { query: () => (state === 'throws' ? Promise.reject(new TypeError('Type error')) : Promise.resolve({ state })) },
    })
  }
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'permissions')
  })

  it('asks nothing when the storage is already kept', async () => {
    const persist = vi.fn(() => Promise.resolve(true))
    stubStorageManager({ persisted: () => Promise.resolve(true), persist })
    stubPermission('granted')
    await expect(persistWithoutPrompting()).resolves.toBe(true)
    expect(persist).not.toHaveBeenCalled()
  })

  it('makes the request where the permission reads granted: the browser decides it silently', async () => {
    const persist = vi.fn(() => Promise.resolve(true))
    stubStorageManager({ persisted: () => Promise.resolve(false), persist })
    stubPermission('granted')
    await expect(persistWithoutPrompting()).resolves.toBe(true)
    expect(persist).toHaveBeenCalledTimes(1)
  })

  it('asks nothing where the permission reads prompt (Firefox would ask the writer) or denied', async () => {
    const persist = vi.fn(() => Promise.resolve(true))
    stubStorageManager({ persisted: () => Promise.resolve(false), persist })
    stubPermission('prompt')
    await expect(persistWithoutPrompting()).resolves.toBe(false)
    stubPermission('denied')
    await expect(persistWithoutPrompting()).resolves.toBe(false)
    expect(persist).not.toHaveBeenCalled()
  })

  it('makes the request where the permission cannot be read by this name: Safari, which never prompts', async () => {
    const persist = vi.fn(() => Promise.resolve(false))
    stubStorageManager({ persisted: () => Promise.resolve(false), persist })
    stubPermission('throws')
    await expect(persistWithoutPrompting()).resolves.toBe(false)
    expect(persist).toHaveBeenCalledTimes(1)
    // And it is not the once-in-a-lifetime request: the next start asks again.
    await persistWithoutPrompting()
    expect(persist).toHaveBeenCalledTimes(2)
  })

  it('answers unsupported with no storage manager', async () => {
    removeStorageManager()
    await expect(persistWithoutPrompting()).resolves.toBe('unsupported')
  })
})
