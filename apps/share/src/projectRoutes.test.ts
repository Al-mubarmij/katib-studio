/**
 * The project server's two routes (S-3): `GET /api/projects/:id/live` opens a socket only for
 * a signed-in person with a role on the project, and `POST /api/projects` shares a project.
 * Real Better Auth over a D1-shaped SQLite database with every migration applied, as
 * `accounts.test.ts` runs it, so the session a route reads is a real one from a real sign-in;
 * the project's Durable Object is a fake that records what it is handed (a Worker cannot build
 * a 101 response outside the Workers runtime, as `index.test.ts` notes), and so is the socket
 * closed at once for a studio the server cannot serve (G-1): it records its close code, and the
 * live smoke run (`scripts/smoke.mjs`) checks the real one. Skips itself where `node:sqlite` is
 * missing.
 */

import { describe, expect, it } from 'vitest'
import { handleAccountRequest } from './accountRoutes'
import { buildAuth, sessionReader } from './auth'
import { RecordingEmailSender } from './email'
import { SERVER_BEHIND_CLOSE_CODE, SHARED_PROJECT_PROTOCOL, UPDATE_REQUIRED_CLOSE_CODE } from '@katib/core/sharedProject'
import { handleProjectRequest, PROJECT_CREATE_URL, PROJECT_HEADERS, type ProjectRouteDeps, type ProjectRoomNamespace } from './projectRoutes'
import { D1ProjectStore } from './projectsStore'
import { readSignInSwitch } from './signInSwitch'
import { count, insertMember, insertProject } from './testSupport/projectFixtures'
import { makeDoc } from './testSupport/projectRoomFakes'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()

const STUDIO = 'https://app.katibstudio.com'
const SERVER = 'https://share.katibstudio.com'
/** A test value only; the real one is a Worker secret set at deploy. */
const TEST_SECRET = 'test-only-secret-7f3a9c1e5b8d2f4a6c0e9b7d5f3a1c8e'
const SESSION_COOKIE = '__Secure-better-auth.session_token'

interface RoomCall {
  name: string
  url: string
  method: string
  headers: Headers
  body: string
}

function fakeRooms(answer: (call: RoomCall) => Response): ProjectRoomNamespace & { calls: RoomCall[] } {
  const calls: RoomCall[] = []
  return {
    calls,
    idFromName: (name) => ({ name }),
    get: (id) => ({
      async fetch(request: Request) {
        const call = { name: (id as { name: string }).name, url: request.url, method: request.method, headers: request.headers, body: await request.text() }
        calls.push(call)
        return answer(call)
      },
    }),
  }
}

