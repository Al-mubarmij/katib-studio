/**
 * Notifications (S-9): the account menu's "Notifications…" row opens the window, which reads
 * the person's choice of comment emails from the server ("Replies and mentions" until they
 * make one) and saves a new one the moment it is chosen; a failed save says so and keeps the
 * old choice; a comment email's foot, `?notifications`, opens it once the person is signed in.
 *
 * A real `AccountProvider` and `StudioProvider`, as `AccountFlow.test.tsx` mounts them; only
 * `fetch` is faked (`features/sharing/testing/fakeSharingServer.ts`, which answers the account
 * routes and, since S-9, `/api/account/notifications`).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StudioProvider } from '@/features/session/StudioProvider'
import { AccountProvider, useAccountContext } from '@/features/account/react/AccountContext'
import { AccountCorner } from '@/features/account/react/AccountCorner'
import { fakeSharingFetch, sharingServer, type FakeSharingServer } from '@/features/sharing/testing/fakeSharingServer'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { NotificationsWindow } from './NotificationsWindow'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let container: HTMLDivElement
let root: Root | null = null
let server: FakeSharingServer
let latest: ReturnType<typeof useAccountContext> | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  server = sharingServer({ person: { id: 'ana', name: 'Ana', email: 'ana@example.com' } })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

/** The corner, and the window open exactly while the account state says so (as `AppShell` wires it). */
function Harness() {
  const account = useAccountContext()
  latest = account
  return (
    <>
      <AccountCorner />
      {account.notificationsOpen && <NotificationsWindow open onClose={account.closeNotifications} />}
    </>
  )
}

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + 5_000
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

function mount(search: string) {
  vi.stubGlobal('fetch', fakeSharingFetch(server))
  root = createRoot(container)
  act(() => {
    root!.render(
      <StudioProvider storage={createMemoryStorage()}>
        <AccountProvider search={search}>
          <Harness />
        </AccountProvider>
      </StudioProvider>,
    )
  })
}

function radio(label: string): HTMLInputElement | null {
  const row = [...document.querySelectorAll('.pw-choice-label')].find((el) => el.querySelector('.pw-choice-name')?.textContent === label)
  return row?.querySelector<HTMLInputElement>('input[type="radio"]') ?? null
}

function windowOpen(): boolean {
  return [...document.querySelectorAll('[role="dialog"]')].some((el) => el.getAttribute('aria-label') === 'Notifications')
}

describe('the Notifications window (S-9)', () => {
  it('opens from the account menu, shows the choice, and saves a new one when it is chosen', async () => {
    mount('?preview=shared')
    await until(() => container.querySelector('.acct-avatar') !== null, 'the account corner')
    act(() => container.querySelector<HTMLButtonElement>('.acct-avatar')!.click())
    const row = [...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find((item) => item.textContent === 'Notifications…')!
    expect([...document.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent)).toEqual(['Account…', 'Notifications…', 'Sign out'])
    act(() => row.click())
    await until(() => windowOpen() && radio('Replies and mentions')?.checked === true, 'the window with the choice')
    expect(document.querySelector('.pw-legend')!.textContent).toBe('Email me about comments')
    expect(radio('All comments')!.checked).toBe(false)
    expect(radio('None')!.checked).toBe(false)

    act(() => radio('All comments')!.click())
    await until(() => server.notifications === 'all', 'the choice saved')
    expect(server.calls.find((call) => call.method === 'PUT' && call.path === '/api/account/notifications')?.body).toEqual({ comments: 'all', lang: 'en' })
    expect(radio('All comments')!.checked).toBe(true)
  })

  it('says so when a choice cannot be saved, and keeps the one before', async () => {
    mount('?preview=shared&notifications')
    await until(() => windowOpen() && radio('Replies and mentions')?.checked === true, 'the window')
    const base = fakeSharingFetch(server)
    vi.stubGlobal('fetch', (input: string, init: RequestInit = {}) =>
      init.method === 'PUT' ? Promise.resolve(new Response('{}', { status: 500 })) : base(input, init),
    )
    act(() => radio('None')!.click())
    await until(() => document.querySelector('[role="alert"]') !== null, 'the error')
    expect(document.querySelector('[role="alert"]')!.textContent).toBe('Your choice could not be saved. Try again.')
    expect(radio('Replies and mentions')!.checked).toBe(true)
    expect(server.notifications).toBe('replies')
  })

  it('opens from a comment email\'s foot once the person is signed in, and asks them to sign in first', async () => {
    mount('?preview=shared&notifications')
    await until(() => windowOpen(), 'the window from the address')

    act(() => root?.unmount())
    root = null
    server.person = null
    mount('?preview=shared&notifications')
    await until(() => latest?.signInOpen === true, 'the sign-in window asked for')
    expect(latest!.notificationsOpen).toBe(false)
    expect(windowOpen()).toBe(false)
  })
})
