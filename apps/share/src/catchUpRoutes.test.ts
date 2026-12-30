/**
 * Ask, and catch up (C9-7): the three routes of `catchUpRoutes.ts` over a real D1-shaped database
 * and the real project object, as `historyRoutes.test.ts` reaches it. Who somebody is comes from a
 * header here; signing in has its own tests.
 */

import { describe, expect, it } from 'vitest'
import type { ProjectRole } from '@katib/core/sharedProject'
import { handleCatchUpRequest, handleRoomCatchUpRequest, PAGES_REMEMBERED } from './catchUpRoutes'
import { RecordingEmailSender } from './email'
import type { NoticeChoice } from './noticeSettings'
import { REMINDED_FOR_MS } from './projectRoom'
import { hourOf, LIMITS_ON_USE } from './limits'
import { D1NoticeStore, D1ProjectStore, D1SharingStore } from './projectsStore'
import type { SharingRouteDeps } from './sharingRoutes'
import { Harness, makeDoc, sqliteProjectSql, type } from './testSupport/projectRoomFakes'
import { count, insertMember, insertProject, insertUser } from './testSupport/projectFixtures'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()
const STUDIO = 'https://app.katibstudio.com'
const AT = 1_790_000_000_000

async function build() {
  const sqlite = migratedSqlite(DatabaseSync!)
  const db = d1OverSqlite(sqlite)
  for (const id of ['reem', 'yusuf', 'lina', 'omar', 'gone']) insertUser(sqlite, id)
  insertProject(sqlite, 'p1', 'reem')
  insertMember(sqlite, 'p1', 'yusuf', 'commenter')
  insertMember(sqlite, 'p1', 'lina', 'viewer')
  const room = new Harness(sqliteProjectSql(DatabaseSync!).sql)
  room.now = AT
  const comments = (extra: Record<string, unknown> = {}) => ({ id: 'c1', documentId: 'd1', body: 'Is 24-hour true?', anchor: { sectionId: 's1', start: 0, end: 3, quote: 'One' }, author: { id: 'reem', name: 'reem' }, state: 'open', for: { id: 'yusuf', name: 'yusuf' }, by: '2026-12-20', createdAt: 'x', updatedAt: 'x', order: 'a0', ...extra })
  await room.core.create('p1', 'reem', {
    name: 'P1',
    documents: ['d1', 'd2'].map((documentId) => ({ documentId, doc: makeDoc([{ id: 's1', text: 'One' }]) })),
    collections: {
      document: { d1: { formatId: 'format.video' }, d2: { formatId: 'format.video' } },
      projectDocuments: { d1: { order: 'a0' }, d2: { order: 'a1' } },
      comments: {
        'd1:c1': comments(),
        'd1:plain': comments({ id: 'plain', for: undefined }),
        'd1:out': comments({ id: 'out', for: { name: 'Hadeel' } }),
        'd1:done': comments({ id: 'done', state: 'resolved' }),
        'd1:said': comments({ id: 'said', 'reply:r1': { id: 'r1', body: 'Yes', author: { id: 'yusuf', name: 'yusuf' }, createdAt: '2026-12-21T00:00:00.000Z' } }),
        'd1:left': comments({ id: 'left', for: { id: 'gone', name: 'gone' } }),
      },
    },
  } as never)
  const emails = new RecordingEmailSender()
  const clock = { now: AT }
  const deps: SharingRouteDeps = {
    allowedOrigins: [STUDIO],
    sessions: { personFor: async (request) => (request.headers.get('X-Person') ? { id: request.headers.get('X-Person')!, name: request.headers.get('X-Person')!, email: 'x@example.com' } : null) } as SharingRouteDeps['sessions'],
    store: new D1SharingStore(db),
    rooms: { idFromName: (name) => ({ name }), get: () => ({ fetch: async (request: Request) => (await handleRoomCatchUpRequest(room.core, request)) ?? new Response('', { status: 404 }) }) },
    emailSender: emails,
    emailFrom: 'no-reply@katibstudio.com',
    studioUrl: STUDIO,
    newId: () => 'x',
    nowMs: () => clock.now,
    catchUp: new D1NoticeStore(db),
  }
  const call = async (person: string | null, method: string, path: string, body?: unknown) => {
    const url = new URL(`https://share.katibstudio.com/api/projects/${path}`)
    const headers: Record<string, string> = { Origin: STUDIO, ...(person ? { 'X-Person': person } : {}) }
    const response = (await handleCatchUpRequest(new Request(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), url, deps))!
    const text = await response.text()
    return { status: response.status, json: (text ? JSON.parse(text) : null) as Record<string, never> }
  }
  const go = (to: number) => {
    clock.now = to
    room.now = to
  }
  const writes = async (person: string, role: ProjectRole, page: string, client = person) => {
    const pipe = room.open(client, person, role)
    await room.settle()
    type(pipe, page, 's1', 'a')
    await room.settle()
    await room.drop(pipe)
  }
  const chose = (person: string, choice: NoticeChoice, lang: 'en' | 'ar' = 'en') => new D1NoticeStore(db).setNoticeSetting(person, { choice, lang }, AT)
  return { sqlite, db, room, deps, emails, call, go, writes, chose }
}

