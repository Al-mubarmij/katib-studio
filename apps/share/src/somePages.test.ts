/**
 * THE WALL, READ FROM THE NETWORK (C9-12, ADR 0259 point 10). Sami is invited to some of Noura's
 * pages. A sentence stands in every place that is not his, each collection there is among them, and
 * everything his socket and his requests are ever answered is kept as text. The sentence is looked for
 * in all of it, and so are the ids of what he was not given.
 *
 * The routes, the database and the project's object are the real ones; who somebody is comes from a
 * header, since signing in has its own tests. A new collection is planted by its name alone, so it is
 * in this test from the day it is added.
 */

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SHARED_COLLECTIONS, SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import { DECIDED_FACTS, endOfDay, type Chosen } from '@katib/core/sharedProject/reach'
import { CommentNoticeMailer } from './commentNoticeMailer'
import { RecordingEmailSender } from './email'
import { D1NoticeStore, D1ProjectStore, NO_LIMITS } from './projectsStore'
import { insertUser } from './testSupport/projectFixtures'
import { makeDoc, type } from './testSupport/projectRoomFakes'
import { AT, build, comment, DatabaseSync, HELD, HIS, PLANT, PROJECT, say, SOME, STUDIO } from './testSupport/somePagesProject'

describe.skipIf(!DatabaseSync)('somebody with some pages', () => {
  it('is sent his pages when he opens it, and nothing of the rest', async () => {
    const { connect, nothingLeft, held } = await build()
    const sami = (await connect('sami'))!
    expect(sami.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
    expect(held()).toContain(HIS)
    expect(held()).toContain('Emails')
    expect(sami.client.recordIds('comments')).toEqual(['page-film:c1'])
    nothingLeft()
  })

  it('is sent nothing of it while it is worked on beside him', async () => {
    const { connect, room, nothingLeft, call, held } = await build()
    const [sami, noura, hala] = [(await connect('sami'))!, (await connect('noura'))!, (await connect('hala'))!]
    // Every collection, on the page of costs, on nobody's, and on his with the name of what is held.
    for (const collection of SHARED_COLLECTIONS) {
      if (collection === 'deletedMaterials') continue
      say(noura, collection, 'page-cost:x', { more: PLANT })
      say(noura, collection, `page-cost:new-${collection}`, { id: `new-${collection}`, documentId: 'page-cost', body: PLANT }, 'create')
      if (collection !== 'project' && collection !== 'projectDocuments') say(noura, collection, `page-film:new-${collection}`, { id: `new2-${collection}`, documentId: 'page-film', from: { pageId: 'page-cost', words: PLANT }, ...(collection !== 'sections' && { body: PLANT }) }, 'create')
      await room.settle()
    }
    // The Brief, a folder's name, a note on a day, the facts, the money.
    say(noura, 'project', PROJECT, { brief: `${PLANT}.`, 'folder:folder-money': `${PLANT}!`, 'folder:folder-new': PLANT })
    say(noura, 'facts', 'fact1', { why: `${PLANT}?`, name: PLANT })
    // The pages themselves, somebody standing on one of them, a part moved, a suggestion there.
    type(hala, 'page-cost', 's1', PLANT)
    hala.client.setPresence('page-cost', { anchor: 1, head: 2 })
    noura.client.addDocument('page-new', makeDoc([{ id: 's1', text: PLANT }], PLANT))
    say(noura, 'projectDocuments', 'page-new', { order: 'a9' }, 'create')
    await room.settle()
    // A version named, one brought back, a material deleted for good, the project renamed as it may be.
    const versions = (await call('noura', 'GET', `/${PROJECT}/documents/page-cost/versions`)).json.versions as { id: number }[]
    await call('noura', 'PUT', `/${PROJECT}/documents/page-cost/versions/${versions[0]!.id}/name`, { name: PLANT })
    await call('noura', 'POST', `/${PROJECT}/documents/page-cost/versions/${versions.at(-1)!.id}/restore`, { name: PLANT })
    await room.settle()
    await room.historyDue()
    expect((await call('noura', 'POST', `/${PROJECT}/materials/delete`, { materials: [{ id: 'material-invoice' }] })).status).toBe(200)
    await room.settle()
    nothingLeft()
    // He is told of his own: the words typed on his page, a comment there, who stands on it.
    type(noura, 'page-film', 's1', ' SEEN')
    say(noura, 'comments', 'page-film:c9', comment('c9', 'page-film', 'And this one'), 'create')
    noura.client.setPresence('page-film', { anchor: 1, head: 1 })
    await room.settle()
    expect(held()).toContain('SEEN')
    expect(held()).toContain('And this one')
    expect(sami.client.people().map((person) => person.userId).sort()).toEqual(['noura', 'sami'])
    expect(sami.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
    nothingLeft()
  })

  it('has a page put into his folder, and no longer one taken out of it, the Trash included', async () => {
    const { connect, room, nothingLeft, received } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    type(sami, 'page-film', 's1', ' mine')
    noura.client.addDocument('page-four', makeDoc([{ id: 's1', text: 'The fourth' }]))
    say(noura, 'projectDocuments', 'page-four', { order: 'a9' }, 'create')
    await room.settle()
    expect(sami.client.documentIds()).not.toContain('page-four')
    say(noura, 'project', PROJECT, { 'inFolder:page-four': 'folder-mail' })
    await room.settle()
    expect(sami.client.documentIds().sort()).toEqual(['page-film', 'page-four', 'page-mail'])
    // His own page was not sent again: only the new one comes whole.
    expect(received.at(-1)!.match(/"doc":\{/g)).toHaveLength(1)
    say(noura, 'project', PROJECT, { 'inFolder:page-mail': 'folder-money' })
    await room.settle()
    expect(sami.client.documentIds().sort()).toEqual(['page-film', 'page-four'])
    noura.client.changeRecords([{ op: 'delete', collection: 'projectDocuments', id: 'page-four' }])
    await room.settle()
    expect(sami.client.documentIds()).toEqual(['page-film'])
    // Whatever happens on them after it is not his.
    type(noura, 'page-mail', 's1', PLANT)
    type(noura, 'page-four', 's1', PLANT)
    await room.settle()
    nothingLeft()
  })

  it('returns with an old copy of the whole project and is sent only what is his now', async () => {
    const { connect, room, call, received, held } = await build({ limits: { only: null } })
    const sami = (await connect('sami'))!
    expect(sami.client.documentIds()).toHaveLength(5)
    await room.drop(sami)
    expect((await call('noura', 'PUT', `/${PROJECT}/people/sami`, { limits: { pages: SOME, untilDay: null, timeZone: 'Asia/Riyadh' } })).status).toBe(200)
    const [noura] = [(await connect('noura'))!]
    type(noura, 'page-cost', 's1', PLANT)
    type(noura, 'page-film', 's1', ' later')
    await room.settle()
    received.length = 0
    // The same studio, which says it has every page.
    const again = (await connect('sami', { client: sami.client }))!
    expect(again.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
    expect(held()).not.toContain(PLANT)
    expect(held()).not.toContain('page-cost')
    expect(held()).toContain('later')
    expect(again.client.recordIds('facts')).toEqual([])
  })

  it('is held to less at the minute it is taken, and has more at the minute it is given', async () => {
    const { connect, room, call } = await build({ limits: { only: null } })
    const sami = (await connect('sami'))!
    const limits = (pages: Chosen | null, untilDay: string | null = null) => call('noura', 'PUT', `/${PROJECT}/people/sami`, { limits: { pages, untilDay, timeZone: 'Asia/Riyadh' } })
    await limits(SOME)
    await room.settle()
    expect(sami.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
    await limits({ pages: ['page-film'], folders: [], materials: true })
    await room.settle()
    expect(sami.client.documentIds()).toEqual(['page-film'])
    expect(sami.client.recordIds('sharedMaterials')).toEqual(['material-invoice'])
    await limits(null)
    await room.settle()
    expect(sami.client.documentIds()).toHaveLength(5)
    expect(sami.client.recordIds('facts')).toEqual(expect.arrayContaining(['fact1']))
  })

  it('is answered about a page that is not his as about one there is not, by every route', async () => {
    const { connect, call, received } = await build()
    await connect('sami')
    const both = async (method: string, path: (page: string) => string, body?: unknown) => {
      const [hidden, missing] = [await call('sami', method, path('page-cost'), body), await call('sami', method, path('no-such-page'), body)]
      expect({ status: hidden.status, text: hidden.text }).toEqual({ status: missing.status, text: missing.text })
      return hidden.status
    }
    const versions = (await call('noura', 'GET', `/${PROJECT}/documents/page-cost/versions`)).json.versions as { id: number }[]
    const id = versions[0]!.id
    expect(await both('GET', (page) => `/${PROJECT}/documents/${page}/versions`)).toBe(404)
    expect(await both('GET', (page) => `/${PROJECT}/documents/${page}/versions/${id}?protocol=${SHARED_PROJECT_PROTOCOL}`)).toBe(404)
    expect(await both('PUT', (page) => `/${PROJECT}/documents/${page}/versions/${id}/name`, { name: 'x' })).toBe(404)
    expect(await both('PUT', (page) => `/${PROJECT}/documents/${page}/versions/current/name`, { name: 'x' })).toBe(404)
    expect(await both('POST', (page) => `/${PROJECT}/documents/${page}/versions/${id}/restore`, { name: 'x' })).toBe(404)
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-invoice`)).status).toBe(404)
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/no-such-file`)).status).toBe(404)
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-shots`)).text).toBe(HIS)
    expect(await call('sami', 'POST', `/${PROJECT}/remind`, { commentId: 'c2' })).toMatchObject({ status: 404 })
    expect(await call('sami', 'POST', `/${PROJECT}/remind`, { commentId: 'c3' })).toMatchObject({ status: 404 })
    expect(await call('sami', 'POST', `/${PROJECT}/materials/delete`, { materials: [{ id: 'material-invoice' }] })).toMatchObject({ status: 403 })
    // His page's own versions, with nothing in them of what was beside it.
    const his = (await call('sami', 'GET', `/${PROJECT}/documents/page-film/versions`)).json.versions as { id: number }[]
    const version = await call('sami', 'GET', `/${PROJECT}/documents/page-film/versions/${his[0]!.id}?protocol=${SHARED_PROJECT_PROTOCOL}`)
    expect(version.status).toBe(200)
    expect(version.text).toContain(HIS)
    // The addresses he asked name what he asked for; the answers do not.
    const answers = received.map((text) => text.replace(/^(GET|PUT|POST) \S+ /, '')).join('\n')
    for (const one of [PLANT, ...HELD]) expect(answers).not.toContain(one)
  })

  it('is told of the owner and himself, in the list, the counts, and Catch up', async () => {
    const { connect, room, call, held } = await build()
    const [noura, hala] = [(await connect('noura'))!, (await connect('hala'))!]
    await call('sami', 'POST', `/${PROJECT}/opened`, { pages: ['page-film', 'page-mail'] })
    room.now += 60_000
    type(hala, 'page-cost', 's1', 'x')
    type(noura, 'page-film', 's1', 'x')
    await room.settle()
    // A day moved on each: his is told, with who moved it, and the other is nobody's to say.
    say(noura, 'document', 'page-film', { day: '2027-03-04' })
    say(hala, 'document', 'page-cost', { day: '2027-03-05' })
    await room.settle()
    const people = (await call('sami', 'GET', `/${PROJECT}/people`)).json
    expect((people.people as { userId: string }[]).map((one) => one.userId)).toEqual(['noura', 'sami'])
    expect(people.pending).toEqual([])
    const [listed] = (await call('sami', 'GET', '')).json.projects as { members: number }[]
    expect(listed!.members).toBe(2)
    const caught = (await call('sami', 'GET', `/${PROJECT}/catch-up`)).json
    expect(caught.wrote).toEqual([expect.objectContaining({ documentId: 'page-film', userId: 'noura' })])
    expect(caught.moved).toEqual([expect.objectContaining({ pageId: 'page-film', userId: 'noura', to: { day: '2027-03-04', hour: null } })])
    expect((caught.people as { userId: string }[]).map((one) => one.userId).sort()).toEqual(['noura', 'sami'])
    expect(held()).not.toContain('hala')
    expect(held()).not.toContain('page-cost')
  })

  it('is reminded of the questions on his pages alone, and no page of the others is named in it', async () => {
    const { connect, room, call, emails } = await build()
    const noura = (await connect('noura'))!
    say(noura, 'comments', 'page-film:c1', { holds: ['page-mail', 'page-cost'] })
    say(noura, 'comments', 'page-cost:c9', { ...comment('c9', 'page-cost', PLANT) }, 'create')
    await room.settle()
    expect((await call('noura', 'POST', `/${PROJECT}/remind`, { personId: 'sami' })).json.questions).toEqual(['c1'])
    expect(emails.sent).toHaveLength(1)
    expect(emails.sent[0]!.text).toContain(`Holds up ${HIS}`)
    expect(JSON.stringify(emails.sent[0])).not.toContain(PLANT)
    // He may remind nobody of what he does not see.
    expect(await call('sami', 'POST', `/${PROJECT}/remind`, { personId: 'hala' })).toMatchObject({ status: 404 })
  })

  it('may change his pages, and nothing past them', async () => {
    const { connect, room, nothingLeft, received, call } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    type(sami, 'page-film', 's1', ' by Sami')
    say(sami, 'comments', 'page-film:his', { ...comment('his', 'page-film', 'Is this right?'), author: { id: 'sami', name: 'Sami' } }, 'create')
    say(sami, 'document', 'page-film', { status: 'final' })
    await room.settle()
    expect(JSON.stringify(noura.client.documentState('page-film')!.doc.toJSON())).toContain('by Sami')
    expect(noura.client.record('comments', 'page-film:his')).toBeTruthy()
    expect(noura.client.record('document', 'page-film')).toMatchObject({ status: 'final' })
    const before = JSON.stringify(room.store.liveRecords())
    // Raw frames, as a studio that was changed to try would send them.
    let ref = 1000
    const send = async (frame: Record<string, unknown>) => {
      received.length = 0
      await room.core.onMessage(sami.socket, JSON.stringify({ ref: (ref += 1), ...frame }))
      await room.settle()
      return received.map((text) => JSON.parse(text) as { t: string; reason?: string })
    }
    const records = (op: Record<string, unknown>) => send({ t: 'records', ops: [op] })
    const refused = expect.arrayContaining([expect.objectContaining({ t: 'refused', reason: 'not-allowed' })])
    expect(await records({ op: 'set', collection: 'project', id: PROJECT, properties: { title: 'His' } })).toEqual(refused)
    expect(await records({ op: 'set', collection: 'project', id: PROJECT, properties: { 'inFolder:page-cost': 'folder-mail' } })).toEqual(refused)
    expect(await records({ op: 'create', collection: 'projectDocuments', id: 'page-cost', properties: { order: 'a0' } })).toEqual(refused)
    expect(await records({ op: 'delete', collection: 'projectDocuments', id: 'page-film' })).toEqual(refused)
    expect(await records({ op: 'delete', collection: 'document', id: 'page-film' })).toEqual(refused)
    expect(await records({ op: 'create', collection: 'facts', id: 'f9', properties: { id: 'f9', createdAt: 'x' } })).toEqual(refused)
    expect(await records({ op: 'create', collection: 'sharedMaterials', id: 'm9', properties: { id: 'm9' } })).toEqual(refused)
    expect(await records({ op: 'create', collection: 'comments', id: 'page-cost:mine', properties: { id: 'mine', documentId: 'page-cost' } })).toEqual(refused)
    expect(await records({ op: 'create', collection: 'links', id: 'page-film:l9', properties: { id: 'l9', documentId: 'page-film', materialId: 'material-invoice' } })).toEqual(refused)
    expect(await records({ op: 'set', collection: 'document', id: 'page-film', properties: { ancestry: null } })).toEqual(refused)
    // A file of what he was not given, by its key; one of his own goes in.
    const file = (key: string, id: string) => ({ op: 'create', collection: 'materials', id: `page-film:${id}`, properties: { id, documentId: 'page-film', title: 'x', file: { name: 'x', key, type: 'application/pdf', size: 1 } } })
    expect(await records(file('file-invoice', 'm1'))).toEqual(refused)
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-invoice`)).status).toBe(404)
    // A record that is not his, and one that is nowhere: the same answer, which says nothing.
    const silent = await records({ op: 'set', collection: 'comments', id: 'page-cost:c2', properties: { body: 'Got it' } })
    expect(silent.map(({ t }) => t)).toEqual((await records({ op: 'set', collection: 'comments', id: 'page-cost:no', properties: { body: 'Got it' } })).map(({ t }) => t))
    expect(JSON.stringify(room.store.liveRecords())).toBe(before)
    // Pages: a new one, a hidden one's words, a part moved there.
    for (const documentId of ['page-cost', 'page-nowhere']) {
      expect(await send({ t: 'add-document', documentId, doc: makeDoc([{ id: 's1', text: 'x' }]).toJSON() })).toEqual(refused)
      expect(await send({ t: 'move', documentId, sectionId: 's1', before: null })).toEqual([expect.objectContaining({ t: 'refused', reason: 'gone' })])
      received.length = 0
      await room.core.onMessage(sami.socket, JSON.stringify({ t: 'steps', documentId, version: 0, steps: [{ stepType: 'replace', from: 1, to: 1 }] }))
      expect(received.map((text) => JSON.parse(text) as unknown)).toEqual([{ t: 'refused', reason: 'gone', documentId }])
    }
    // Inviting, the link, anybody's role, his own limits.
    expect((await call('sami', 'POST', `/${PROJECT}/people`, { emails: ['a@example.com'], role: 'viewer', notify: false, note: '' })).status).toBe(403)
    expect((await call('sami', 'PUT', `/${PROJECT}/general-access`, { access: 'viewer' })).status).toBe(403)
    expect((await call('sami', 'PUT', `/${PROJECT}/people/sami`, { limits: { pages: null, untilDay: null, timeZone: 'UTC' } })).status).toBe(403)
    expect((await call('sami', 'GET', `/${PROJECT}/requests`)).status).toBe(403)
    received.length = 0
    await room.settle()
    nothingLeft()
  })

  it('is emailed about his pages and about nothing else', async () => {
    const { room, db } = await build()
    const emails = new RecordingEmailSender()
    const mailer = new CommentNoticeMailer({ directory: new D1NoticeStore(db), emailSender: emails, emailFrom: 'a@katibstudio.com', studioUrl: STUDIO, nowMs: () => room.now })
    await new D1NoticeStore(db).setNoticeSetting('sami', { choice: 'all', lang: 'en' }, AT)
    const notice = (commentId: string, page: string | null, text: string) => ({ kind: 'comment' as const, commentId, replyId: null, page, authorId: 'noura', authorName: 'Noura', quote: text, text, mentions: ['sami'], asked: 'sami', by: null, participants: [], thread: null, at: AT })
    const sees = room.core.sees.bind(room.core)
    await mailer.send(PROJECT, [notice('c1', 'page-film', HIS), notice('c2', 'page-cost', PLANT), notice('c3', null, PLANT), notice('names-cost', 'page-film', PLANT)], sees)
    const his = emails.sent.filter((email) => email.to === 'sami@example.com')
    expect(his).toHaveLength(1)
    expect(JSON.stringify(his)).toContain(HIS)
    expect(JSON.stringify(his)).not.toContain(PLANT)
  })

  it('is asked to update when his studio cannot stand on some pages, before anything is sent', async () => {
    const { connect, received, nothingLeft } = await build()
    for (const protocol of [11, 12]) expect(await connect('sami', { protocol })).toBeNull()
    expect(received).toEqual([expect.stringContaining('4426'), expect.stringContaining('4426')])
    nothingLeft()
  })

  it('is let into nothing by a server from before this one: his place is where it does not look', async () => {
    const { sqlite } = await build({ limits: { only: SOME, untilDay: '2026-12-31' } })
    // The old server's own question (`PROJECTS_SQL.accessFor` before 0014).
    const old = sqlite.prepare('SELECT p.general_access AS general_access, m.role AS member_role FROM shared_project p LEFT JOIN project_member m ON m.project_id = p.id AND m.user_id = ? WHERE p.id = ?').get('sami', PROJECT)
    expect({ ...old }).toEqual({ general_access: 'off', member_role: null })
  })

  it('has the whole project by a link that gives as much, and his pages by one that gives less', async () => {
    const strong = await build({ link: 'editor' })
    expect((await strong.connect('sami'))!.client.documentIds()).toHaveLength(5)
    const weak = await build({ link: 'viewer' })
    expect((await weak.connect('sami'))!.client.documentIds()).toHaveLength(2)
    weak.nothingLeft()
  })
})

