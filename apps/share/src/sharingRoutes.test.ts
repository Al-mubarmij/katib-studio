/**
 * Sharing (S-5): every route in `sharingRoutes.ts`, reached through `handleProjectRequest` as
 * the Worker reaches it, with real Better Auth over a D1-shaped SQLite database carrying every
 * migration (`accounts.test.ts`'s and `projectRoutes.test.ts`'s way), so each person is a real
 * account signed in with a real code, and a pending invitation meets a real first sign-in. The
 * project's object is a fake that records what it is told; the emails go to a recording sender.
 * Skips itself where `node:sqlite` is missing.
 */

import { describe, expect, it, vi } from 'vitest'
import { ACCESS_ENDED_CLOSE_CODE, SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import { handleAccountRequest } from './accountRoutes'
import { buildAuth, sessionReader } from './auth'
import { RecordingEmailSender } from './email'
import { handleProjectRequest, PROJECT_CREATE_URL, type ProjectRouteDeps, type ProjectRoomNamespace } from './projectRoutes'
import { D1ProjectStore, D1SharingStore, D1VisitorLimiter } from './projectsStore'
import { PROJECT_ACCESS_URL, PROJECT_PURGE_URL, purgeTrashedProjects } from './sharingRoutes'
import { readSignInSwitch } from './signInSwitch'
import { loggedText } from './testSupport/loggedText'
import { count, idsByCreateKey, insertMember, insertUser, withCreateKey } from './testSupport/projectFixtures'
import { hourOf, LIMITS_ON_USE, VISITOR_OPENS } from './limits'
import { makeDoc } from './testSupport/projectRoomFakes'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()

const STUDIO = 'https://app.katibstudio.com'
const SERVER = 'https://share.katibstudio.com'
const TEST_SECRET = 'test-only-secret-7f3a9c1e5b8d2f4a6c0e9b7d5f3a1c8e'
const SESSION_COOKIE = '__Secure-better-auth.session_token'
const AT = 1_790_000_000_000
const PEOPLE = ['owner', 'ed', 'com', 'view', 'stranger', 'newbie']
const email = (name: string) => `${name}@example.com`

interface RoomCall {
  name: string
  url: string
  body: unknown
}

function fakeRooms(): ProjectRoomNamespace & { calls: RoomCall[]; purgeFails: boolean } {
  const calls: RoomCall[] = []
  const rooms = {
    calls,
    /** The object cannot finish a purge (S-8). */
    purgeFails: false,
    idFromName: (name: string) => ({ name }),
    get: (id: unknown) => ({
      async fetch(request: Request) {
        const text = await request.text()
        calls.push({ name: (id as { name: string }).name, url: request.url, body: text ? JSON.parse(text) : null })
        if (request.url === PROJECT_PURGE_URL && rooms.purgeFails) return new Response('failed', { status: 500 })
        return new Response(request.url === PROJECT_CREATE_URL ? 'created' : 'ok', { status: request.url === PROJECT_CREATE_URL ? 201 : 200 })
      },
    }),
  }
  return rooms
}

interface Person {
  cookie: string
  userId: string
}

async function build() {
  const sqlite = migratedSqlite(DatabaseSync!)
  // The server's clock, moved on by the limits' tests (G-2).
  const clock = { now: AT }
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
    nowMs: () => clock.now,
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
      nowMs: () => clock.now,
      visitors: new D1VisitorLimiter(db),
    },
  }

  async function signIn(name: string): Promise<Person> {
    const accountDeps = { allowedOrigins: [STUDIO], signInSwitch, buildAuth: makeAuth, googleOffered: false, projects: new D1ProjectStore(db) }
    const post = (path: string, body: unknown) =>
      handleAccountRequest(
        new Request(`${SERVER}${path}`, {
          method: 'POST',
          // One address per person: Better Auth's rate limit counts per address, and a test signs
          // in more people from one address than the limit lets through.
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
    const setCookie = signedIn.headers.getSetCookie().find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`))!
    return { cookie: setCookie.split(';')[0]!, userId: json.user.id }
  }

  async function call(method: string, path: string, options: { as?: Person; body?: unknown; origin?: string | null } = {}) {
    const headers = new Headers()
    const origin = options.origin === undefined ? STUDIO : options.origin
    if (origin) headers.set('Origin', origin)
    if (options.as) headers.set('Cookie', options.as.cookie)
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
    return { status: response.status, headers: response.headers, json: text ? (JSON.parse(text) as Record<string, unknown>) : null }
  }

  /** The owner signs in and shares a project; it is `shared-1`. */
  async function share(): Promise<{ owner: Person; projectId: string }> {
    const owner = await signIn('owner')
    const created = await call('POST', '/api/projects', {
      as: owner,
      body: { name: 'Episode 12', documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() }], collections: {} },
    })
    expect(created.status).toBe(201)
    return { owner, projectId: created.json!.id as string }
  }

  /** Invites people who already have accounts, each at a role, with no email. */
  async function members<K extends string>(owner: Person, projectId: string, roles: Record<K, 'editor' | 'commenter' | 'viewer'>): Promise<Record<K, Person>> {
    const out = {} as Record<K, Person>
    for (const [name, role] of Object.entries(roles) as [K, 'editor' | 'commenter' | 'viewer'][]) {
      out[name] = await signIn(name)
      const invited = await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email(name)], role, notify: false, note: '', lang: 'en' } })
      expect(invited.json).toEqual({ added: [email(name)], invited: [], already: [] })
    }
    return out
  }

  /** What the project's object was last told about who may be in it. */
  function lastAccess() {
    return [...rooms.calls].reverse().find((entry) => entry.url === PROJECT_ACCESS_URL)?.body
  }

  return { sqlite, rooms, mail, signIn, call, share, members, lastAccess, clock }
}

describe.skipIf(!DatabaseSync)('a person\'s projects, and one project\'s link', () => {
  it('lists the projects a person is in, with their role, the owner\'s name and when each changed', async () => {
    const { share, members, call } = await build()
    const { owner, projectId } = await share()
    const { ed } = await members(owner, projectId, { ed: 'editor' })
    const mine = await call('GET', '/api/projects', { as: owner })
    expect(mine.status).toBe(200)
    expect(mine.json).toEqual({
      projects: [{ id: projectId, name: 'Episode 12', role: 'owner', ownerId: owner.userId, ownerName: email('owner'), updatedAt: AT, sharedAt: AT, trashedAt: null, members: 2, type: null }],
      storage: { usage: expect.any(Number) as number, limit: LIMITS_ON_USE.storageBytes },
    })
    const theirs = await call('GET', '/api/projects', { as: ed })
    expect(theirs.json!.projects).toEqual([expect.objectContaining({ id: projectId, role: 'editor', ownerName: email('owner'), sharedAt: AT, members: 2 })])
    expect(mine.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
  })

  it('gives, with the list, what the projects the person owns hold and what they may: the Trash counts, another owner\'s project does not (ACCT-7)', async () => {
    const { sqlite, share, members, call } = await build()
    const { owner, projectId } = await share()
    const { ed } = await members(owner, projectId, { ed: 'editor' })
    // A second project of the owner's, in the Trash, and one of the editor's own.
    const second = await call('POST', '/api/projects', { as: owner, body: { name: 'Episode 13', documents: [{ documentId: 'd2', doc: makeDoc([{ id: 's1', text: 'Two' }]).toJSON() }], collections: {} } })
    const theirs = await call('POST', '/api/projects', { as: ed, body: { name: 'Notes', documents: [{ documentId: 'd3', doc: makeDoc([{ id: 's1', text: 'Three' }]).toJSON() }], collections: {} } })
    expect(await call('POST', `/api/projects/${second.json!.id as string}/trash`, { as: owner })).toMatchObject({ status: 200 })
    const setBytes = sqlite.prepare('UPDATE shared_project SET bytes = ? WHERE id = ?')
    setBytes.run(700, projectId)
    setBytes.run(300, second.json!.id as string)
    setBytes.run(50, theirs.json!.id as string)

    expect((await call('GET', '/api/projects', { as: owner })).json!.storage).toEqual({ usage: 1000, limit: LIMITS_ON_USE.storageBytes })
    // The editor is in the owner's project and holds none of it.
    expect((await call('GET', '/api/projects', { as: ed })).json!.storage).toEqual({ usage: 50, limit: LIMITS_ON_USE.storageBytes })
  })

  it('answers the link with the person\'s role, "no-access" for someone without one, and 404 for no project', async () => {
    const { share, signIn, call } = await build()
    const { owner, projectId } = await share()
    expect((await call('GET', `/api/projects/${projectId}`, { as: owner })).json).toEqual({ id: projectId, name: 'Episode 12', role: 'owner' })
    const stranger = await signIn('stranger')
    expect(await call('GET', `/api/projects/${projectId}`, { as: stranger })).toMatchObject({ status: 403, json: { error: 'no-access' } })
    expect(await call('GET', '/api/projects/no-such-project', { as: stranger })).toMatchObject({ status: 404, json: { error: 'not-found' } })
    expect(await call('GET', '/api/projects')).toMatchObject({ status: 401, json: { error: 'signed-out' } })
  })
})

describe.skipIf(!DatabaseSync)('inviting people by email', () => {
  it('adds an address with an account at once, gives any other a pending invitation, and emails both', async () => {
    const { share, signIn, call, mail, lastAccess } = await build()
    const { owner, projectId } = await share()
    const ed = await signIn('ed')
    const invited = await call('POST', `/api/projects/${projectId}/people`, {
      as: owner,
      body: { emails: [email('ed'), ' NEWBIE@example.com ', email('owner')], role: 'editor', notify: true, note: 'Have a look.', lang: 'en' },
    })
    expect(invited).toMatchObject({ status: 200, json: { added: [email('ed')], invited: [email('newbie')], already: [email('owner')] } })

    const people = await call('GET', `/api/projects/${projectId}/people`, { as: owner })
    expect(people.json).toEqual({
      id: projectId,
      name: 'Episode 12',
      role: 'owner',
      generalAccess: 'off',
      people: [
        { userId: owner.userId, name: email('owner'), email: email('owner'), role: 'owner' },
        { userId: ed.userId, name: email('ed'), email: email('ed'), role: 'editor' },
      ],
      pending: [{ id: expect.any(String), email: email('newbie'), role: 'editor' }],
      transfer: null,
    })

    expect(mail.sent.map((sent) => [sent.to, sent.subject])).toEqual([
      [email('ed'), `${email('owner')} shared a project with you`],
      [email('newbie'), `${email('owner')} shared a project with you`],
    ])
    expect(mail.sent[0]!.text).toContain('Have a look.')
    expect(mail.sent[0]!.text).toContain(`${STUDIO}/?project=${projectId}`)
    expect(lastAccess()).toEqual({ requestsWaiting: 0, generalAccess: 'off', members: { [owner.userId]: 'owner', [ed.userId]: 'editor' } })
  })

  it('writes the invitation in Arabic when the sharer\'s studio asks, and sends nothing with Notify people off', async () => {
    const { share, call, mail } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'viewer', notify: true, note: '', lang: 'ar' } })
    expect(mail.sent[0]!.subject).toBe(`مشاركة جديدة من \u2068${email('owner')}\u2069`)
    expect(mail.sent[0]!.html).toContain('dir="rtl"')
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('stranger')], role: 'viewer', notify: false, note: '', lang: 'en' } })
    expect(mail.sent).toHaveLength(1)
  })

  it('turns a pending invitation into a membership the first time someone signs in with that address', async () => {
    const { share, signIn, call } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'commenter', notify: false, note: '', lang: 'en' } })
    const newbie = await signIn('newbie')
    expect((await call('GET', `/api/projects/${projectId}`, { as: newbie })).json).toMatchObject({ role: 'commenter' })
    expect((await call('GET', '/api/projects', { as: newbie })).json!.projects).toEqual([expect.objectContaining({ id: projectId, role: 'commenter' })])
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json!.pending).toEqual([])
  })

  it('refuses a malformed invitation, and an address that is not one', async () => {
    const { share, call } = await build()
    const { owner, projectId } = await share()
    const path = `/api/projects/${projectId}/people`
    expect((await call('POST', path, { as: owner, body: { emails: ['not an address'], role: 'editor', notify: false, note: '', lang: 'en' } })).json).toEqual({ error: 'bad-email', email: 'not an address' })
    expect((await call('POST', path, { as: owner, body: { emails: [email('ed')], role: 'owner', notify: false, note: '', lang: 'en' } })).status).toBe(400)
    expect((await call('POST', path, { as: owner, body: { emails: [], role: 'editor', notify: false, note: '', lang: 'en' } })).status).toBe(400)
  })

  it('changes a pending invitation\'s role and takes it back', async () => {
    const { share, call } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'editor', notify: false, note: '', lang: 'en' } })
    const [pending] = (await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json!.pending as { id: string }[]
    expect((await call('PUT', `/api/projects/${projectId}/pending/${pending!.id}`, { as: owner, body: { role: 'viewer' } })).status).toBe(200)
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json!.pending).toEqual([{ id: pending!.id, email: email('newbie'), role: 'viewer' }])
    expect((await call('DELETE', `/api/projects/${projectId}/pending/${pending!.id}`, { as: owner })).status).toBe(200)
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json!.pending).toEqual([])
  })
})

describe.skipIf(!DatabaseSync)('roles', () => {
  it('a viewer and a commenter see the people but cannot invite; an editor can', async () => {
    const { share, members, call } = await build()
    const { owner, projectId } = await share()
    const { ed, com, view } = await members(owner, projectId, { ed: 'editor', com: 'commenter', view: 'viewer' })
    const body = { emails: [email('stranger')], role: 'viewer', notify: false, note: '', lang: 'en' }
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: view })).json).toMatchObject({ role: 'viewer' })
    expect(await call('POST', `/api/projects/${projectId}/people`, { as: view, body })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('POST', `/api/projects/${projectId}/people`, { as: com, body })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('POST', `/api/projects/${projectId}/people`, { as: ed, body })).toMatchObject({ status: 200, json: { invited: [email('stranger')] } })
  })

  it('an editor changes and removes anyone but the owner, and the project\'s object is told each time', async () => {
    const { share, members, call, lastAccess } = await build()
    const { owner, projectId } = await share()
    const { ed, com, view } = await members(owner, projectId, { ed: 'editor', com: 'commenter', view: 'viewer' })
    expect(await call('PUT', `/api/projects/${projectId}/people/${owner.userId}`, { as: ed, body: { role: 'viewer' } })).toMatchObject({ status: 403 })
    expect(await call('DELETE', `/api/projects/${projectId}/people/${owner.userId}`, { as: ed })).toMatchObject({ status: 403 })
    expect(await call('PUT', `/api/projects/${projectId}/people/${ed.userId}`, { as: com, body: { role: 'viewer' } })).toMatchObject({ status: 403 })

    expect(await call('PUT', `/api/projects/${projectId}/people/${com.userId}`, { as: ed, body: { role: 'viewer' } })).toMatchObject({ status: 200 })
    expect(lastAccess()).toEqual({ requestsWaiting: 0, generalAccess: 'off', members: { [owner.userId]: 'owner', [ed.userId]: 'editor', [com.userId]: 'viewer', [view.userId]: 'viewer' } })
    expect(await call('DELETE', `/api/projects/${projectId}/people/${view.userId}`, { as: ed })).toMatchObject({ status: 200 })
    expect(lastAccess()).toEqual({ requestsWaiting: 0, generalAccess: 'off', members: { [owner.userId]: 'owner', [ed.userId]: 'editor', [com.userId]: 'viewer' } })
    expect(await call('GET', `/api/projects/${projectId}`, { as: view })).toMatchObject({ status: 403, json: { error: 'no-access' } })
    expect(await call('PUT', `/api/projects/${projectId}/people/${com.userId}`, { as: ed, body: { role: 'owner' } })).toMatchObject({ status: 400 })
  })

})

describe.skipIf(!DatabaseSync)('transferring ownership (S-8)', () => {
  it('asks a member by email; when they accept, the project\'s owner and both memberships change together', async () => {
    const { share, members, call, mail, sqlite, lastAccess } = await build()
    const { owner, projectId } = await share()
    const { ed, com } = await members(owner, projectId, { ed: 'editor', com: 'commenter' })
    const transfer = `/api/projects/${projectId}/transfer`
    // Only the owner transfers: an editor may share, but not this.
    expect(await call('POST', transfer, { as: ed, body: { userId: com.userId, lang: 'en' } })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })

    expect(await call('POST', transfer, { as: owner, body: { userId: com.userId, lang: 'en' } })).toMatchObject({ status: 200 })
    expect(mail.sent.map((sent) => [sent.to, sent.subject])).toEqual([[email('com'), `${email('owner')} wants to make you the owner of Episode 12`]])
    expect(mail.sent[0]!.text).toContain(`${STUDIO}/?project=${projectId}`)
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: ed })).json!.transfer).toEqual({ userId: com.userId })
    // Nothing changes until they answer, and only they can.
    expect((await call('GET', `/api/projects/${projectId}`, { as: owner })).json).toMatchObject({ role: 'owner' })
    expect(await call('POST', `${transfer}/accept`, { as: ed })).toMatchObject({ status: 404 })

    expect(await call('POST', `${transfer}/accept`, { as: com })).toMatchObject({ status: 200 })
    expect((await call('GET', `/api/projects/${projectId}`, { as: com })).json).toMatchObject({ role: 'owner' })
    expect((await call('GET', `/api/projects/${projectId}`, { as: owner })).json).toMatchObject({ role: 'editor' })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = ? AND owner_user_id = ?`, projectId, com.userId)).toBe(1)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = ? AND role = 'owner'`, projectId)).toBe(1)
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: com })).json).toMatchObject({ role: 'owner', transfer: null })
    expect(lastAccess()).toEqual({ requestsWaiting: 0, generalAccess: 'off', members: { [owner.userId]: 'editor', [ed.userId]: 'editor', [com.userId]: 'owner' } })
    // The new owner may now do what only an owner does; the old one may not.
    expect(await call('POST', transfer, { as: owner, body: { userId: ed.userId, lang: 'en' } })).toMatchObject({ status: 403 })
    expect(await call('POST', transfer, { as: com, body: { userId: owner.userId, lang: 'en' } })).toMatchObject({ status: 200 })
  })

  it('one waits at a time: another is refused until it is answered or taken back, the owner can cancel it, and a decline changes nothing (S-16)', async () => {
    const { share, members, signIn, call, sqlite, mail } = await build()
    const { owner, projectId } = await share()
    const { ed, view } = await members(owner, projectId, { ed: 'editor', view: 'viewer' })
    const stranger = await signIn('stranger')
    const transfer = `/api/projects/${projectId}/transfer`
    const waitingFor = async () => (await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json!.transfer

    await call('POST', transfer, { as: owner, body: { userId: ed.userId, lang: 'en' } })
    const sent = mail.sent.length
    expect(await call('POST', transfer, { as: owner, body: { userId: view.userId, lang: 'en' } })).toMatchObject({ status: 409, json: { error: 'transfer-waiting' } })
    expect(await call('POST', transfer, { as: owner, body: { userId: ed.userId, lang: 'en' } })).toMatchObject({ status: 409 })
    expect(mail.sent.length).toBe(sent)
    expect(await waitingFor()).toEqual({ userId: ed.userId })
    expect(await call('POST', `${transfer}/accept`, { as: view })).toMatchObject({ status: 404 })

    expect(await call('DELETE', transfer, { as: owner })).toMatchObject({ status: 200 })
    expect(await waitingFor()).toBeNull()
    expect(await call('DELETE', transfer, { as: owner })).toMatchObject({ status: 404 })
    expect(await call('POST', `${transfer}/accept`, { as: ed })).toMatchObject({ status: 404 })
    expect(await call('POST', transfer, { as: owner, body: { userId: view.userId, lang: 'en' } })).toMatchObject({ status: 200 })
    expect(await waitingFor()).toEqual({ userId: view.userId })
    expect(await call('DELETE', transfer, { as: owner })).toMatchObject({ status: 200 })

    await call('POST', transfer, { as: owner, body: { userId: ed.userId, lang: 'en' } })
    expect(await call('POST', `${transfer}/decline`, { as: ed })).toMatchObject({ status: 200 })
    expect(await waitingFor()).toBeNull()
    expect(await call('POST', `${transfer}/accept`, { as: ed })).toMatchObject({ status: 404 })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = ? AND owner_user_id = ?`, projectId, owner.userId)).toBe(1)

    // Only to someone already in it, and never to the owner.
    expect(await call('POST', transfer, { as: owner, body: { userId: stranger.userId, lang: 'en' } })).toMatchObject({ status: 404 })
    expect(await call('POST', transfer, { as: owner, body: { userId: owner.userId, lang: 'en' } })).toMatchObject({ status: 404 })
    expect(await call('POST', transfer, { as: owner, body: {} })).toMatchObject({ status: 400 })
  })

  it('writes the request in Arabic when the owner\'s studio asks', async () => {
    const { share, members, call, mail } = await build()
    const { owner, projectId } = await share()
    const { ed } = await members(owner, projectId, { ed: 'editor' })
    await call('POST', `/api/projects/${projectId}/transfer`, { as: owner, body: { userId: ed.userId, lang: 'ar' } })
    expect(mail.sent[0]!.subject).toBe(`طلب من \u2068${email('owner')}\u2069 لنقل ملكية \u2068Episode 12\u2069 إليك`)
    expect(mail.sent[0]!.html).toContain('dir="rtl"')
  })
})