describe.skipIf(!DatabaseSync)('Catch up, over the routes', () => {
  it('tells a member when they opened each page, who else wrote since, and nobody else\'s times', async () => {
    const { call, go, writes } = await build()
    expect((await call('lina', 'GET', 'p1/catch-up')).json).toMatchObject({ now: AT, opened: {}, wrote: [], reminded: {} })
    expect(await call('lina', 'POST', 'p1/opened', { pages: ['d1', 'd2', 'd1'] })).toMatchObject({ status: 200 })
    expect(await call('yusuf', 'POST', 'p1/opened', { pages: ['d1'] })).toMatchObject({ status: 200 })
    go(AT + 60_000)
    await writes('reem', 'owner', 'd2')
    const lina = (await call('lina', 'GET', 'p1/catch-up')).json
    expect(lina.opened).toEqual({ d1: AT, d2: AT })
    expect(lina.wrote).toEqual([{ documentId: 'd2', userId: 'reem', name: 'reem', at: AT + 60_000 }])
    expect((lina.people as unknown as { userId: string }[]).map((one) => one.userId).sort()).toEqual(['lina', 'reem', 'yusuf'])
    // Whoever wrote it is not told of their own; and nobody is told that Lina opened anything.
    await call('reem', 'POST', 'p1/opened', { pages: ['d1'] })
    const reem = (await call('reem', 'GET', 'p1/catch-up')).json
    expect(reem.opened).toEqual({ d1: AT + 60_000 })
    expect(reem.wrote).toEqual([])
  })

  it('gives the address of two members of one name, and of nobody else', async () => {
    const { call, sqlite } = await build()
    sqlite.prepare('UPDATE user SET name = ? WHERE id IN (?, ?)').run('Lina', 'lina', 'yusuf')
    const { people } = (await call('reem', 'GET', 'p1/catch-up')).json as unknown as { people: { userId: string; email?: string }[] }
    expect(people.filter(({ email }) => email).map(({ userId }) => userId).sort()).toEqual(['lina', 'yusuf'])
  })

  it('knows who wrote after the change log was trimmed, from the versions', async () => {
    const { call, go, writes, room } = await build()
    await room.core.onAlarm()
    await call('lina', 'POST', 'p1/opened', { pages: ['d1', 'd2'] })
    go(AT + 60_000)
    await writes('reem', 'owner', 'd2')
    await room.historyDue()
    room.sql.exec('DELETE FROM change')
    const written = (await call('lina', 'GET', 'p1/catch-up')).json.wrote as unknown as { documentId: string; userId: string }[]
    expect(written.map(({ documentId, userId }) => [documentId, userId])).toEqual([['d2', 'reem']])
  })

  it('keeps no time for somebody in by the link alone, refuses what is no page, and lets nobody else in', async () => {
    const { call, sqlite } = await build()
    expect(await call('omar', 'GET', 'p1/catch-up')).toMatchObject({ status: 403 })
    sqlite.exec(`UPDATE shared_project SET general_access = 'viewer'`)
    expect(await call('omar', 'POST', 'p1/opened', { pages: ['d1'] })).toMatchObject({ status: 200 })
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM page_opened')).toBe(0)
    expect(await call(null, 'GET', 'p1/catch-up')).toMatchObject({ status: 401 })
    expect(await call('lina', 'GET', 'nope/catch-up')).toMatchObject({ status: 404 })
    expect(await call('lina', 'GET', 'p1/opened')).toMatchObject({ status: 405 })
    for (const pages of [undefined, [], [1], ['a', 'b', 'c', 'd', 'e'], ['x'.repeat(201)]]) expect(await call('lina', 'POST', 'p1/opened', { pages })).toMatchObject({ status: 400 })
  })

  it('remembers no more pages than it says, and never sets a time back', async () => {
    const { call, sqlite, db } = await build()
    const store = new D1NoticeStore(db)
    for (let from = 0; from < PAGES_REMEMBERED + 8; from += 4) await store.markOpened('p1', 'lina', [0, 1, 2, 3].map((n) => `page-${from + n}`), AT)
    expect(count(sqlite, 'SELECT COUNT(*) AS n FROM page_opened')).toBe(PAGES_REMEMBERED)
    await store.markOpened('p1', 'yusuf', ['d1'], AT)
    await store.markOpened('p1', 'yusuf', ['d1'], AT - 5)
    expect((await call('yusuf', 'GET', 'p1/catch-up')).json.opened).toEqual({ d1: AT })
  })

  it('goes with the member, with the project and with the account, and is in the account\'s download', async () => {
    const { sqlite, db } = await build()
    const notices = new D1NoticeStore(db)
    const sharing = new D1SharingStore(db)
    const rows = () => count(sqlite, 'SELECT COUNT(*) AS n FROM page_opened')
    for (const person of ['reem', 'yusuf', 'lina']) await notices.markOpened('p1', person, ['d1'], AT)
    expect((await new D1ProjectStore(db).exportFor('lina')).pagesOpened).toEqual([{ projectId: 'p1', pageId: 'd1', at: AT }])
    await sharing.removeMember('p1', 'lina')
    expect(rows()).toBe(2)
    await new D1ProjectStore(db).removePersonFromProjects('yusuf')
    expect(rows()).toBe(1)
    await sharing.deleteProject('p1')
    expect(rows()).toBe(0)
  })
})

