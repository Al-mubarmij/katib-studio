/**
 * Accounts (S-2) end to end: requests go through `handleAccountRequest` into Better Auth
 * as `auth.ts` configures it, over a D1-shaped SQLite database with every real migration
 * applied (`testSupport/sqliteD1.ts`), so Better Auth takes its own D1 path and checks
 * its schema against `0002_accounts.sql` on first use. A fresh Better Auth is built for
 * every request, as the Worker builds one. Skips itself where `node:sqlite` is missing.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { getMigrations } from 'better-auth/db/migration'
import { handleAccountRequest, PROJECT_EXPORT_URL, type AccountRouteDeps } from './accountRoutes'
import { buildAuth, cookieDomainFor, type GoogleCredentials } from './auth'
import { RecordingEmailSender } from './email'
import { D1ProjectStore } from './projectsStore'
import { readSignInSwitch } from './signInSwitch'
import { loggedText } from './testSupport/loggedText'
import { count, insertAccessRequest, insertInvitation, insertMember, insertProject, insertUser } from './testSupport/projectFixtures'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()

const STUDIO = 'https://app.katibstudio.com'
const SERVER = 'https://share.katibstudio.com'
const ALLOWED = [STUDIO, 'http://localhost:5175']
/** A test value only; the real one is a Worker secret set at deploy. */
const TEST_SECRET = 'test-only-secret-7f3a9c1e5b8d2f4a6c0e9b7d5f3a1c8e'
const LISTED = 'writer@example.com'
const SESSION_COOKIE = '__Secure-better-auth.session_token'

interface Setup {
  signIn?: string
  allow?: string
  google?: GoogleCredentials | null
  baseURL?: string
  /** ACCT-1: each project's object, answering the export's read by the project's id. */
  rooms?: AccountRouteDeps['rooms']
}

/** Objects that answer the export's read with a project's content, or fail for one id. */
function exportRooms(contents: Record<string, unknown>, failing: string | null = null): NonNullable<AccountRouteDeps['rooms']> & { asked: { name: string; url: string }[] } {
  const asked: { name: string; url: string }[] = []
  return {
    asked,
    idFromName: (name) => ({ name }),
    get: (id) => ({
      async fetch(request: Request) {
        const name = (id as { name: string }).name
        asked.push({ name, url: request.url })
        if (name === failing) return new Response('broken', { status: 500 })
        return new Response(JSON.stringify(contents[name] ?? null), { status: 200 })
      },
    }),
  }
}

interface CallOptions {
  body?: unknown
  method?: string
  ip?: string
  cookie?: string
  origin?: string | null
}

interface CallResult {
  status: number
  headers: Headers
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  json: any
}