describe.skipIf(!DatabaseSync)('leaving, and being removed (S-8)', () => {
  it('any member but the owner leaves, with no email, and the project\'s object is told', async () => {
    const { share, members, signIn, call, mail, lastAccess } = await build()
    const { owner, projectId } = await share()
    const { ed, view } = await members(owner, projectId, { ed: 'editor', view: 'viewer' })
    const stranger = await signIn('stranger')
    mail.sent.length = 0

    expect(await call('POST', `/api/projects/${projectId}/leave`, { as: view })).toMatchObject({ status: 200 })
    expect(await call('GET', `/api/projects/${projectId}`, { as: view })).toMatchObject({ status: 403, json: { error: 'no-access' } })
    expect((await call('GET', '/api/projects', { as: view })).json!.projects).toEqual([])
    expect(lastAccess()).toEqual({ requestsWaiting: 0, generalAccess: 'off', members: { [owner.userId]: 'owner', [ed.userId]: 'editor' } })
    expect(mail.sent).toEqual([])

    expect(await call('POST', `/api/projects/${projectId}/leave`, { as: owner })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('POST', `/api/projects/${projectId}/leave`, { as: stranger })).toMatchObject({ status: 404, json: { error: 'not-a-member' } })
    expect((await call('GET', `/api/projects/${projectId}`, { as: owner })).json).toMatchObject({ role: 'owner' })
  })

  it('a person removed gets no email (ADR 0236 §1 point 10), and a transfer waiting for them goes', async () => {
    const { share, members, call, mail } = await build()
    const { owner, projectId } = await share()
    const { ed, com } = await members(owner, projectId, { ed: 'editor', com: 'commenter' })
    await call('POST', `/api/projects/${projectId}/transfer`, { as: owner, body: { userId: com.userId, lang: 'en' } })
    mail.sent.length = 0

    expect(await call('DELETE', `/api/projects/${projectId}/people/${com.userId}`, { as: ed })).toMatchObject({ status: 200 })
    expect(mail.sent).toEqual([])
    expect(await call('GET', `/api/projects/${projectId}`, { as: com })).toMatchObject({ status: 403, json: { error: 'no-access' } })
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json!.transfer).toBeNull()
    expect(await call('POST', `/api/projects/${projectId}/transfer/accept`, { as: com })).toMatchObject({ status: 404 })
  })
})

