/**
 * The invitation's Open (S-18; `docs/studio/reference/patterns/journeys/invited-by-email.md`):
 * the email `invite` and `approve` send carries a link that signs its one invitee in and opens
 * the project. Minting, use, reuse, expiry, a new account's landing, the approval's email, the
 * closed route that would email a link to any address, the switch, and no token in the log.
 *
 * `sharingRoutes.test.ts`'s way: real Better Auth over a D1-shaped SQLite database carrying every
 * migration, each person a real account signed in with a real code, the Open followed through
 * `handleAccountRequest` as the Worker follows it: a top-level navigation (no `Origin`), which
 * since PH-0 only lands on the studio, then the studio's own request, which spends it. The
 * project's object is a fake; the emails go to recording senders. Skips itself where
 * `node:sqlite` is missing.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import { handleAccountRequest, type AccountRouteDeps } from './accountRoutes'
import { buildAuth, INVITATION_LINK_DAYS, invitationLinks, sessionReader } from './auth'
import { RecordingEmailSender, type OutgoingEmail } from './email'
import { handleProjectRequest, PROJECT_CREATE_URL, type ProjectRouteDeps, type ProjectRoomNamespace } from './projectRoutes'
import { D1ProjectStore, D1SharingStore } from './projectsStore'
import { readSignInSwitch } from './signInSwitch'
import { count, idsByCreateKey, withCreateKey } from './testSupport/projectFixtures'
import { makeDoc } from './testSupport/projectRoomFakes'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()

const STUDIO = 'https://app.katibstudio.com'
const SERVER = 'https://share.katibstudio.com'
const TEST_SECRET = 'test-only-secret-7f3a9c1e5b8d2f4a6c0e9b7d5f3a1c8e'
const SESSION_COOKIE = '__Secure-better-auth.session_token'
const DAY_MS = 24 * 60 * 60 * 1000
const PEOPLE = ['owner', 'ed', 'stranger', 'newbie']
const email = (name: string) => `${name}@example.com`

function fakeRooms(): ProjectRoomNamespace {
  return {
    idFromName: (name: string) => ({ name }),
    get: () => ({
      async fetch(request: Request) {
        return new Response(request.url === PROJECT_CREATE_URL ? 'created' : 'ok', { status: request.url === PROJECT_CREATE_URL ? 201 : 200 })
      },
    }),
  }
}

interface Person {
  cookie: string
  userId: string
}

async function build(options: { minter?: boolean } = {}) {
  const sqlite = migratedSqlite(DatabaseSync!)
  const db = d1OverSqlite(sqlite)
  const codes = new RecordingEmailSender()
  const mail = new RecordingEmailSender()
  const signInSwitch = readSignInSwitch({ SIGN_IN_ALLOW: PEOPLE.map(email).join(',') })
  const makeAuth = () =>
    buildAuth({
      database: db,
      secret: TEST_SECRET,
      baseURL: SERVER,
      trustedOrigins: [STUDIO],
      signInSwitch,
      emailSender: codes,
      emailFrom: 'no-reply@katibstudio.com',
      google: null,
      projects: new D1ProjectStore(db),
    })
  const rooms = fakeRooms()
  const sessions = sessionReader(makeAuth())
  let ids = 0
  const deps: ProjectRouteDeps = {
    allowedOrigins: [STUDIO],
    sessions,
    projects: new D1ProjectStore(db),
    rooms,
    projectIdFor: idsByCreateKey(() => `shared-${(ids += 1)}`),
    nowMs: () => Date.now(),
    // G-1: no test here says a protocol the server cannot serve (`projectRoutes.test.ts` does).
    closedSocket: () => {
      throw new Error('no socket is closed at once in these tests')
    },
    sharing: {
      allowedOrigins: [STUDIO],
      sessions,
      store: new D1SharingStore(db),
      rooms,
      emailSender: mail,
      emailFrom: 'no-reply@katibstudio.com',
      studioUrl: STUDIO,
      newId: () => `invitation-${(ids += 1)}`,
      nowMs: () => Date.now(),
      invitationLinks: options.minter === false ? null : invitationLinks(makeAuth(), signInSwitch),
    },
  }
  const accountDeps: AccountRouteDeps = { allowedOrigins: [STUDIO], signInSwitch, buildAuth: makeAuth, googleOffered: false, projects: new D1ProjectStore(db) }

  async function signIn(name: string): Promise<Person> {
    const post = (path: string, body: unknown) =>
      handleAccountRequest(
        new Request(`${SERVER}${path}`, {
          method: 'POST',
          headers: { Origin: STUDIO, 'Content-Type': 'application/json', 'CF-Connecting-IP': `203.0.113.${PEOPLE.indexOf(name) + 10}` },
          body: JSON.stringify(body),
        }),
        new URL(`${SERVER}${path}`),
        accountDeps,
      )
    await post('/api/auth/email-otp/send-verification-otp', { email: email(name), type: 'sign-in' })
    const message = [...codes.sent].reverse().find((sent) => sent.to === email(name))!
    const code = /\b(\d{6})\b/.exec(message.text)![1]!
    const signedIn = (await post('/api/auth/sign-in/email-otp', { email: email(name), otp: code }))!
    const json = (await signedIn.json()) as { user: { id: string } }
    return { cookie: sessionCookieOf(signedIn.headers)!, userId: json.user.id }
  }

  async function call(method: string, path: string, options: { as?: Person | string; body?: unknown } = {}) {
    const headers = new Headers({ Origin: STUDIO })
    if (options.as) headers.set('Cookie', typeof options.as === 'string' ? options.as : options.as.cookie)
    if (options.body !== undefined) headers.set('Content-Type', 'application/json')
    const url = new URL(`${SERVER}${path}`)
    // Every request says the studio's protocol, as `sharingClient.ts` does (G-1).
    if (!url.searchParams.has('protocol')) url.searchParams.set('protocol', String(SHARED_PROJECT_PROTOCOL))
    const response = (await handleProjectRequest(
      new Request(url, { method, headers, body: options.body === undefined ? undefined : JSON.stringify(withCreateKey(method, path, options.body)) }),
      url,
      deps,
    ))!
    const text = await response.text()
    return { status: response.status, json: text ? (JSON.parse(text) as Record<string, unknown>) : null }
  }

  /** The link is read: a top-level navigation to it, as a browser makes it (no `Origin`), or a
   *  mail scanner's fetch. On a phone behind the wall this is all that happens (PH-0). */
  let opens = 0
  async function navigate(link: string, method = 'GET') {
    opens += 1
    const url = new URL(link)
    const response = (await handleAccountRequest(new Request(url, { method, headers: { 'CF-Connecting-IP': `198.51.100.${opens}` } }), url, accountDeps))!
    return { status: response.status, location: response.headers.get('Location'), cookie: sessionCookieOf(response.headers) }
  }

  /** The studio, past the wall, spends the link it landed with: a request of its own, from its
   *  own origin (`openInvitation`, `apps/studio/src/features/account/accountClient.ts`). */
  async function studioSpends(landing: string, origin: string | null = STUDIO) {
    opens += 1
    const url = new URL(`${SERVER}${OPEN_PATH}`)
    const headers = new Headers({ 'Content-Type': 'application/json', 'CF-Connecting-IP': `198.51.100.${opens}` })
    if (origin) headers.set('Origin', origin)
    const token = new URL(landing).searchParams.get('token')
    const response = await handleAccountRequest(new Request(url, { method: 'POST', headers, body: JSON.stringify({ token }) }), url, accountDeps)
    if (!response) return { status: 404, cookie: null, json: null }
    const text = await response.text()
    return { status: response.status, cookie: sessionCookieOf(response.headers), json: text ? (JSON.parse(text) as Record<string, unknown>) : null }
  }

  /** The person presses Open on a computer: the navigation lands on the studio, which spends it. */
  async function open(link: string) {
    const landed = await navigate(link)
    const spent = await studioSpends(landed.location ?? link)
    return { landing: landed.location, status: spent.status, cookie: spent.cookie }
  }

  async function whoIs(cookie: string) {
    const url = new URL(`${SERVER}/api/auth/get-session`)
    const response = (await handleAccountRequest(new Request(url, { headers: { Origin: STUDIO, Cookie: cookie } }), url, accountDeps))!
    return ((await response.json()) as { user: { email: string; name: string } } | null)?.user ?? null
  }

  /** The owner signs in and shares a project. */
  async function share(): Promise<{ owner: Person; projectId: string }> {
    const owner = await signIn('owner')
    const created = await call('POST', '/api/projects', {
      as: owner,
      body: { name: 'Episode 12', documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() }], collections: {} },
    })
    expect(created.status).toBe(201)
    return { owner, projectId: created.json!.id as string }
  }

  return { sqlite, codes, mail, accountDeps, signIn, call, navigate, studioSpends, open, whoIs, share }
}

