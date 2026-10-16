/**
 * Version history's routes (S-7): every route in `historyRoutes.ts`, reached through
 * `handleProjectRequest` as the Worker reaches it, with real Better Auth over a D1-shaped
 * SQLite database (`sharingRoutes.test.ts`'s way), so each person is a real account with a real
 * role. Behind the binding is the real `ProjectRoomCore` (`testSupport/projectRoomFakes.ts`),
 * reached through `handleRoomHistoryRequest` exactly as `ProjectRoom` in `index.ts` reaches it.
 * Anyone with a role reads the history; an editor or the owner names and restores. Skips
 * itself where `node:sqlite` is missing.
 */

import { describe, expect, it } from 'vitest'
import { ALL_ANONYMOUS_USERS, SHARED_PROJECT_PROTOCOL, signedOutUserId } from '@katib/core/sharedProject'
import { handleAccountRequest } from './accountRoutes'
import { buildAuth, sessionReader } from './auth'
import { RecordingEmailSender } from './email'
import { handleRoomHistoryRequest } from './historyRoutes'
import { readProjectAccess, readProjectSeed } from './projectRoom'
import { handleProjectRequest, PROJECT_CREATE_URL, PROJECT_HEADERS, type ProjectRouteDeps, type ProjectRoomNamespace } from './projectRoutes'
import { D1ProjectStore, D1SharingStore } from './projectsStore'
import { PROJECT_ACCESS_URL } from './sharingRoutes'
import { readSignInSwitch } from './signInSwitch'
import { Harness, makeDoc, sectionText, sqliteProjectSql, type } from './testSupport/projectRoomFakes'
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
        const history = await handleRoomHistoryRequest(room.core, request)
        if (history) return history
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
    // G-1: no test here says a protocol the server cannot serve (`projectRoutes.test.ts` does).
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
    // Every request says the studio's protocol, as `sharingClient.ts` does (G-1); a path that
    // names one keeps it.
    if (!url.searchParams.has('protocol')) url.searchParams.set('protocol', String(SHARED_PROJECT_PROTOCOL))
    const response = (await handleProjectRequest(
      new Request(url, { method, headers, body: options.body === undefined ? undefined : JSON.stringify(withCreateKey(method, path, options.body)) }),
      url,
      deps,
    ))!
    const text = await response.text()
    return { status: response.status, headers: response.headers, json: text ? (JSON.parse(text) as Record<string, unknown>) : null }
  }

  /** The owner shares a project and invites an editor, a commenter and a viewer; its first
   *  versions are written, then the editor types and the history is written again. */
  async function shared() {
    const owner = await signIn('owner')
    const created = await call('POST', '/api/projects', {
      as: owner,
      body: {
        name: 'Episode 12',
        documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() }],
        collections: { document: { d1: { formatId: 'format.video' } }, projectDocuments: { d1: { order: 'a0' } } },
      },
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
    await room.core.onAlarm()
    const pipe = room.open('ed', people.ed.userId, 'editor')
    await room.settle()
    type(pipe, 'd1', 's1', 'a')
    await room.settle()
    room.now += 60_000
    await room.drop(pipe)
    await room.historyDue()
    return { owner, ...people, projectId, room, versions: `/api/projects/${projectId}/documents/d1/versions` }
  }

  return { signIn, call, shared }
}