describe.skipIf(!DatabaseSync)('deleting for everyone (S-8)', () => {
  async function busyProject() {
    const built = await build()
    const { owner, projectId } = await built.share()
    const people = await built.members(owner, projectId, { ed: 'editor', com: 'commenter' })
    await built.call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('newbie')], role: 'viewer', notify: false, note: '', lang: 'en' } })
    await built.call('PUT', `/api/projects/${projectId}/general-access`, { as: owner, body: { access: 'viewer' } })
    await built.call('POST', `/api/projects/${projectId}/transfer`, { as: owner, body: { userId: people.ed.userId, lang: 'en' } })
    return { ...built, owner, projectId, ...people }
  }

  it('when the object cannot finish, the rows stay with only the owner in them, and asking again finishes', async () => {
    const { owner, ed, projectId, call, rooms, sqlite } = await busyProject()
    await call('POST', `/api/projects/${projectId}/trash`, { as: owner })
    rooms.purgeFails = true
    expect(await call('DELETE', `/api/projects/${projectId}`, { as: owner })).toMatchObject({ status: 500, json: { error: 'not-deleted' } })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = ?`, projectId)).toBe(1)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM invitation WHERE project_id = ?`, projectId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM ownership_transfer WHERE project_id = ?`, projectId)).toBe(0)
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json).toMatchObject({ generalAccess: 'off', people: [expect.objectContaining({ userId: owner.userId })] })
    expect(await call('GET', `/api/projects/${projectId}`, { as: ed })).toMatchObject({ status: 403 })

    rooms.purgeFails = false
    expect(await call('DELETE', `/api/projects/${projectId}`, { as: owner })).toMatchObject({ status: 200 })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = ?`, projectId)).toBe(0)
  })

  it('deleting is the owner\'s alone, for everyone, goes the same way, and emails no one (ADR 0236 §1 point 10)', async () => {
    const { owner, ed, com, projectId, call, rooms, sqlite, mail } = await busyProject()
    await call('POST', `/api/projects/${projectId}/trash`, { as: owner })
    expect(await call('DELETE', `/api/projects/${projectId}`, { as: ed })).toMatchObject({ status: 403 })
    expect(await call('DELETE', `/api/projects/${projectId}`, { as: com })).toMatchObject({ status: 403 })
    mail.sent.length = 0
    expect(await call('DELETE', `/api/projects/${projectId}`, { as: owner })).toMatchObject({ status: 200 })
    expect(mail.sent).toEqual([])
    expect(rooms.calls.filter((entry) => entry.url === PROJECT_PURGE_URL)).toHaveLength(1)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = ?`, projectId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = ?`, projectId)).toBe(0)
    expect(await call('DELETE', `/api/projects/${projectId}`, { as: owner })).toMatchObject({ status: 404 })
  })
})

