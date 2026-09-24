/**
 * The account corner and its two windows end to end (S-4 brief's own proof list):
 * nothing shows with the switch closed and no `?preview=shared`; "Sign in" when it is
 * open; the email+code flow, including a wrong code's message; the "Your name" step a
 * first-time account with no name is asked (main-session review, 2026-09-23) and its
 * absence for a returning account that already has one; Google offered or not; the
 * menu's name and email; sign out; and the delete flow's own confirmation and server
 * refusal.
 *
 * A REAL `AccountProvider`/`useAccountState` (nothing about React state is faked) —
 * only `fetch` is, the brief's own instruction ("the server faked at `fetch`"). A REAL
 * `StudioProvider` too (in-memory storage, `createMemoryStorage`), because the two
 * windows read `useStudio().showNotice`. Lives under `pages/account/`, not beside
 * `AccountCorner.tsx` in `features/`, because it mounts `SignInWindow`/`AccountWindow`
 * together with the corner, and FSD layering (ADR 0002) keeps `features/` from
 * importing `pages/`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StudioProvider } from '@/features/session/StudioProvider'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { AccountProvider, useAccountContext } from '@/features/account/react/AccountContext'
import { AccountCorner } from '@/features/account/react/AccountCorner'
import { SignInWindow } from './SignInWindow'
import { AccountWindow } from './AccountWindow'

interface FakePerson {
  id: string
  name: string
  email: string
}

interface FakeServer {
  signIn: 'open' | 'allow-list'
  google: boolean
  person: FakePerson | null
  /** The one code `sign-in/email-otp` accepts, whoever the email belongs to. */
  validCode: string
  /**
   * Accounts that already exist, by email — signing in by code against one of these
   * returns that person, name and all, the "returning writer" case. Any other email
   * creates a brand new account with an EMPTY name, matching Better Auth's own
   * email-code sign-up (checked live: a fresh account's `user.name` is `''`) — the
   * fact `SignInWindow.tsx`'s own extra "Your name" step exists to answer.
   */
  existingAccounts?: Record<string, FakePerson>
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function fakeFetch(server: FakeServer) {
  return vi.fn((input: string, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(input)
    const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {}
    if (url.pathname === '/api/switch') return Promise.resolve(jsonResponse({ signIn: server.signIn, google: server.google }))
    if (url.pathname === '/api/auth/get-session') return Promise.resolve(jsonResponse(server.person ? { user: server.person } : null))
    if (url.pathname === '/api/auth/email-otp/send-verification-otp') return Promise.resolve(jsonResponse({ success: true }))
    if (url.pathname === '/api/auth/sign-in/email-otp') {
      if (body.otp === server.validCode) {
        const email = String(body.email)
        server.person = server.existingAccounts?.[email] ?? { id: 'u1', name: '', email }
        return Promise.resolve(jsonResponse({ user: server.person }))
      }
      return Promise.resolve(jsonResponse({ code: 'INVALID_OTP', message: 'Invalid OTP' }, 400))
    }
    if (url.pathname === '/api/auth/sign-out') {
      server.person = null
      return Promise.resolve(jsonResponse({ success: true }))
    }
    if (url.pathname === '/api/auth/update-user') {
      if (server.person && typeof body.name === 'string') server.person = { ...server.person, name: body.name }
      return Promise.resolve(jsonResponse({ status: true }))
    }
    if (url.pathname === '/api/auth/delete-user') {
      return Promise.resolve(
        jsonResponse(
          { code: 'OWNS_SHARED_PROJECT', message: 'You own “Episode 12”, which other people are in. Transfer ownership or stop sharing it, then delete your account.' },
          400,
        ),
      )
    }
    if (url.pathname === '/api/account/export') {
      return Promise.resolve(jsonResponse({ account: server.person, memberships: [], invitationsSent: [], accessRequests: [] }))
    }
    return Promise.resolve(jsonResponse({}, 404))
  })
}

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

/** Mirrors what `AppShell.tsx` wires: the corner, and each window open exactly while
 *  the shared account state says so. */
function Harness() {
  const account = useAccountContext()
  return (
    <>
      <AccountCorner />
      {account.signInOpen && <SignInWindow open onClose={account.closeSignIn} />}
      {account.accountOpen && <AccountWindow open onClose={account.closeAccount} />}
    </>
  )
}

