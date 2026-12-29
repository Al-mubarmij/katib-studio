/**
 * The boot: every address boots the one studio, the storage door and both providers
 * around the real app. S-10 (ADR 0236 §3) removed the co-writing link's own start-up
 * path, so an old `?together=` address now boots exactly as any other does. `main.tsx`
 * runs its whole body at import time, so each case imports it fresh (`vi.resetModules()`)
 * against a real `#root` and a real `window.location`, with every heavy dependency mocked.
 */
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as StudioStorageModule from '@/shared/persistence/studioStorage'

/** The stores the shared projects' door reads the acts of, as the app starts. */
const fakeStorage = { id: 'fake-storage', takes: {}, cuts: {}, savedLines: {}, versions: {} }
const createBrowserStorage = vi.fn(() => fakeStorage)
vi.mock('@/shared/persistence/studioStorage', async (importOriginal) => {
  const actual = await importOriginal<typeof StudioStorageModule>()
  return { ...actual, createBrowserStorage }
})

const registerPreloadErrorRecovery = vi.fn()
vi.mock('@/shared/pwa/registerStudioSw', () => ({ registerPreloadErrorRecovery }))

vi.mock('@/features/session/StudioProvider', () => ({
  StudioProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="studio-provider">{children}</div>
  ),
}))
vi.mock('@/features/preferences/PreferencesProvider', () => ({
  PreferencesProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="preferences-provider">{children}</div>
  ),
}))
vi.mock('./app/App', () => ({ App: () => <div data-testid="app" /> }))

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.resetModules()
  document.body.innerHTML = '<div id="root"></div>'
  createBrowserStorage.mockClear()
  registerPreloadErrorRecovery.mockClear()
})

afterEach(() => {
  window.history.pushState({}, '', '/')
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('an ordinary address', () => {
  it('boots exactly as it always has: a repository, both providers, the real app', async () => {
    window.history.pushState({}, '', '/')
    await act(async () => {
      await import('./main')
    })

    expect(createBrowserStorage).toHaveBeenCalledTimes(1)
    const root = document.getElementById('root')!
    expect(root.querySelector('[data-testid="preferences-provider"]')).not.toBeNull()
    expect(root.querySelector('[data-testid="studio-provider"]')).not.toBeNull()
    expect(root.querySelector('[data-testid="app"]')).not.toBeNull()
  })
})

describe('an old co-writing link', () => {
  it('boots the studio like any other address: the path that read it is gone', async () => {
    window.history.pushState({}, '', '/?together=AAAAAAAAAAAAAAAAAAAAAA#BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB')
    await act(async () => {
      await import('./main')
    })

    expect(createBrowserStorage).toHaveBeenCalledTimes(1)
    const root = document.getElementById('root')!
    expect(root.querySelector('[data-testid="preferences-provider"]')).not.toBeNull()
    expect(root.querySelector('[data-testid="studio-provider"]')).not.toBeNull()
    expect(root.querySelector('[data-testid="app"]')).not.toBeNull()
  })
})