describe.skipIf(!DatabaseSync)('the owner\'s Trash (S-12)', () => {
  it('Move to trash keeps the project open to everyone else until it is deleted forever, and Restore puts it back', async () => {
    const { share, members, call, rooms, sqlite, mail } = await build()
    const { owner, projectId } = await share()
    const { ed, view } = await members(owner, projectId, { ed: 'editor', view: 'viewer' })
    mail.sent.length = 0

    // Only the owner moves it to the Trash, and only from there does Delete forever go.
    expect(await call('POST', `/api/projects/${projectId}/trash`, { as: ed })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('DELETE', `/api/projects/${projectId}`, { as: owner })).toMatchObject({ status: 409, json: { error: 'not-in-trash' } })
    expect(await call('POST', `/api/projects/${projectId}/trash`, { as: owner })).toMatchObject({ status: 200 })

    // The owner's list names it trashed; everyone else keeps their access and their card.
    const mine = (await call('GET', '/api/projects', { as: owner })).json!.projects as Record<string, unknown>[]
    expect(mine).toEqual([expect.objectContaining({ id: projectId, trashedAt: AT })])
    expect((await call('GET', `/api/projects/${projectId}`, { as: ed })).json).toMatchObject({ role: 'editor' })
    expect((await call('GET', `/api/projects/${projectId}`, { as: view })).json).toMatchObject({ role: 'viewer' })
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = ?`, projectId)).toBe(3)
    expect(rooms.calls.filter((entry) => entry.url === PROJECT_PURGE_URL)).toEqual([])
    expect(mail.sent).toEqual([])

    // Restore: out of the Trash, shared as it was.
    expect(await call('POST', `/api/projects/${projectId}/restore`, { as: view })).toMatchObject({ status: 403 })
    expect(await call('POST', `/api/projects/${projectId}/restore`, { as: owner })).toMatchObject({ status: 200 })
    expect(((await call('GET', '/api/projects', { as: owner })).json!.projects as Record<string, unknown>[])[0]).toMatchObject({ trashedAt: null })

    // Into the Trash again, and Delete forever: gone for everyone.
    await call('POST', `/api/projects/${projectId}/trash`, { as: owner })
    expect(await call('DELETE', `/api/projects/${projectId}`, { as: owner, body: { lang: 'en' } })).toMatchObject({ status: 200 })
    expect(await call('GET', `/api/projects/${projectId}`, { as: ed })).toMatchObject({ status: 404 })
    expect((await call('GET', '/api/projects', { as: view })).json!.projects).toEqual([])
    expect(rooms.calls.filter((entry) => entry.url === PROJECT_PURGE_URL)).toHaveLength(1)
  })
})

describe.skipIf(!DatabaseSync)('how long the Trash keeps a shared project (S-12b)', () => {
  const DAY = 24 * 60 * 60 * 1000

  it('deletes it forever 30 days after its owner moved it there, with no email, and nothing sooner', async () => {
    const { share, members, call, rooms, sqlite, mail } = await build()
    const { owner, projectId } = await share()
    await members(owner, projectId, { ed: 'editor' })
    const store = new D1SharingStore(d1OverSqlite(sqlite))
    // Not in the Trash: the purge leaves it, however old it is.
    expect(await purgeTrashedProjects({ store, rooms }, AT + 90 * DAY)).toBe(0)
    await call('POST', `/api/projects/${projectId}/trash`, { as: owner })
    mail.sent.length = 0

    expect(await purgeTrashedProjects({ store, rooms }, AT + 30 * DAY - 1)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = ?`, projectId)).toBe(2)
    expect(rooms.calls.filter((entry) => entry.url === PROJECT_PURGE_URL)).toEqual([])

    expect(await purgeTrashedProjects({ store, rooms }, AT + 30 * DAY)).toBe(1)
    expect(rooms.calls.filter((entry) => entry.url === PROJECT_PURGE_URL).map((entry) => entry.name)).toEqual([projectId])
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = ?`, projectId)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = ?`, projectId)).toBe(0)
    expect(mail.sent).toEqual([])
  })

  // ACCT-1, the ruling of 2026-09-27: a project that arrives from the browser's Trash keeps the
  // time it went there, and its 30 days count from its arrival.
  it("counts the 30 days from its arrival for a project that came from the browser's Trash", async () => {
    const { signIn, call, rooms, sqlite } = await build()
    const owner = await signIn('owner')
    const created = await call('POST', '/api/projects', {
      as: owner,
      body: {
        name: 'Episode 12',
        documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() }],
        collections: {},
        trashedAt: new Date(AT - 40 * DAY).toISOString(),
      },
    })
    expect(created.status).toBe(201)
    const projectId = created.json!.id as string
    const mine = (await call('GET', '/api/projects', { as: owner })).json!.projects
    expect(mine).toEqual([expect.objectContaining({ id: projectId, trashedAt: AT - 40 * DAY })])
    const store = new D1SharingStore(d1OverSqlite(sqlite))

    expect(await purgeTrashedProjects({ store, rooms }, AT + 30 * DAY - 1)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = ?`, projectId)).toBe(1)
    expect(await purgeTrashedProjects({ store, rooms }, AT + 30 * DAY)).toBe(1)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = ?`, projectId)).toBe(0)
  })

  it('keeps the rows, with only the owner in them, when the object cannot be purged, and tries again', async () => {
    const { share, members, call, rooms, sqlite } = await build()
    const { owner, projectId } = await share()
    await members(owner, projectId, { ed: 'editor' })
    await call('POST', `/api/projects/${projectId}/trash`, { as: owner })
    const store = new D1SharingStore(d1OverSqlite(sqlite))
    rooms.purgeFails = true
    expect(await purgeTrashedProjects({ store, rooms }, AT + 31 * DAY)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member WHERE project_id = ?`, projectId)).toBe(1)
    rooms.purgeFails = false
    expect(await purgeTrashedProjects({ store, rooms }, AT + 32 * DAY)).toBe(1)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project WHERE id = ?`, projectId)).toBe(0)
  })
})