describe.skipIf(!DatabaseSync)('until a day', () => {
  const FRIDAY = endOfDay('2026-12-31', 'Asia/Riyadh')!

  it('closes at the end of that day in the project\'s own time, for whoever is there too', async () => {
    const { connect, room, call, received } = await build({ limits: { only: null, untilDay: '2026-12-31' } })
    expect(new Date(FRIDAY).toISOString()).toBe('2026-12-31T21:00:00.000Z')
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    expect(received.join('')).toContain(`"until":${FRIDAY}`)
    room.now = FRIDAY - 1
    type(noura, 'page-plan', 's1', ' in time')
    await room.settle()
    expect(received.join('')).toContain('in time')
    room.now = FRIDAY
    received.length = 0
    // Nothing wakes the project; the first thing said in it after the day finds him gone.
    type(noura, 'page-plan', 's1', PLANT)
    await room.settle()
    expect(sami.socket.closeCode).toBe(4403)
    expect(received).toEqual([])
    expect(noura.client.people().map((person) => person.userId)).toEqual(['noura'])
    expect(await connect('sami')).toBeNull()
    expect((await call('sami', 'GET', `/${PROJECT}`)).status).toBe(403)
    expect((await call('sami', 'GET', `/${PROJECT}/people`)).status).toBe(403)
    expect((await call('sami', 'GET', `/${PROJECT}/catch-up`)).status).toBe(403)
    expect((await call('sami', 'GET', `/${PROJECT}/documents/page-film/versions`)).status).toBe(403)
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-shots`)).status).toBe(403)
    expect((await call('sami', 'GET', '')).json.projects).toEqual([])
  })

  it('takes nothing he sends after it, and keeps what he wrote before, with his name', async () => {
    const { connect, room, call } = await build({ limits: { only: SOME, untilDay: '2026-12-31' } })
    const sami = (await connect('sami'))!
    type(sami, 'page-film', 's1', ' before')
    await room.settle()
    room.now = FRIDAY
    type(sami, 'page-film', 's1', ' after')
    await room.settle()
    expect(sami.socket.closeCode).toBe(4403)
    const text = JSON.stringify(room.core.currentDocument('page-film')!.doc.toJSON())
    expect(text).toContain('before')
    expect(text).not.toContain('after')
    await room.historyDue()
    const { versions, people } = (await call('noura', 'GET', `/${PROJECT}/documents/page-film/versions`)).json as { versions: { editors: string[] }[]; people: { userId: string; name: string }[] }
    expect(versions[0]!.editors).toContain('sami')
    expect(people).toContainEqual(expect.objectContaining({ userId: 'sami', name: 'sami' }))
    // Noura still has him in the list, as ended.
    const listed = ((await call('noura', 'GET', `/${PROJECT}/people`)).json.people as { userId: string }[]).find((one) => one.userId === 'sami')
    expect(listed).toMatchObject({ pages: SOME, untilDay: '2026-12-31', ended: true })
  })

  it('may be given again: by another day, by an answer to his request, or by an invitation', async () => {
    const { room, call, store } = await build({ limits: { only: SOME, untilDay: '2026-12-31' } })
    room.now = FRIDAY
    expect((await call('noura', 'PUT', `/${PROJECT}/people/sami`, { limits: { pages: SOME, untilDay: '2026-12-31', timeZone: 'Asia/Riyadh' } })).json).toEqual({ error: 'day-passed' })
    expect((await call('noura', 'PUT', `/${PROJECT}/people/sami`, { limits: { pages: SOME, untilDay: '2027-01-05', timeZone: 'Asia/Riyadh' } })).status).toBe(200)
    expect((await call('sami', 'GET', `/${PROJECT}`)).status).toBe(200)
    room.now = endOfDay('2027-01-05', 'Asia/Riyadh')!
    expect((await call('sami', 'POST', `/${PROJECT}/requests`, { note: '', lang: 'en' })).status).toBe(200)
    expect((await call('noura', 'POST', `/${PROJECT}/requests/sami/approve`, { role: 'editor' })).status).toBe(200)
    expect(await store.accessFor(PROJECT, 'sami')).toMatchObject({ memberRole: 'editor', only: SOME, until: null })
    await store.setMemberLimits(PROJECT, 'sami', { only: SOME, untilDay: '2027-01-05', until: 1 })
    expect((await call('noura', 'POST', `/${PROJECT}/people`, { emails: ['sami@example.com'], notify: false, note: '', limited: { role: 'viewer', pages: null, untilDay: '2027-02-01', timeZone: 'Asia/Riyadh' } })).json).toMatchObject({ added: ['sami@example.com'] })
    expect(await store.accessFor(PROJECT, 'sami')).toMatchObject({ memberRole: 'viewer', only: null, until: endOfDay('2027-02-01', 'Asia/Riyadh') })
  })
})

describe.skipIf(!DatabaseSync)('giving some pages, or a day', () => {
  it('is never read as the whole project when it cannot be read', async () => {
    const { call, store } = await build()
    const base = { emails: ['hadeel@example.com'], notify: false, note: '' }
    for (const limited of [{}, { role: 'editor' }, { role: 'editor', pages: { pages: [] } }, { role: 'editor', pages: { pages: [], folders: [] }, untilDay: null, timeZone: 'UTC' }, { role: 'editor', pages: { ...SOME, everything: true }, untilDay: null, timeZone: 'UTC' }, { role: 'editor', pages: SOME, untilDay: 'Thursday', timeZone: 'UTC' }, { role: 'editor', pages: SOME, untilDay: '2027-01-01', timeZone: 'Nowhere' }, { role: 'owner', pages: SOME, untilDay: null, timeZone: 'UTC' }]) {
      expect((await call('noura', 'POST', `/${PROJECT}/people`, { ...base, limited })).status, JSON.stringify(limited)).toBe(400)
    }
    expect(await store.pending(PROJECT)).toEqual([])
    for (const limits of [{}, { pages: SOME }, null, { pages: 'all', untilDay: null, timeZone: 'UTC' }]) expect((await call('noura', 'PUT', `/${PROJECT}/people/sami`, { limits })).status).toBe(400)
  })

  it('waits with an invitation, is changed there, and holds from the moment they sign in', async () => {
    const { call, store, sqlite, db, emails } = await build()
    const limited = { role: 'commenter', pages: SOME, untilDay: '2027-01-01', timeZone: 'Asia/Riyadh' }
    expect((await call('noura', 'POST', `/${PROJECT}/people`, { emails: ['hadeel@example.com'], notify: true, note: '', lang: 'en', limited })).json).toMatchObject({ invited: ['hadeel@example.com'] })
    expect(emails.sent[0]!.text).toContain('Until Friday')
    const [waiting] = ((await call('hala', 'GET', `/${PROJECT}/people`)).json.pending as { id: string }[])
    expect(waiting).toMatchObject({ email: 'hadeel@example.com', role: 'commenter', pages: SOME, untilDay: '2027-01-01' })
    expect((await call('noura', 'PUT', `/${PROJECT}/pending/${waiting!.id}`, { limits: { pages: { pages: ['page-mail'], folders: [] }, untilDay: null, timeZone: 'UTC' } })).status).toBe(200)
    expect((await call('noura', 'PUT', `/${PROJECT}/pending/${waiting!.id}`, { role: 'viewer' })).status).toBe(200)
    insertUser(sqlite, 'hadeel')
    await new D1ProjectStore(db).claimPending('hadeel', AT)
    expect(await store.accessFor(PROJECT, 'hadeel')).toEqual({ generalAccess: 'off', memberRole: 'viewer', only: { pages: ['page-mail'], folders: [] }, until: null })
    expect(await store.pending(PROJECT)).toEqual([])
    // Off again, and she is a member like any other.
    expect(await store.setMemberLimits(PROJECT, 'hadeel', NO_LIMITS)).toBe(true)
    expect(await store.accessFor(PROJECT, 'hadeel')).toEqual({ generalAccess: 'off', memberRole: 'viewer', only: null, until: null })
    expect(sqlite.prepare('SELECT COUNT(*) AS n FROM limited_member WHERE user_id = ?').get('hadeel')).toMatchObject({ n: 0 })
  })

  it('is not for the owner, nor by somebody who has less than all of it', async () => {
    const { call } = await build()
    const limits = { pages: SOME, untilDay: null, timeZone: 'UTC' }
    expect((await call('noura', 'PUT', `/${PROJECT}/people/noura`, { limits })).status).toBe(403)
    expect((await call('hala', 'PUT', `/${PROJECT}/people/noura`, { limits })).status).toBe(403)
    expect((await call('sami', 'PUT', `/${PROJECT}/people/hala`, { limits })).status).toBe(403)
    expect((await call('noura', 'POST', `/${PROJECT}/transfer`, { userId: 'sami', lang: 'en' })).status).toBe(409)
  })
})


describe('the table of what they are sent (ADR 0259)', () => {
  it('has a line for every collection there is', () => {
    const adr = readFileSync(new URL('../../../docs/studio/decisions/0259-what-a-campaign-lacked.md', import.meta.url), 'utf8')
    const table = adr.split('### What somebody with some pages is sent (C9-12)')[1]!.split('\n## ')[0]!
    const listed = table.split('\n').filter((line) => line.startsWith('| `')).flatMap((line) => [...line.split('|')[1]!.matchAll(/`(\w+)`/g)].map(([, name]) => name!))
    // Add its line there and its rule in `reach.ts`: until then nobody with some pages is sent any of it.
    expect([...listed].sort()).toEqual([...SHARED_COLLECTIONS].sort())
    // And every name in the project's own record, in the line of `project`.
    const named = [...table.split('\n').find((line) => line.startsWith('| `project` |'))!.split('|')[2]!.matchAll(/`(\w+)`/g)].map(([, name]) => name!)
    expect(named.sort()).toEqual([...DECIDED_FACTS].sort())
  })
})