/** Drains the microtask queue AND one macrotask — every dynamic `import()` plus fetch
 *  chain here is two or three promises deep (switch, then session), which a fixed count
 *  of `Promise.resolve()` ticks under-counts; a real `setTimeout` tick runs only after
 *  every pending microtask (however deep) has already settled. */
async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** How many flushes in a row with nothing changed says the corner is truly done, not merely
 *  between two rounds that happen to look the same (`AccountCorner` renders nothing for both
 *  `'hidden'` and `'loading'`, so one still-blank round proves nothing on its own). */
const SETTLE_STABLE_ROUNDS = 3
/** A generous backstop, `SharedProjects.test.tsx`'s own `until()` deadline: a genuinely
 *  stuck corner still fails, just not on a hair trigger. */
const SETTLE_DEADLINE_MS = 10_000

/**
 * Flushes until the rendered page stops changing for `SETTLE_STABLE_ROUNDS` rounds running,
 * or the deadline passes. The hook's own chain is two dynamic-import-plus-fetch rounds deep
 * (the switch, then the session behind it) — a real `import()`, the first time a module is
 * loaded, can cost a genuinely variable extra tick under load, which is exactly why a FIXED
 * flush count ("two rounds, so two flushes") made "shows Sign in once the switch answers
 * open" fail now and then: whichever content a still-pending round happens to render is
 * compared against the round after it, so a transient match can never be mistaken for done
 * unless it holds for several rounds running, which a still-settling chain does not do.
 */
async function settle() {
  let last: string | null = null
  let stable = 0
  const deadline = Date.now() + SETTLE_DEADLINE_MS
  while (Date.now() < deadline) {
    await flush()
    const next = document.body.innerHTML
    stable = next === last ? stable + 1 : 0
    last = next
    if (stable >= SETTLE_STABLE_ROUNDS) return
  }
}

async function mount(server: FakeServer, search = '') {
  vi.stubGlobal('fetch', fakeFetch(server))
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
  await settle()
}

function button(text: string): HTMLButtonElement {
  const el = findButton(text)
  if (!el) throw new Error(`no button "${text}"`)
  return el
}

// Searches the whole document, not just `container`: the account menu and the two
// windows' own content (`StudioWindow`'s scrim) render through a portal onto
// `document.body`, a sibling of `container` rather than a descendant of it.
function findButton(text: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)
}

async function click(el: HTMLElement) {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await flush()
}

function typeInto(input: HTMLInputElement, value: string) {
  Object.defineProperty(input, 'value', { value, configurable: true })
  void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
}