describe.skipIf(!DatabaseSync)('version history, over the routes', () => {
  it('anyone with a role lists the versions, each person named with their colour, and opens one', async () => {
    const { call, shared } = await build()
    const { owner, ed, view, versions } = await shared()
    const list = await call('GET', versions, { as: view })
    expect(list.status).toBe(200)
    expect(list.headers.get('Access-Control-Allow-Origin')).toBe(STUDIO)
    const page = list.json as { versions: { id: number; editors: string[] }[]; named: unknown[]; next: number | null; people: unknown[] }
    expect(page.versions.map((version) => version.editors)).toEqual([[ed.userId], [owner.userId]])
    expect(page.named).toEqual([])
    expect(page.next).toBeNull()
    expect(page.people).toEqual([
      { userId: owner.userId, name: email('owner'), color: 0 },
      { userId: ed.userId, name: email('ed'), color: 1 },
    ])

    const opened = await call('GET', `${versions}/${page.versions[0]!.id}`, { as: view })
    expect(opened.status).toBe(200)
    const content = opened.json as { doc: unknown; previous: { doc: unknown }; steps: { authors: string[] }; people: unknown[] }
    expect(content.steps.authors).toEqual([ed.userId])
    expect(content.people).toEqual([{ userId: ed.userId, name: email('ed'), color: 1 }])
    expect(await call('GET', `${versions}/9999`, { as: view })).toMatchObject({ status: 404 })

    // A page at a time.
    const first = await call('GET', `${versions}?limit=1`, { as: view })
    expect((first.json as { next: number }).next).toBe(page.versions[0]!.id)
    const second = await call('GET', `${versions}?before=${page.versions[0]!.id}&limit=1`, { as: view })
    expect((second.json as { versions: { id: number }[]; named: unknown }).versions.map((version) => version.id)).toEqual([page.versions[1]!.id])
    expect((second.json as { named: unknown }).named).toBeNull()
  })

  it('answers one version, which carries a document, only to a studio that speaks this protocol (G-1)', async () => {
    const { call, shared } = await build()
    const { view, versions } = await shared()
    const page = (await call('GET', versions, { as: view })).json as { versions: { id: number }[] }
    const one = `${versions}/${page.versions[0]!.id}`
    expect(await call('GET', `${one}?protocol=${SHARED_PROJECT_PROTOCOL}`, { as: view })).toMatchObject({ status: 200 })
    expect(await call('GET', `${one}?protocol=0`, { as: view })).toMatchObject({ status: 426, json: { error: 'update-required' } })
    expect(await call('GET', `${one}?protocol=${SHARED_PROJECT_PROTOCOL + 1}`, { as: view })).toMatchObject({ status: 503, json: { error: 'server-behind' } })
    // The list carries no document: it answers whatever the studio says.
    expect(await call('GET', `${versions}?protocol=0`, { as: view })).toMatchObject({ status: 200 })
  })

  it('names everyone who edited without an account as one, "All anonymous users", as Docs does (S-13)', async () => {
    const { call, shared } = await build()
    const { owner, view, projectId, room, versions } = await shared()
    expect(await call('PUT', `/api/projects/${projectId}/general-access`, { as: owner, body: { access: 'editor' } })).toMatchObject({ status: 200 })
    const visitors = [await signedOutUserId('0f8fad5b-d9cb-469f-a165-70867728950e'), await signedOutUserId('7c9e6679-7425-40de-944b-e07fc1f90ae7')]
    for (const userId of visitors) {
      const pipe = room.open('', userId, 'editor', undefined, { standing: 'signed-out' })
      await room.settle()
      type(pipe, 'd1', 's1', 'b')
      await room.settle()
      await room.drop(pipe)
    }
    // The version is kept two minutes after the last change (S-14).
    await room.historyDue()
    const page = (await call('GET', versions, { as: view })).json as { versions: { id: number; editors: string[] }[]; people: { userId: string; name: string }[] }
    expect(page.versions[0]!.editors).toEqual(['visitor-all'])
    expect(JSON.stringify(page)).not.toContain(visitors[0]!)
    expect(page.people.find((person) => person.userId === 'visitor-all')?.name).toBe(ALL_ANONYMOUS_USERS)
    const content = (await call('GET', `${versions}/${page.versions[0]!.id}`, { as: view })).json as { steps: { authors: string[] }; people: { userId: string }[] }
    // Both visitors' changes are in the one version, each one "All anonymous users".
    expect(content.steps.authors).toEqual(['visitor-all', 'visitor-all'])
    expect(content.people.map((person) => person.userId)).toEqual(['visitor-all'])
  })

  it('keeps the history from someone with no role, and from someone signed out', async () => {
    const { call, signIn, shared } = await build()
    const { versions } = await shared()
    const stranger = await signIn('stranger')
    expect(await call('GET', versions, { as: stranger })).toMatchObject({ status: 403, json: { error: 'no-access' } })
    expect(await call('GET', versions)).toMatchObject({ status: 401, json: { error: 'signed-out' } })
    expect(await call('GET', '/api/projects/no-such-project/documents/d1/versions', { as: stranger })).toMatchObject({ status: 404 })
  })

  it('lets an editor name a version, and neither a viewer nor a commenter', async () => {
    const { call, shared } = await build()
    const { ed, com, view, versions } = await shared()
    const id = ((await call('GET', versions, { as: ed })).json as { versions: { id: number }[] }).versions[1]!.id
    expect(await call('PUT', `${versions}/${id}/name`, { as: view, body: { name: 'As shared' } })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('PUT', `${versions}/${id}/name`, { as: com, body: { name: 'As shared' } })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('PUT', `${versions}/${id}/name`, { as: ed, body: { name: '  As shared ' } })).toMatchObject({ status: 200 })
    const named = (await call('GET', versions, { as: view })).json as { named: { id: number; name: string }[] }
    expect(named.named.map((version) => [version.id, version.name])).toEqual([[id, 'As shared']])
    expect(await call('PUT', `${versions}/${id}/name`, { as: ed, body: { name: 'x'.repeat(201) } })).toMatchObject({ status: 400 })
    expect(await call('PUT', `${versions}/9999/name`, { as: ed, body: { name: 'Nothing' } })).toMatchObject({ status: 404 })
    // An empty name takes it away.
    expect(await call('PUT', `${versions}/${id}/name`, { as: ed, body: { name: '' } })).toMatchObject({ status: 200 })
    expect(((await call('GET', versions, { as: view })).json as { named: unknown[] }).named).toEqual([])
  })

  it('lets an editor name the current version, and neither a viewer nor a commenter (S-14)', async () => {
    const { call, shared } = await build()
    const { ed, com, view, versions, room, projectId } = await shared()
    const current = `${versions}/current/name`
    expect(await call('PUT', current, { as: view, body: { name: 'Before the edit' } })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('PUT', current, { as: com, body: { name: 'Before the edit' } })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    const pipe = room.open('ed', ed.userId, 'editor')
    await room.settle()
    type(pipe, 'd1', 's1', 'b')
    await room.settle()
    const kept = await call('PUT', current, { as: ed, body: { name: 'Before the edit' } })
    expect(kept).toMatchObject({ status: 200, json: { ok: true } })
    const page = (await call('GET', versions, { as: view })).json as { versions: { id: number; name: string | null }[] }
    expect(page.versions).toHaveLength(3)
    expect(page.versions[0]).toMatchObject({ id: (kept.json as { id: number }).id, name: 'Before the edit' })
    // An empty name keeps the version as it is, with the name it has.
    expect(await call('PUT', current, { as: ed, body: { name: '' } })).toMatchObject({ status: 200, json: { id: page.versions[0]!.id } })
    expect(((await call('GET', versions, { as: view })).json as { versions: { name: string | null }[] }).versions[0]!.name).toBe('Before the edit')
    expect(await call('PUT', `/api/projects/${projectId}/documents/no-such/versions/current/name`, { as: ed, body: { name: 'x' } })).toMatchObject({ status: 404 })
  })

  it('lets an editor restore a version, which adds a version and deletes none; a viewer and a commenter cannot', async () => {
    const { call, shared } = await build()
    const { ed, com, view, versions, room } = await shared()
    const before = (await call('GET', versions, { as: ed })).json as { versions: { id: number }[] }
    const oldest = before.versions[1]!.id
    expect(await call('POST', `${versions}/${oldest}/restore`, { as: view, body: { name: 'Restored from 10:00' } })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(await call('POST', `${versions}/${oldest}/restore`, { as: com, body: { name: 'Restored from 10:00' } })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    expect(sectionText(room.core.currentDocument('d1')!.doc, 's1')).toBe('Onea')
    expect(await call('POST', `${versions}/${oldest}/restore`, { as: ed, body: { name: '' } })).toMatchObject({ status: 400 })

    const restored = await call('POST', `${versions}/${oldest}/restore`, { as: ed, body: { name: 'Restored from 10:00' } })
    expect(restored.status).toBe(200)
    expect(sectionText(room.core.currentDocument('d1')!.doc, 's1')).toBe('One')
    const after = (await call('GET', versions, { as: view })).json as { versions: { id: number; name: string | null; editors: string[] }[] }
    expect(after.versions.map((version) => version.name)).toEqual(['Restored from 10:00', null, null])
    expect(after.versions[0]!.editors).toEqual([ed.userId])
    expect(restored.json).toEqual({ ok: true, id: after.versions[0]!.id })
    expect(after.versions.slice(1).map((version) => version.id)).toEqual(before.versions.map((version) => version.id))
  })
})