describe.skipIf(!DatabaseSync)('Remind', () => {
  it('sends one email about one question to the member it is for, and the next a day later', async () => {
    const { call, emails, go } = await build()
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toEqual({ status: 200, json: { at: AT } })
    expect(emails.sent).toHaveLength(1)
    expect(emails.sent[0]).toMatchObject({ to: 'yusuf@example.com', from: { name: 'reem (Katib Studio)' } })
    expect(emails.sent[0]!.text).toMatch(/^reem is waiting for your answer\n/)
    expect(emails.sent[0]!.text).toContain('“One”\nreem\nIs 24-hour true?\nBy Sunday, December 20')
    expect((await call('lina', 'GET', 'p1/catch-up')).json.reminded).toEqual({ 'c1 yusuf': AT })
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toMatchObject({ status: 409, json: { error: 'reminded' } })
    go(AT + REMINDED_FOR_MS + 1)
    expect((await call('lina', 'GET', 'p1/catch-up')).json.reminded).toEqual({})
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toMatchObject({ status: 200 })
    expect(emails.sent).toHaveLength(2)
  })

  it('reminds of a question about a fact, told apart from another fact\'s by the fact (C9-6)', async () => {
    const { call, room, emails } = await build()
    const [reem, yusuf] = [room.open('reem', 'reem', 'owner'), room.open('yusuf', 'yusuf', 'commenter')]
    await room.settle()
    const about = (id: string, factId: string, extra: Record<string, unknown> = {}) => ({ op: 'create' as const, collection: 'comments' as const, id: `fact:${factId}:${id}`, properties: { id, factId, body: 'The price', anchor: { sectionId: '', start: 0, end: 9, quote: 'The price' }, author: { id: 'reem', name: 'reem' }, state: 'open', for: { id: 'yusuf', name: 'yusuf' }, createdAt: '2026-12-20T00:00:00.000Z', updatedAt: 'x', order: 'a0', ...extra } })
    reem.client.changeRecords([about('q1', 'f1'), about('q2', 'f2')])
    await room.settle()
    yusuf.client.changeRecords([about('a2', 'f2', { for: undefined, verdict: { said: 'approved', whole: true, covers: [] }, author: { id: 'yusuf', name: 'yusuf' }, createdAt: '2026-12-21T00:00:00.000Z' })])
    await room.settle()
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'q2' })).toMatchObject({ status: 409, json: { error: 'answered' } })
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'q1' })).toMatchObject({ status: 200 })
    expect(emails.sent[0]!.text).toContain('“The price”')
  })

  it('refuses a question that is answered, resolved or no question, one for nobody here, and somebody who may not', async () => {
    const { call, emails } = await build()
    const reminds = async (person: string, commentId: unknown) => {
      const { status, json } = await call(person, 'POST', 'p1/remind', { commentId })
      return [status, (json as { error?: string }).error]
    }
    expect(await reminds('reem', 'said')).toEqual([409, 'answered'])
    expect(await reminds('reem', 'done')).toEqual([409, 'answered'])
    expect(await reminds('reem', 'plain')).toEqual([404, 'gone'])
    expect(await reminds('reem', 'out')).toEqual([404, 'gone'])
    expect(await reminds('reem', 'left')).toEqual([409, 'not-a-member'])
    expect(await reminds('reem', 7)).toEqual([400, 'bad-request'])
    expect(await reminds('lina', 'c1')).toEqual([403, 'not-allowed'])
    expect(emails.sent).toEqual([])
  })

  it('sends nobody an email they chose not to have, says so, and may be pressed again', async () => {
    const { call, emails, chose } = await build()
    await chose('yusuf', 'none')
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toMatchObject({ status: 409, json: { error: 'no-emails' } })
    await chose('yusuf', 'replies', 'ar')
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toMatchObject({ status: 200 })
    expect(emails.sent[0]!.text).toMatch(/^سؤال من \u2068reem\u2069 بانتظار ردّك\n/)
  })

  it('counts as one of the invitations its sender may send in a day', async () => {
    const { call, deps, emails } = await build()
    await deps.store.addSent('reem', hourOf(AT), LIMITS_ON_USE.invitations - 1)
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toMatchObject({ status: 200 })
    expect(await deps.store.sentSince('reem', hourOf(AT) - 24)).toBe(LIMITS_ON_USE.invitations)
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toMatchObject({ status: 429, json: { error: 'sharing-quota' } })
    expect(emails.sent).toHaveLength(1)
  })

  it('may be pressed again when the email could not be sent', async () => {
    const { call, deps } = await build()
    const sender = deps.emailSender
    deps.emailSender = { send: async () => Promise.reject(new Error('down')) } as never
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toMatchObject({ status: 502, json: { error: 'not-sent' } })
    deps.emailSender = sender
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toMatchObject({ status: 200 })
  })
})