async function build(options: { roomAnswer?: (call: RoomCall) => Response; signInConfigured?: boolean } = {}) {
  const sqlite = migratedSqlite(DatabaseSync!)
  const db = d1OverSqlite(sqlite)
  const sender = new RecordingEmailSender()
  const allow = 'owner@example.com,member@example.com,stranger@example.com'
  const signInSwitch = readSignInSwitch({ SIGN_IN_ALLOW: allow })
  const makeAuth = () =>
    buildAuth({
      database: db,
      secret: TEST_SECRET,
      baseURL: SERVER,
      trustedOrigins: [STUDIO],
      signInSwitch,
      emailSender: sender,
      emailFrom: 'no-reply@katibstudio.com',
      google: null,
      projects: new D1ProjectStore(db),
    })
  const rooms = fakeRooms(options.roomAnswer ?? ((call) => new Response(call.url === PROJECT_CREATE_URL ? 'created' : 'upgraded', { status: call.url === PROJECT_CREATE_URL ? 201 : 200 })))
  let ids = 0
  /** Each socket opened and closed at once (G-1), by its close code and reason. */
  const closed: { code: number; reason: string }[] = []
  const deps: ProjectRouteDeps = {
    allowedOrigins: [STUDIO],
    sessions: options.signInConfigured === false ? null : sessionReader(makeAuth()),
    projects: new D1ProjectStore(db),
    rooms,
    newProjectId: () => `shared-${(ids += 1)}`,
    nowMs: () => 1_790_000_000_000,
    closedSocket: (code, reason) => {
      closed.push({ code, reason })
      return new Response(`closed ${code}`, { status: 200 })
    },
  }

  async function signIn(email: string): Promise<{ cookie: string; userId: string; name: string }> {
    const accountDeps = {
      allowedOrigins: [STUDIO],
      signInSwitch,
      buildAuth: makeAuth,
      googleOffered: false,
      projects: new D1ProjectStore(db),
    }
    const post = (path: string, body: unknown) =>
      handleAccountRequest(
        new Request(`${SERVER}${path}`, {
          method: 'POST',
          headers: { Origin: STUDIO, 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.9' },
          body: JSON.stringify(body),
        }),
        new URL(`${SERVER}${path}`),
        accountDeps,
      )
    await post('/api/auth/email-otp/send-verification-otp', { email, type: 'sign-in' })
    const message = [...sender.sent].reverse().find((sent) => sent.to === email)!
    const code = /\b(\d{6})\b/.exec(message.text)![1]!
    const signedIn = (await post('/api/auth/sign-in/email-otp', { email, otp: code }))!
    const json = (await signedIn.json()) as { user: { id: string; name: string } }
    const setCookie = signedIn.headers.getSetCookie().find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`))!
    return { cookie: setCookie.split(';')[0]!, userId: json.user.id, name: json.user.name }
  }

  /** The protocol a request says: the current one, as the studio says it on every request
   *  (`sharingClient.ts`), unless a test names another; `null` says none. */
  const saying = (protocol: string | null | undefined): string => {
    const said = protocol === undefined ? String(SHARED_PROJECT_PROTOCOL) : protocol
    return said === null ? '' : `?protocol=${said}`
  }

  function live(
    projectId: string,
    options: { cookie?: string; origin?: string | null; upgrade?: boolean; extraHeaders?: Record<string, string>; protocol?: string | null } = {},
  ) {
    const headers = new Headers(options.extraHeaders)
    if (options.upgrade !== false) headers.set('Upgrade', 'websocket')
    const origin = options.origin === undefined ? STUDIO : options.origin
    if (origin) headers.set('Origin', origin)
    if (options.cookie) headers.set('Cookie', options.cookie)
    const url = new URL(`${SERVER}/api/projects/${projectId}/live${saying(options.protocol)}`)
    return handleProjectRequest(new Request(url, { headers }), url, deps)
  }

  function create(body: unknown, options: { cookie?: string; origin?: string | null; protocol?: string | null } = {}) {
    const headers = new Headers({ 'Content-Type': 'application/json' })
    const origin = options.origin === undefined ? STUDIO : options.origin
    if (origin) headers.set('Origin', origin)
    if (options.cookie) headers.set('Cookie', options.cookie)
    const url = new URL(`${SERVER}/api/projects${saying(options.protocol)}`)
    return handleProjectRequest(new Request(url, { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) }), url, deps)
  }

  return { sqlite, rooms, deps, closed, signIn, live, create }
}

const PROJECT_BODY = {
  name: 'Episode 12',
  documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() }],
  collections: { comments: { c1: { documentId: 'd1', text: 'hi' } } },
}

describe.skipIf(!DatabaseSync)('GET /api/projects/:id/live', () => {
  it('lets in a member, handing the object their id, name and role in headers it sets itself', async () => {
    const { sqlite, rooms, signIn, live } = await build()
    const owner = await signIn('owner@example.com')
    const member = await signIn('member@example.com')
    insertProject(sqlite, 'p1', owner.userId)
    insertMember(sqlite, 'p1', member.userId, 'viewer')

    // A header the request carried itself is dropped, never passed on.
    const response = (await live('p1', { cookie: member.cookie, extraHeaders: { [PROJECT_HEADERS.role]: 'owner', [PROJECT_HEADERS.userId]: owner.userId } }))!
    expect(response.status).toBe(200)
    expect(rooms.calls).toHaveLength(1)
    const call = rooms.calls[0]!
    expect(call.name).toBe('p1')
    expect(call.headers.get('Upgrade')).toBe('websocket')
    expect(call.headers.get(PROJECT_HEADERS.projectId)).toBe('p1')
    expect(call.headers.get(PROJECT_HEADERS.userId)).toBe(member.userId)
    expect(call.headers.get(PROJECT_HEADERS.role)).toBe('viewer')
    // The name the others see: an account made by a code has none yet, so its address (S-18).
    expect(member.name).toBe('')
    expect(decodeURIComponent(call.headers.get(PROJECT_HEADERS.userName)!)).toBe('member@example.com')
  })

  it('does not open a socket for a signed-in person with no role on the project', async () => {
    const { sqlite, rooms, signIn, live } = await build()
    const owner = await signIn('owner@example.com')
    const stranger = await signIn('stranger@example.com')
    insertProject(sqlite, 'p1', owner.userId)
    expect((await live('p1', { cookie: stranger.cookie }))!.status).toBe(403)
    expect((await live('no-such-project', { cookie: owner.cookie }))!.status).toBe(403)
    expect(rooms.calls).toHaveLength(0)
  })

  it('lets in anyone signed in when the project\'s link gives a role, at that role', async () => {
    const { sqlite, rooms, signIn, live } = await build()
    const owner = await signIn('owner@example.com')
    const stranger = await signIn('stranger@example.com')
    insertProject(sqlite, 'p1', owner.userId, 'commenter')
    expect((await live('p1', { cookie: stranger.cookie }))!.status).toBe(200)
    expect(rooms.calls[0]!.headers.get(PROJECT_HEADERS.role)).toBe('commenter')
  })

  it('refuses someone signed out, an unlisted site, a request that is not a WebSocket, and a server with no sign-in', async () => {
    const { sqlite, rooms, signIn, live } = await build()
    const owner = await signIn('owner@example.com')
    insertProject(sqlite, 'p1', owner.userId)
    expect((await live('p1'))!.status).toBe(401)
    expect((await live('p1', { cookie: `${SESSION_COOKIE}=forged.value` }))!.status).toBe(401)
    expect((await live('p1', { cookie: owner.cookie, origin: 'https://evil.example' }))!.status).toBe(403)
    expect((await live('p1', { cookie: owner.cookie, origin: null }))!.status).toBe(403)
    expect((await live('p1', { cookie: owner.cookie, upgrade: false }))!.status).toBe(426)
    expect(rooms.calls).toHaveLength(0)
    const unconfigured = await build({ signInConfigured: false })
    expect((await unconfigured.live('p1', { cookie: owner.cookie }))!.status).toBe(503)
  })
})

describe.skipIf(!DatabaseSync)('POST /api/projects', () => {
  it('creates the project with the person as its owner and fills its object from what they sent', async () => {
    const { sqlite, rooms, signIn, create } = await build()
    const owner = await signIn('owner@example.com')
    const response = (await create(PROJECT_BODY, { cookie: owner.cookie }))!
    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ id: 'shared-1' })
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
    expect(response.headers.get('Access-Control-Allow-Credentials')).toBe('true')
    expect(sqlite.prepare(`SELECT name, owner_user_id, general_access FROM shared_project WHERE id = 'shared-1'`).get()).toEqual({
      name: 'Episode 12',
      owner_user_id: owner.userId,
      general_access: 'off',
    })
    expect(sqlite.prepare(`SELECT user_id, role FROM project_member WHERE project_id = 'shared-1'`).all()).toEqual([{ user_id: owner.userId, role: 'owner' }])
    const call = rooms.calls[0]!
    expect(call).toMatchObject({ name: 'shared-1', url: PROJECT_CREATE_URL, method: 'POST' })
    expect(call.headers.get(PROJECT_HEADERS.projectId)).toBe('shared-1')
    expect(call.headers.get(PROJECT_HEADERS.userId)).toBe(owner.userId)
    expect(JSON.parse(call.body)).toEqual(PROJECT_BODY)
  })

  it("keeps the project's type as its own record names it, for each person's list (S-12b)", async () => {
    const { sqlite, signIn, create } = await build()
    const owner = await signIn('owner@example.com')
    const typed = { ...PROJECT_BODY, collections: { ...PROJECT_BODY.collections, project: { p1: { title: 'Episode 12', metadata: { projectTypeId: 'project.long-video' } } } } }
    expect((await create(typed, { cookie: owner.cookie }))!.status).toBe(201)
    expect(sqlite.prepare(`SELECT project_type FROM shared_project WHERE id = 'shared-1'`).get()).toEqual({ project_type: 'project.long-video' })
    // A record that names no type, or not as an id, leaves it empty.
    expect((await create(PROJECT_BODY, { cookie: owner.cookie }))!.status).toBe(201)
    const untyped = { ...PROJECT_BODY, collections: { project: { p1: { title: 'x', metadata: { projectTypeId: 7 } } } } }
    expect((await create(untyped, { cookie: owner.cookie }))!.status).toBe(201)
    expect(sqlite.prepare(`SELECT project_type FROM shared_project WHERE id != 'shared-1' ORDER BY id`).all()).toEqual([{ project_type: null }, { project_type: null }])
  })

  it("puts a project from the browser's Trash in its owner's Trash, with its time, never later than now (ACCT-1)", async () => {
    const { sqlite, rooms, signIn, create } = await build()
    const owner = await signIn('owner@example.com')
    const NOW = 1_790_000_000_000
    const DAY = 86_400_000
    const trashed = { ...PROJECT_BODY, trashedAt: new Date(NOW - 5 * DAY).toISOString() }
    expect((await create(trashed, { cookie: owner.cookie }))!.status).toBe(201)
    expect((await create({ ...PROJECT_BODY, trashedAt: new Date(NOW + DAY).toISOString() }, { cookie: owner.cookie }))!.status).toBe(201)
    expect((await create(PROJECT_BODY, { cookie: owner.cookie }))!.status).toBe(201)
    expect(sqlite.prepare(`SELECT id, trashed_at, created_at FROM shared_project ORDER BY id`).all()).toEqual([
      { id: 'shared-1', trashed_at: NOW - 5 * DAY, created_at: NOW },
      { id: 'shared-2', trashed_at: NOW, created_at: NOW },
      { id: 'shared-3', trashed_at: null, created_at: NOW },
    ])
    // The object is handed what was sent, and reads the time again itself.
    expect(JSON.parse(rooms.calls[0]!.body)).toEqual(trashed)
    expect((await create({ ...PROJECT_BODY, trashedAt: 'last week' }, { cookie: owner.cookie }))!.status).toBe(400)
    expect(sqlite.prepare(`SELECT COUNT(*) AS n FROM shared_project`).get()).toEqual({ n: 3 })
  })

  it('refuses a body that is not a project, and stores nothing', async () => {
    const { sqlite, rooms, signIn, create } = await build()
    const owner = await signIn('owner@example.com')
    expect((await create('not json', { cookie: owner.cookie }))!.status).toBe(400)
    expect((await create({ ...PROJECT_BODY, documents: [{ documentId: 'd1', doc: { type: 'paragraph' } }] }, { cookie: owner.cookie }))!.status).toBe(400)
    expect((await create({ ...PROJECT_BODY, collections: { comments: { c1: { text: 'x'.repeat(2_000_000) } } } }, { cookie: owner.cookie }))!.status).toBe(413)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project`)).toBe(0)
    expect(rooms.calls).toHaveLength(0)
  })

  it('takes the row back when the object could not store the project', async () => {
    const { sqlite, signIn, create } = await build({ roomAnswer: () => new Response('no', { status: 500 }) })
    const owner = await signIn('owner@example.com')
    expect((await create(PROJECT_BODY, { cookie: owner.cookie }))!.status).toBe(500)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project`)).toBe(0)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM project_member`)).toBe(0)
  })

  it('refuses someone signed out and an unlisted site, and answers the studio\'s preflight', async () => {
    const { signIn, create, deps } = await build()
    const owner = await signIn('owner@example.com')
    expect((await create(PROJECT_BODY))!.status).toBe(401)
    expect((await create(PROJECT_BODY, { cookie: owner.cookie, origin: 'https://evil.example' }))!.status).toBe(403)
    const url = new URL(`${SERVER}/api/projects`)
    const preflight = (await handleProjectRequest(new Request(url, { method: 'OPTIONS', headers: { Origin: STUDIO } }), url, deps))!
    expect(preflight.status).toBe(204)
    expect(preflight.headers.get('Access-Control-Allow-Credentials')).toBe('true')
    const other = new URL(`${SERVER}/api/projects/p1/history`)
    expect((await handleProjectRequest(new Request(other), other, deps))!.status).toBe(404)
    const elsewhere = new URL(`${SERVER}/api/projectsx`)
    expect(await handleProjectRequest(new Request(elsewhere), elsewhere, deps)).toBeNull()
  })
})

