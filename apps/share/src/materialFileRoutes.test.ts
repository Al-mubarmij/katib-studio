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
import { handleRoomDeleteRequest } from './deletedMaterialRoutes'
import { handleRoomFileRequest, PART_BYTES } from './materialFileRoutes'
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
        const deleted = await handleRoomDeleteRequest(room.core, request)
        if (deleted) return deleted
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
  async function getBytes(path: string, as?: Person, range?: string) {
    const headers = new Headers({ Origin: STUDIO })
    if (range) headers.set('Range', range)
    if (as) headers.set('Cookie', as.cookie)
    const url = new URL(`${SERVER}${path}`)
    const response = (await handleProjectRequest(new Request(url, { method: 'GET', headers }), url, deps))!
    return { status: response.status, headers: response.headers, bytes: response.status === 200 || response.status === 206 ? new Uint8Array(await response.arrayBuffer()) : null }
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

  it('answers the part a player asks for, a megabyte at most, to whoever could read it whole and to nobody else (C9-3)', async () => {
    const { putBytes, getBytes, signIn, shared } = await build()
    const { ed, view, files } = await shared()
    const bytes = Uint8Array.from({ length: PART_BYTES + 5000 }, (_, at) => at % 251)
    expect((await putBytes(`${files}/f-call`, ed, bytes, 'audio/mp4')).status).toBe(200)
    const size = bytes.length
    const cases: [range: string, from: number, to: number][] = [
      ['bytes=0-1', 0, 1],
      ['bytes=0-', 0, PART_BYTES - 1],
      [`bytes=${PART_BYTES}-`, PART_BYTES, size - 1],
      [`bytes=7-${size * 2}`, 7, PART_BYTES + 6],
    ]
    for (const [range, from, to] of cases) {
      const part = await getBytes(`${files}/f-call`, view, range)
      expect(part.status, range).toBe(206)
      expect(part.headers.get('Content-Range'), range).toBe(`bytes ${from}-${to}/${size}`)
      expect(part.headers.get('Content-Type'), range).toBe('audio/mp4')
      expect(part.headers.get('Content-Security-Policy'), range).toBe("default-src 'none'; sandbox")
      expect(part.headers.get('Access-Control-Allow-Credentials'), range).toBe('true')
      // Byte by byte, as `toEqual` does it, without its second for each megabyte.
      expect(Buffer.compare(part.bytes!, bytes.slice(from, to + 1)), range).toBe(0)
    }
    const past = await getBytes(`${files}/f-call`, view, `bytes=${size}-`)
    expect([past.status, past.headers.get('Content-Range')]).toEqual([416, `bytes */${size}`])
    // Any other form of the header is answered with the whole file, which says it can be asked in parts.
    for (const other of ['bytes=-100', 'bytes=0-1,5-6', 'bytes=9-2', 'items=0-1']) {
      const whole = await getBytes(`${files}/f-call`, view, other)
      expect([whole.status, whole.bytes?.length, whole.headers.get('Accept-Ranges')], other).toEqual([200, size, 'bytes'])
    }
    expect((await getBytes(`${files}/f-call`, await signIn('stranger'), 'bytes=0-1')).status).toBe(403)
    expect((await getBytes(`${files}/f-call`, undefined, 'bytes=0-1')).status).toBe(401)
    expect((await getBytes(`${files}/none`, view, 'bytes=0-1')).status).toBe(404)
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

  /**
   * How a file comes back (ADR 0254): the standard set for a member's file served from the
   * origin that holds the session (Google's "Securely hosting user data", GitHub's raw files):
   * `nosniff`, a sandboxing CSP, same-site only, and inline only for the kinds a browser cannot
   * run; everything else, HTML and SVG first, is a download. Before this, an HTML file came back
   * as `text/html` with none of these, and ran as the member who opened it.
   */
  it('serves an HTML file as a download under a sandbox, never as a page that runs as the member', async () => {
    const { putBytes, getBytes, shared } = await build()
    const { ed, view, files } = await shared()
    const html = new TextEncoder().encode('<script>fetch("/api/account/export")</script>')
    expect((await putBytes(`${files}/f-html`, ed, html, 'text/html; charset=utf-8')).status).toBe(200)
    const back = await getBytes(`${files}/f-html`, view)
    expect(back.status).toBe(200)
    expect(back.bytes).toEqual(html)
    expect(back.headers.get('Content-Type')).toBe('text/html')
    expect(back.headers.get('Content-Disposition')).toBe('attachment')
    expect(back.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(back.headers.get('Content-Security-Policy')).toBe("default-src 'none'; sandbox")
    expect(back.headers.get('Cross-Origin-Resource-Policy')).toBe('same-site')
    expect(back.headers.get('Cache-Control')).toBe('no-store')
  })

  it('serves an SVG as a download too, and an image, a PDF, a sound, a video and plain text inline, each under the same sandbox', async () => {
    const { putBytes, getBytes, shared } = await build()
    const { ed, files } = await shared()
    const cases: [key: string, type: string, disposition: string, served: string][] = [
      ['f-svg', 'image/svg+xml', 'attachment', 'image/svg+xml'],
      ['f-md', 'text/markdown', 'attachment', 'text/markdown'],
      ['f-docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'attachment', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      ['f-png', 'image/png', 'inline', 'image/png'],
      ['f-pdf', 'application/pdf', 'inline', 'application/pdf'],
      ['f-mp3', 'audio/mpeg', 'inline', 'audio/mpeg'],
      ['f-mp4', 'video/mp4', 'inline', 'video/mp4'],
      ['f-txt', 'text/plain; charset=utf-8', 'inline', 'text/plain; charset=utf-8'],
    ]
    for (const [key, type, disposition, served] of cases) {
      expect((await putBytes(`${files}/${key}`, ed, new Uint8Array([1, 2, 3]), type)).status).toBe(200)
      const back = await getBytes(`${files}/${key}`, ed)
      expect(back.status, key).toBe(200)
      expect(back.headers.get('Content-Type'), key).toBe(served)
      expect(back.headers.get('Content-Disposition'), key).toBe(disposition)
      expect(back.headers.get('X-Content-Type-Options'), key).toBe('nosniff')
      expect(back.headers.get('Content-Security-Policy'), key).toBe("default-src 'none'; sandbox")
      expect(back.headers.get('Cross-Origin-Resource-Policy'), key).toBe('same-site')
    }
  })

  it('keeps only a well-formed media type, without its parameters; anything else is kept as bytes of no named kind', async () => {
    const { putBytes, getBytes, shared } = await build()
    const { ed, files, room, projectId } = await shared()
    const cases: [key: string, sent: string, kept: string][] = [
      ['f-t1', 'IMAGE/PNG; name=x', 'image/png'],
      ['f-t2', 'not a type', 'application/octet-stream'],
      ['f-t3', 'text/html/extra', 'application/octet-stream'],
      ['f-t4', '', 'application/octet-stream'],
    ]
    for (const [key, sent, kept] of cases) {
      expect((await putBytes(`${files}/${key}`, ed, new Uint8Array([1]), sent)).status).toBe(200)
      expect(room.fileBucket.objects.get(`${projectId}/${key}`)!.contentType, key).toBe(kept)
      const back = await getBytes(`${files}/${key}`, ed)
      expect(back.headers.get('Content-Type'), key).toBe(kept === 'text/plain' ? 'text/plain; charset=utf-8' : kept)
      expect(back.headers.get('Content-Disposition'), key).toBe(kept === 'image/png' ? 'inline' : 'attachment')
    }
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

describe.skipIf(!DatabaseSync)('a material deleted for good, over its route (C9-4)', () => {
  it('is the owner’s to ask, takes its file with it, and refuses the file sent again', async () => {
    const { signIn, call, putBytes, getBytes, shared } = await build()
    const { owner, ed, com, view, projectId } = await shared()
    const file = `/api/projects/${projectId}/materials/files/file-maha`
    const path = `/api/projects/${projectId}/materials/delete`
    const body = { materials: [{ id: 'm-maha', files: ['file-maha'] }] }
    expect((await putBytes(file, ed, new Uint8Array([1, 2, 3]))).status).toBe(200)

    expect((await call('POST', path, { body })).status).toBe(401)
    for (const as of [ed, com, view]) expect(await call('POST', path, { as, body })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('POST', path, { as: await signIn('stranger'), body })).toMatchObject({ status: 403, json: { error: 'no-access' } })
    for (const wrong of [{}, { materials: [] }, { materials: [{ files: ['x'] }] }]) expect((await call('POST', path, { as: owner, body: wrong })).status).toBe(400)
    expect((await getBytes(file, ed)).status).toBe(200)

    expect(await call('POST', path, { as: owner, body })).toMatchObject({ status: 200, json: { ok: true, finished: true } })
    expect((await getBytes(file, ed)).status).toBe(404)
    expect((await putBytes(file, ed, new Uint8Array([1, 2, 3]))).status).toBe(410)
    // Asked again, the same answer.
    expect(await call('POST', path, { as: owner, body })).toMatchObject({ status: 200, json: { ok: true, finished: true } })
  })
})