async function submit(form: HTMLFormElement) {
  act(() => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  await flush()
}

const CLOSED: FakeServer = { signIn: 'allow-list', google: false, person: null, validCode: '424242' }
const OPEN: FakeServer = { signIn: 'open', google: false, person: null, validCode: '424242' }

describe('the corner — visibility', () => {
  it('shows nothing at all while the switch is closed and there is no preview flag', async () => {
    await mount({ ...CLOSED })
    expect(container.textContent).toBe('')
  })

  it('shows "Sign in" once the switch answers open', async () => {
    await mount({ ...OPEN })
    expect(findButton('Sign in')).not.toBeUndefined()
  })

  it('shows "Sign in" with the switch closed, when the address carries ?preview=shared', async () => {
    await mount({ ...CLOSED }, '?preview=shared')
    expect(findButton('Sign in')).not.toBeUndefined()
  })
})

describe('signing in', () => {
  it('sends a code, then, for a first-time account with no name, asks for one before closing', async () => {
    await mount({ ...OPEN })
    await click(button('Sign in'))

    const email = container.querySelector('input[type="email"]') as HTMLInputElement
    typeInto(email, 'writer@example.com')
    await submit(container.querySelector('form')!)

    expect(container.textContent).toContain('We sent a code to writer@example.com.')
    const code = container.querySelector('input[inputmode="numeric"]') as HTMLInputElement
    typeInto(code, '424242')
    await submit(container.querySelectorAll('form')[0]!)

    // Signed in already (the corner shows the avatar), but the window is still open,
    // one step further, asking for the name Better Auth's own sign-up never asked for.
    expect(container.querySelector('.acct-avatar')).not.toBeNull()
    const nameField = container.querySelector('input[autocomplete="name"]') as HTMLInputElement
    expect(nameField).not.toBeNull()

    typeInto(nameField, 'Amina')
    await submit(container.querySelector('form')!)

    // Now the window closed, and the name reached the server and the corner alike.
    expect(findButton('Sign in')).toBeUndefined()
    await click(container.querySelector('.acct-avatar')!)
    expect(document.querySelector('.acct-menu-name')?.textContent).toBe('Amina')
  })

  it('signs a returning writer straight in — no name step for an account that already has one', async () => {
    await mount({ ...OPEN, existingAccounts: { 'yusuf@example.com': { id: 'u2', name: 'Yusuf', email: 'yusuf@example.com' } } })
    await click(button('Sign in'))

    typeInto(container.querySelector('input[type="email"]') as HTMLInputElement, 'yusuf@example.com')
    await submit(container.querySelector('form')!)
    typeInto(container.querySelector('input[inputmode="numeric"]') as HTMLInputElement, '424242')
    await submit(container.querySelectorAll('form')[0]!)

    // Closed immediately — no "Your name" field anywhere in the document.
    expect(findButton('Sign in')).toBeUndefined()
    expect(container.querySelector('input[autocomplete="name"]')).toBeNull()
    await click(container.querySelector('.acct-avatar')!)
    expect(document.querySelector('.acct-menu-name')?.textContent).toBe('Yusuf')
  })

  it('shows a plain message for a wrong code, and stays open', async () => {
    await mount({ ...OPEN })
    await click(button('Sign in'))
    typeInto(container.querySelector('input[type="email"]') as HTMLInputElement, 'writer@example.com')
    await submit(container.querySelector('form')!)

    typeInto(container.querySelector('input[inputmode="numeric"]') as HTMLInputElement, '000000')
    await submit(container.querySelectorAll('form')[0]!)

    expect(container.querySelector('[role="alert"]')?.textContent).toBe('That code is wrong.')
    // Still on the code step — the window did not close.
    expect(container.querySelector('input[inputmode="numeric"]')).not.toBeNull()
  })

  it('offers "Continue with Google" only when the switch says so', async () => {
    await mount({ ...OPEN, google: true })
    await click(button('Sign in'))
    expect(findButton('Continue with Google')).not.toBeUndefined()
  })

  it('offers no Google button when the switch does not say so', async () => {
    await mount({ ...OPEN, google: false })
    await click(button('Sign in'))
    expect(findButton('Continue with Google')).toBeUndefined()
  })
})

describe('signed in', () => {
  async function mountSignedIn() {
    const server: FakeServer = { ...OPEN, person: { id: 'u1', name: 'Amina', email: 'amina@example.com' } }
    await mount(server)
    return server
  }

  it('shows the name and email at the head of the menu', async () => {
    await mountSignedIn()
    await click(container.querySelector('.acct-avatar')!)
    // Portalled onto `document.body` (`AccountMenuDrop`), not a descendant of `container`.
    expect(document.querySelector('.acct-menu-name')?.textContent).toBe('Amina')
    expect(document.querySelector('.acct-menu-email')?.textContent).toBe('amina@example.com')
  })

  it('sign out returns the corner to "Sign in"', async () => {
    await mountSignedIn()
    await click(container.querySelector('.acct-avatar')!)
    await click(button('Sign out'))
    expect(findButton('Sign in')).not.toBeUndefined()
    expect(container.querySelector('.acct-avatar')).toBeNull()
  })

  it('delete asks the person to type their email, and shows the server\'s own refusal', async () => {
    await mountSignedIn()
    await click(container.querySelector('.acct-avatar')!)
    await click(button('Account…'))

    const deleteButton = () => [...container.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Delete account')!
    // Before typing anything, the confirming button is disabled once the block opens.
    await click(deleteButton())
    expect(deleteButton().disabled).toBe(true)

    const emailField = container.querySelector('input[type="email"]') as HTMLInputElement
    typeInto(emailField, 'wrong@example.com')
    expect(deleteButton().disabled).toBe(true)

    typeInto(emailField, 'amina@example.com')
    expect(deleteButton().disabled).toBe(false)

    await click(deleteButton())
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'You own “Episode 12”, which other people are in. Transfer ownership or stop sharing it, then delete your account.',
    )
  })
})
