import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  checkPersisted,
  requestPersist,
  requestPersistOnce,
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
