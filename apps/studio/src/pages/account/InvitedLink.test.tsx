/**
 * The invitation's path on the studio's side (S-18; `docs/studio/reference/patterns/journeys/
 * invited-by-email.md`). Since PH-0 the Open lands on the project's link naming the invited
 * address, `&invited=`, carrying its link, `&token=`, and the studio spends it with a request of
 * its own before it reads the session; it then opens the project with no screen at all. When the
 * link could not sign in (used already, out of date, forwarded), the studio sends that address a
 * code and opens the code step for it, never the address field:
 * one screen between the Open and the project, and no name asked after it. Someone signed in as
 * another person meets "You need access", with no code sent. And the two readers of the address,
 * `?invited=` and `?share=`, read what they should and nothing else.
 *
 * A real `AccountProvider` and the real `useProjectLink`, `SignInWindow` and `NoAccessWindow`;
 * only `fetch` is faked, S-4's way (`AccountFlow.test.tsx`).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WAIT_MS } from '@/testWaits'
import { AccountProvider, useAccountContext } from '@/features/account/react/AccountContext'
import { readShareReturn, shareReturnAddress } from '@/features/account/react/useAccountState'
import { readInvitedAddress, useProjectLink } from '@/features/sharing/react/useProjectLink'
import { NoAccessWindow } from '@/pages/share/NoAccessWindow'
import { SignInWindow } from './SignInWindow'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

interface Person {
  id: string
  name: string
  email: string
}

interface Server {
  person: Person | null
  /** `send-verification-otp` answers a 500 while set. */
  failSend?: boolean
  /** `GET /api/projects/p9` for someone signed in: 200 unless this says 403. */
  linkStatus?: 200 | 403
  /** PH-0: the invitation's link was spent already (`POST /api/invitation/open` refuses it). */
  spent?: boolean
  calls: { method: string; path: string; body: Record<string, unknown> }[]
}

const INVITED = 'newbie@example.com'
const CODE = '424242'
/** The token in an invitation's link, as Better Auth mints it: 32 letters. */
const TOKEN = 'AbCdEfGhIjKlMnOpQrStUvWxYzAbCdEf'
const SIGN_IN = 'Sign in to Katib Studio'

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function fakeFetch(server: Server) {
  return vi.fn((input: string, init: RequestInit = {}): Promise<Response> => {
    const url = new URL(input)
    const method = init.method ?? 'GET'
    const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : {}
    server.calls.push({ method, path: url.pathname, body })
    if (url.pathname === '/api/switch') return Promise.resolve(json({ signIn: 'open', google: false }))
    if (url.pathname === '/api/auth/get-session') return Promise.resolve(json(server.person ? { user: server.person } : null))
    if (url.pathname === '/api/auth/email-otp/send-verification-otp') return Promise.resolve(server.failSend ? json({}, 500) : json({ success: true }))
    if (url.pathname === '/api/auth/sign-in/email-otp') {
      if (body.otp !== CODE) return Promise.resolve(json({ code: 'INVALID_OTP' }, 400))
      // A new account, made by the code: Better Auth gives it no name.
      server.person = { id: 'n1', name: '', email: String(body.email) }
      return Promise.resolve(json({ user: server.person }))
    }
    if (url.pathname === '/api/invitation/open') {
      // The link signs the invited address in, once: an account with no name, as Better Auth makes one.
      if (body.token !== TOKEN || server.spent) return Promise.resolve(json({ error: 'invalid-token' }, 400))
      server.spent = true
      server.person = { id: 'n1', name: '', email: INVITED }
      return Promise.resolve(json({ signedIn: true }))
    }
    if (url.pathname === '/api/projects/p9') {
      if (!server.person) return Promise.resolve(json({ error: 'signed-out' }, 401))
      if (server.linkStatus === 403) return Promise.resolve(json({ error: 'no-access' }, 403))
      return Promise.resolve(json({ id: 'p9', name: 'Episode 12', role: 'editor' }))
    }
    return Promise.resolve(json({}, 404))
  })
}

let container: HTMLDivElement
let root: Root | null = null
let observer: MutationObserver | null = null
/** Each screen shown, in order: a window's step heading, or its name when it has none. */
let screens: string[] = []
let entered: string[] = []

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  screens = []
  entered = []
  observer = new MutationObserver(() => {
    const win = document.querySelector<HTMLElement>('[role="dialog"]')
    const screen = win ? (win.querySelector('h3')?.textContent ?? win.getAttribute('aria-label') ?? '') : null
    if (screen !== null && screens[screens.length - 1] !== screen) screens.push(screen)
  })
  observer.observe(document.body, { childList: true, subtree: true, characterData: true })
})