/** Where the studio spends an invitation's Open (PH-0): written here as the wire the studio calls. */
const OPEN_PATH = '/api/invitation/open'

function sessionCookieOf(headers: Headers): string | null {
  const setCookie = headers.getSetCookie().find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`) && !cookie.startsWith(`${SESSION_COOKIE}=;`))
  return setCookie ? setCookie.split(';')[0]! : null
}

/** The Open in an email: the plain-text part's last line, and the button's own address. */
function openOf(sent: OutgoingEmail): string {
  const link = /Open: (\S+)\n$/.exec(sent.text)?.[1]
  if (!link) throw new Error(`no Open in the email to ${sent.to}`)
  expect(sent.html).toContain(`href="${link.replace(/&/g, '&amp;')}"`)
  return link
}

/** Where an Open lands: the studio, and the project and the address its link names. */
function landingOf(landing: string | null) {
  const url = new URL(landing!)
  return { at: `${url.origin}${url.pathname}`, project: url.searchParams.get('project'), invited: url.searchParams.get('invited') }
}

function sentTo(mail: RecordingEmailSender, name: string): OutgoingEmail {
  const sent = [...mail.sent].reverse().find((one) => one.to === email(name))
  if (!sent) throw new Error(`nothing was emailed to ${email(name)}`)
  return sent
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe.skipIf(!DatabaseSync)('the invitation\'s Open (S-18)', () => {
  it('mints one link per address, landing on the project, for 30 days, keeping only its digest', async () => {
    const { share, signIn, call, mail, sqlite } = await build()
    const { owner, projectId } = await share()
    await signIn('ed')
    const before = Date.now()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('ed'), email('newbie')], role: 'editor', notify: true, note: '', lang: 'en' } })
    const project = `${STUDIO}/?project=${projectId}`

    for (const name of ['ed', 'newbie']) {
      const link = new URL(openOf(sentTo(mail, name)))
      expect(`${link.origin}${link.pathname}`).toBe(`${SERVER}/api/auth/magic-link/verify`)
      expect(link.searchParams.get('callbackURL')).toBe(project)
      expect(link.searchParams.get('newUserCallbackURL')).toBe(project)
      expect(link.searchParams.get('errorCallbackURL')).toBe(`${project}&invited=${encodeURIComponent(email(name))}`)
      const token = link.searchParams.get('token')!
      expect(token).toMatch(/^[A-Za-z0-9]{32}$/)
      // The token itself is nowhere in the database: only its digest, with the address it signs in.
      const rows = sqlite.prepare(`SELECT identifier, value, expiresAt FROM verification WHERE identifier NOT LIKE 'sign-in-otp-%'`).all() as { identifier: string; value: string; expiresAt: string }[]
      expect(rows.some((row) => row.identifier === token || row.value.includes(token))).toBe(false)
      const row = rows.find((one) => JSON.parse(one.value).email === email(name))!
      const lasts = new Date(row.expiresAt).getTime() - before
      expect(lasts).toBeGreaterThanOrEqual(INVITATION_LINK_DAYS * DAY_MS)
      expect(lasts).toBeLessThan(INVITATION_LINK_DAYS * DAY_MS + 60_000)
    }
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM verification WHERE identifier NOT LIKE 'sign-in-otp-%'`)).toBe(2)
  })

  it('signs an address with an account in, as that address, and lands on the project: nothing typed', async () => {
    const { share, signIn, call, open, whoIs, mail } = await build()
    const { owner, projectId } = await share()
    const ed = await signIn('ed')
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('ed')], role: 'commenter', notify: true, note: '', lang: 'en' } })

    // A browser with no session at all: Open is the only step between the email and the project.
    const opened = await open(openOf(sentTo(mail, 'ed')))
    expect(opened.status).toBe(200)
    expect(landingOf(opened.landing)).toEqual({ at: `${STUDIO}/`, project: projectId, invited: email('ed') })
    expect(opened.cookie).not.toBeNull()
    expect(await whoIs(opened.cookie!)).toMatchObject({ email: email('ed') })
    expect((await call('GET', `/api/projects/${projectId}`, { as: opened.cookie! })).json).toMatchObject({ role: 'commenter' })
    expect(ed.userId).toBeTruthy()
  })

  it('makes the account for an address with none, asks it no name, claims its invitation and lands on the project', async () => {
    const { share, call, open, whoIs, mail, sqlite } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'viewer', notify: true, note: 'Have a look.', lang: 'en' } })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE email = ?`, email('newbie'))).toBe(0)

    const opened = await open(openOf(sentTo(mail, 'newbie')))
    expect(opened.status).toBe(200)
    expect(landingOf(opened.landing)).toEqual({ at: `${STUDIO}/`, project: projectId, invited: email('newbie') })
    expect(await whoIs(opened.cookie!)).toEqual(expect.objectContaining({ email: email('newbie'), name: '' }))
    expect((await call('GET', `/api/projects/${projectId}`, { as: opened.cookie! })).json).toMatchObject({ role: 'viewer' })
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json!.pending).toEqual([])
    // The others see the new account by its address until it is named.
    const people = (await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json!.people as { email: string; name: string }[]
    expect(people.find((person) => person.email === email('newbie'))!.name).toBe(email('newbie'))
  })

  it('signs in once: a link used already signs nobody in, and lands on the project naming the invited address', async () => {
    const { share, call, open, mail } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'editor', notify: true, note: '', lang: 'en' } })
    const link = openOf(sentTo(mail, 'newbie'))
    expect((await open(link)).cookie).not.toBeNull()

    // Opened again, or forwarded after its first use: the studio's request is refused, and the
    // landing names the invited inbox, which the studio sends the code step for.
    const again = await open(link)
    expect(again.status).toBe(400)
    expect(again.cookie).toBeNull()
    expect(landingOf(again.landing)).toEqual({ at: `${STUDIO}/`, project: projectId, invited: email('newbie') })
  })

  it('signs nobody in once its 30 days are up, and lands the same way', async () => {
    const { share, call, open, mail, sqlite } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'editor', notify: true, note: '', lang: 'en' } })
    const link = openOf(sentTo(mail, 'newbie'))

    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(Date.now() + INVITATION_LINK_DAYS * DAY_MS + 60_000)
    const late = await open(link)
    expect(late.status).toBe(400)
    expect(late.cookie).toBeNull()
    expect(landingOf(late.landing)).toEqual({ at: `${STUDIO}/`, project: projectId, invited: email('newbie') })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE email = ?`, email('newbie'))).toBe(0)
  })

  it('an approved request\'s email carries the requester\'s own Open', async () => {
    const { share, signIn, call, open, whoIs, mail } = await build()
    const { owner, projectId } = await share()
    const stranger = await signIn('stranger')
    await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en' } })
    mail.sent.length = 0
    expect((await call('POST', `/api/projects/${projectId}/requests/${stranger.userId}/approve`, { as: owner, body: { role: 'editor', lang: 'en' } })).status).toBe(200)

    const opened = await open(openOf(sentTo(mail, 'stranger')))
    expect(opened.status).toBe(200)
    expect(landingOf(opened.landing)).toEqual({ at: `${STUDIO}/`, project: projectId, invited: email('stranger') })
    expect(await whoIs(opened.cookie!)).toMatchObject({ email: email('stranger') })
    expect((await call('GET', `/api/projects/${projectId}`, { as: opened.cookie! })).json).toMatchObject({ role: 'editor' })
  })

  it('never emails a link to an address that asks: sign-in stays the code', async () => {
    const { codes, mail, sqlite, accountDeps } = await build()
    const url = new URL(`${SERVER}/api/auth/sign-in/magic-link`)
    const response = (await handleAccountRequest(
      new Request(url, {
        method: 'POST',
        headers: { Origin: STUDIO, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.99' },
        body: JSON.stringify({ email: email('ed'), callbackURL: STUDIO }),
      }),
      url,
      accountDeps,
    ))!
    expect(response.status).toBe(404)
    expect(codes.sent).toEqual([])
    expect(mail.sent).toEqual([])
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM verification`)).toBe(0)
  })

  it('gives an address the switch keeps out the project\'s link, as it gives it no code', async () => {
    const { share, call, mail } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: ['outsider@example.com'], role: 'viewer', notify: true, note: '', lang: 'en' } })
    const sent = mail.sent.find((one) => one.to === 'outsider@example.com')!
    expect(sent.text).toContain(`Open: ${STUDIO}/?project=${projectId}\n`)
  })

  it('carries the project\'s link when no minter is given', async () => {
    const { share, call, mail } = await build({ minter: false })
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'viewer', notify: true, note: '', lang: 'en' } })
    expect(sentTo(mail, 'newbie').text).toContain(`Open: ${STUDIO}/?project=${projectId}\n`)
  })

  it('writes no token to the log, minting, using or reusing a link', async () => {
    const logged: unknown[][] = []
    for (const level of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
        logged.push(args)
      })
    }
    const { share, call, open, mail } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'viewer', notify: true, note: '', lang: 'en' } })
    const link = openOf(sentTo(mail, 'newbie'))
    const token = new URL(link).searchParams.get('token')!
    await open(link)
    await open(link)
    expect(logged.some((args) => args.some((arg) => String(arg instanceof Error ? `${arg.message}${arg.stack}` : typeof arg === 'object' ? JSON.stringify(arg) : arg).includes(token)))).toBe(false)
  })
})

/**
 * An Open read before a screen can use it (PH-0, ADR 0247 point 10;
 * `docs/studio/reference/patterns/journeys/the-phone-wall.md`, the path's step 2): a phone behind
 * the wall, or a mail scanner that fetches every link in an email, reads the Open with a GET. A
 * GET is safe (RFC 9110 §9.2.1), so it signs nobody in and spends nothing: it lands on the studio
 * carrying the link, and only the studio's own request, from its own origin, spends it.
 */
describe.skipIf(!DatabaseSync)('an Open read by a phone or a mail scanner (PH-0)', () => {
  it('a GET or a HEAD signs nobody in and spends nothing: it lands on the project naming the address, carrying the link', async () => {
    const { share, call, navigate, mail, sqlite } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'viewer', notify: true, note: '', lang: 'en' } })
    const link = openOf(sentTo(mail, 'newbie'))
    const token = new URL(link).searchParams.get('token')!

    // The phone, then a mail scanner's GET and its HEAD: the same answer each time.
    for (const method of ['GET', 'GET', 'HEAD']) {
      const read = await navigate(link, method)
      expect(read.status, method).toBe(302)
      expect(read.cookie, method).toBeNull()
      const landing = new URL(read.location!)
      expect(`${landing.origin}${landing.pathname}`).toBe(`${STUDIO}/`)
      expect(landing.searchParams.get('project')).toBe(projectId)
      expect(landing.searchParams.get('invited')).toBe(email('newbie'))
      expect(landing.searchParams.get('token')).toBe(token)
    }
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM "user" WHERE email = ?`, email('newbie'))).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM verification WHERE identifier NOT LIKE 'sign-in-otp-%'`)).toBe(1)
  })

  it('later, on a computer, the studio\'s own request spends it once, signs the address in and claims the invitation', async () => {
    const { share, call, navigate, studioSpends, whoIs, mail } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'viewer', notify: true, note: '', lang: 'en' } })
    const link = openOf(sentTo(mail, 'newbie'))
    await navigate(link) // the phone

    const landed = await navigate(link) // the computer
    const spent = await studioSpends(landed.location!)
    expect(spent.status).toBe(200)
    expect(spent.json).toEqual({ signedIn: true })
    expect(await whoIs(spent.cookie!)).toEqual(expect.objectContaining({ email: email('newbie'), name: '' }))
    expect((await call('GET', `/api/projects/${projectId}`, { as: spent.cookie! })).json).toMatchObject({ role: 'viewer' })

    // A second opening signs nobody in.
    const again = await studioSpends(landed.location!)
    expect(again.status).toBe(400)
    expect(again.json).toEqual({ error: 'invalid-token' })
    expect(again.cookie).toBeNull()
  })

  it('only the studio\'s own origin spends it: a request from no origin or another one is refused and spends nothing', async () => {
    const { share, call, navigate, studioSpends, mail } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'viewer', notify: true, note: '', lang: 'en' } })
    const landing = (await navigate(openOf(sentTo(mail, 'newbie')))).location!

    for (const origin of [null, 'https://elsewhere.example']) {
      const refused = await studioSpends(landing, origin)
      expect(refused.status, String(origin)).toBe(403)
      expect(refused.cookie, String(origin)).toBeNull()
    }
    expect((await studioSpends(landing)).status).toBe(200)
  })

  it('never lands anywhere but the studio: a link naming another address is refused, not followed', async () => {
    const { navigate } = await build()
    const forged = new URL(`${SERVER}/api/auth/magic-link/verify`)
    forged.searchParams.set('token', 'a'.repeat(32))
    forged.searchParams.set('callbackURL', 'https://elsewhere.example/')
    forged.searchParams.set('errorCallbackURL', 'https://elsewhere.example/?project=p1')
    const read = await navigate(forged.toString())
    expect(read.status).toBeGreaterThanOrEqual(400)
    expect(read.location).toBeNull()
    expect(read.cookie).toBeNull()
  })
})