function build(setup: Setup = {}) {
  const sqlite = migratedSqlite(DatabaseSync!)
  const db = d1OverSqlite(sqlite)
  const sender = new RecordingEmailSender()
  const signInSwitch = readSignInSwitch({ SIGN_IN: setup.signIn, SIGN_IN_ALLOW: setup.allow ?? LISTED })
  const makeAuth = () =>
    buildAuth({
      database: db,
      secret: TEST_SECRET,
      baseURL: setup.baseURL ?? SERVER,
      trustedOrigins: ALLOWED,
      signInSwitch,
      emailSender: sender,
      emailFrom: 'no-reply@katibstudio.com',
      google: setup.google ?? null,
      projects: new D1ProjectStore(db),
    })
  let builds = 0
  const deps: AccountRouteDeps = {
    allowedOrigins: ALLOWED,
    signInSwitch,
    buildAuth: () => {
      builds += 1
      return makeAuth()
    },
    googleOffered: setup.google != null,
    projects: new D1ProjectStore(db),
    rooms: setup.rooms,
  }

  async function call(path: string, options: CallOptions = {}): Promise<CallResult> {
    const url = new URL(`${setup.baseURL ?? SERVER}${path}`)
    const headers = new Headers({ 'CF-Connecting-IP': options.ip ?? '203.0.113.1' })
    const origin = options.origin === undefined ? STUDIO : options.origin
    if (origin) headers.set('Origin', origin)
    if (options.cookie) headers.set('Cookie', options.cookie)
    if (options.body !== undefined) headers.set('Content-Type', 'application/json')
    const request = new Request(url, {
      method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
    const response = await handleAccountRequest(request, url, deps)
    if (!response) throw new Error(`not an account route: ${path}`)
    const text = await response.text()
    return { status: response.status, headers: response.headers, json: text ? JSON.parse(text) : null }
  }

  function sendCode(email: string, options: CallOptions & { lang?: string } = {}) {
    const query = options.lang ? `?lang=${options.lang}` : ''
    return call(`/api/auth/email-otp/send-verification-otp${query}`, { ...options, body: { email, type: 'sign-in' } })
  }

  function lastCodeFor(email: string): string {
    const message = [...sender.sent].reverse().find((sent) => sent.to === email)
    const code = message ? /\b(\d{6})\b/.exec(message.text)?.[1] : undefined
    if (!code) throw new Error(`no code was emailed to ${email}`)
    return code
  }

  function typeCode(email: string, otp: string, options: CallOptions = {}) {
    return call('/api/auth/sign-in/email-otp', { ...options, body: { email, otp } })
  }

  async function signIn(email: string, ip = '203.0.113.50'): Promise<{ cookie: string; userId: string }> {
    await sendCode(email, { ip })
    const result = await typeCode(email, lastCodeFor(email), { ip })
    if (result.status !== 200) throw new Error(`sign-in failed: ${result.status} ${JSON.stringify(result.json)}`)
    return { cookie: sessionCookie(result.headers), userId: result.json.user.id }
  }

  return { sqlite, db, sender, deps, call, sendCode, lastCodeFor, typeCode, signIn, makeAuth, builds: () => builds }
}

function sessionCookie(headers: Headers): string {
  const setCookie = headers.getSetCookie().find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`))
  if (!setCookie) throw new Error('no session cookie was set')
  return setCookie.split(';')[0]!
}

afterEach(() => {
  vi.useRealTimers()
})

describe.skipIf(!DatabaseSync)('sign-in by an emailed code', () => {
  it('sends a listed address a six-digit code, signs it in with that code and sets a session', async () => {
    const { sqlite, sender, sendCode, lastCodeFor, typeCode, call } = build()

    const sent = await sendCode(LISTED)
    expect(sent.status).toBe(200)
    expect(sent.json).toEqual({ success: true })
    expect(sender.sent).toHaveLength(1)
    expect(sender.sent[0]!.to).toBe(LISTED)
    const code = lastCodeFor(LISTED)
    expect(code).toMatch(/^\d{6}$/)
    // Only the code's digest is kept.
    const stored = sqlite.prepare(`SELECT value FROM verification WHERE identifier = ?`).get(`sign-in-otp-${LISTED}`) as { value: string }
    expect(stored.value).not.toContain(code)

    const signedIn = await typeCode(LISTED, code)
    expect(signedIn.status).toBe(200)
    expect(signedIn.json.user.email).toBe(LISTED)
    const cookie = sessionCookie(signedIn.headers)

    const session = await call('/api/auth/get-session', { cookie })
    expect(session.status).toBe(200)
    expect(session.json.user.email).toBe(LISTED)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user"`)).toBe(1)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM session`)).toBe(1)
    // The code is used up.
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM verification WHERE identifier = ?`, `sign-in-otp-${LISTED}`)).toBe(0)
  })

  it('sets the session cookie for katibstudio.com, Secure, HttpOnly, SameSite=Lax, for seven days', async () => {
    const { sendCode, lastCodeFor, typeCode } = build()
    await sendCode(LISTED)
    const signedIn = await typeCode(LISTED, lastCodeFor(LISTED))
    const setCookie = signedIn.headers.getSetCookie().find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`))!
    const attributes = setCookie.split(';').slice(1).map((part) => part.trim())
    expect(attributes).toEqual(expect.arrayContaining(['Domain=katibstudio.com', 'Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax', 'Max-Age=604800']))
  })

  it('emails the code in the language the studio asks for, English when it asks for none', async () => {
    const { sender, sendCode } = build({ allow: `${LISTED},second@example.com` })
    await sendCode(LISTED, { lang: 'ar' })
    await sendCode('second@example.com')
    expect(sender.sent[0]!.html).toContain('<html lang="ar" dir="rtl">')
    expect(sender.sent[0]!.subject).toContain('استديو الكاتب')
    expect(sender.sent[1]!.html).toContain('<html lang="en" dir="ltr">')
  })

  it('refuses a wrong code, and sets no cookie', async () => {
    const { sendCode, lastCodeFor, typeCode } = build()
    await sendCode(LISTED)
    const wrong = lastCodeFor(LISTED) === '000000' ? '111111' : '000000'
    const result = await typeCode(LISTED, wrong)
    expect(result.status).toBe(400)
    expect(result.json).toEqual({ code: 'INVALID_OTP', message: 'Invalid OTP' })
    expect(result.headers.getSetCookie()).toEqual([])
  })

  it('refuses the right code once its five minutes are up', async () => {
    const { sendCode, lastCodeFor, typeCode, sqlite } = build()
    vi.useFakeTimers({ toFake: ['Date'] })
    await sendCode(LISTED)
    const code = lastCodeFor(LISTED)
    vi.setSystemTime(Date.now() + 5 * 60_000 + 1_000)
    const result = await typeCode(LISTED, code)
    expect(result.status).toBe(400)
    expect(result.json).toEqual({ code: 'OTP_EXPIRED', message: 'OTP expired' })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM session`)).toBe(0)
  })

  it('locks a code after three wrong tries', async () => {
    const { sendCode, lastCodeFor, typeCode } = build()
    await sendCode(LISTED)
    const right = lastCodeFor(LISTED)
    const wrong = right === '000000' ? '111111' : '000000'
    for (let i = 0; i < 3; i += 1) expect((await typeCode(LISTED, wrong, { ip: `198.51.100.${i}` })).status).toBe(400)
    const fourth = await typeCode(LISTED, right, { ip: '198.51.100.9' })
    expect(fourth.status).toBe(403)
    expect(fourth.json.code).toBe('TOO_MANY_ATTEMPTS')
  })

  // G-3 (ADR 0240 §2): a code email that does not go is one line in Workers Logs before the
  // failure goes on to Better Auth, with the error's code and never the address or the code.
  it('logs a code email that does not go, without the address or the code', async () => {
    const { sender, sendCode } = build()
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const send = vi.spyOn(sender, 'send').mockRejectedValue(Object.assign(new Error(`could not send to ${LISTED}`), { code: 'E_SENDER_NOT_VERIFIED' }))
    try {
      await sendCode(LISTED)
      await vi.waitFor(() => expect(log).toHaveBeenCalledWith({ failure: 'sign-in-code-email', projectId: null, name: 'Error', code: 'E_SENDER_NOT_VERIFIED' }))
      // Better Auth's own line for the same failure, through `logBetterAuth`.
      expect(log).toHaveBeenCalledWith({ betterAuth: 'Failed to run background task:', errors: [{ name: 'Error', code: 'E_SENDER_NOT_VERIFIED' }] })
      const code = String(send.mock.calls[0]![0].text.match(/\b(\d{6})\b/)![1])
      const logged = loggedText(log.mock.calls)
      expect(logged).not.toContain('@')
      expect(logged).not.toContain(code)
    } finally {
      send.mockRestore()
      log.mockRestore()
    }
  })
})

