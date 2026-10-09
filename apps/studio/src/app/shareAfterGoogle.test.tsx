/**
 * "Continue with Google" keeps the Share it was pressed for (S-18; the journeys pass, journey
 * "sharing for the first time": Google's return used to lose it). Through the real shell: Share
 * pressed signed out opens Sign in, and Google's return address carries the document it was
 * pressed in, `?share=`; a studio that starts with that address, once the person is signed in,
 * opens the document and the Share dialog on it, as tldraw keeps the page it signs in from
 * (`sign-in-with-google.md` step 3). The real `AppShell`, `StudioProvider` and
 * `AccountProvider`; the account and sharing routes faked at `fetch`
 * (`features/sharing/testing/fakeSharingServer.ts`).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import type { Project, StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { AppShell } from './AppShell'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const AT = '2026-09-25T10:00:00.000Z'
const ME = { id: 'me', name: 'Mona', email: 'mona@example.com' }
const PROJECT: Project = { id: 'p1', title: 'Episode 12', createdAt: AT, updatedAt: AT, documentIds: ['d1', 'd2'], sharedMaterials: [] }

function document_(id: string): StudioDocument {
  return {
    id,
    title: `Document ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Opening', body: 'The first words.' }],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
  }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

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
  window.history.pushState({}, '', '/')
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5))
  })
}

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

async function storage(): Promise<StudioStorage> {
  const own = createMemoryStorage()
  await own.projects.save(PROJECT)
  await own.documents.save(document_('d1'))
  await own.documents.save(document_('d2'))
  return own
}

/** The shell at `address`, with Google offered by the server. */
async function mountShell(sharing: FakeSharingServer, address: string) {
  window.history.pushState({}, '', address)
  const answer = fakeSharingFetch(sharing)
  vi.stubGlobal('fetch', (input: string, init?: RequestInit) =>
    new URL(input).pathname === '/api/switch'
      ? Promise.resolve(new Response(JSON.stringify({ signIn: 'open', google: true }), { status: 200, headers: { 'Content-Type': 'application/json' } }))
      : answer(input, init),
  )
  const own = await storage()
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root!.render(
      <StudioProvider storage={own}>
        <Probe />
        <AppShell />
      </StudioProvider>,
    )
  })
  await flush()
}

function dialog(name: string): HTMLElement | null {
  return [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].find((el) => el.getAttribute('aria-label') === name) ?? null
}

function button(text: string, within: ParentNode = document): HTMLButtonElement | null {
  return [...within.querySelectorAll('button')].find((b) => b.textContent?.trim() === text) ?? null
}

describe('"Continue with Google" keeps the Share it was pressed for (S-18)', () => {
  it('Share pressed signed out sends Google a return address carrying the document it was pressed in', async () => {
    const sharing = sharingServer({ person: null })
    await mountShell(sharing, '/')
    await until(() => (latest?.projects ?? []).some((project) => project.id === 'p1'), 'the library')
    await act(async () => {
      await latest!.openDocument('d2')
    })
    await until(() => button('Sign in to share') !== null, 'the Share button, signed out')
    act(() => button('Sign in to share')!.click())
    await until(() => dialog('Sign in to Katib Studio') !== null && button('Continue with Google') !== null, 'Sign in, with Google')
    act(() => button('Continue with Google')!.click())
    await until(() => sharing.calls.some((call) => call.path === '/api/auth/sign-in/social'), 'Google asked')
    const body = sharing.calls.find((call) => call.path === '/api/auth/sign-in/social')!.body as { callbackURL: string }
    expect(new URL(body.callbackURL).searchParams.get('share')).toBe('d2')
  }, 30_000)

  it('coming back signed in with `?share=`, opens that document and Share on it', async () => {
    const sharing = sharingServer({ person: ME })
    await mountShell(sharing, '/?share=d2')
    await until(() => latest?.view === 'editor' && latest.activeDocument?.id === 'd2', 'the document open')
    await until(() => dialog('Share “Episode 12”') !== null, 'the Share dialog')
    expect(latest!.activeDocument!.id).toBe('d2')
  }, 30_000)

  it('coming back with `?share=` opens nothing until the person is signed in', async () => {
    const sharing = sharingServer({ person: null })
    await mountShell(sharing, '/?share=d2')
    await until(() => sharing.calls.some((call) => call.path === '/api/auth/get-session'), 'the session asked')
    for (let turn = 0; turn < 10; turn += 1) await flush()
    expect(latest!.view).toBe('library')
    expect(dialog('Share “Episode 12”')).toBeNull()
  }, 30_000)
})
