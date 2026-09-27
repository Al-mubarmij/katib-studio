/**
 * A material's kept file, over the routes (MB-3): every route in `materialFileRoutes.ts`,
 * reached through `handleProjectRequest` as the Worker reaches it, with real Better Auth over a
 * D1-shaped SQLite database (`sharingRoutes.test.ts`'s way), so each person is a real account
 * with a real role. Behind the binding is the real `ProjectRoomCore`
 * (`testSupport/projectRoomFakes.ts`), reached through `handleRoomFileRequest` exactly as
 * `ProjectRoom` in `index.ts` reaches it. An editor keeps a file; anyone with a role reads one
 * back. Skips itself where `node:sqlite` is missing.
 */

import { describe, expect, it } from 'vitest'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import { handleAccountRequest } from './accountRoutes'
import { buildAuth, sessionReader } from './auth'
import { RecordingEmailSender } from './email'
import { handleRoomFileRequest } from './materialFileRoutes'
import { LIMITS_ON_USE } from './limits'
import { readProjectAccess, readProjectSeed } from './projectRoom'
import { handleProjectRequest, PROJECT_CREATE_URL, PROJECT_HEADERS, type ProjectRouteDeps, type ProjectRoomNamespace } from './projectRoutes'
import { D1ProjectStore, D1SharingStore } from './projectsStore'
import { PROJECT_ACCESS_URL } from './sharingRoutes'
import { readSignInSwitch } from './signInSwitch'
import { Harness, sqliteProjectSql } from './testSupport/projectRoomFakes'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'
import { idsByCreateKey, withCreateKey } from './testSupport/projectFixtures'

const DatabaseSync = await loadDatabaseSync()

const STUDIO = 'https://app.katibstudio.com'
const SERVER = 'https://share.katibstudio.com'
const TEST_SECRET = 'test-only-secret-7f3a9c1e5b8d2f4a6c0e9b7d5f3a1c8e'
const SESSION_COOKIE = '__Secure-better-auth.session_token'
const AT = 1_790_000_000_000
const PEOPLE = ['owner', 'ed', 'com', 'view', 'stranger']
const email = (name: string) => `${name}@example.com`

interface Person {
  cookie: string
  userId: string
}

/** The project's object: the real core over SQLite, one per project, as the binding gives. */
function realRooms(): ProjectRoomNamespace & { harness: (projectId: string) => Harness } {
  const harnesses = new Map<string, Harness>()
  const harness = (projectId: string) => {
    let found = harnesses.get(projectId)
    if (!found) {
      found = new Harness(sqliteProjectSql(DatabaseSync!).sql)
      found.now = AT
      harnesses.set(projectId, found)
    }
    return found
  }
  return {
    harness,
    idFromName: (name) => ({ name }),
    get: (id) => ({
      async fetch(request: Request) {
        const room = harness((id as { name: string }).name)
        const file = await handleRoomFileRequest(room.core, request)
        if (file) return file
        if (request.url === PROJECT_CREATE_URL) {
          const reading = readProjectSeed(await request.json())
          if (!reading.ok) return new Response('Not a project.', { status: 400 })
          const outcome = await room.core.create(request.headers.get(PROJECT_HEADERS.projectId)!, request.headers.get(PROJECT_HEADERS.userId)!, reading.seed)
          return new Response(outcome, { status: outcome === 'created' ? 201 : 409 })
        }
        if (request.url === PROJECT_ACCESS_URL) {
          room.core.updateAccess(readProjectAccess(await request.json())!)
          return new Response('updated')
        }
        return new Response('Not found.', { status: 404 })
      },
    }),
  }
}