describe.skipIf(!DatabaseSync)('the switch', () => {
  /** Four tries with a wrong code, each from its own address so the rate limit stays out of it. */
  async function fourWrongTries(typeCode: ReturnType<typeof build>['typeCode'], email: string, prefix: string) {
    const answers: Array<{ status: number; json: unknown }> = []
    for (let i = 0; i < 4; i += 1) {
      const result = await typeCode(email, '000000', { ip: `${prefix}.${i}` })
      answers.push({ status: result.status, json: result.json })
    }
    return answers
  }

  it('answers an address off the list exactly as it answers a wrong code, and emails it nothing', async () => {
    const { sender, sendCode, typeCode, sqlite, lastCodeFor } = build()
    const listedSend = await sendCode(LISTED, { ip: '192.0.2.1' })
    const offListSend = await sendCode('stranger@example.com', { ip: '192.0.2.2' })
    expect(offListSend.status).toBe(listedSend.status)
    expect(offListSend.json).toEqual(listedSend.json)
    expect(sender.sent.map((email) => email.to)).toEqual([LISTED])

    // Make sure the listed address's wrong tries really are wrong.
    expect(lastCodeFor(LISTED)).not.toBe('000000')
    const listedTries = await fourWrongTries(typeCode, LISTED, '192.0.2')
    const offListTries = await fourWrongTries(typeCode, 'stranger@example.com', '198.51.100')
    expect(offListTries).toEqual(listedTries)
    expect(listedTries.map((answer) => answer.status)).toEqual([400, 400, 400, 403])
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE email = 'stranger@example.com'`)).toBe(0)
  })

  it('refuses an address off the list even with the right code, with the wrong-code answer', async () => {
    const { makeAuth, typeCode, sqlite } = build()
    const code = await makeAuth().api.createVerificationOTP({ body: { email: 'stranger@example.com', type: 'sign-in' } })
    const result = await typeCode('stranger@example.com', code)
    expect(result.status).toBe(400)
    expect(result.json).toEqual({ code: 'INVALID_OTP', message: 'Invalid OTP' })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user"`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM session`)).toBe(0)
  })

  it('refuses an address off the list for every sign-in method, Google included', async () => {
    const { makeAuth } = build()
    const validate = makeAuth().options.user.validateUserInfo
    const source = { method: 'oauth', action: 'create-user', oauth: { providerId: 'google' } } as const
    expect(await validate({ user: { email: 'stranger@example.com' }, source })).toEqual({ error: 'sign_in_not_open' })
    expect(await validate({ user: { email: LISTED }, source })).toBeUndefined()
  })

  it('lets anyone in once it is open', async () => {
    const { sender, sendCode, lastCodeFor, typeCode } = build({ signIn: 'open', allow: '' })
    await sendCode('anyone@example.com')
    expect(sender.sent.map((email) => email.to)).toEqual(['anyone@example.com'])
    const result = await typeCode('anyone@example.com', lastCodeFor('anyone@example.com'))
    expect(result.status).toBe(200)
    expect(result.json.user.email).toBe('anyone@example.com')
  })

  it('tells the studio which way it is set, and never the list', async () => {
    expect((await build().call('/api/switch')).json).toEqual({ signIn: 'allow-list', google: false })
    expect((await build({ signIn: 'open' }).call('/api/switch')).json).toEqual({ signIn: 'open', google: false })
  })

  it('also says whether Google is offered', async () => {
    expect((await build().call('/api/switch')).json.google).toBe(false)
    const google = { clientId: 'test-client-id', clientSecret: 'test-client-secret' }
    expect((await build({ google }).call('/api/switch')).json.google).toBe(true)
  })
})

describe.skipIf(!DatabaseSync)('rate limits', () => {
  it('stop a burst of code requests from one address, counted in the database', async () => {
    const { sendCode, sqlite } = build()
    for (let i = 0; i < 3; i += 1) expect((await sendCode(LISTED, { ip: '203.0.113.9' })).status).toBe(200)
    const fourth = await sendCode(LISTED, { ip: '203.0.113.9' })
    expect(fourth.status).toBe(429)
    expect(fourth.headers.get('X-Retry-After')).toMatch(/^\d+$/)

    const rows = sqlite.prepare(`SELECT key, count FROM "rateLimit"`).all() as Array<{ key: string; count: number }>
    expect(rows).toEqual([{ key: '203.0.113.9|/email-otp/send-verification-otp', count: 3 }])

    // Keyed on the client's own address (CF-Connecting-IP): another address is not held up.
    expect((await sendCode(LISTED, { ip: '203.0.113.10' })).status).toBe(200)
  })

  it('stop a burst of sign-in tries from one address', async () => {
    const { sendCode, typeCode } = build()
    await sendCode(LISTED)
    for (let i = 0; i < 3; i += 1) expect((await typeCode(LISTED, '000000', { ip: '203.0.113.20' })).status).not.toBe(429)
    expect((await typeCode(LISTED, '000000', { ip: '203.0.113.20' })).status).toBe(429)
  })
})

describe.skipIf(!DatabaseSync)('CORS', () => {
  it('answers the studio\'s preflight with its own origin and credentials, never a wildcard', async () => {
    const { call } = build()
    for (const path of ['/api/auth/sign-in/email-otp', '/api/switch']) {
      const result = await call(path, { method: 'OPTIONS' })
      expect(result.status).toBe(204)
      expect(result.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
      expect(result.headers.get('Access-Control-Allow-Credentials')).toBe('true')
      expect(result.headers.get('Access-Control-Allow-Methods')).toContain('POST')
      expect(result.headers.get('Vary')).toBe('Origin')
    }
  })

  it('puts the same headers on the real answers, and allows the local studio for development', async () => {
    const { sendCode, call } = build()
    const sent = await sendCode(LISTED)
    expect(sent.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
    expect(sent.headers.get('Access-Control-Allow-Credentials')).toBe('true')
    const local = await call('/api/switch', { origin: 'http://localhost:5175' })
    expect(local.status).toBe(200)
    expect(local.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:5175')
  })

  it('refuses any other origin before Better Auth is even built', async () => {
    const { call, builds } = build()
    for (const method of ['OPTIONS', 'POST', 'GET']) {
      const result = await call('/api/auth/sign-in/email-otp', { method, origin: 'https://evil.example', body: method === 'POST' ? {} : undefined })
      expect(result.status).toBe(403)
      expect(result.headers.get('Access-Control-Allow-Origin')).toBeNull()
    }
    expect((await call('/api/switch', { origin: 'https://evil.example' })).status).toBe(403)
    expect(builds()).toBe(0)
  })

  it('lets a request with no Origin through to Better Auth, with no CORS headers', async () => {
    const { call, builds } = build()
    const result = await call('/api/auth/get-session', { origin: null })
    expect(result.status).toBe(200)
    expect(result.headers.get('Access-Control-Allow-Origin')).toBeNull()
    expect(builds()).toBe(1)
  })

  it('answers 503 when Better Auth cannot be built (no secret), and /api/switch still answers', async () => {
    const { deps } = build()
    const noAuth: AccountRouteDeps = { ...deps, buildAuth: () => null }
    const url = new URL(`${SERVER}/api/auth/get-session`)
    const response = await handleAccountRequest(new Request(url, { headers: { Origin: STUDIO } }), url, noAuth)
    expect(response?.status).toBe(503)
    expect(await response?.json()).toEqual({ error: 'sign-in-not-configured' })
    const switchUrl = new URL(`${SERVER}/api/switch`)
    expect((await handleAccountRequest(new Request(switchUrl), switchUrl, noAuth))?.status).toBe(200)
  })

  it('leaves every other path to the rest of the Worker', async () => {
    const { deps } = build()
    for (const path of ['/api/pages', '/api/authors', '/api/switchboard', '/p/x', '/live/x']) {
      const url = new URL(`${SERVER}${path}`)
      expect(await handleAccountRequest(new Request(url), url, deps)).toBeNull()
    }
  })
})

describe.skipIf(!DatabaseSync)('Google', () => {
  it('is not offered without its client id and secret', async () => {
    const { call } = build()
    const result = await call('/api/auth/sign-in/social', { body: { provider: 'google', callbackURL: `${STUDIO}/` } })
    expect(result.status).toBe(404)
    expect(result.json.code).toBe('PROVIDER_NOT_FOUND')
  })

  it('with both, sends the person to Google asking for name and email only, back to this server', async () => {
    const { call } = build({ google: { clientId: 'test-client-id', clientSecret: 'test-client-secret' } })
    const result = await call('/api/auth/sign-in/social', { body: { provider: 'google', callbackURL: `${STUDIO}/` } })
    expect(result.status).toBe(200)
    const url = new URL(result.json.url)
    expect(`${url.origin}${url.pathname}`).toBe('https://accounts.google.com/o/oauth2/v2/auth')
    expect(url.searchParams.get('scope')!.split(' ').sort()).toEqual(['email', 'openid', 'profile'])
    expect(url.searchParams.get('redirect_uri')).toBe(`${SERVER}/api/auth/callback/google`)
    expect(url.searchParams.get('client_id')).toBe('test-client-id')
  })
})

describe('the cookie domain', () => {
  it('is katibstudio.com under that domain, and host-only anywhere else', () => {
    expect(cookieDomainFor('https://share.katibstudio.com')).toBe('katibstudio.com')
    expect(cookieDomainFor('https://katibstudio.com')).toBe('katibstudio.com')
    expect(cookieDomainFor('http://localhost:8787')).toBeUndefined()
    expect(cookieDomainFor('https://notkatibstudio.com')).toBeUndefined()
  })
})

describe.skipIf(!DatabaseSync)('the cookie in local development', () => {
  it('carries no Domain when the server runs on localhost', async () => {
    const { sendCode, lastCodeFor, typeCode } = build({ baseURL: 'http://localhost:8787' })
    await sendCode(LISTED, { origin: 'http://localhost:5175' })
    const signedIn = await typeCode(LISTED, lastCodeFor(LISTED), { origin: 'http://localhost:5175' })
    expect(signedIn.status).toBe(200)
    const setCookie = signedIn.headers.getSetCookie().find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`))!
    expect(setCookie).not.toMatch(/Domain=/i)
  })
})

