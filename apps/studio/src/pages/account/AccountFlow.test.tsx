/**
 * The account corner and its two windows end to end (S-4 brief's own proof list):
 * nothing shows with the switch closed and no `?preview=shared`; "Sign in" when it is
 * open; the email+code flow, including a wrong code's message; the "Your name" step a
 * first-time account with no name is asked (main-session review, 2026-09-23) and its
 * absence for a returning account that already has one; Google offered or not; the
 * menu's name and email; sign out; and the delete flow's own confirmation and server
 * refusal. Then the sign-in window's own form (ADR 0236's row T1: Notion's and Figma's
 * sign-in): its title, the primary buttons and when each wakes up, Enter in the code field,
 * the two text links, and each error under the field it is about; and the keyboard following
 * each step, in Sign in and in Account, never dropped on the page between them.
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

/** `typeInto`, but leaving `value` writable, so the field can hold what the component
 *  itself writes back (the code field keeps only the digits). */
function typeWritable(input: HTMLInputElement, value: string) {
  Object.defineProperty(input, 'value', { value, configurable: true, writable: true })
  void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
}

function keyDown(el: HTMLElement, key: string) {
  act(() => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  })
}

/** How many times the page asked the fake server for this path. */
function callsTo(path: string): number {
  const fetchMock = globalThis.fetch as unknown as ReturnType<typeof vi.fn>
  return fetchMock.mock.calls.filter(([input]) => new URL(String(input)).pathname === path).length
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

    expect(container.textContent).toContain('We sent a 6-digit code to writer@example.com.')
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

describe("the sign-in window's form (Notion's and Figma's sign-in, ADR 0236 row T1)", () => {
  const emailField = () => container.querySelector('input[type="email"]') as HTMLInputElement
  const codeField = () => container.querySelector('input[autocomplete="one-time-code"]') as HTMLInputElement
  /** A button inside the window — the corner's own "Sign in" is still on the page too. */
  const windowButton = (text: string): HTMLButtonElement => {
    const found = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(
      (candidate) => candidate.textContent?.trim() === text,
    )
    if (!found) throw new Error(`no button "${text}" in the window`)
    return found
  }

  async function openSignIn(server: FakeServer = { ...OPEN }) {
    await mount(server)
    await click(button('Sign in'))
  }

  async function reachCodeStep() {
    await openSignIn()
    typeInto(emailField(), 'writer@example.com')
    await submit(container.querySelector('form')!)
  }

  it('is titled "Sign in to Katib Studio", and its one primary button, Continue, wakes up only for an address', async () => {
    await openSignIn()
    expect(document.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe('Sign in to Katib Studio')

    const label = container.querySelector(`label[for="${emailField().id}"]`)
    expect(label?.textContent).toBe('Email')
    const continueButton = button('Continue')
    expect(continueButton.type).toBe('submit')
    expect(continueButton.classList.contains('ed-control--primary')).toBe(true)
    expect(continueButton.disabled).toBe(true)

    typeInto(emailField(), 'writer')
    expect(button('Continue').disabled).toBe(true)
    typeInto(emailField(), 'writer@example.com')
    expect(button('Continue').disabled).toBe(false)
  })

  it('puts "Continue with Google" above a divider reading "or", when Google is offered', async () => {
    await openSignIn({ ...OPEN, google: true })
    const google = button('Continue with Google')
    const divider = container.querySelector('.acct-divider')
    expect(divider?.textContent?.trim()).toBe('or')
    // Google first, then the divider, then the email field.
    expect(google.compareDocumentPosition(divider!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(divider!.compareDocumentPosition(emailField()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('asks for the code under "Check your email", and Sign in wakes up only at six digits', async () => {
    await reachCodeStep()
    expect(container.querySelector('h3')?.textContent).toBe('Check your email')
    expect(container.textContent).toContain('We sent a 6-digit code to writer@example.com.')

    const field = codeField()
    expect(field.getAttribute('inputmode')).toBe('numeric')
    expect(container.querySelector(`label[for="${field.id}"]`)?.textContent).toBe('Code')
    const signIn = () => windowButton('Sign in')
    expect(signIn().classList.contains('ed-control--primary')).toBe(true)
    expect(signIn().disabled).toBe(true)

    typeInto(field, '42424')
    expect(signIn().disabled).toBe(true)
    // A code pasted with a space or a dash in it still counts as its six digits.
    typeWritable(codeField(), '424 242')
    expect(codeField().value).toBe('424242')
    expect(signIn().disabled).toBe(false)
  })

  it('signs in when Enter is pressed in the code field, and not before the six digits are there', async () => {
    await reachCodeStep()
    typeInto(codeField(), '42424')
    keyDown(codeField(), 'Enter')
    await flush()
    expect(callsTo('/api/auth/sign-in/email-otp')).toBe(0)

    typeInto(codeField(), '424242')
    keyDown(codeField(), 'Enter')
    await settle()
    expect(callsTo('/api/auth/sign-in/email-otp')).toBe(1)
    // A first-time account: signed in, and one step further, asking for the name.
    expect(container.querySelector('input[autocomplete="name"]')).not.toBeNull()
  })

  it('offers "Send a new code" and "Use a different email" as the two text links under Sign in', async () => {
    await reachCodeStep()
    const resend = button('Send a new code')
    const back = button('Use a different email')
    for (const link of [resend, back]) {
      expect(link.classList.contains('ed-link')).toBe(true)
      expect(link.closest('.acct-links')).not.toBeNull()
    }
    expect(resend.closest('.acct-links')).toBe(back.closest('.acct-links'))
    expect(windowButton('Sign in').compareDocumentPosition(resend) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    expect(callsTo('/api/auth/email-otp/send-verification-otp')).toBe(1)
    await click(resend)
    expect(callsTo('/api/auth/email-otp/send-verification-otp')).toBe(2)

    await click(button('Use a different email'))
    expect(codeField()).toBeNull()
    expect(emailField()).not.toBeNull()
  })

  it('shows a wrong code\'s reason under the code field, in the error ink, and names it as the field\'s description', async () => {
    await reachCodeStep()
    typeInto(codeField(), '000000')
    await submit(container.querySelector('form')!)

    const alert = container.querySelector('[role="alert"]') as HTMLElement
    expect(alert.textContent).toBe('That code is wrong.')
    expect(alert.classList.contains('is-error')).toBe(true)
    // Under the field it is about, and before the button.
    expect(codeField().compareDocumentPosition(alert) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(alert.compareDocumentPosition(windowButton('Sign in')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(codeField().getAttribute('aria-describedby')).toBe(alert.id)
  })

  it('asks a first-time account for its name, with a Continue that wakes up only for a name', async () => {
    await reachCodeStep()
    typeInto(codeField(), '424242')
    await submit(container.querySelector('form')!)
    const name = container.querySelector('input[autocomplete="name"]') as HTMLInputElement
    expect(container.querySelector(`label[for="${name.id}"]`)?.textContent).toBe('Your name')
    expect(button('Continue').classList.contains('ed-control--primary')).toBe(true)
    expect(button('Continue').disabled).toBe(true)
    typeInto(name, 'Amina')
    expect(button('Continue').disabled).toBe(false)
  })

  it('moves the caret with each step: the code field, the name field, and the email field again', async () => {
    await openSignIn()
    // The window's own first focus: the email field, the first control in its body.
    expect(document.activeElement).toBe(emailField())
    typeInto(emailField(), 'writer@example.com')
    await submit(container.querySelector('form')!)
    expect(document.activeElement).toBe(codeField())

    await click(button('Use a different email'))
    expect(document.activeElement).toBe(emailField())

    await submit(container.querySelector('form')!)
    typeInto(codeField(), '424242')
    await submit(container.querySelector('form')!)
    const name = container.querySelector('input[autocomplete="name"]') as HTMLInputElement
    expect(document.activeElement).toBe(name)
  })

  it('keeps the caret in the code field after a wrong code, and after a new code is sent', async () => {
    await reachCodeStep()
    typeInto(codeField(), '000000')
    act(() => windowButton('Sign in').focus())
    await submit(container.querySelector('form')!)
    expect(container.querySelector('[role="alert"]')?.textContent).toBe('That code is wrong.')
    expect(document.activeElement).toBe(codeField())

    act(() => button('Send a new code').focus())
    await click(button('Send a new code'))
    expect(document.activeElement).toBe(codeField())
  })
})

describe('the Account window, in the sign-in window\'s form', () => {
  it('has one primary button, Save, and the other actions as text links', async () => {
    await mount({ ...OPEN, person: { id: 'u1', name: 'Amina', email: 'amina@example.com' } })
    await click(container.querySelector('.acct-avatar')!)
    await click(button('Account…'))

    const name = container.querySelector('input[type="text"]') as HTMLInputElement
    expect(container.querySelector(`label[for="${name.id}"]`)?.textContent).toBe('Name')
    const primaries = [...container.querySelectorAll('[role="dialog"] .ed-control--primary')].map((b) => b.textContent?.trim())
    expect(primaries).toEqual(['Save'])
    for (const text of ['Download your data', 'Delete account']) {
      expect(button(text).classList.contains('ed-link')).toBe(true)
    }
  })

  it('moves the caret to the confirm field on "Delete account", and back to that link on Cancel', async () => {
    await mount({ ...OPEN, person: { id: 'u1', name: 'Amina', email: 'amina@example.com' } })
    await click(container.querySelector('.acct-avatar')!)
    await click(button('Account…'))

    await click(button('Delete account'))
    const confirm = container.querySelector('input[type="email"]') as HTMLInputElement
    expect(container.querySelector(`label[for="${confirm.id}"]`)?.textContent).toBe('Type amina@example.com to confirm')
    expect(document.activeElement).toBe(confirm)
    // The confirming button stays the base control: the studio's danger confirm has no fill.
    const confirmButton = [...container.querySelectorAll<HTMLButtonElement>('.acct-delete-block button')].find(
      (candidate) => candidate.textContent?.trim() === 'Delete account',
    )!
    expect(confirmButton.classList.contains('ed-control--primary')).toBe(false)

    await click(button('Cancel'))
    expect(container.querySelector('.acct-delete-block')).toBeNull()
    expect(document.activeElement).toBe(button('Delete account'))
    expect(button('Delete account').classList.contains('ed-link')).toBe(true)
  })

  it('gives the keyboard back to the name field once Save has run', async () => {
    await mount({ ...OPEN, person: { id: 'u1', name: 'Amina', email: 'amina@example.com' } })
    await click(container.querySelector('.acct-avatar')!)
    await click(button('Account…'))
    const name = container.querySelector('input[type="text"]') as HTMLInputElement
    typeInto(name, 'Amina Y')
    act(() => button('Save').focus())
    await click(button('Save'))
    await settle()
    expect(document.activeElement).toBe(container.querySelector('input[type="text"]'))
  })
})

/**
 * THE TWO SIZES (T1): the menu bar's own small `.ed-control` shape, unchanged, against
 * the library's own header-row size (`size="library"`, `AccountCorner.tsx`'s own header
 * comment) — `LibraryPage.tsx` passes it, `MenuBar`'s corner does not. Both instances read
 * the SAME `useAccountContext()`, mounted side by side here rather than through the whole
 * `AppShell`/`LibraryPage`, so the one thing under test — which size class lands where —
 * is not entangled with either screen's own layout.
 */
describe('the two sizes — the menu bar corner vs. the library corner', () => {
  function TwoSizes() {
    return (
      <>
        <AccountCorner />
        <AccountCorner size="library" />
      </>
    )
  }

  async function mountTwoSizes(server: FakeServer) {
    vi.stubGlobal('fetch', fakeFetch(server))
    root = createRoot(container)
    act(() => {
      root!.render(
        <StudioProvider storage={createMemoryStorage()}>
          <AccountProvider>
            <TwoSizes />
          </AccountProvider>
        </StudioProvider>,
      )
    })
    await settle()
  }

  it('signed out: "Sign in" carries .library__import in the library, .ed-control in the menu bar — never both', async () => {
    await mountTwoSizes({ ...OPEN })
    const signIns = [...container.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Sign in')
    expect(signIns).toHaveLength(2)
    const [menuBar, library] = signIns as [HTMLButtonElement, HTMLButtonElement]
    expect(menuBar.classList.contains('ed-control')).toBe(true)
    expect(menuBar.classList.contains('library__import')).toBe(false)
    expect(library.classList.contains('library__import')).toBe(true)
    expect(library.classList.contains('ed-control')).toBe(false)
  })

  it('signed in: the avatar carries .acct-avatar--library only in the library', async () => {
    await mountTwoSizes({ ...OPEN, person: { id: 'u1', name: 'Amina', email: 'amina@example.com' } })
    const avatars = [...container.querySelectorAll('.acct-avatar')]
    expect(avatars).toHaveLength(2)
    const [menuBar, library] = avatars as [HTMLElement, HTMLElement]
    expect(menuBar.classList.contains('acct-avatar--library')).toBe(false)
    expect(library.classList.contains('acct-avatar--library')).toBe(true)
  })
})