/**
 * A version on the wire (G-1; ADR 0240 §1, D-1): a studio says its protocol in the address; one
 * that says none speaks 1, as every studio before G-1 does. The server stopped serving 1 at 2
 * (ADR 0245 §5).
 */
describe.skipIf(!DatabaseSync)('the protocol a studio says (G-1)', () => {
  it('lets in a studio that says the current protocol', async () => {
    const { sqlite, rooms, closed, signIn, live } = await build()
    const owner = await signIn('owner@example.com')
    insertProject(sqlite, 'p1', owner.userId)
    expect((await live('p1', { cookie: owner.cookie, protocol: String(SHARED_PROJECT_PROTOCOL) }))!.status).toBe(200)
    expect(rooms.calls).toHaveLength(1)
    expect(closed).toEqual([])
  })

  it('closes a socket with 4426 for a studio on protocol 1 or that says none, even signed in (ADR 0245 §5)', async () => {
    const { sqlite, rooms, closed, signIn, live, create } = await build()
    const owner = await signIn('owner@example.com')
    insertProject(sqlite, 'p1', owner.userId)
    expect((await live('p1', { cookie: owner.cookie, protocol: '1' }))!.status).toBe(200)
    expect((await live('p1', { cookie: owner.cookie, protocol: null }))!.status).toBe(200)
    expect(closed).toEqual([
      { code: UPDATE_REQUIRED_CLOSE_CODE, reason: 'Update required' },
      { code: UPDATE_REQUIRED_CLOSE_CODE, reason: 'Update required' },
    ])
    expect(rooms.calls).toHaveLength(0)
    expect((await create(PROJECT_BODY, { cookie: owner.cookie, protocol: '1' }))!.status).toBe(426)
    expect((await create(PROJECT_BODY, { cookie: owner.cookie, protocol: null }))!.status).toBe(426)
  })

  it('closes a socket at once for a studio too old (4426) or too new (4503), before anyone is signed in, and never reaches the object', async () => {
    const { rooms, closed, live } = await build()
    expect((await live('p1', { protocol: '0' }))!.status).toBe(200)
    expect((await live('p1', { protocol: String(SHARED_PROJECT_PROTOCOL + 1) }))!.status).toBe(200)
    expect(closed).toEqual([
      { code: UPDATE_REQUIRED_CLOSE_CODE, reason: 'Update required' },
      { code: SERVER_BEHIND_CLOSE_CODE, reason: 'Server not updated yet' },
    ])
    expect([UPDATE_REQUIRED_CLOSE_CODE, SERVER_BEHIND_CLOSE_CODE]).toEqual([4426, 4503])
    expect(rooms.calls).toHaveLength(0)
    // The origin is checked first, as for every socket; a value no studio sends is refused.
    expect((await live('p1', { protocol: '0', origin: 'https://evil.example' }))!.status).toBe(403)
    expect((await live('p1', { protocol: 'one' }))!.status).toBe(400)
    expect(closed).toHaveLength(2)
  })

  it('refuses to create a project for a studio too old (426) or too new (503), and stores nothing', async () => {
    const { sqlite, rooms, signIn, create } = await build()
    const owner = await signIn('owner@example.com')
    const old = (await create(PROJECT_BODY, { cookie: owner.cookie, protocol: '0' }))!
    expect(old.status).toBe(426)
    expect(await old.json()).toEqual({ error: 'update-required' })
    expect(old.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
    const ahead = (await create(PROJECT_BODY, { cookie: owner.cookie, protocol: String(SHARED_PROJECT_PROTOCOL + 1) }))!
    expect(ahead.status).toBe(503)
    expect(await ahead.json()).toEqual({ error: 'server-behind' })
    expect((await create(PROJECT_BODY, { cookie: owner.cookie, protocol: 'x' }))!.status).toBe(400)
    expect(count(sqlite, `SELECT COUNT(*) AS n FROM shared_project`)).toBe(0)
    expect(rooms.calls).toHaveLength(0)
    expect((await create(PROJECT_BODY, { cookie: owner.cookie, protocol: String(SHARED_PROJECT_PROTOCOL) }))!.status).toBe(201)
  })
})
