/**
 * Ask, and catch up (C9-7): the three routes of `catchUpRoutes.ts` over a real D1-shaped database
 * and the real project object, as `historyRoutes.test.ts` reaches it. Who somebody is comes from a
 * header here; signing in has its own tests.
 */

import { describe, expect, it } from 'vitest'
import type { ProjectRole } from '@katib/core/sharedProject'
import { handleCatchUpRequest, handleRoomCatchUpRequest, PAGES_REMEMBERED } from './catchUpRoutes'
import type { DayMove } from '@katib/core/movedDay'
import { RecordingEmailSender } from './email'
import type { NoticeChoice } from './noticeSettings'
import { REMINDED_FOR_MS } from './projectRoom'
import { MOVES_KEPT } from './projectRoomStore'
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
    documents: ['d1', 'd2'].map((documentId) => ({ documentId, doc: makeDoc([{ id: 's1', text: 'One' }], `A title of ${documentId}`) })),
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

  it('tells whose day moved, by whom, from when and to when, the reader\'s own moves among them', async () => {
    const { call, go, room } = await build()
    await call('lina', 'POST', 'p1/opened', { pages: ['d1'] })
    await call('reem', 'POST', 'p1/opened', { pages: ['d1'] })
    go(AT + 60_000)
    const reem = room.open('reem', 'reem', 'owner')
    await room.settle()
    const set = async (properties: Record<string, unknown>) => {
      reem.client.changeRecords([{ op: 'set', collection: 'document', id: 'd2', properties } as never])
      await room.settle()
    }
    await set({ day: '2027-03-01', hour: '13:00' })
    await set({ title: 'The opening', updatedAt: '2027-01-01T00:00:00.000Z' })
    go(AT + 120_000)
    await set({ day: '2027-03-04' })
    // What is no day is none.
    await set({ day: 'soon' })
    const moves = async (person: string) => ((await call(person, 'GET', 'p1/catch-up')).json as unknown as { moved: DayMove[] }).moved
    const expected = [
      { pageId: 'd2', userId: 'reem', name: 'reem', at: AT + 60_000, from: { day: null, hour: null }, to: { day: '2027-03-01', hour: '13:00' } },
      { pageId: 'd2', at: AT + 120_000, from: { day: '2027-03-01', hour: '13:00' }, to: { day: '2027-03-04', hour: '13:00' } },
      { pageId: 'd2', from: { day: '2027-03-04', hour: '13:00' }, to: { day: null, hour: '13:00' } },
    ]
    expect(await moves('lina')).toMatchObject(expected)
    expect(await moves('reem')).toMatchObject(expected)
    // Read from when they last opened the page of the project they opened first.
    await call('lina', 'POST', 'p1/opened', { pages: ['d1'] })
    expect(await moves('lina')).toEqual([])
    // Nobody who has opened nothing yet is told of anything.
    expect(await moves('yusuf')).toEqual([])
  })

  it('keeps the last moves of a page, and none of one that is gone', async () => {
    const { room } = await build()
    const reem = room.open('reem', 'reem', 'owner')
    await room.settle()
    for (let at = 0; at < MOVES_KEPT + 5; at += 1) {
      reem.client.changeRecords([{ op: 'set', collection: 'document', id: 'd1', properties: { day: `2027-03-${String((at % 28) + 1).padStart(2, '0')}` } } as never])
      await room.settle()
    }
    const kept = () => room.core.catchUp(0, 'lina', null).moved
    expect(kept()).toHaveLength(MOVES_KEPT)
    expect(kept().at(-1)!.to.day).toBe(`2027-03-${String(((MOVES_KEPT + 4) % 28) + 1).padStart(2, '0')}`)
    reem.client.changeRecords([{ op: 'delete', collection: 'document', id: 'd1' } as never])
    await room.settle()
    expect(kept()).toEqual([])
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
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'c1' })).toEqual({ status: 200, json: { at: AT, questions: ['c1'] } })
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

  /** Three more for Yusuf: one with an earlier day, one with none, and one of Omar's, who may only comment. */
  const owing = async () => {
    const built = await build()
    const { room, sqlite } = built
    insertMember(sqlite, 'p1', 'omar', 'commenter')
    const reem = room.open('reem', 'reem', 'owner')
    await room.settle()
    const ask = (id: string, documentId: string, extra: Record<string, unknown>) =>
      ({ op: 'create', collection: 'comments', id: `${documentId}:${id}`, properties: { id, documentId, body: `About ${id}`, anchor: { sectionId: 's1', start: 0, end: 3, quote: 'One' }, author: { id: 'reem', name: 'reem' }, state: 'open', for: { id: 'yusuf', name: 'yusuf' }, createdAt: '2026-12-10T00:00:00.000Z', updatedAt: 'x', order: 'a0', ...extra } }) as never
    reem.client.changeRecords([
      ask('early', 'd2', { by: '2026-12-15', holds: ['d1', 'gone'] }),
      ask('never', 'd2', {}),
    ])
    const omar = room.open('omar', 'omar', 'commenter')
    await room.settle()
    omar.client.changeRecords([ask('omars', 'd2', { by: '2026-12-18', author: { id: 'omar', name: 'omar' } })])
    await room.settle()
    return { ...built, reem }
  }

  it('sends one email with every question a person still owes, the earliest day first, and none twice', async () => {
    const { call, emails, go, room } = await owing()
    // One was answered since, and is not in it.
    const yusuf = room.open('yusuf', 'yusuf', 'commenter')
    await room.settle()
    yusuf.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:c1', properties: { 'reply:r1': { id: 'r1', body: 'Yes', author: { id: 'yusuf', name: 'yusuf' }, createdAt: '2026-12-21T00:00:00.000Z' } } } as never])
    await room.settle()
    expect(await call('reem', 'POST', 'p1/remind', { personId: 'yusuf' })).toEqual({ status: 200, json: { at: AT, questions: ['early', 'omars', 'never'] } })
    expect(emails.sent).toHaveLength(1)
    const { text, subject, from, to } = emails.sent[0]!
    expect(to).toBe('yusuf@example.com')
    expect(from.name).toBe('reem (Katib Studio)')
    expect(subject).toMatch('3 questions are waiting for your answer in Project p1')
    expect(text).toMatch(/^Reminder from reem: 3 questions are waiting for your answer\n/)
    expect(text.indexOf('About early')).toBeLessThan(text.indexOf('About omars'))
    expect(text.indexOf('About omars')).toBeLessThan(text.indexOf('About never'))
    // Each with its page, who asked, its day, what waits for it and its own way to answer.
    expect(text).toContain('A title of d2\n“One”\nreem\nAbout early\nBy Tuesday, December 15\nHolds up A title of d1\nReply: ')
    expect(text).toContain('omar\nAbout omars')
    expect(text).not.toContain('24-hour')
    expect(await call('reem', 'POST', 'p1/remind', { personId: 'yusuf' })).toMatchObject({ status: 409, json: { error: 'reminded' } })
    expect(await call('reem', 'POST', 'p1/remind', { commentId: 'never' })).toMatchObject({ status: 409, json: { error: 'reminded' } })
    expect(emails.sent).toHaveLength(1)
    go(AT + REMINDED_FOR_MS + 1)
    expect(await call('reem', 'POST', 'p1/remind', { personId: 'yusuf' })).toMatchObject({ status: 200 })
  })

  it('holds all of them when only some went today, and somebody who may only comment sends their own', async () => {
    const { call, emails, deps } = await owing()
    expect(await call('omar', 'POST', 'p1/remind', { personId: 'yusuf' })).toMatchObject({ status: 200, json: { questions: ['omars'] } })
    expect(emails.sent[0]!.text).toMatch(/^omar is waiting for your answer\n/)
    const sender = deps.emailSender
    deps.emailSender = { send: async () => Promise.reject(new Error('down')) } as never
    expect(await call('reem', 'POST', 'p1/remind', { personId: 'yusuf' })).toMatchObject({ status: 502 })
    deps.emailSender = sender
    // What went before the one that failed is still marked, and nothing else is.
    expect((await call('reem', 'GET', 'p1/catch-up')).json.reminded).toEqual({ 'omars yusuf': AT })
    const { json } = await call('reem', 'POST', 'p1/remind', { personId: 'yusuf' })
    expect((json.questions as unknown as string[]).slice(0, 2)).toEqual(['early', 'omars'])
    expect(await deps.store.sentSince('reem', hourOf(AT) - 24)).toBe(1)
  })

  it('leaves out a page in the Trash and a page the person is not given, and says when nothing is left', async () => {
    const { call, emails, reem, room, sqlite } = await owing()
    reem.client.changeRecords([{ op: 'delete', collection: 'projectDocuments', id: 'd1' } as never])
    await room.settle()
    expect((await call('reem', 'POST', 'p1/remind', { personId: 'yusuf' })).json.questions).toEqual(['early', 'omars', 'never'])
    expect(emails.sent[0]!.text).not.toContain('24-hour')
    expect(await call('reem', 'POST', 'p1/remind', { personId: 'lina' })).toMatchObject({ status: 404, json: { error: 'gone' } })
    expect(await call('lina', 'POST', 'p1/remind', { personId: 'yusuf' })).toMatchObject({ status: 403, json: { error: 'not-allowed' } })
    sqlite.prepare('DELETE FROM project_member WHERE user_id = ?').run('yusuf')
    expect(await call('reem', 'POST', 'p1/remind', { personId: 'yusuf' })).toMatchObject({ status: 409, json: { error: 'not-a-member' } })
  })

  it('is in Arabic throughout for somebody whose emails are', async () => {
    const { call, emails, chose } = await owing()
    await chose('yusuf', 'replies', 'ar')
    await call('reem', 'POST', 'p1/remind', { personId: 'yusuf' })
    expect(emails.sent[0]!.subject).toMatch(/^[٠-٩]+ أسئلة بانتظار ردّك في /)
    expect(emails.sent[0]!.text).toMatch(/^تذكير من \u2068reem\u2069: [٠-٩]+ أسئلة بانتظار ردّك\n/)
    expect(emails.sent[0]!.text).toContain('بانتظار ردّك أيضًا: \u2068A title of d1\u2069')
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
