/**
 * The account setup end to end, as ADR 0237 C-2 rebuilt it from its pattern records: the
 * corner's visibility; Sign in's two steps (the email step, the code step; since S-18 no name is
 * asked at the door, and a new account shows its address), each error in its record's words,
 * "Continue with Google" carrying the Share it was pressed for, the 30-second "Resend" countdown, the new code an
 * out-of-date code brings, Enter in each field, and the caret following each step; the account
 * menu's items; and the Account window's sections — Profile, Email address with its change by
 * a code, Notifications (the removed Notifications window's intent: the choice read and saved,
 * a failed save keeping the old one, the comment email's `?notifications` link opening it once
 * the person is signed in), Export account data and Delete account.
 *
 * The C-2 second pass: Google's own mark on "Continue with Google"; "Comments for you"'s own
 * line; and, at every action whose failure is the service's and not the person's (Google
 * refusing, a code, a name, an address, a notification choice or an export the server could
 * not take), `a-problem-with-the-service.md`'s two lines, `serviceProblemLines()`, checked
 * against `aria-describedby` on the control that failed.
 *
 * A REAL `AccountProvider`/`useAccountState` (nothing about React state is faked) — only
 * `fetch` is, the S-4 brief's own instruction ("the server faked at `fetch`"). A REAL
 * `StudioProvider` too (in-memory storage, `createMemoryStorage`), because the windows read
 * `useStudio().showNotice`. Lives under `pages/account/`, not beside `AccountCorner.tsx` in
 * `features/`, because it mounts the windows together with the corner, and FSD layering (ADR
 * 0002) keeps `features/` from importing `pages/`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StudioProvider, useStudio } from '@/features/session/StudioProvider'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { AccountProvider, useAccountContext } from '@/features/account/react/AccountContext'
import { NO_ANSWER_MS } from '@/features/account/react/useAccountState'
import { AccountCorner } from '@/features/account/react/AccountCorner'
import { SignInWindow } from './SignInWindow'
import { AccountWindow } from './AccountWindow'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { expectAxeClean } from '@/testA11y'

interface FakePerson {
  id: string
  name: string
  email: string
}

interface FakeAnswer {
  code?: string
  message?: string
  status: number
}

interface FakeServer {
  /** What the person's own projects hold on the account, as the list answers it (ACCT-7). */
  storage?: { usage: number; limit: number }
  signIn: 'open' | 'allow-list'
  google: boolean
  person: FakePerson | null
  /** The one code the code step accepts, whoever the email belongs to. */
  validCode: string
  /**
   * Accounts that already exist, by email — signing in by code against one of these returns
   * that person, name and all, the "returning writer" case. Any other email creates a brand
   * new account with an EMPTY name, matching Better Auth's own email-code sign-up (checked
   * live: a fresh account's `user.name` is `''`) — the fact the first-time step answers.
   */
  existingAccounts?: Record<string, FakePerson>
  /** What `sign-in/email-otp` answers instead of checking the code, while set. */
  codeAnswer?: FakeAnswer | null
  /** What `send-verification-otp` answers instead of sending, while set. */
  sendAnswer?: FakeAnswer | null
  notifications?: 'all' | 'replies' | 'none'
  failNotificationSave?: boolean
  /** The person's shared projects (`GET /api/projects`); `members` counts the owner. */
  projects?: { id: string; name: string; role: 'owner' | 'editor' | 'commenter' | 'viewer'; members?: number }[]
  /** `GET /api/projects` answers a 500. */
  failProjects?: boolean
  /** `delete-user` fails. */
  failDeleteUser?: boolean
  /** `sign-in/social` answers a 500 instead of a redirect URL. */
  failGoogle?: boolean
  /** `update-user` (the name, both windows' own save) answers a 500. */
  failUpdateName?: boolean
  /** `request-email-change` answers a 500, distinct from the "same address" refusal. */
  failRequestEmailChange?: boolean
  /** `change-email` answers a 500 instead of checking the code. */
  failChangeEmailCheck?: boolean
  /** `account/export` answers a 500. */
  failExport?: boolean
  calls?: { method: string; path: string; body: Record<string, unknown> }[]
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function answer(fake: FakeAnswer): Promise<Response> {
  return Promise.resolve(jsonResponse({ code: fake.code, message: fake.message }, fake.status))
}

function fakeFetch(server: FakeServer) {
  server.calls ??= []
  return vi.fn((input: string, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(input)
    const method = init.method ?? 'GET'
    const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {}
    server.calls!.push({ method, path: url.pathname, body })
    if (url.pathname === '/api/switch') return Promise.resolve(jsonResponse({ signIn: server.signIn, google: server.google }))
    if (url.pathname === '/api/auth/get-session') return Promise.resolve(jsonResponse(server.person ? { user: server.person } : null))
    if (url.pathname === '/api/auth/email-otp/send-verification-otp') {
      if (server.sendAnswer) return answer(server.sendAnswer)
      return Promise.resolve(jsonResponse({ success: true }))
    }
    if (url.pathname === '/api/auth/sign-in/email-otp') {
      if (server.codeAnswer) return answer(server.codeAnswer)
      if (body.otp === server.validCode) {
        const email = String(body.email)
        server.person = server.existingAccounts?.[email] ?? { id: 'u1', name: '', email }
        return Promise.resolve(jsonResponse({ user: server.person }))
      }
      return Promise.resolve(jsonResponse({ code: 'INVALID_OTP', message: 'Invalid OTP' }, 400))
    }
    if (url.pathname === '/api/auth/email-otp/request-email-change') {
      if (server.failRequestEmailChange) return Promise.resolve(jsonResponse({}, 500))
      if (server.person && String(body.newEmail).toLowerCase() === server.person.email) {
        return Promise.resolve(jsonResponse({ message: 'Email is the same' }, 400))
      }
      return Promise.resolve(jsonResponse({ success: true }))
    }
    if (url.pathname === '/api/auth/email-otp/change-email') {
      if (server.failChangeEmailCheck) return Promise.resolve(jsonResponse({}, 500))
      if (body.otp !== server.validCode) return Promise.resolve(jsonResponse({ code: 'INVALID_OTP', message: 'Invalid OTP' }, 400))
      if (server.person) server.person = { ...server.person, email: String(body.newEmail) }
      return Promise.resolve(jsonResponse({ success: true }))
    }
    if (url.pathname === '/api/auth/sign-in/social') {
      if (server.failGoogle) return Promise.resolve(jsonResponse({}, 500))
      return Promise.resolve(jsonResponse({ url: 'https://accounts.google.com/o/oauth2/auth?client_id=fake' }))
    }
    if (url.pathname === '/api/auth/sign-out') {
      server.person = null
      return Promise.resolve(jsonResponse({ success: true }))
    }
    if (url.pathname === '/api/auth/update-user') {
      if (server.failUpdateName) return Promise.resolve(jsonResponse({}, 500))
      if (server.person && typeof body.name === 'string') server.person = { ...server.person, name: body.name }
      return Promise.resolve(jsonResponse({ status: true }))
    }
    if (url.pathname === '/api/auth/delete-user') {
      if (server.failDeleteUser) return Promise.resolve(jsonResponse({}, 500))
      server.person = null
      return Promise.resolve(jsonResponse({ success: true, message: 'User deleted' }))
    }
    if (url.pathname === '/api/account/export') {
      if (server.failExport) return Promise.resolve(jsonResponse({}, 500))
      return Promise.resolve(jsonResponse({ account: server.person, memberships: [], invitationsSent: [], accessRequests: [] }))
    }
    if (url.pathname === '/api/account/notifications') {
      if (method === 'PUT') {
        if (server.failNotificationSave) return Promise.resolve(jsonResponse({}, 500))
        server.notifications = body.comments as FakeServer['notifications']
      }
      return Promise.resolve(jsonResponse({ comments: server.notifications ?? 'replies', lang: 'en' }))
    }
    if (url.pathname === '/api/projects') {
      if (server.failProjects) return Promise.resolve(jsonResponse({}, 500))
      const projects = (server.projects ?? []).map((project) => ({ ...project, ownerId: 'u1', ownerName: 'Amina', updatedAt: 1 }))
      return Promise.resolve(jsonResponse(server.storage ? { projects, storage: server.storage } : { projects }))
    }
    return Promise.resolve(jsonResponse({}, 404))
  })
}

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let container: HTMLDivElement
let root: Root | null = null
let lastNotice: string | null = null
let latestAccount: ReturnType<typeof useAccountContext> | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  lastNotice = null
  latestAccount = null
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