describe.skipIf(!DatabaseSync)('general access', () => {
  it('opens the link to anyone signed in at a role, and closes it again', async () => {
    const { share, members, signIn, call, lastAccess } = await build()
    const { owner, projectId } = await share()
    const { view } = await members(owner, projectId, { view: 'viewer' })
    const stranger = await signIn('stranger')
    expect(await call('PUT', `/api/projects/${projectId}/general-access`, { as: view, body: { access: 'editor' } })).toMatchObject({ status: 403 })
    expect(await call('PUT', `/api/projects/${projectId}/general-access`, { as: owner, body: { access: 'owner' } })).toMatchObject({ status: 400 })

    expect(await call('PUT', `/api/projects/${projectId}/general-access`, { as: owner, body: { access: 'commenter' } })).toMatchObject({ status: 200 })
    expect((await call('GET', `/api/projects/${projectId}`, { as: stranger })).json).toMatchObject({ role: 'commenter' })
    expect((await call('GET', `/api/projects/${projectId}/people`, { as: owner })).json).toMatchObject({ generalAccess: 'commenter' })
    expect(lastAccess()).toMatchObject({ generalAccess: 'commenter' })

    expect(await call('PUT', `/api/projects/${projectId}/general-access`, { as: owner, body: { access: 'off' } })).toMatchObject({ status: 200 })
    expect(await call('GET', `/api/projects/${projectId}`, { as: stranger })).toMatchObject({ status: 403 })
    expect(lastAccess()).toMatchObject({ generalAccess: 'off' })
  })

  it("tells someone without an account the project's name and the link's role while the link is open, and nothing more (S-13)", async () => {
    const { share, call } = await build()
    const { owner, projectId } = await share()
    expect(await call('GET', `/api/projects/${projectId}`)).toMatchObject({ status: 401, json: { error: 'signed-out' } })
    expect(await call('GET', '/api/projects/no-such-project')).toMatchObject({ status: 401, json: { error: 'signed-out' } })
    expect(await call('PUT', `/api/projects/${projectId}/general-access`, { as: owner, body: { access: 'editor' } })).toMatchObject({ status: 200 })
    expect(await call('GET', `/api/projects/${projectId}`)).toMatchObject({ status: 200, json: { id: projectId, name: 'Episode 12', role: 'editor' } })
    // Every other route still asks them to sign in: who is in it, and asking for access.
    expect(await call('GET', `/api/projects/${projectId}/people`)).toMatchObject({ status: 401 })
    expect(await call('POST', `/api/projects/${projectId}/requests`, { body: { lang: 'en' } })).toMatchObject({ status: 401 })
    for (let ask = 1; ask < VISITOR_OPENS.max; ask += 1) expect((await call('GET', `/api/projects/${projectId}`)).status).toBe(200)
    expect(await call('GET', `/api/projects/${projectId}`)).toMatchObject({ status: 429, json: { error: 'rate-limited' } })
  })
})

