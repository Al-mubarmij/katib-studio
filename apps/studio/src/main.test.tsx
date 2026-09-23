/**
 * The boot decision (T1-3b, ADR 0235): a co-writing link renders ONLY the guest tree,
 * with no repository, no `StudioProvider`, no `PreferencesProvider` ever created; a
 * non-link URL boots exactly as it did before this unit. `main.tsx` runs its whole body
 * at import time, so each case imports it fresh (`vi.resetModules()`) against a real
 * `#root` and a real `window.location`, with every heavy dependency mocked.
 */
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newSessionId, newSessionKeyBytes, buildLiveLink } from '@katib/core/liveSession'
import type * as StudioStorageModule from '@/shared/persistence/studioStorage'

const fakeStorage = { id: 'fake-storage' }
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
vi.mock('./app/SmallScreenGate', () => ({
  SmallScreenGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))
vi.mock('./features/cowriting/react/GuestApp', () => ({
  GuestApp: ({ sessionId }: { sessionId: string }) => (
    <div data-testid="guest-app" data-session-id={sessionId} />
  ),
}))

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

/** A real co-writing link, built the same way T1-1's own code builds one. */
function liveLink(): string {
  return buildLiveLink(window.location.origin, newSessionId(), newSessionKeyBytes())
}

describe('a non-link URL', () => {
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
    expect(root.querySelector('[data-testid="guest-app"]')).toBeNull()
  })
})

describe('a co-writing link', () => {
  it('renders only the guest tree — no repository, no provider of any kind', async () => {
    window.history.pushState({}, '', liveLink())
    await act(async () => {
      await import('./main')
      // Let the lazily-imported (mocked) GuestApp's own chunk resolve.
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    expect(createBrowserStorage).not.toHaveBeenCalled()
    const root = document.getElementById('root')!
    expect(root.querySelector('[data-testid="preferences-provider"]')).toBeNull()
    expect(root.querySelector('[data-testid="studio-provider"]')).toBeNull()
    expect(root.querySelector('[data-testid="app"]')).toBeNull()
    expect(root.querySelector('[data-testid="guest-app"]')).not.toBeNull()
  })

  it('hands the guest tree the link\'s own session id', async () => {
    const link = liveLink()
    window.history.pushState({}, '', link)
    await act(async () => {
      await import('./main')
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    const guest = document.querySelector('[data-testid="guest-app"]')!
    const expectedId = new URL(link).searchParams.get('together')
    expect(guest.getAttribute('data-session-id')).toBe(expectedId)
  })
})