describe.skipIf(!DatabaseSync)('changing the email address (ADR 0237 C-2)', () => {
  const NEW = 'new@example.com'

  it('sends a code to the new address, and that code changes the address the person signs in with', async () => {
    const { signIn, call, sender, lastCodeFor, sqlite } = build({ allow: `${LISTED},${NEW}` })
    const person = await signIn(LISTED)
    const sentBefore = sender.sent.length

    const requested = await call('/api/auth/email-otp/request-email-change?lang=en', { body: { newEmail: NEW }, cookie: person.cookie })
    expect(requested.status).toBe(200)
    expect(requested.json).toEqual({ success: true })
    expect(sender.sent.slice(sentBefore).map((sent) => sent.to)).toEqual([NEW])

    const changed = await call('/api/auth/email-otp/change-email', { body: { newEmail: NEW, otp: lastCodeFor(NEW) }, cookie: person.cookie })
    expect(changed.status).toBe(200)
    expect(changed.json).toEqual({ success: true })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE id = ? AND email = ?`, person.userId, NEW)).toBe(1)
    const session = await call('/api/auth/get-session', { cookie: sessionCookie(changed.headers) })
    expect(session.json.user.email).toBe(NEW)
  })

  it('refuses the address the person already has, and a wrong code, with Better Auth\'s own answers', async () => {
    const { signIn, call, lastCodeFor } = build({ allow: `${LISTED},${NEW}` })
    const person = await signIn(LISTED)

    const same = await call('/api/auth/email-otp/request-email-change', { body: { newEmail: LISTED }, cookie: person.cookie })
    expect(same.status).toBe(400)
    expect(same.json.message).toBe('Email is the same')

    const notAnAddress = await call('/api/auth/email-otp/request-email-change', { body: { newEmail: 'not an address' }, cookie: person.cookie })
    expect(notAnAddress.status).toBe(400)
    expect(notAnAddress.json.code).toBe('INVALID_EMAIL')

    await call('/api/auth/email-otp/request-email-change', { body: { newEmail: NEW }, cookie: person.cookie })
    const wrong = lastCodeFor(NEW) === '000000' ? '111111' : '000000'
    const refused = await call('/api/auth/email-otp/change-email', { body: { newEmail: NEW, otp: wrong }, cookie: person.cookie })
    expect(refused.status).toBe(400)
    expect(refused.json.code).toBe('INVALID_OTP')
  })

  it('emails nothing to an address off the list, and refuses the change to it even with the right code', async () => {
    const { signIn, call, sender, sqlite } = build({ allow: LISTED })
    const person = await signIn(LISTED)
    const sentBefore = sender.sent.length
    const requested = await call('/api/auth/email-otp/request-email-change', { body: { newEmail: NEW }, cookie: person.cookie })
    expect(requested.status).toBe(200)
    expect(sender.sent.length).toBe(sentBefore)
    // The stored code is never known to anyone; any code typed is replaced with one that
    // cannot match, the sign-in's own answer for an address off the list.
    const refused = await call('/api/auth/email-otp/change-email', { body: { newEmail: NEW, otp: '123456' }, cookie: person.cookie })
    expect(refused.status).toBe(400)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE id = ? AND email = ?`, person.userId, LISTED)).toBe(1)
  })

  it('refuses a signed-out request', async () => {
    const { call } = build({ allow: `${LISTED},${NEW}` })
    const result = await call('/api/auth/email-otp/request-email-change', { body: { newEmail: NEW } })
    expect(result.status).toBe(401)
  })
})