async function build() {
  const sqlite = migratedSqlite(DatabaseSync!)
  const db = d1OverSqlite(sqlite)
  const codes = new RecordingEmailSender()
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
  const rooms = realRooms()
  const sessions = sessionReader(makeAuth())
  let ids = 0
  const deps: ProjectRouteDeps = {
    allowedOrigins: [STUDIO],
    sessions,
    projects: new D1ProjectStore(db),
    rooms,
    projectIdFor: idsByCreateKey(() => `shared-${(ids += 1)}`),
    nowMs: () => AT,
    closedSocket: () => {
      throw new Error('no socket is closed at once in these tests')
    },
    sharing: {
      allowedOrigins: [STUDIO],
      sessions,
      store: new D1SharingStore(db),
      rooms,
      emailSender: new RecordingEmailSender(),
      emailFrom: 'no-reply@katibstudio.com',
      studioUrl: STUDIO,
      newId: () => `invitation-${(ids += 1)}`,
      nowMs: () => AT,
    },
  }

  async function signIn(name: string): Promise<Person> {
    const accountDeps = { allowedOrigins: [STUDIO], signInSwitch, buildAuth: makeAuth, googleOffered: false, projects: new D1ProjectStore(db) }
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
    const setCookie = signedIn.headers.getSetCookie().find((cookie) => cookie.startsWith(`${SESSION_COOKIE}=`))!
    return { cookie: setCookie.split(';')[0]!, userId: json.user.id }
  }

  async function call(method: string, path: string, options: { as?: Person; body?: unknown } = {}) {
    const headers = new Headers({ Origin: STUDIO })
    if (options.as) headers.set('Cookie', options.as.cookie)
    if (options.body !== undefined) headers.set('Content-Type', 'application/json')
    const url = new URL(`${SERVER}${path}`)
    // `POST /api/projects` carries a whole project in the studio's schema (G-1); every request
    // says the protocol, as `sharingClient.ts` does.
    if (!url.searchParams.has('protocol')) url.searchParams.set('protocol', String(SHARED_PROJECT_PROTOCOL))
    const response = (await handleProjectRequest(
      new Request(url, { method, headers, body: options.body === undefined ? undefined : JSON.stringify(withCreateKey(method, path, options.body)) }),
      url,
      deps,
    ))!
    const text = await response.text()
    return { status: response.status, headers: response.headers, json: text ? (JSON.parse(text) as Record<string, unknown>) : null }
  }

  /** A raw PUT, bytes and their content type, exactly as `sharingClient.ts`'s `uploadMaterialFile`
   *  sends them: no JSON envelope. The answer is `{ ok: true }` or a limit's JSON, so this reads
   *  it the same way `call` does. */
  async function putBytes(path: string, as: Person, bytes: Uint8Array, contentType = 'image/png') {
    const headers = new Headers({ Origin: STUDIO, 'Cookie': as.cookie, 'Content-Type': contentType })
    const url = new URL(`${SERVER}${path}`)
    const response = (await handleProjectRequest(new Request(url, { method: 'PUT', headers, body: bytes }), url, deps))!
    const text = await response.text()
    return { status: response.status, headers: response.headers, json: text ? (JSON.parse(text) as Record<string, unknown>) : null }
  }

  /** A raw GET, the file's bytes back with their content type: `fetchMaterialFile`'s own read,
   *  never JSON. */
  async function getBytes(path: string, as?: Person) {
    const headers = new Headers({ Origin: STUDIO })
    if (as) headers.set('Cookie', as.cookie)
    const url = new URL(`${SERVER}${path}`)
    const response = (await handleProjectRequest(new Request(url, { method: 'GET', headers }), url, deps))!
    return { status: response.status, headers: response.headers, bytes: response.status === 200 ? new Uint8Array(await response.arrayBuffer()) : null }
  }

  /** The owner shares a project and invites an editor, a commenter and a viewer. */
  async function shared() {
    const owner = await signIn('owner')
    const created = await call('POST', '/api/projects', {
      as: owner,
      body: { name: 'Episode 12', documents: [], collections: {} },
    })
    expect(created.status).toBe(201)
    const projectId = created.json!.id as string
    const people: Record<'ed' | 'com' | 'view', Person> = {} as never
    for (const [name, role] of [['ed', 'editor'], ['com', 'commenter'], ['view', 'viewer']] as const) {
      people[name] = await signIn(name)
      const invited = await call('POST', `/api/projects/${projectId}/people`, { as: owner, body: { emails: [email(name)], role, notify: false, note: '', lang: 'en' } })
      expect(invited.status).toBe(200)
    }
    const room = rooms.harness(projectId)
    return { owner, ...people, projectId, room, files: `/api/projects/${projectId}/materials/files` }
  }

  return { signIn, call, putBytes, getBytes, shared }
}