/** Mirrors what `AppShell.tsx` wires: the library's corner (the editor's shows nothing signed
 *  out), and each window open exactly while the shared account state says so. */
function Harness() {
  const account = useAccountContext()
  latestAccount = account
  const { notice } = useStudio()
  if (notice) lastNotice = notice.text
  return (
    <>
      <AccountCorner size="library" />
      {account.signInOpen && <SignInWindow open onClose={account.closeSignIn} />}
      {account.accountOpen && <AccountWindow open onClose={account.closeAccount} section={account.accountSection} />}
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

/** How many flushes in a row with nothing changed says the page is truly done, not merely
 *  between two rounds that happen to look the same. */
const SETTLE_STABLE_ROUNDS = 3
/** A generous backstop, `SharedProjects.test.tsx`'s own `until()` deadline: a genuinely
 *  stuck corner still fails, just not on a hair trigger. */
const SETTLE_DEADLINE_MS = 10_000

/** Flushes until the rendered page stops changing for `SETTLE_STABLE_ROUNDS` rounds running,
 *  or the deadline passes (a real `import()`, the first time a module loads, can cost a
 *  variable extra tick under load). */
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

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + SETTLE_DEADLINE_MS
  while (!done() && Date.now() < deadline) await flush()
  if (!done()) throw new Error(`never happened: ${what}`)
}

/** Waits for the corner's own start, which every test here stands on: it asks the switch,
 *  then the session once the switch (or `?preview=shared`) says accounts are on. Both asks
 *  leave only after `import('../accountClient')` has loaded, and a page waiting on that
 *  import does not change, so a quiet page is no sign the corner is done (it failed about
 *  two runs in three that way). The server's record of the two asks is. */
async function cornerStarted(server: FakeServer, search: string) {
  const accountsOn = server.signIn === 'open' || new URLSearchParams(search).get('preview') === 'shared'
  await until(
    () => callsTo(server, '/api/switch') > 0 && (!accountsOn || callsTo(server, '/api/auth/get-session') > 0),
    'the corner asked the switch and the session',
  )
  await settle()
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
  await cornerStarted(server, search)
}

// Searches the whole document, not just `container`: the account menu and the windows'
// own content (`StudioWindow`'s scrim) render through a portal onto `document.body`.
function findButton(text: string, within: ParentNode = document): HTMLButtonElement | undefined {
  return [...within.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)
}

function button(text: string, within: ParentNode = document): HTMLButtonElement {
  const el = findButton(text, within)
  if (!el) throw new Error(`no button "${text}"`)
  return el
}

function dialog(name: string): HTMLElement | null {
  return [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].find((el) => el.getAttribute('aria-label') === name) ?? null
}

/** A button inside the named window. */
function windowButton(name: string, text: string): HTMLButtonElement {
  const win = dialog(name)
  if (!win) throw new Error(`no window "${name}"`)
  return button(text, win)
}

/** The field a `<label>` with exactly these words names. */
function field(label: string): HTMLInputElement {
  const found = [...document.querySelectorAll('label')].find((el) => el.textContent?.trim() === label)
  const input = found ? document.getElementById(found.htmlFor) : null
  if (!(input instanceof HTMLInputElement)) throw new Error(`no field labelled "${label}"`)
  return input
}

function findField(label: string): HTMLInputElement | null {
  try {
    return field(label)
  } catch {
    return null
  }
}

async function click(el: HTMLElement) {
  act(() => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await settle()
}

/** Types into a field, leaving `value` writable so the field can hold what the component
 *  itself writes back (the code field keeps only the digits). */
function typeInto(input: HTMLInputElement, value: string) {
  Object.defineProperty(input, 'value', { value, configurable: true, writable: true })
  void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
}

async function submitForm(input: HTMLInputElement) {
  act(() => {
    input.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  await settle()
}

async function pressEnter(el: HTMLElement) {
  act(() => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
  })
  await settle()
}

function alertText(): string | null | undefined {
  return document.querySelector('[role="alert"]')?.textContent
}

/** The two lines of `a-problem-with-the-service.md`, wherever the failed action shows them. */
function serviceProblemLines(): (string | null)[] | null {
  const block = document.querySelector('[role="alert"]')
  if (!block) return null
  return [...block.querySelectorAll('p')].map((p) => p.textContent)
}

/** How many times the page asked the fake server for this path. */
function callsTo(server: FakeServer, path: string): number {
  return (server.calls ?? []).filter((call) => call.path === path).length
}

const CLOSED: FakeServer = { signIn: 'allow-list', google: false, person: null, validCode: '424242' }
const OPEN: FakeServer = { signIn: 'open', google: false, person: null, validCode: '424242' }
const AMINA: FakePerson = { id: 'u1', name: 'Amina', email: 'amina@example.com' }

const SIGN_IN = 'Sign in to Katib Studio'

async function openSignIn(server: FakeServer = { ...OPEN }) {
  await mount(server)
  await click(button('Sign in'))
  return server
}

async function reachCodeStep(server: FakeServer = { ...OPEN }) {
  await openSignIn(server)
  typeInto(field('Email address'), 'writer@example.com')
  await submitForm(field('Email address'))
  return server
}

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

describe('Sign in — the email step (sign-in-with-an-emailed-code.md rows 1 to 8)', () => {
  it('is a dialog headed "Sign in to Katib Studio", with the "Email address" field, its placeholder, and Continue', async () => {
    await openSignIn()
    expect(dialog(SIGN_IN)).not.toBeNull()
    const email = field('Email address')
    expect(email.type).toBe('email')
    expect(email.placeholder).toBe('Enter your email address')
    expect(email.form!.noValidate).toBe(true)
    const continueButton = windowButton(SIGN_IN, 'Continue')
    expect(continueButton.type).toBe('submit')
    expect(continueButton.classList.contains('ed-control--primary')).toBe(true)
    // One flow for a known address and a new one (tldraw): no sign-up line.
    expect(dialog(SIGN_IN)!.textContent).not.toContain('Sign up')
    expect(dialog(SIGN_IN)!.textContent).not.toContain('Don’t have an account?')
    // The window's own first focus: the email field, the first control in its body.
    expect(document.activeElement).toBe(email)
  })

  it('puts "Continue with Google" above the divider "or", above the email field, only when Google is offered', async () => {
    await openSignIn({ ...OPEN, google: true })
    const google = windowButton(SIGN_IN, 'Continue with Google')
    const divider = dialog(SIGN_IN)!.querySelector('.acct-divider')!
    expect(divider.textContent?.trim()).toBe('or')
    expect(google.compareDocumentPosition(divider) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(divider.compareDocumentPosition(field('Email address')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('offers no Google button when the server does not', async () => {
    await openSignIn({ ...OPEN, google: false })
    expect(findButton('Continue with Google')).toBeUndefined()
    expect(dialog(SIGN_IN)!.querySelector('.acct-divider')).toBeNull()
  })

  it('carries Google\'s own four-colour "G" mark, decorative beside the words', async () => {
    await openSignIn({ ...OPEN, google: true })
    const google = windowButton(SIGN_IN, 'Continue with Google')
    const svg = google.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg!.getAttribute('aria-hidden')).toBe('true')
    const fills = [...svg!.querySelectorAll('path')].map((p) => p.getAttribute('fill')).filter((fill) => fill && fill !== 'none')
    // Google's own four, fetched verbatim (`pages/account/icons.tsx`'s own `GoogleGIcon` comment) —
    // the same exception `webManifest.test.ts` already carries for its one resolved token.
    // eslint-disable-next-line no-restricted-syntax -- see comment above
    const GOOGLE_COLOURS = ['#4285F4', '#34A853', '#FBBC05', '#EA4335']
    expect(new Set(fills)).toEqual(new Set(GOOGLE_COLOURS))
  })

  it('shows the service problem, aria-describedby the Google button, when Google refuses', async () => {
    await openSignIn({ ...OPEN, google: true, failGoogle: true })
    const google = windowButton(SIGN_IN, 'Continue with Google')
    await click(google)
    expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
    expect(google.getAttribute('aria-describedby')).toBe(document.querySelector('[role="alert"]')!.id)
    expect(dialog(SIGN_IN)).not.toBeNull()
  })

  it('says "Enter your email address" under an empty field, and sends nothing', async () => {
    const server = await openSignIn()
    await submitForm(field('Email address'))
    const alert = document.querySelector('[role="alert"]') as HTMLElement
    expect(alert.textContent).toBe('Enter your email address')
    expect(field('Email address').getAttribute('aria-describedby')).toBe(alert.id)
    expect(field('Email address').compareDocumentPosition(alert) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(document.activeElement).toBe(field('Email address'))
    expect(callsTo(server, '/api/auth/email-otp/send-verification-otp')).toBe(0)
  })

  it('says the format error for text that is not an address, and for an address the server refuses', async () => {
    const server = await openSignIn()
    typeInto(field('Email address'), 'writer')
    await submitForm(field('Email address'))
    expect(alertText()).toBe('Enter an email address in the correct format, like name@example.com')
    expect(callsTo(server, '/api/auth/email-otp/send-verification-otp')).toBe(0)

    server.sendAnswer = { code: 'INVALID_EMAIL', message: 'Invalid email', status: 400 }
    typeInto(field('Email address'), 'writer@example')
    await submitForm(field('Email address'))
    expect(callsTo(server, '/api/auth/email-otp/send-verification-otp')).toBe(1)
    expect(alertText()).toBe('Enter an email address in the correct format, like name@example.com')
    expect(findField('Enter the code')).toBeNull()
  })

  it('shows the service problem for a refusal that is not the address\'s own format', async () => {
    const server = await openSignIn()
    server.sendAnswer = { status: 500 }
    typeInto(field('Email address'), 'writer@example.com')
    await submitForm(field('Email address'))
    expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
    expect(field('Email address').getAttribute('aria-describedby')).toBe(document.querySelector('[role="alert"]')!.id)
    expect(findField('Enter the code')).toBeNull()
  })

  it('sends the code when Enter is pressed in the field', async () => {
    const server = await openSignIn()
    typeInto(field('Email address'), 'writer@example.com')
    await pressEnter(field('Email address'))
    expect(callsTo(server, '/api/auth/email-otp/send-verification-otp')).toBe(1)
    expect(findField('Enter the code')).not.toBeNull()
  })
})

describe('Sign in — the code step (rows 9 to 21)', () => {
  it('says where the code went, with "Edit email address" beside the address, and takes the caret', async () => {
    await reachCodeStep()
    const win = dialog(SIGN_IN)!
    expect(win.querySelector('h3')?.textContent).toBe('Check your email')
    const line = [...win.querySelectorAll('p')].find((p) => p.textContent?.includes('We’ve sent'))!
    expect(line.textContent?.replace(/\s+/g, ' ').trim()).toBe('We’ve sent an email with your code to writer@example.com Edit email address')
    expect(button('Edit email address', line)).toBeDefined()
    const code = field('Enter the code')
    expect(code.getAttribute('inputmode')).toBe('numeric')
    expect(code.getAttribute('autocomplete')).toBe('one-time-code')
    expect(document.activeElement).toBe(code)
    // Continue, then "Didn’t receive a code?" and "Resend".
    const continueButton = windowButton(SIGN_IN, 'Continue')
    const resend = windowButton(SIGN_IN, 'Resend')
    expect(continueButton.compareDocumentPosition(resend) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(resend.closest('p')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Didn’t receive a code? Resend')
  })

  it('"Edit email address" goes back to the email step, the address kept and the caret in its field', async () => {
    await reachCodeStep()
    await click(windowButton(SIGN_IN, 'Edit email address'))
    expect(findField('Enter the code')).toBeNull()
    expect(field('Email address').value).toBe('writer@example.com')
    expect(document.activeElement).toBe(field('Email address'))
  })

  it('keeps only the digits, at most six', async () => {
    await reachCodeStep()
    typeInto(field('Enter the code'), '424 242')
    expect(field('Enter the code').value).toBe('424242')
    typeInto(field('Enter the code'), '42-42-42-1')
    expect(field('Enter the code').value).toBe('424242')
  })

  it('says "Enter the code" when empty, and the six-digit error when short, before asking the server', async () => {
    const server = await reachCodeStep()
    await submitForm(field('Enter the code'))
    expect(alertText()).toBe('Enter the code')
    typeInto(field('Enter the code'), '42424')
    await submitForm(field('Enter the code'))
    expect(alertText()).toBe('Enter the code using only 6 digits')
    expect(callsTo(server, '/api/auth/sign-in/email-otp')).toBe(0)
    expect(field('Enter the code').getAttribute('aria-describedby')).toBe(document.querySelector('[role="alert"]')!.id)
  })

  it('says "Enter a correct security code" for a wrong code, empties the field, and keeps the caret there', async () => {
    await reachCodeStep()
    typeInto(field('Enter the code'), '000000')
    act(() => windowButton(SIGN_IN, 'Continue').focus())
    await submitForm(field('Enter the code'))
    expect(alertText()).toBe('Enter a correct security code')
    expect(field('Enter the code').value).toBe('')
    expect(document.activeElement).toBe(field('Enter the code'))
    expect(dialog(SIGN_IN)).not.toBeNull()
  })

  it('sends a new code at once for an out-of-date one, and says so', async () => {
    const server = await reachCodeStep()
    server.codeAnswer = { code: 'OTP_EXPIRED', message: 'OTP expired', status: 400 }
    typeInto(field('Enter the code'), '424242')
    await submitForm(field('Enter the code'))
    expect(alertText()).toBe('The security code has expired. New code sent.')
    expect(callsTo(server, '/api/auth/email-otp/send-verification-otp')).toBe(2)
    expect(server.calls!.at(-1)!.body).toEqual({ email: 'writer@example.com', type: 'sign-in' })
    expect(findButton('Resend (30)')?.disabled).toBe(true)
  })

  it('says "You entered the wrong security code too many times" once the server locks the code', async () => {
    const server = await reachCodeStep()
    server.codeAnswer = { code: 'TOO_MANY_ATTEMPTS', message: 'Too many attempts', status: 403 }
    typeInto(field('Enter the code'), '424242')
    await submitForm(field('Enter the code'))
    expect(alertText()).toBe('You entered the wrong security code too many times')
  })

  it('shows the service problem for a check the service itself could not answer', async () => {
    const server = await reachCodeStep()
    server.codeAnswer = { status: 500 }
    typeInto(field('Enter the code'), '424242')
    await submitForm(field('Enter the code'))
    expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
    expect(field('Enter the code').getAttribute('aria-describedby')).toBe(document.querySelector('[role="alert"]')!.id)
  })

  it('shows the service problem, not "New code sent", when the out-of-date code\'s own resend also fails', async () => {
    const server = await reachCodeStep()
    server.codeAnswer = { code: 'OTP_EXPIRED', message: 'OTP expired', status: 400 }
    server.sendAnswer = { status: 500 }
    typeInto(field('Enter the code'), '424242')
    await submitForm(field('Enter the code'))
    expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
    expect(findButton('Resend (30)')).toBeUndefined()
  })

  it('"Resend" shows the service problem when the service cannot send a new code', async () => {
    const server = await reachCodeStep()
    server.sendAnswer = { status: 500 }
    await click(windowButton(SIGN_IN, 'Resend'))
    expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
    expect(document.activeElement).toBe(field('Enter the code'))
  })

  it('"Resend" sends a new code, then reads "Resend (30)" and counts down, unpressable, to "Resend"', async () => {
    const server = await reachCodeStep()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true })
    await click(windowButton(SIGN_IN, 'Resend'))
    expect(callsTo(server, '/api/auth/email-otp/send-verification-otp')).toBe(2)
    expect(windowButton(SIGN_IN, 'Resend (30)').disabled).toBe(true)
    expect(document.activeElement).toBe(field('Enter the code'))

    await act(() => vi.advanceTimersByTimeAsync(1000))
    expect(windowButton(SIGN_IN, 'Resend (29)').disabled).toBe(true)
    for (let second = 0; second < 29; second += 1) await act(() => vi.advanceTimersByTimeAsync(1000))
    expect(findButton('Resend (1)')).toBeUndefined()
    expect(windowButton(SIGN_IN, 'Resend').disabled).toBe(false)
  })

  it('signs in when Enter is pressed in the code field, and a returning writer is where they were, the window closed', async () => {
    const server = await openSignIn({ ...OPEN, existingAccounts: { 'yusuf@example.com': { id: 'u2', name: 'Yusuf', email: 'yusuf@example.com' } } })
    typeInto(field('Email address'), 'yusuf@example.com')
    await submitForm(field('Email address'))
    typeInto(field('Enter the code'), '42424')
    await pressEnter(field('Enter the code'))
    expect(alertText()).toBe('Enter the code using only 6 digits')
    typeInto(field('Enter the code'), '424242')
    await pressEnter(field('Enter the code'))
    expect(callsTo(server, '/api/auth/sign-in/email-otp')).toBe(1)
    expect(dialog(SIGN_IN)).toBeNull()
    expect(findField('Full name')).toBeNull()
    await click(document.querySelector<HTMLElement>('.acct-avatar')!)
    expect(document.querySelector('.acct-menu-name')?.textContent).toBe('Yusuf')
  })
})

describe('Sign in — no name at the door (first-time-name.md step 1, S-18)', () => {
  it('signs a new account in and closes, asking no name; the account shows its address', async () => {
    const server = await reachCodeStep()
    typeInto(field('Enter the code'), '424242')
    await submitForm(field('Enter the code'))

    expect(dialog(SIGN_IN)).toBeNull()
    expect(findField('Full name')).toBeNull()
    expect(document.body.textContent).not.toContain('Fill in missing fields')
    expect(callsTo(server, '/api/auth/update-user')).toBe(0)
    // The address's first letter on the avatar; "Account" and the address at the menu's head.
    const avatar = container.querySelector<HTMLElement>('.acct-avatar')!
    expect(avatar.textContent).toBe('W')
    await click(avatar)
    expect(document.querySelector('.acct-menu-name')?.textContent).toBe('Account')
    expect(document.querySelector('.acct-menu-email')?.textContent).toBe('writer@example.com')
  })

  it('names it later in Manage account, and the avatar takes the name\'s letter', async () => {
    await reachCodeStep()
    typeInto(field('Enter the code'), '424242')
    await submitForm(field('Enter the code'))
    await click(container.querySelector<HTMLElement>('.acct-avatar')!)
    await click(button('Manage account'))
    await click(windowButton('Account', 'Update profile'))
    typeInto(field('Full name'), 'Amina')
    await submitForm(field('Full name'))
    await until(() => container.querySelector('.acct-avatar')?.textContent === 'A', 'the avatar renamed')
  })
})

describe('Sign in — "Continue with Google" keeps the Share it was pressed for (S-18)', () => {
  function socialCall(server: FakeServer) {
    return server.calls!.find((call) => call.path === '/api/auth/sign-in/social')
  }

  it('returns to this page carrying the document Share was pressed in, `?share=`', async () => {
    const server: FakeServer = { ...OPEN, google: true, failGoogle: true }
    await mount(server)
    act(() => latestAccount!.openSignInFor({ kind: 'share', documentId: 'd1' }))
    await settle()
    await click(windowButton(SIGN_IN, 'Continue with Google'))
    const back = new URL(String(socialCall(server)!.body.callbackURL))
    expect(`${back.origin}${back.pathname}`).toBe(`${window.location.origin}${window.location.pathname}`)
    expect(back.searchParams.get('share')).toBe('d1')
  })

  it('a plain Sign in returns to the page as it was', async () => {
    const server = await openSignIn({ ...OPEN, google: true, failGoogle: true })
    await click(windowButton(SIGN_IN, 'Continue with Google'))
    expect(socialCall(server)!.body.callbackURL).toBe(window.location.href)
  })
})

describe('the account menu (account-menu.md)', () => {
  async function openMenu(person: FakePerson = AMINA) {
    const server: FakeServer = { ...OPEN, person: { ...person } }
    await mount(server)
    const avatar = container.querySelector<HTMLButtonElement>('.acct-avatar')!
    await click(avatar)
    return { server, avatar }
  }

  it('opens from the button named "Open user menu", headed by the name and the email, then "Manage account", then "Sign out"', async () => {
    const { avatar } = await openMenu()
    expect(avatar.getAttribute('aria-label')).toBe('Open user menu')
    expect(avatar.getAttribute('aria-haspopup')).toBe('menu')
    const menu = document.querySelector('[role="menu"]')!
    expect(menu.getAttribute('aria-labelledby')).toBe(avatar.id)
    expect(document.querySelector('.acct-menu-name')?.textContent).toBe('Amina')
    expect(document.querySelector('.acct-menu-email')?.textContent).toBe('amina@example.com')
    expect([...menu.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent)).toEqual(['Manage account', 'Sign out'])
    expect(menu.textContent).not.toContain('Notifications')
  })

  it('shows "Account" in place of a name the account does not have', async () => {
    await openMenu({ id: 'u9', name: '', email: 'noname@example.com' })
    expect(document.querySelector('.acct-menu-name')?.textContent).toBe('Account')
  })

  it('"Manage account" opens the Account window', async () => {
    await openMenu()
    await click(button('Manage account'))
    expect(dialog('Account')).not.toBeNull()
  })

  it('"Sign out" signs out at once and the corner returns to "Sign in"', async () => {
    await openMenu()
    await click(button('Sign out'))
    expect(findButton('Sign in')).not.toBeUndefined()
    expect(container.querySelector('.acct-avatar')).toBeNull()
  })
})

describe('Account — the settings (account-settings.md, notification-settings.md)', () => {
  async function openAccount(overrides: Partial<FakeServer> = {}) {
    const server: FakeServer = { ...OPEN, person: { ...AMINA }, ...overrides }
    await mount(server)
    await click(container.querySelector<HTMLElement>('.acct-avatar')!)
    await click(button('Manage account'))
    return server
  }
  const win = () => dialog('Account')!
  const headings = () => [...win().querySelectorAll('h3')].map((heading) => heading.textContent?.trim())

  it('shows Storage used above the export, as what is held of what may be, once the number is read (ACCT-7)', async () => {
    const server = await openAccount({ storage: { usage: 943 * 1024 ** 2, limit: 1024 ** 3 } })
    await until(() => callsTo(server, '/api/projects') > 0 && (win().textContent ?? '').includes('Storage used'), 'the storage line')
    const section = [...win().querySelectorAll('.acct-section')].find((one) => one.textContent?.startsWith('Storage used'))
    expect([...(section?.querySelectorAll('p') ?? [])].map((p) => p.textContent)).toEqual(['Storage used', '943 MB of 1 GB'])
    const text = win().textContent ?? ''
    expect(text.indexOf('Storage used')).toBeGreaterThan(text.indexOf('None'))
    expect(text.indexOf('Storage used')).toBeLessThan(text.indexOf('Export account data'))
  })

  it('shows no storage line while the number is unread: a server that does not say, or no answer', async () => {
    const server = await openAccount()
    await until(() => callsTo(server, '/api/projects') > 0, 'the list asked')
    await settle()
    expect(win().textContent).not.toContain('Storage used')
  })

  it('shows its sections in order: Profile, Email address, Notifications, Export account data, Delete account', async () => {
    await openAccount()
    expect(headings()).toEqual(['Profile', 'Notifications', 'Export account data', 'Delete account'])
    const text = win().textContent ?? ''
    const order = ['Profile', 'Amina', 'Update profile', 'Email address', 'amina@example.com', 'Change email address', 'Notifications', 'Comments', 'All comments', 'Comments for you', 'None', 'Export account data', 'Start export', 'Delete account']
    let from = 0
    for (const words of order) {
      const at = text.indexOf(words, from)
      expect(at, `"${words}" after what comes before it`).toBeGreaterThanOrEqual(0)
      from = at + words.length
    }
    // The window's first control takes the caret.
    expect(document.activeElement).toBe(windowButton('Account', 'Update profile'))
  })

  describe('Profile', () => {
    it('"Update profile" opens the form with the name in "Full name", Save and Cancel', async () => {
      await openAccount()
      await click(windowButton('Account', 'Update profile'))
      expect(win().querySelector('h4')?.textContent).toBe('Update profile')
      expect(field('Full name').value).toBe('Amina')
      expect(document.activeElement).toBe(field('Full name'))
      expect(windowButton('Account', 'Save').classList.contains('ed-control--primary')).toBe(true)
      expect(windowButton('Account', 'Cancel')).toBeDefined()
    })

    it('says "Enter your full name" for an empty name, and saves a real one with "Your profile has been updated."', async () => {
      const server = await openAccount()
      await click(windowButton('Account', 'Update profile'))
      typeInto(field('Full name'), '  ')
      await submitForm(field('Full name'))
      expect(alertText()).toBe('Enter your full name')
      expect(callsTo(server, '/api/auth/update-user')).toBe(0)

      typeInto(field('Full name'), 'Amina Y')
      await pressEnter(field('Full name'))
      expect(server.person!.name).toBe('Amina Y')
      expect(lastNotice).toBe('Your profile has been updated.')
      expect(findField('Full name')).toBeNull()
      expect(win().textContent).toContain('Amina Y')
      expect(document.activeElement).toBe(windowButton('Account', 'Update profile'))
    })

    it('Cancel closes the form without saving and gives the caret back to "Update profile"', async () => {
      const server = await openAccount()
      await click(windowButton('Account', 'Update profile'))
      typeInto(field('Full name'), 'Someone else')
      await click(windowButton('Account', 'Cancel'))
      expect(findField('Full name')).toBeNull()
      expect(callsTo(server, '/api/auth/update-user')).toBe(0)
      expect(document.activeElement).toBe(windowButton('Account', 'Update profile'))
    })

    it('shows the service problem when the name cannot be saved', async () => {
      const server = await openAccount({ failUpdateName: true })
      await click(windowButton('Account', 'Update profile'))
      typeInto(field('Full name'), 'Amina Y')
      await submitForm(field('Full name'))
      expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
      expect(field('Full name').getAttribute('aria-describedby')).toBe(document.querySelector('[role="alert"]')!.id)
      expect(server.person!.name).toBe('Amina')
    })
  })

  describe('Email address, and its change by a code', () => {
    it('"Change email address" asks for the new address, with its three errors', async () => {
      const server = await openAccount()
      await click(windowButton('Account', 'Change email address'))
      expect(headings()).toContain('Enter your new email address')
      const email = field('Email address')
      expect(document.activeElement).toBe(email)

      await submitForm(email)
      expect(alertText()).toBe('Enter your email address')
      typeInto(field('Email address'), 'amina')
      await submitForm(field('Email address'))
      expect(alertText()).toBe('Enter an email address in the correct format, like name@example.com')
      typeInto(field('Email address'), 'Amina@example.com')
      await submitForm(field('Email address'))
      expect(alertText()).toBe('You are already using that email address. Enter a different email address.')
      expect(callsTo(server, '/api/auth/email-otp/request-email-change')).toBe(0)
    })

    it('sends a code to the new address, and the right code changes it and says so', async () => {
      const server = await openAccount()
      await click(windowButton('Account', 'Change email address'))
      typeInto(field('Email address'), 'amina.new@example.com')
      await pressEnter(field('Email address'))
      expect(server.calls!.find((call) => call.path === '/api/auth/email-otp/request-email-change')!.body).toEqual({ newEmail: 'amina.new@example.com' })
      expect(headings()).toContain('Check your email')
      expect(win().textContent).toContain('We’ve sent an email with your code to amina.new@example.com')
      expect(document.activeElement).toBe(field('Enter the code'))

      typeInto(field('Enter the code'), '000000')
      await submitForm(field('Enter the code'))
      expect(alertText()).toBe('Enter a correct security code')

      typeInto(field('Enter the code'), '424242')
      await submitForm(field('Enter the code'))
      expect(server.person!.email).toBe('amina.new@example.com')
      expect(headings()).toContain('You’ve changed your email address')
      expect(win().textContent).toContain('Your email address has been changed to amina.new@example.com')
      expect(document.activeElement?.textContent?.trim()).toBe('You’ve changed your email address')
    })

    it('"Edit email address" in the code step goes back to the new address', async () => {
      await openAccount()
      await click(windowButton('Account', 'Change email address'))
      typeInto(field('Email address'), 'amina.new@example.com')
      await submitForm(field('Email address'))
      await click(windowButton('Account', 'Edit email address'))
      expect(headings()).toContain('Enter your new email address')
      expect(field('Email address').value).toBe('amina.new@example.com')
      expect(document.activeElement).toBe(field('Email address'))
    })

    it('shows the service problem for a refusal that is not the address already in use', async () => {
      await openAccount({ failRequestEmailChange: true })
      await click(windowButton('Account', 'Change email address'))
      typeInto(field('Email address'), 'amina.new@example.com')
      await submitForm(field('Email address'))
      expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
      expect(findField('Enter the code')).toBeNull()
    })
  })

  describe('Notifications (the Notifications window it replaced)', () => {
    const radio = (label: string) =>
      [...win().querySelectorAll('.pw-choice-label')].find((el) => el.querySelector('.pw-choice-name')?.textContent === label)!.querySelector('input')!

    it('shows "Comments" and its three choices with their lines, the server\'s choice marked', async () => {
      await openAccount({ notifications: 'replies' })
      await until(() => radio('Comments for you').checked, 'the choice read')
      expect(win().querySelector('.pw-legend')?.textContent).toBe('Comments')
      const blurbs = [...win().querySelectorAll('.pw-choice-blurb')].map((el) => el.textContent)
      expect(blurbs).toEqual([
        "You'll be notified about all new comments.",
        "You'll be notified about @mentions and comments involving you.",
        'Never receive emails about comments.',
      ])
      expect(radio('All comments').checked).toBe(false)
      expect(radio('None').checked).toBe(false)
    })

    it('saves a new choice the moment it is picked, as the server\'s own value', async () => {
      const server = await openAccount({ notifications: 'replies' })
      await until(() => radio('Comments for you').checked, 'the choice read')
      act(() => radio('All comments').click())
      await until(() => server.notifications === 'all', 'the choice saved')
      expect(server.calls!.find((call) => call.method === 'PUT' && call.path === '/api/account/notifications')!.body).toEqual({ comments: 'all', lang: 'en' })
      expect(radio('All comments').checked).toBe(true)
    })

    it('keeps the choice before when a new one cannot be saved, and shows the service problem', async () => {
      const server = await openAccount({ notifications: 'replies', failNotificationSave: true })
      await until(() => radio('Comments for you').checked, 'the choice read')
      act(() => radio('None').click())
      await settle()
      expect(radio('Comments for you').checked).toBe(true)
      expect(server.notifications).toBe('replies')
      expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
      const group = win().querySelector('[role="radiogroup"]')!
      expect(group.getAttribute('aria-describedby')).toBe(document.querySelector('[role="alert"]')!.id)
    })

    it('opens at the choice from a comment email\'s foot once signed in, and asks the person to sign in first', async () => {
      await mount({ ...OPEN, person: { ...AMINA }, notifications: 'none' }, '?preview=shared&notifications')
      await until(() => dialog('Account') !== null && radio('None').checked, 'the Account window at its choice')
      expect(document.activeElement).toBe(radio('None'))

      act(() => root?.unmount())
      root = null
      await mount({ ...OPEN, person: null }, '?preview=shared&notifications')
      expect(dialog(SIGN_IN)).not.toBeNull()
      expect(dialog('Account')).toBeNull()
    })
  })

  describe('Export account data', () => {
    it('"Start export" downloads the file at once', async () => {
      const server = await openAccount()
      const createObjectURL = vi.fn(() => 'blob:export')
      vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }))
      const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
      await click(windowButton('Account', 'Start export'))
      // The export's own code loads on the press (`accountExport.ts`), then the file is built.
      await until(() => clicked.mock.calls.length === 1, 'the download')
      expect(callsTo(server, '/api/account/export')).toBe(1)
      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(clicked).toHaveBeenCalledTimes(1)
    })

    it('shows the service problem when the export cannot be taken', async () => {
      const server = await openAccount({ failExport: true })
      const button = windowButton('Account', 'Start export')
      await click(button)
      await until(() => document.querySelector('[role="alert"]') !== null, 'the problem said')
      expect(callsTo(server, '/api/account/export')).toBe(1)
      expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
      expect(button.getAttribute('aria-describedby')).toBe(document.querySelector('[role="alert"]')!.id)
    })
  })

  describe('Delete account', () => {
    /** Opens the confirmation, which asks for the person's shared projects to name the ones
     *  they own. That ask leaves only after `import('@/features/sharing/sharingClient')` has
     *  loaded, the first time in this file, and the page does not change while it loads; so
     *  the wait is for the ask itself, not for a quiet page. */
    async function openConfirmation(server: FakeServer) {
      await click(windowButton('Account', 'Delete account'))
      await until(() => callsTo(server, '/api/projects') > 0, 'the shared projects asked')
      await settle()
    }

    it('opens the confirmation in place, in the record\'s order, with the caret in "Confirmation"', async () => {
      const server = await openAccount()
      await openConfirmation(server)
      const block = win().querySelector('.acct-delete-block')!
      expect(block.querySelector('h3')?.textContent).toBe('Delete account')
      expect([...block.querySelectorAll('p')].map((p) => p.textContent)).toEqual([
        'Are you sure you want to delete your account?',
        'This action is permanent and irreversible.',
        'Type "Delete account" below to continue.',
      ])
      const confirmation = field('Confirmation')
      expect(confirmation.placeholder).toBe('Delete account')
      expect(document.activeElement).toBe(confirmation)
      expect([...block.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Delete account', 'Cancel'])
    })

    it('lists the shared projects the person owns under "This will permanently delete:", only when there are any', async () => {
      const server = await openAccount({
        projects: [
          { id: 'p1', name: 'Episode 12', role: 'owner' },
          { id: 'p2', name: 'Someone else’s', role: 'editor' },
        ],
      })
      await openConfirmation(server)
      const block = win().querySelector('.acct-delete-block')!
      expect(block.textContent).toContain('This will permanently delete:')
      expect([...block.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Episode 12'])
    })

    it('unlocks the last "Delete account" only for the phrase', async () => {
      const server = await openAccount()
      await openConfirmation(server)
      const confirm = () => button('Delete account', win().querySelector('.acct-delete-block')!)
      expect(confirm().disabled).toBe(true)
      typeInto(field('Confirmation'), 'delete account')
      expect(confirm().disabled).toBe(true)
      typeInto(field('Confirmation'), 'Delete account')
      expect(confirm().disabled).toBe(false)
    })

    it('names the projects others are in, in Notion\'s confirmation, and deletes them with the account (S-12)', async () => {
      const server = await openAccount({
        projects: [
          { id: 'p1', name: 'Episode 12', role: 'owner', members: 3 },
          { id: 'p2', name: 'Just mine', role: 'owner', members: 1 },
          { id: 'p3', name: 'Launch', role: 'owner', members: 2 },
          { id: 'p4', name: 'Someone else’s', role: 'editor', members: 2 },
        ],
      })
      await click(windowButton('Account', 'Delete account'))
      const block = win().querySelector('.acct-delete-block')!
      expect(block.querySelector('h3')?.textContent).toBe('Delete your entire account permanently?')
      expect([...block.querySelectorAll('p')].map((p) => p.textContent?.replace(/\s+/g, ' '))).toEqual([
        'This action cannot be undone. This will permanently delete your entire account. All your projects will be deleted, and you will be removed from all shared projects.',
        'These will be deleted for everyone in them:',
        'Type "Delete account" below to continue.',
      ])
      expect([...block.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Episode 12', 'Launch'])
      const confirmation = field('Confirmation')
      expect(confirmation.placeholder).toBe('Delete account')
      expect(document.activeElement).toBe(confirmation)
      // Every project the person owns goes, so the number counts all three (ACCT-8).
      expect([...block.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Permanently delete account and 3 projects', 'Cancel'])
      const confirm = button('Permanently delete account and 3 projects', block)
      expect(confirm.disabled).toBe(true)
      typeInto(confirmation, 'Delete account')
      expect(confirm.disabled).toBe(false)
      await click(confirm)
      expect(callsTo(server, '/api/auth/delete-user')).toBe(1)
      expect(dialog('Account')).toBeNull()
      expect(findButton('Sign in')).not.toBeUndefined()
    })

    it('Cancel in Notion\'s confirmation keeps the account', async () => {
      const server = await openAccount({ projects: [{ id: 'p1', name: 'Episode 12', role: 'owner', members: 2 }] })
      await click(windowButton('Account', 'Delete account'))
      expect(findButton('Permanently delete account and 1 project')).not.toBeUndefined()
      await click(windowButton('Account', 'Cancel'))
      expect(win().querySelector('.acct-delete-block')).toBeNull()
      expect(document.activeElement).toBe(windowButton('Account', 'Delete account'))
      expect(callsTo(server, '/api/auth/delete-user')).toBe(0)
    })

    it('keeps the account while the list of its projects cannot be read, and says the service\'s problem', async () => {
      const server = await openAccount({ failProjects: true })
      await click(windowButton('Account', 'Delete account'))
      expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
      typeInto(field('Confirmation'), 'Delete account')
      const confirm = button('Delete account', win().querySelector('.acct-delete-block')!)
      expect(confirm.disabled).toBe(true)
      await click(confirm)
      expect(callsTo(server, '/api/auth/delete-user')).toBe(0)
    })

    it('leaves the account on this device as Sign out does, so the shell takes its projects off it', async () => {
      const storage = createMemoryStorage()
      await storage.sharedCopies.update(AMINA.id, 'p1', { personName: 'Amina' }, true)
      await storage.sharedCopies.update('someone-else', 'p1', { personName: 'Ali' }, true)
      await storage.sharedCopies.rememberPerson({ ...AMINA })
      vi.stubGlobal('fetch', fakeFetch({ ...OPEN, person: { ...AMINA } }))
      root = createRoot(container)
      act(() => {
        root!.render(
          <StudioProvider storage={storage}>
            <AccountProvider>
              <Harness />
            </AccountProvider>
          </StudioProvider>,
        )
      })
      await until(() => container.querySelector('.acct-avatar') !== null, 'signed in')
      await click(container.querySelector<HTMLElement>('.acct-avatar')!)
      await click(button('Manage account'))
      await click(windowButton('Account', 'Delete account'))
      typeInto(field('Confirmation'), 'Delete account')
      await click(button('Delete account', win().querySelector('.acct-delete-block')!))
      await until(() => findButton('Sign in') !== undefined, 'signed out')
      // `leftBy` is what the shell reads to take the person's projects off this device
      // (`AppShell`, ACCT-4); `e2e/deletingTheAccount.spec.ts` sees them gone.
      expect(latestAccount!.leftBy).toBe(AMINA.id)
      expect(await storage.sharedCopies.lastPerson()).toBeNull()
    })

    it('Cancel keeps the account and gives the caret back to "Delete account"', async () => {
      const server = await openAccount()
      await openConfirmation(server)
      await click(windowButton('Account', 'Cancel'))
      expect(win().querySelector('.acct-delete-block')).toBeNull()
      expect(document.activeElement).toBe(windowButton('Account', 'Delete account'))
      expect(callsTo(server, '/api/auth/delete-user')).toBe(0)
    })

    it('deletes the account, closes the window and signs out', async () => {
      const server = await openAccount()
      await openConfirmation(server)
      typeInto(field('Confirmation'), 'Delete account')
      await click(button('Delete account', win().querySelector('.acct-delete-block')!))
      expect(dialog('Account')).toBeNull()
      expect(findButton('Sign in')).not.toBeUndefined()
    })

    it('shows the service problem when the account could not be deleted', async () => {
      const server = await openAccount({ failDeleteUser: true })
      await openConfirmation(server)
      typeInto(field('Confirmation'), 'Delete account')
      await click(button('Delete account', win().querySelector('.acct-delete-block')!))
      expect(serviceProblemLines()).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
      expect(field('Confirmation').getAttribute('aria-describedby')).toBe(document.querySelector('[role="alert"]')!.id)
      expect(document.activeElement).toBe(field('Confirmation'))
      expect(dialog('Account')).not.toBeNull()
    })
  })
})

/**
 * THE TWO SIZES (T1): the menu bar's own small shape against the library's own header-row size
 * (`size="library"`, `AccountCorner.tsx`'s own header comment). Both instances read the SAME
 * `useAccountContext()`, mounted side by side here rather than through the whole
 * `AppShell`/`LibraryPage`, so the one thing under test — which size lands where — is not
 * entangled with either screen's own layout.
 */
describe('the two sizes — the menu bar corner vs. the library corner', () => {
  function TwoSizes() {
    return (
      <>
        <div className="in-menu-bar">
          <AccountCorner />
        </div>
        <div className="in-library">
          <AccountCorner size="library" />
        </div>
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
    await cornerStarted(server, '')
  }

  it('signed out: the library shows "Sign in" in .library__import; the menu bar shows nothing, Share holding its corner', async () => {
    await mountTwoSizes({ ...OPEN })
    expect(container.querySelector('.in-menu-bar')!.textContent).toBe('')
    const signIn = button('Sign in', container.querySelector('.in-library')!)
    expect(signIn.classList.contains('library__import')).toBe(true)
  })

  it('signed in: the avatar carries .acct-avatar--library only in the library', async () => {
    await mountTwoSizes({ ...OPEN, person: { ...AMINA } })
    const menuBar = container.querySelector('.in-menu-bar .acct-avatar')!
    const library = container.querySelector('.in-library .acct-avatar')!
    expect(menuBar.classList.contains('acct-avatar--library')).toBe(false)
    expect(library.classList.contains('acct-avatar--library')).toBe(true)
  })
})

/**
 * With no connection (S-12, `working-offline-on-a-shared-item.md`: a shared project opens and
 * edits from the device): the studio opens as the person last signed in on this device, so
 * their copies open; the server is asked again when the browser says the connection is back;
 * signing out forgets them.
 */
describe('with no connection (S-12)', () => {
  /** `fetch` fails as a network failure does while `down.now` is set. */
  async function mountOn(server: FakeServer, storage: StudioStorage, down: { now: boolean }) {
    const online = fakeFetch(server)
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string, init?: RequestInit) => (down.now ? Promise.reject(new TypeError('Failed to fetch')) : online(input, init))),
    )
    root = createRoot(container)
    act(() => {
      root!.render(
        <StudioProvider storage={storage}>
          <AccountProvider>
            <Harness />
          </AccountProvider>
        </StudioProvider>,
      )
    })
    await settle()
  }

  it('opens as the person last signed in on this device, and asks the server again once the connection is back', async () => {
    const storage = createMemoryStorage()
    await storage.sharedCopies.rememberPerson({ ...AMINA })
    const down = { now: true }
    const server: FakeServer = { ...OPEN, person: { ...AMINA, name: 'Amina K.' } }
    await mountOn(server, storage, down)
    await until(() => container.querySelector('.acct-avatar') !== null, 'signed in as Amina')
    await click(container.querySelector<HTMLElement>('.acct-avatar')!)
    expect(document.querySelector('.acct-menu-name')?.textContent).toBe('Amina')

    down.now = false
    act(() => {
      window.dispatchEvent(new Event('online'))
    })
    await until(() => document.querySelector('.acct-menu-name')?.textContent === 'Amina K.', "the server's answer")
    expect(await storage.sharedCopies.lastPerson()).toEqual({ ...AMINA, name: 'Amina K.' })
  })

  /** A dead wifi: the browser says it is connected and a request never ends. */
  async function mountWithNoAnswer(server: FakeServer, storage: ReturnType<typeof createMemoryStorage>, silent: (path: string) => boolean) {
    const answered = fakeFetch(server)
    const held: { path: string; answer: () => void; fail: () => void }[] = []
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true })
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string, init?: RequestInit) => {
        const path = new URL(input).pathname
        if (!silent(path)) return answered(input, init)
        return new Promise<Response>((resolve, reject) => held.push({ path, answer: () => void answered(input, init).then(resolve), fail: () => reject(new TypeError('Failed to fetch')) }))
      }),
    )
    root = createRoot(container)
    act(() => {
      root!.render(
        <StudioProvider storage={storage}>
          <AccountProvider>
            <Harness />
          </AccountProvider>
        </StudioProvider>,
      )
    })
    await until(() => held.length > 0, 'the server asked')
    return held
  }

  it('waits only so long for a server that does not answer, and takes its answer when it comes', async () => {
    const storage = createMemoryStorage()
    await storage.sharedCopies.rememberPerson({ ...AMINA })
    const held = await mountWithNoAnswer({ ...OPEN, person: { ...AMINA, name: 'Amina K.' } }, storage, (path) => path === '/api/switch')
    expect(latestAccount!.known).toBe(false)
    await act(() => vi.advanceTimersByTimeAsync(NO_ANSWER_MS))
    await until(() => latestAccount!.known, 'who is signed in')
    expect(latestAccount!.status).toEqual({ kind: 'signed-in', person: AMINA })
    expect(latestAccount!.offline).toBe(true)

    held[0]!.answer()
    await until(() => latestAccount!.status.kind === 'signed-in' && !latestAccount!.offline, "the server's answer")
    expect(latestAccount!.status).toEqual({ kind: 'signed-in', person: { ...AMINA, name: 'Amina K.' } })
  })

  it('opens signed out after the same wait on a device nobody signed in on', async () => {
    await mountWithNoAnswer({ ...OPEN }, createMemoryStorage(), (path) => path === '/api/switch')
    await act(() => vi.advanceTimersByTimeAsync(NO_ANSWER_MS))
    await until(() => latestAccount!.known, 'who is signed in')
    expect(latestAccount!.status.kind).not.toBe('signed-in')
  })

  it('signs nobody out when the connection is lost between the two questions', async () => {
    const storage = createMemoryStorage()
    await storage.sharedCopies.rememberPerson({ ...AMINA })
    const held = await mountWithNoAnswer({ ...OPEN, person: { ...AMINA } }, storage, (path) => path === '/api/auth/get-session')
    held[0]!.fail()
    await until(() => latestAccount!.known, 'who is signed in')
    expect(latestAccount!.status).toEqual({ kind: 'signed-in', person: AMINA })
    expect(latestAccount!.offline).toBe(true)
  })

  it('shows what it always has when no one was signed in here', async () => {
    const down = { now: true }
    const server: FakeServer = { ...OPEN }
    await mountOn(server, createMemoryStorage(), down)
    // The switch was asked and had no answer; the corner shows nothing, as it does closed.
    await until(() => (server.calls ?? []).length === 0 && vi.mocked(fetch).mock.calls.length > 0, 'the switch asked')
    await settle()
    expect(container.querySelector('.acct-avatar')).toBeNull()
    expect(container.textContent).toBe('')
  })

  it('remembers who signed in, and forgets them at Sign out', async () => {
    const storage = createMemoryStorage()
    await mountOn({ ...OPEN, person: { ...AMINA } }, storage, { now: false })
    await until(() => container.querySelector('.acct-avatar') !== null, 'signed in')
    expect(await storage.sharedCopies.lastPerson()).toEqual(AMINA)
    await click(container.querySelector<HTMLElement>('.acct-avatar')!)
    await click(button('Sign out'))
    expect(await storage.sharedCopies.lastPerson()).toBeNull()
  })

  it('asks before signing out while a copy on this device holds work not yet on the server (S-12b)', async () => {
    const storage = createMemoryStorage()
    await storage.sharedCopies.update(
      AMINA.id,
      'srv-1',
      { personName: AMINA.name, snapshot: { clientId: `${AMINA.id}:1`, lastRef: 1, lastSeq: 0, role: 'editor', records: { collections: {} }, outbox: [{ ref: 1, frame: {} }], documents: [] } as never },
      true,
    )
    await mountOn({ ...OPEN, person: { ...AMINA } }, storage, { now: false })
    await until(() => container.querySelector('.acct-avatar') !== null, 'signed in')
    await click(container.querySelector<HTMLElement>('.acct-avatar')!)
    await click(button('Sign out'))
    await settle()
    // Still signed in, and still remembered: the shell shows the question (`OfflineChangesWindow`).
    expect(container.querySelector('.acct-avatar')).not.toBeNull()
    expect(await storage.sharedCopies.lastPerson()).toEqual(AMINA)
  })
})

/**
 * THE ACCOUNT ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mock 79): the same state
 * and acts as the desk's window, drawn as the phone's window sheet: grouped rows that push
 * their pages, as iOS Settings' own account screen does.
 */
describe('Account on a phone (Part 8, mock 79)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === COMPACT_QUERY,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      })),
    )
  })

  async function openAccountOnAPhone(overrides: Partial<FakeServer> = {}) {
    const server: FakeServer = { ...OPEN, person: { ...AMINA }, ...overrides }
    await mount(server)
    act(() => latestAccount!.openAccount())
    await until(() => document.querySelector('.phone-window--account .phone-item') !== null, 'the account sheet')
    await settle()
    return server
  }
  const listRows = () => [...document.querySelectorAll<HTMLElement>('.phone-window__list:not([hidden]) .phone-item')]
  const rowNamed = (name: string) =>
    listRows()
      .find((row) => row.querySelector('.phone-item__line1')?.textContent === name)
      ?.querySelector<HTMLElement>('.phone-item__main') ?? null
  const barTitle = () => document.querySelector('.phone-sheet__title')?.textContent

  it('lists Profile (the name, the address), Notifications, Export account data and a red Delete account', async () => {
    await openAccountOnAPhone()
    expect(barTitle()).toBe('Account')
    expect(listRows().map((row) => [row.querySelector('.phone-item__line1')?.textContent, row.querySelector('.phone-item__value')?.textContent ?? null])).toEqual([
      ['Full name', 'Amina'],
      ['Email address', 'amina@example.com'],
      ['Notifications', 'Comments for you'],
      ['Export account data', null],
      ['Delete account', null],
    ])
    expect([...document.querySelectorAll('.phone-window .phone-group__heading')].map((heading) => heading.textContent)).toEqual(['Profile'])
    expect(rowNamed('Export account data')?.classList.contains('phone-item__main--act')).toBe(true)
    expect(rowNamed('Delete account')?.classList.contains('phone-item__main--destructive')).toBe(true)
    await expectAxeClean(document.querySelector('.phone-sheet-layer')!)
  })

  it('Full name pushes its page, with Save in the bar; a saved name comes back to the list', async () => {
    const server = await openAccountOnAPhone()
    await click(rowNamed('Full name')!)
    expect(barTitle()).toBe('Full name')
    expect(document.querySelector('.phone-sheet__back')?.getAttribute('aria-label')).toBe('Back to Account')
    expect(field('Full name').value).toBe('Amina')
    typeInto(field('Full name'), 'Amina Y')
    await click(document.querySelector<HTMLElement>('.phone-sheet__act')!)
    expect(server.person!.name).toBe('Amina Y')
    expect(lastNotice).toBe('Your profile has been updated.')
    expect(barTitle()).toBe('Account')
    expect(rowNamed('Full name')?.querySelector('.phone-item__value')?.textContent).toBe('Amina Y')
  })

  it('Storage used is a row with its value, once the number is read (ACCT-7)', async () => {
    await openAccountOnAPhone({ storage: { usage: 12 * 1024 ** 2, limit: 1024 ** 3 } })
    await until(() => rowNamed('Storage used') !== null || listRows().some((row) => row.textContent?.includes('Storage used')), 'the storage row')
    const row = listRows().find((one) => one.querySelector('.phone-item__line1')?.textContent === 'Storage used')
    expect(row?.querySelector('.phone-item__value')?.textContent).toBe('12 MB of 1 GB')
    expect(listRows().map((one) => one.querySelector('.phone-item__line1')?.textContent)).toEqual(['Full name', 'Email address', 'Notifications', 'Storage used', 'Export account data', 'Delete account'])
  })

  it('Notifications is a checked list, saved the moment one is picked', async () => {
    const server = await openAccountOnAPhone({ notifications: 'replies' })
    await click(rowNamed('Notifications')!)
    expect(barTitle()).toBe('Notifications')
    const radios = [...document.querySelectorAll<HTMLInputElement>('.phone-window input[type="radio"]')]
    expect(radios.map((radio) => radio.closest('label')?.querySelector('.phone-item__line1')?.textContent)).toEqual(['All comments', 'Comments for you', 'None'])
    expect(radios.find((radio) => radio.checked)?.value).toBe('replies')
    await click(radios[2]!)
    expect(server.notifications).toBe('none')
    await click(document.querySelector<HTMLElement>('.phone-sheet__back')!)
    expect(rowNamed('Notifications')?.querySelector('.phone-item__value')?.textContent).toBe('None')
  })

  it('Delete account pushes its page: the desk’s words and the typed phrase, Back and no Cancel', async () => {
    await openAccountOnAPhone()
    await click(rowNamed('Delete account')!)
    expect(barTitle()).toBe('Delete account')
    const last = [...document.querySelectorAll<HTMLButtonElement>('.phone-window .acct-delete')]
    expect(last.map((button) => button.textContent)).toEqual(['Delete account'])
    expect(last[0]?.disabled).toBe(true)
    expect(findButton('Cancel', document.querySelector('.phone-window')!)).toBeUndefined()
    typeInto(field('Confirmation'), 'Delete account')
    await settle()
    expect(document.querySelector<HTMLButtonElement>('.phone-window .acct-delete')?.disabled).toBe(false)
    await click(document.querySelector<HTMLElement>('.phone-sheet__back')!)
    expect(barTitle()).toBe('Account')
  })
})