describe.skipIf(!DatabaseSync)('deleting an account', () => {
  it('deletes a project the person owns that others are in, for everyone in it, and the account (S-12)', async () => {
    const { signIn, call, sqlite } = build({ allow: `${LISTED},friend@example.com` })
    const owner = await signIn(LISTED)
    const friend = await signIn('friend@example.com', '203.0.113.51')
    insertProject(sqlite, 'shared', owner.userId)
    insertMember(sqlite, 'shared', friend.userId, 'editor')

    const result = await call('/api/auth/delete-user', { body: {}, cookie: owner.cookie })
    expect(result.status).toBe(200)
    expect(result.json).toEqual({ success: true, message: 'User deleted' })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE id = ?`, owner.userId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = 'shared'`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = 'shared'`)).toBe(0)
    // The friend's own account stays.
    expect((await call('/api/auth/get-session', { cookie: friend.cookie })).json.user.id).toBe(friend.userId)
  })

  it('otherwise removes the person\'s memberships, the projects they own alone, their sessions and the account', async () => {
    const { signIn, call, sqlite } = build({ allow: `${LISTED},friend@example.com` })
    const leaving = await signIn(LISTED)
    const friend = await signIn('friend@example.com', '203.0.113.51')
    insertProject(sqlite, 'own', leaving.userId)
    insertProject(sqlite, 'friends', friend.userId)
    insertMember(sqlite, 'friends', leaving.userId, 'commenter')
    insertUser(sqlite, 'third')
    insertProject(sqlite, 'thirds', 'third')
    insertAccessRequest(sqlite, 'thirds', leaving.userId)

    const result = await call('/api/auth/delete-user', { body: {}, cookie: leaving.cookie })
    expect(result.status).toBe(200)
    expect(result.json).toEqual({ success: true, message: 'User deleted' })

    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE id = ?`, leaving.userId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM session WHERE userId = ?`, leaving.userId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE user_id = ?`, leaving.userId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM access_request WHERE user_id = ?`, leaving.userId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = 'own'`)).toBe(0)
    // Other people's projects stay, with their own members.
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = 'friends'`)).toBe(1)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id IN ('friends', 'thirds')`)).toBe(2)
    expect((await call('/api/auth/get-session', { cookie: leaving.cookie })).json).toBeNull()
    expect((await call('/api/auth/get-session', { cookie: friend.cookie })).json.user.id).toBe(friend.userId)
  })
})