describe.skipIf(!DatabaseSync)("a material's kept file, over the routes (MB-3)", () => {
  it('an editor keeps a file, and everyone with a role reads it back, under its project', async () => {
    const { putBytes, getBytes, shared } = await build()
    const { ed, com, view, files, room, projectId } = await shared()
    const bytes = new Uint8Array([137, 80, 78, 71, 1, 2, 3])
    const kept = await putBytes(`${files}/f-1`, ed, bytes, 'image/png')
    expect(kept.status).toBe(200)
    expect(kept.json).toEqual({ ok: true })
    expect(kept.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
    const stored = room.fileBucket.objects.get(`${projectId}/f-1`)!
    expect(new Uint8Array(stored.bytes)).toEqual(bytes)
    expect(stored.contentType).toBe('image/png')
    expect(room.touched.at(-1)).toMatchObject({ bytes: bytes.byteLength })

    for (const reader of [ed, com, view]) {
      const back = await getBytes(`${files}/f-1`, reader)
      expect(back.status).toBe(200)
      expect(back.headers.get('Content-Type')).toBe('image/png')
      expect(back.bytes).toEqual(bytes)
    }
  })

  it("a file is read only through its own project: the same key in another project finds nothing", async () => {
    const { putBytes, getBytes, shared } = await build()
    const first = await shared()
    const bytes = new Uint8Array([1, 2, 3, 4])
    expect((await putBytes(`${first.files}/f-9`, first.ed, bytes, 'image/png')).status).toBe(200)
    // The same editor is in a second project; asking there for the first project's key finds nothing.
    const second = await shared()
    expect((await getBytes(`${second.files}/f-9`, second.ed)).status).toBe(404)
    expect((await getBytes(`${first.files}/f-9`, first.ed)).bytes).toEqual(bytes)
  })

  it('a commenter and a viewer may not keep a file; someone with no role, and someone signed out, may not read one either', async () => {
    const { call, putBytes, signIn, shared } = await build()
    const { com, view, files } = await shared()
    const bytes = new Uint8Array([1])
    expect(await putBytes(`${files}/f-2`, com, bytes)).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await putBytes(`${files}/f-2`, view, bytes)).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    const stranger = await signIn('stranger')
    expect(await call('GET', `${files}/no-such-key`, { as: stranger })).toMatchObject({ status: 403, json: { error: 'no-access' } })
    expect(await call('GET', `${files}/no-such-key`)).toMatchObject({ status: 401, json: { error: 'signed-out' } })
  })

  it('a key this project holds no file under answers 404', async () => {
    const { call, shared } = await build()
    const { ed, files } = await shared()
    expect(await call('GET', `${files}/no-such-key`, { as: ed })).toMatchObject({ status: 404 })
  })

  it('refuses a file over the 25 MB limit, before the owner is asked whether they have room', async () => {
    const { putBytes, shared } = await build()
    const { ed, files, room } = await shared()
    const tooBig = new Uint8Array(LIMITS_ON_USE.fileBytes + 1)
    const refused = await putBytes(`${files}/f-3`, ed, tooBig)
    expect(refused).toMatchObject({ status: 413, json: { error: 'file-too-large' } })
    expect(room.fileBucket.objects.has('f-3')).toBe(false)
    expect(room.touched).toEqual([])
  })

  it("refuses a file at the owner's storage limit, the same refusal a new document meets, and typing already there is untouched", async () => {
    const { putBytes, shared } = await build()
    const { ed, files, room } = await shared()
    room.storageIsFull = true
    const refused = await putBytes(`${files}/f-4`, ed, new Uint8Array([1, 2, 3]))
    expect(refused).toMatchObject({ status: 413, json: { error: 'storage-full' } })
    expect(room.fileBucket.objects.has('f-4')).toBe(false)
  })

  it('keeps the same bytes sent again under a key already held once, and counts them once', async () => {
    const { putBytes, shared } = await build()
    const { ed, files, room } = await shared()
    const bytes = new Uint8Array([9, 9, 9])
    expect((await putBytes(`${files}/f-5`, ed, bytes)).status).toBe(200)
    expect((await putBytes(`${files}/f-5`, ed, bytes)).status).toBe(200)
    expect(room.touched.filter((row) => row.bytes > 0)).toHaveLength(1)
  })
})