afterEach(() => {
  observer?.disconnect()
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

function Harness({ search }: { search: string }) {
  const account = useAccountContext()
  const link = useProjectLink(account, search, (projectId) => entered.push(projectId))
  return (
    <>
      <SignInWindow open={account.signInOpen} onClose={account.closeSignIn} />
      <NoAccessWindow open={link.noAccessProjectId !== null} onClose={link.closeNoAccess} projectId={link.noAccessProjectId} />
    </>
  )
}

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

async function mount(server: Server, search: string) {
  vi.stubGlobal('fetch', fakeFetch(server))
  root = createRoot(container)
  act(() => {
    root!.render(
      <AccountProvider search={search}>
        <Harness search={search} />
      </AccountProvider>,
    )
  })
  await until(() => server.calls.some((call) => call.path === '/api/auth/get-session'), 'the session asked')
}

function dialog(name: string): HTMLElement | null {
  return [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].find((el) => el.getAttribute('aria-label') === name) ?? null
}

function field(label: string): HTMLInputElement | null {
  const found = [...document.querySelectorAll('label')].find((el) => el.textContent?.trim() === label)
  const input = found ? document.getElementById(found.htmlFor) : null
  return input instanceof HTMLInputElement ? input : null
}

function button(text: string): HTMLButtonElement {
  const found = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)
  if (!found) throw new Error(`no button "${text}"`)
  return found
}

function typeInto(input: HTMLInputElement, value: string) {
  Object.defineProperty(input, 'value', { value, configurable: true, writable: true })
  void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
}

function codesSentTo(server: Server): unknown[] {
  return server.calls.filter((call) => call.path === '/api/auth/email-otp/send-verification-otp').map((call) => call.body.email)
}

/** Where a used or out-of-date Open lands (`invitedProjectLink`, `apps/share/src/sharingRoutes.ts`). */
const FALLEN_BACK = `?project=p9&invited=${encodeURIComponent(INVITED)}&error=INVALID_TOKEN`

describe('an invitation\'s Open that signed in (S-18)', () => {
  it('opens the project with no screen at all: 3 steps, 1 email, nothing typed', async () => {
    const server: Server = { person: { id: 'n1', name: '', email: INVITED }, calls: [] }
    await mount(server, '?project=p9')
    await until(() => entered.length > 0, 'the project entered')
    expect(entered).toEqual(['p9'])
    expect(screens).toEqual([])
    expect(codesSentTo(server)).toEqual([])
  })
})

/** Where every Open lands since PH-0 (`invitationLanding`, `apps/share/src/accountRoutes.ts`): the
 *  project's link naming the invited address, carrying the link, spent by nobody yet. */
const LANDED = `?project=p9&invited=${encodeURIComponent(INVITED)}&token=${TOKEN}`

function spends(server: Server): unknown[] {
  return server.calls.filter((call) => call.path === '/api/invitation/open').map((call) => call.body)
}

describe('an invitation\'s Open that lands carrying its link (PH-0)', () => {
  it('spends it with one request of its own before it reads the session, and opens the project with no screen', async () => {
    const server: Server = { person: null, calls: [] }
    await mount(server, LANDED)
    await until(() => entered.length > 0, 'the project entered')
    expect(entered).toEqual(['p9'])
    expect(screens).toEqual([])
    expect(spends(server)).toEqual([{ token: TOKEN }])
    expect(codesSentTo(server)).toEqual([])
    const paths = server.calls.map((call) => call.path)
    expect(paths.indexOf('/api/invitation/open')).toBeLessThan(paths.indexOf('/api/auth/get-session'))
  })

  it('a link spent already: the request is refused, and the code goes to the invited address', async () => {
    const server: Server = { person: null, spent: true, calls: [] }
    await mount(server, LANDED)
    await until(() => dialog(SIGN_IN) !== null, 'the sign-in window')
    expect(spends(server)).toEqual([{ token: TOKEN }])
    expect(codesSentTo(server)).toEqual([INVITED])
    expect(dialog(SIGN_IN)!.querySelector('h3')?.textContent).toBe('Check your email')
  })

  it('signed in here as someone else, the link signs the invited address in instead', async () => {
    const server: Server = { person: { id: 'o1', name: 'Omar', email: 'omar@example.com' }, calls: [] }
    await mount(server, LANDED)
    await until(() => entered.length > 0, 'the project entered')
    expect(entered).toEqual(['p9'])
    expect(dialog('You need access')).toBeNull()
    expect(codesSentTo(server)).toEqual([])
  })

  it('a token of no shape is not sent anywhere', async () => {
    const server: Server = { person: null, calls: [] }
    await mount(server, `?project=p9&invited=${encodeURIComponent(INVITED)}&token=${encodeURIComponent('<b>')}`)
    await until(() => dialog(SIGN_IN) !== null, 'the sign-in window')
    expect(spends(server)).toEqual([])
  })

  it('a token on an address naming no project is not an invitation\'s, and is not sent anywhere', async () => {
    const server: Server = { person: null, calls: [] }
    await mount(server, `?token=${TOKEN}`)
    expect(spends(server)).toEqual([])
  })
})

describe('an invitation\'s Open that could not sign in (S-18)', () => {
  it('sends the invited address a code and opens the code step for it, never the address field', async () => {
    const server: Server = { person: null, calls: [] }
    await mount(server, FALLEN_BACK)
    await until(() => dialog(SIGN_IN) !== null, 'the sign-in window')
    expect(codesSentTo(server)).toEqual([INVITED])
    const win = dialog(SIGN_IN)!
    expect(win.querySelector('h3')?.textContent).toBe('Check your email')
    expect(win.textContent?.replace(/\s+/g, ' ')).toContain(`We’ve sent an email with your code to ${INVITED}`)
    expect(field('Email address')).toBeNull()
    // The caret is in the code field, not on "Edit email address", the step's first control.
    expect(document.activeElement).toBe(field('Enter the code'))
  })

  it('opens the project once the code is right: one screen between Open and the project, and no name asked', async () => {
    const server: Server = { person: null, calls: [] }
    await mount(server, FALLEN_BACK)
    await until(() => field('Enter the code') !== null, 'the code step')
    typeInto(field('Enter the code')!, CODE)
    act(() => {
      field('Enter the code')!.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    await until(() => entered.length > 0, 'the project entered')
    expect(entered).toEqual(['p9'])
    expect(dialog(SIGN_IN)).toBeNull()
    expect(field('Full name')).toBeNull()
    // The journey's counts: after the Open, one screen (the code step), then the project.
    expect(screens).toEqual(['Check your email'])
    expect(server.calls.find((call) => call.path === '/api/auth/sign-in/email-otp')!.body).toEqual({ email: INVITED, otp: CODE })
  })

  it('"Edit email address" goes to the address field, the invited address in it', async () => {
    const server: Server = { person: null, calls: [] }
    await mount(server, FALLEN_BACK)
    await until(() => field('Enter the code') !== null, 'the code step')
    act(() => button('Edit email address').click())
    await flush()
    expect(field('Email address')!.value).toBe(INVITED)
  })

  it('when the code cannot be sent, shows the address in its field with the service\'s two lines', async () => {
    const server: Server = { person: null, failSend: true, calls: [] }
    await mount(server, FALLEN_BACK)
    await until(() => dialog(SIGN_IN) !== null, 'the sign-in window')
    expect(field('Enter the code')).toBeNull()
    expect(field('Email address')!.value).toBe(INVITED)
    const alert = document.querySelector('[role="alert"]')!
    expect([...alert.querySelectorAll('p')].map((p) => p.textContent)).toEqual(['Sorry, there is a problem with the service', 'Try again later.'])
    expect(field('Email address')!.getAttribute('aria-describedby')).toBe(alert.id)
  })

  it('someone signed in as another person meets "You need access", and no code is sent', async () => {
    const server: Server = { person: { id: 'o1', name: 'Omar', email: 'omar@example.com' }, linkStatus: 403, calls: [] }
    await mount(server, FALLEN_BACK)
    await until(() => dialog('You need access') !== null, 'You need access')
    expect(codesSentTo(server)).toEqual([])
    expect(dialog(SIGN_IN)).toBeNull()
  })

  it('a project\'s link naming no address keeps the sign-in at its address field', async () => {
    const server: Server = { person: null, calls: [] }
    await mount(server, '?project=p9')
    await until(() => dialog(SIGN_IN) !== null, 'the sign-in window')
    expect(field('Email address')).not.toBeNull()
    expect(codesSentTo(server)).toEqual([])
  })
})

describe('the address\'s two readers', () => {
  it('reads the invited address only when it is one', () => {
    expect(readInvitedAddress(FALLEN_BACK)).toBe(INVITED)
    expect(readInvitedAddress('?project=p9&invited=not-an-address')).toBeNull()
    expect(readInvitedAddress('?project=p9')).toBeNull()
  })

  it('carries a Share through Google\'s return address, and reads it back once', () => {
    const back = shareReturnAddress('https://app.katibstudio.com/?preview=shared', 'd1')
    expect(back).toBe('https://app.katibstudio.com/?preview=shared&share=d1')
    expect(readShareReturn(new URL(back).search)).toBe('d1')
    expect(readShareReturn('?preview=shared')).toBeNull()
  })
})