describe.skipIf(!DatabaseSync)('downloading your data (S-4, GET /api/account/export)', () => {
  it('refuses a signed-out request', async () => {
    const { call } = build()
    const result = await call('/api/account/export')
    expect(result.status).toBe(401)
    expect(result.json).toEqual({ error: 'signed-out' })
  })

  it('answers the account, the memberships, the invitations sent and the access requests, and nobody else\'s', async () => {
    const { signIn, call, sqlite } = build({ allow: `${LISTED},friend@example.com` })
    const writer = await signIn(LISTED)
    const friend = await signIn('friend@example.com', '203.0.113.51')
    insertProject(sqlite, 'own', writer.userId) // writer is its owner (a membership)
    insertProject(sqlite, 'friends', friend.userId)
    insertMember(sqlite, 'friends', writer.userId, 'commenter')
    insertInvitation(sqlite, 'inv-1', 'own', writer.userId, 'guest@example.com')
    insertAccessRequest(sqlite, 'friends', writer.userId)
    // Someone else's own rows, to prove they stay out of the answer.
    insertMember(sqlite, 'own', friend.userId, 'viewer')

    const result = await call('/api/account/export', { cookie: writer.cookie })
    expect(result.status).toBe(200)
    // Better Auth's own emailOTP sign-up asks for no name (confirmed live: a fresh
    // account's `user.name` is `''`, not the email) — the export reports it as is.
    expect(result.json.account).toEqual({ id: writer.userId, name: '', email: LISTED })
    expect(result.json.memberships).toEqual(
      expect.arrayContaining([
        { projectId: 'own', projectName: 'Project own', role: 'owner', addedAt: expect.any(Number) },
        { projectId: 'friends', projectName: 'Project friends', role: 'commenter', addedAt: expect.any(Number) },
      ]),
    )
    expect(result.json.memberships).toHaveLength(2)
    expect(result.json.invitationsSent).toEqual([
      {
        id: 'inv-1',
        projectId: 'own',
        email: 'guest@example.com',
        role: 'editor',
        createdAt: expect.any(Number),
        expiresAt: expect.any(Number),
        acceptedAt: null,
      },
    ])
    expect(result.json.accessRequests).toEqual([{ projectId: 'friends', createdAt: expect.any(Number), state: 'pending', note: '' }])
  })

  it('carries every project the person owns, whole, read from its object, and none they are only in (ACCT-1)', async () => {
    const content = (text: string) => ({ documents: [{ documentId: 'd1', doc: { type: 'doc', text } }], collections: { comments: { c1: { documentId: 'd1', text } } } })
    const rooms = exportRooms({ own: content('mine'), second: content('also mine'), friends: content('theirs') })
    const { signIn, call, sqlite } = build({ allow: `${LISTED},friend@example.com`, rooms })
    const writer = await signIn(LISTED)
    const friend = await signIn('friend@example.com', '203.0.113.51')
    insertProject(sqlite, 'own', writer.userId)
    insertProject(sqlite, 'friends', friend.userId)
    insertMember(sqlite, 'friends', writer.userId, 'editor')
    insertProject(sqlite, 'second', writer.userId)

    const result = await call('/api/account/export', { cookie: writer.cookie })
    expect(result.status).toBe(200)
    expect(result.headers.get('Content-Type')).toBe('application/json; charset=utf-8')
    expect(result.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
    expect(result.json.account).toMatchObject({ id: writer.userId, email: LISTED })
    expect(result.json.memberships).toHaveLength(3)
    expect(result.json.projects).toEqual([
      { id: 'own', name: 'Project own', content: content('mine') },
      { id: 'second', name: 'Project second', content: content('also mine') },
    ])
    expect(rooms.asked).toEqual([
      { name: 'own', url: PROJECT_EXPORT_URL },
      { name: 'second', url: PROJECT_EXPORT_URL },
    ])

    // The friend's export carries the friend's own project alone.
    expect((await call('/api/account/export', { cookie: friend.cookie })).json.projects).toEqual([{ id: 'friends', name: 'Project friends', content: content('theirs') }])
  })

  it('ends the download when a project cannot be read, and logs which one without its words (ACCT-1)', async () => {
    const rooms = exportRooms({ own: { documents: [], collections: {} } }, 'second')
    const { signIn, call, sqlite } = build({ rooms })
    const writer = await signIn(LISTED)
    insertProject(sqlite, 'own', writer.userId)
    insertProject(sqlite, 'second', writer.userId)
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await expect(call('/api/account/export', { cookie: writer.cookie })).rejects.toThrow()
      expect(log).toHaveBeenCalledWith({ failure: 'account-export', projectId: 'second', name: 'Error', code: null })
      expect(loggedText(log.mock.calls)).not.toContain('@')
    } finally {
      log.mockRestore()
    }
  })

  it('answers a CORS preflight, and refuses any other method', async () => {
    const { call, signIn } = build()
    const preflight = await call('/api/account/export', { method: 'OPTIONS' })
    expect(preflight.status).toBe(204)
    expect(preflight.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
    const { cookie } = await signIn(LISTED)
    const posted = await call('/api/account/export', { method: 'POST', body: {}, cookie })
    expect(posted.status).toBe(405)
  })
})

describe.skipIf(!DatabaseSync)('the accounts migration', () => {
  it('is exactly Better Auth\'s schema for this configuration: nothing to create, nothing to add', async () => {
    const { makeAuth } = build()
    const { toBeCreated, toBeAdded } = await getMigrations(makeAuth().options)
    expect(toBeCreated).toEqual([])
    expect(toBeAdded).toEqual([])
  })
})