describe.skipIf(!DatabaseSync)('asking for access', () => {
  it('emails the owner and every editor, lists the request for them alone, and approving shares at the role chosen', async () => {
    const { share, members, signIn, call, mail, lastAccess } = await build()
    const { owner, projectId } = await share()
    const { ed, view } = await members(owner, projectId, { ed: 'editor', com: 'commenter', view: 'viewer' })
    const stranger = await signIn('stranger')

    expect(await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en' } })).toMatchObject({ status: 200 })
    expect(mail.sent.map((sent) => sent.to).sort()).toEqual([email('ed'), email('owner')])
    expect(mail.sent[0]!.subject).toBe(`${email('stranger')} asked for access to Episode 12`)
    // S-16: the project's object hears how many wait, for the dot on Share.
    expect(lastAccess()).toMatchObject({ requestsWaiting: 1 })
    expect(await call('POST', `/api/projects/${projectId}/requests`, { as: ed, body: { lang: 'en' } })).toMatchObject({ status: 409, json: { error: 'has-access' } })

    expect(await call('GET', `/api/projects/${projectId}/requests`, { as: view })).toMatchObject({ status: 403 })
    const waiting = await call('GET', `/api/projects/${projectId}/requests`, { as: ed })
    expect(waiting.json).toEqual({ requests: [{ userId: stranger.userId, name: email('stranger'), email: email('stranger'), createdAt: AT, note: '' }] })

    mail.sent.length = 0
    expect(await call('POST', `/api/projects/${projectId}/requests/${stranger.userId}/approve`, { as: ed, body: { role: 'commenter', lang: 'en' } })).toMatchObject({ status: 200 })
    expect((await call('GET', `/api/projects/${projectId}`, { as: stranger })).json).toMatchObject({ role: 'commenter' })
    expect((await call('GET', `/api/projects/${projectId}/requests`, { as: owner })).json).toEqual({ requests: [] })
    expect(mail.sent.map((sent) => [sent.to, sent.subject])).toEqual([[email('stranger'), `${email('ed')} shared a project with you`]])
    expect(lastAccess()).toMatchObject({ requestsWaiting: 0, members: expect.objectContaining({ [stranger.userId]: 'commenter' }) })
    expect(await call('POST', `/api/projects/${projectId}/requests/${stranger.userId}/approve`, { as: owner, body: { role: 'editor', lang: 'en' } })).toMatchObject({ status: 404 })
  })

  it('carries the note the person added to the request, and refuses one too long (S-12)', async () => {
    const { share, members, signIn, call, mail } = await build()
    const { owner, projectId } = await share()
    await members(owner, projectId, { ed: 'editor' })
    const stranger = await signIn('stranger')
    mail.sent.length = 0
    expect(await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en', note: '  I edit the next episode.  ' } })).toMatchObject({ status: 200 })
    expect(mail.sent).toHaveLength(2)
    for (const sent of mail.sent) {
      expect(sent.text).toContain('\n\nI edit the next episode.\n\n')
      expect(sent.html).toContain('I edit the next episode.')
    }
    expect(await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en', note: 'x'.repeat(2001) } })).toMatchObject({ status: 400 })
    // S-16: the request keeps its note for the Share dialog; asking again keeps the new one.
    const listed = async () => (await call('GET', `/api/projects/${projectId}/requests`, { as: owner })).json!.requests as { note: string }[]
    expect((await listed()).map((request) => request.note)).toEqual(['I edit the next episode.'])
    await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en', note: 'أحرر الحلقة القادمة.' } })
    expect((await listed()).map((request) => request.note)).toEqual(['أحرر الحلقة القادمة.'])
  })

  it('approves without an email when Notify is unticked, and a denial sends nothing (S-16)', async () => {
    const { share, signIn, call, mail, lastAccess } = await build()
    const { owner, projectId } = await share()
    const sam = await signIn('stranger')
    const cy = await signIn('newbie')
    await call('POST', `/api/projects/${projectId}/requests`, { as: sam, body: { lang: 'en' } })
    await call('POST', `/api/projects/${projectId}/requests`, { as: cy, body: { lang: 'en' } })
    expect(lastAccess()).toMatchObject({ requestsWaiting: 2 })
    mail.sent.length = 0
    expect(await call('POST', `/api/projects/${projectId}/requests/${sam.userId}/approve`, { as: owner, body: { role: 'viewer', notify: false, lang: 'en' } })).toMatchObject({ status: 200 })
    expect((await call('GET', `/api/projects/${projectId}`, { as: sam })).json).toMatchObject({ role: 'viewer' })
    expect(mail.sent).toEqual([])
    expect(lastAccess()).toMatchObject({ requestsWaiting: 1 })
    expect(await call('POST', `/api/projects/${projectId}/requests/${cy.userId}/decline`, { as: owner, body: { notify: true } })).toMatchObject({ status: 200 })
    expect(mail.sent).toEqual([])
    expect(lastAccess()).toMatchObject({ requestsWaiting: 0 })
    expect(await call('POST', `/api/projects/${projectId}/requests/${cy.userId}/approve`, { as: owner, body: { role: 'viewer', notify: 'yes' } })).toMatchObject({ status: 400 })
  })

  it('lets a viewer or a commenter ask to edit, and approving gives them the role chosen (S-6b)', async () => {
    const { share, members, call, mail, lastAccess } = await build()
    const { owner, projectId } = await share()
    const { view, com } = await members(owner, projectId, { ed: 'editor', com: 'commenter', view: 'viewer' })
    mail.sent.length = 0
    expect(await call('POST', `/api/projects/${projectId}/requests`, { as: view, body: { lang: 'en' } })).toMatchObject({ status: 200 })
    expect(await call('POST', `/api/projects/${projectId}/requests`, { as: com, body: { lang: 'en' } })).toMatchObject({ status: 200 })
    expect(mail.sent.map((sent) => sent.to).sort()).toEqual([email('ed'), email('ed'), email('owner'), email('owner')])
    // Someone who already has a role asks to edit, and the email says so (S-8).
    expect(mail.sent[0]!.subject).toBe(`${email('view')} asked to edit Episode 12`)
    const waiting = await call('GET', `/api/projects/${projectId}/requests`, { as: owner })
    expect((waiting.json!.requests as { userId: string }[]).map((request) => request.userId).sort()).toEqual([com.userId, view.userId].sort())

    expect(await call('POST', `/api/projects/${projectId}/requests/${view.userId}/approve`, { as: owner, body: { role: 'editor', lang: 'en' } })).toMatchObject({ status: 200 })
    expect((await call('GET', `/api/projects/${projectId}`, { as: view })).json).toMatchObject({ role: 'editor' })
    expect(lastAccess()).toMatchObject({ members: expect.objectContaining({ [view.userId]: 'editor' }) })
    expect(await call('POST', `/api/projects/${projectId}/requests/${com.userId}/decline`, { as: owner })).toMatchObject({ status: 200 })
    expect((await call('GET', `/api/projects/${projectId}`, { as: com })).json).toMatchObject({ role: 'commenter' })
    expect(await call('POST', `/api/projects/${projectId}/requests`, { as: view, body: { lang: 'en' } })).toMatchObject({ status: 409, json: { error: 'has-access' } })
  })

  it('declining leaves the person without access, and they may ask again', async () => {
    const { share, signIn, call } = await build()
    const { owner, projectId } = await share()
    const stranger = await signIn('stranger')
    await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en' } })
    expect(await call('POST', `/api/projects/${projectId}/requests/${stranger.userId}/decline`, { as: owner })).toMatchObject({ status: 200 })
    expect(await call('GET', `/api/projects/${projectId}`, { as: stranger })).toMatchObject({ status: 403 })
    expect((await call('GET', `/api/projects/${projectId}/requests`, { as: owner })).json).toEqual({ requests: [] })
    await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en' } })
    expect((await call('GET', `/api/projects/${projectId}/requests`, { as: owner })).json!.requests).toHaveLength(1)
  })
})

describe.skipIf(!DatabaseSync)('the studio\'s origin', () => {
  it('answers a preflight for a role change or a removal from the studio, and refuses any other site', async () => {
    const { call } = await build()
    const preflight = await call('OPTIONS', '/api/projects/p/people/u')
    expect(preflight.status).toBe(204)
    expect(preflight.headers.get('Access-Control-Allow-Methods')).toBe('GET, POST, PUT, DELETE, OPTIONS')
    expect(preflight.headers.get('Access-Control-Allow-Credentials')).toBe('true')
    expect((await call('GET', '/api/projects', { origin: 'https://evil.example' })).status).toBe(403)
  })
})

/**
 * G-3 (ADR 0240 §2): a failure these routes swallow leaves one line in Workers Logs, with the
 * project's id and the error's name and code, and never an address, a note or the error's own
 * message, which here holds an address on purpose.
 */
describe.skipIf(!DatabaseSync)('a failure the routes swallow, in the log', () => {
  const unreachable = () => Object.assign(new Error('could not reach newbie@example.com'), { code: 'E_RATE_LIMIT_EXCEEDED' })

  it('an invitation email that does not go: one line for it, and the share still stands', async () => {
    const { share, call, mail } = await build()
    const { owner, projectId } = await share()
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const send = vi.spyOn(mail, 'send').mockRejectedValue(unreachable())
    try {
      const invited = await call('POST', `/api/projects/${projectId}/people`, {
        as: owner,
        body: { emails: [email('newbie')], role: 'editor', notify: true, note: 'A private note.', lang: 'en' },
      })
      expect(invited).toMatchObject({ status: 200, json: { invited: [email('newbie')] } })
      expect(log).toHaveBeenCalledTimes(1)
      expect(log).toHaveBeenCalledWith({ failure: 'sharing-email', projectId: null, name: 'Error', code: 'E_RATE_LIMIT_EXCEEDED' })
      const logged = loggedText(log.mock.calls)
      expect(logged).not.toContain('@')
      expect(logged).not.toContain('A private note.')
    } finally {
      send.mockRestore()
      log.mockRestore()
    }
  })

  it('a project\'s object that cannot be told who may be in it, or cannot be deleted', async () => {
    const { share, signIn, call, rooms } = await build()
    const { owner, projectId } = await share()
    await signIn('ed')
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const get = vi.spyOn(rooms, 'get').mockReturnValue({ fetch: async () => { throw unreachable() } })
    try {
      const invited = await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email('ed')], role: 'editor', notify: false, note: '', lang: 'en' } })
      expect(invited).toMatchObject({ status: 200, json: { added: [email('ed')] } })
      expect(log).toHaveBeenLastCalledWith({ failure: 'project-access', projectId, name: 'Error', code: 'E_RATE_LIMIT_EXCEEDED' })
      await call('POST', `/api/projects/${projectId}/trash`, { as: owner })
      expect(await call('DELETE', `/api/projects/${projectId}`, { as: owner })).toMatchObject({ status: 500, json: { error: 'not-deleted' } })
      expect(log).toHaveBeenCalledWith({ failure: 'project-purge', projectId, name: 'Error', code: 'E_RATE_LIMIT_EXCEEDED' })
      expect(loggedText(log.mock.calls)).not.toContain('@')
    } finally {
      get.mockRestore()
      log.mockRestore()
    }
  })
})

describe('the close code a removed person\'s socket gets', () => {
  it('is an application code after HTTP 403', () => {
    expect(ACCESS_ENDED_CLOSE_CODE).toBe(4403)
  })
})

describe.skipIf(!DatabaseSync)('limits on use (G-2; ADR 0240 point 4, as ADR 0248 and ADR 0249 amend it)', () => {
  const HOUR = 3_600_000
  const invite = (to: string[]) => ({ emails: to.map(email), role: 'editor' as const, notify: true, note: '', lang: 'en' })

  it('stops a Send that would pass 50 invitations in 24 hours, storing and sending nothing', async () => {
    const { share, call, mail, sqlite, clock } = await build()
    const { owner, projectId } = await share()
    sqlite.prepare('INSERT INTO sent_by_person (user_id, hour, count) VALUES (?, ?, ?)').run(owner.userId, hourOf(clock.now) - 23, 49)
    const over = await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['newbie', 'stranger']) })
    expect(over).toMatchObject({ status: 429, json: { error: 'sharing-quota' } })
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM invitation')).toBe(0)
    expect(mail.sent).toEqual([])
    // One more fits; then none.
    expect((await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['newbie']) })).status).toBe(200)
    expect((await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['stranger']) })).status).toBe(429)
    // The window slides: an hour on, the 49 are 24 hours old and no longer count.
    clock.now += HOUR
    expect((await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['stranger']) })).status).toBe(200)
  })

  it('allows 50 a day however old the account is', async () => {
    const { share, call, sqlite, clock } = await build()
    const { owner, projectId } = await share()
    sqlite.prepare('UPDATE "user" SET createdAt = ? WHERE id = ?').run(new Date(clock.now - 365 * 24 * HOUR).toISOString(), owner.userId)
    sqlite.prepare('INSERT INTO sent_by_person (user_id, hour, count) VALUES (?, ?, ?)').run(owner.userId, hourOf(clock.now), 49)
    expect((await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['newbie']) })).status).toBe(200)
    expect((await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['stranger']) })).status).toBe(429)
  })

  it('keeps a project to 20 people and 20 invitations waiting', async () => {
    const { share, signIn, call, sqlite } = await build()
    const { owner, projectId } = await share()
    for (let index = 0; index < 18; index += 1) {
      insertUser(sqlite, `filler-${index}`)
      insertMember(sqlite, projectId, `filler-${index}`, 'viewer')
    }
    await signIn('ed')
    await signIn('com')
    // 19 people now: one more is 20, two more is 21.
    expect(await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['ed', 'com']) })).toMatchObject({ status: 409, json: { error: 'project-full' } })
    expect((await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['ed']) })).status).toBe(200)
    // Waiting invitations are counted apart from the people.
    const { projectId: second } = await (async () => {
      const created = await call('POST', '/api/projects', { as: owner, body: { name: 'Two', documents: [], collections: {} } })
      return { projectId: created.json!.id as string }
    })()
    for (let index = 0; index < 20; index += 1) {
      sqlite.prepare(`INSERT INTO invitation (id, project_id, email, role, invited_by, token_hash, created_at, expires_at, accepted_at) VALUES (?, ?, ?, 'viewer', ?, ?, 0, 0, NULL)`)
        .run(`w-${index}`, second, `waiting-${index}@example.com`, owner.userId, `w-${index}`)
    }
    expect(await call('POST', `/api/projects/${second}/people`, { as: owner, body: invite(['newbie']) })).toMatchObject({ status: 409, json: { error: 'project-full' } })
  })

  it('counts a project once, when someone else is first added, 20 an hour; moving projects to the account is never counted', async () => {
    const { signIn, call, clock } = await build()
    const owner = await signIn('owner')
    await signIn('ed')
    const ids: string[] = []
    // 25 projects arrive on the account in one hour: none is refused (ADR 0248 point 9).
    for (let index = 0; index < 25; index += 1) {
      const created = await call('POST', '/api/projects', { as: owner, body: { name: `Project ${index}`, documents: [], collections: {} } })
      expect(created.status).toBe(201)
      ids.push(created.json!.id as string)
    }
    for (const projectId of ids.slice(0, 20)) {
      expect((await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { ...invite(['ed']), notify: false } })).status).toBe(200)
    }
    expect(await call('POST', `/api/projects/${ids[20]}/people`, { as: owner, body: { ...invite(['ed']), notify: false } })).toMatchObject({ status: 429, json: { error: 'sharing-quota' } })
    // A project already shared takes more people without counting again.
    expect((await call('POST', `/api/projects/${ids[0]}/people`, { as: owner, body: { ...invite(['newbie']), notify: false } })).status).toBe(200)
    // The next hour it may be shared.
    clock.now += HOUR
    expect((await call('POST', `/api/projects/${ids[20]}/people`, { as: owner, body: { ...invite(['ed']), notify: false } })).status).toBe(200)
  })

  it('counts an access request once, and sends no second email while the first still waits', async () => {
    const { share, signIn, call, mail, sqlite } = await build()
    const { projectId } = await share()
    const stranger = await signIn('stranger')
    expect((await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en' } })).json).toEqual({ ok: true })
    expect((await call('POST', `/api/projects/${projectId}/requests`, { as: stranger, body: { lang: 'en' } })).json).toEqual({ ok: true })
    expect(mail.sent).toHaveLength(1)
    expect(count(sqlite, 'SELECT COALESCE(SUM(count), 0) AS n FROM sent_by_person WHERE user_id = ?', stranger.userId)).toBe(1)
  })

  it('counts an ownership offer as one invitation', async () => {
    const { share, members, call, sqlite, clock, mail } = await build()
    const { owner, projectId } = await share()
    const { ed } = await members(owner, projectId, { ed: 'editor' })
    sqlite.prepare('INSERT INTO sent_by_person (user_id, hour, count) VALUES (?, ?, ?) ON CONFLICT (user_id, hour) DO UPDATE SET count = excluded.count').run(owner.userId, hourOf(clock.now), 50)
    expect(await call('POST', `/api/projects/${projectId}/transfer`, { as: owner, body: { userId: ed.userId, lang: 'en' } })).toMatchObject({ status: 429, json: { error: 'sharing-quota' } })
    expect(mail.sent).toEqual([])
  })

  it('refuses a project that would take its owner past 1 GB', async () => {
    const { share, call, sqlite } = await build()
    const { owner, projectId } = await share()
    sqlite.prepare('UPDATE shared_project SET bytes = ? WHERE id = ?').run(LIMITS_ON_USE.storageBytes - 10, projectId)
    const refused = await call('POST', '/api/projects', { as: owner, body: { name: 'One more', documents: [], collections: {} } })
    expect(refused).toMatchObject({ status: 413, json: { error: 'storage-full' } })
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM shared_project')).toBe(1)
  })

  it('refuses a project whose kept files would take its owner past 1 GB, before anything is made (ADR 0248 point 5)', async () => {
    const { share, call, sqlite } = await build()
    const { owner, projectId } = await share()
    sqlite.prepare('UPDATE shared_project SET bytes = ? WHERE id = ?').run(LIMITS_ON_USE.storageBytes - 100_000, projectId)
    const seed = { name: 'With its files', documents: [], collections: {} }
    const refused = await call('POST', '/api/projects', { as: owner, body: { ...seed, fileBytes: 200_000 } })
    expect(refused).toMatchObject({ status: 413, json: { error: 'storage-full' } })
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM shared_project')).toBe(1)
    expect((await call('POST', '/api/projects', { as: owner, body: { ...seed, fileBytes: 1_000 } })).status).toBe(201)
    expect((await call('POST', '/api/projects', { as: owner, body: { ...seed, fileBytes: -1 } })).status).toBe(400)
    expect((await call('POST', '/api/projects', { as: owner, body: { ...seed, fileBytes: '1000' } })).status).toBe(400)
  })

  it('forgets a person\'s counts with their account', async () => {
    const { share, call, sqlite } = await build()
    const { owner, projectId } = await share()
    await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: invite(['newbie']) })
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM sent_by_person WHERE user_id = ?', owner.userId)).toBe(1)
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM shared_by_person WHERE user_id = ?', owner.userId)).toBe(1)
    const { D1ProjectStore: Store } = await import('./projectsStore')
    const { d1OverSqlite: over } = await import('./testSupport/sqliteD1')
    await new Store(over(sqlite)).removePersonFromProjects(owner.userId)
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM sent_by_person WHERE user_id = ?', owner.userId)).toBe(0)
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM shared_by_person WHERE user_id = ?', owner.userId)).toBe(0)
  })
})
