/**
 * THE WALL, ATTACKED (C9-12, ADR 0259 point 10): what an independent review tried on it, each as what
 * must hold. Most of it is a client somebody writes themselves, whose frames no studio would send; the
 * rest is two things at once, a release, and what whoever has the whole project must not notice.
 *
 * Four say what was decided and is not hidden: F4 and H7 how much is written elsewhere, E4 and G2 what
 * an answer tells whoever already has an id.
 */

import { describe, expect, it } from 'vitest'
import { endOfDay, type Chosen } from '@katib/core/sharedProject/reach'
import { documentChanges, readDocument, readProject } from '../../../packages/core/src/sharedProject/read'
import { CommentNoticeMailer } from './commentNoticeMailer'
import { RecordingEmailSender } from './email'
import { readProjectAccess } from './projectRoom'
import { D1NoticeStore, D1ProjectStore, D1SharingStore } from './projectsStore'
import { insertMember, insertUser } from './testSupport/projectFixtures'
import { makeDoc, type, type Harness, type Pipe } from './testSupport/projectRoomFakes'
import { AT, build, comment, DatabaseSync, HIS, PLANT, PROJECT, say, SOME, STUDIO } from './testSupport/somePagesProject'

let ref = 5000
/** A hand-made client: any frame, straight to the object, on an open socket. */
const raw = async (room: Harness, pipe: Pipe, frame: Record<string, unknown>) => {
  pipe.socket.onSend ??= () => {}
  await room.core.onMessage(pipe.socket, JSON.stringify(frame))
  await room.settle()
}
const ops = (room: Harness, pipe: Pipe, ...list: Record<string, unknown>[]) => raw(room, pipe, { t: 'records', ref: (ref += 1), ops: list })
const live = (room: Harness): any => room.store.liveRecords()

describe.skipIf(!DatabaseSync)('A. a material id made to look like something else', () => {
  it('A1 a new material may not take the id of a hidden page', async () => {
    const { connect, room, nothingLeft } = await build()
    const sami = (await connect('sami'))!
    await ops(room, sami, { op: 'create', collection: 'materials', id: 'page-film:m9', properties: { id: 'page-cost', documentId: 'page-film', title: 'x', body: '', sources: [], order: 'b0' } })
    await connect('sami')
    nothingLeft()
  })
  it('A2 nor may one of his own be given it afterwards', async () => {
    const { connect, room, received, held } = await build()
    const sami = (await connect('sami'))!
    await ops(room, sami, { op: 'set', collection: 'materials', id: 'page-film:own', properties: { id: 'page-cost' } })
    received.length = 0
    await connect('sami')
    expect(held().includes(PLANT) && held().slice(held().indexOf(PLANT) - 200, held().indexOf(PLANT) + 60)).toBe(false)
  })
  it('A3 nor the id of a hidden material, which opens the quotes of it on his page', async () => {
    const { connect, room, received, held } = await build()
    const sami = (await connect('sami'))!
    await ops(room, sami, { op: 'set', collection: 'materials', id: 'page-film:own', properties: { id: 'material-invoice' } })
    received.length = 0
    await connect('sami')
    expect(held().includes(PLANT) && held().slice(held().indexOf(PLANT) - 200, held().indexOf(PLANT) + 60)).toBe(false)
  })
  it('A4 nor, by a commenter', async () => {
    const { connect, room, received, held } = await build({ role: 'commenter' })
    const sami = (await connect('sami'))!
    await ops(room, sami, { op: 'set', collection: 'materials', id: 'page-film:own', properties: { id: 'page-cost' } })
    received.length = 0
    await connect('sami')
    expect(held().includes(PLANT)).toBe(false)
  })
})

describe.skipIf(!DatabaseSync)('B. a record id of a hidden page with his page inside', () => {
  const squat = { op: 'create', collection: 'sections', id: 'page-cost:s1', properties: { documentId: 'page-film', handoffNote: 'written by sami' } }
  it('B1 he may not write the record of a part of a hidden page', async () => {
    const { connect, room } = await build()
    const sami = (await connect('sami'))!
    await ops(room, sami, squat)
    expect(live(room).sections['page-cost:s1']).toBeUndefined()
  })
  it('B2 nor take away for good what a full member would keep there', async () => {
    const { connect, room } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    await ops(room, sami, squat)
    await ops(room, sami, { op: 'delete', collection: 'sections', id: 'page-cost:s1' })
    say(noura, 'sections', 'page-cost:s1', { documentId: 'page-cost', handoffNote: 'the owner writes here' }, 'create')
    await room.settle()
    expect(live(room).sections['page-cost:s1']?.handoffNote).toBe('the owner writes here')
  })
  it('B3 nor be sent what a hand-made change of a full member then sets on it (the real studio: I3)', async () => {
    const { connect, room, received, held } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    await ops(room, sami, squat)
    received.length = 0
    say(noura, 'sections', 'page-cost:s1', { handoffNote: PLANT })
    await room.settle()
    expect(held()).not.toContain(PLANT)
  })
  it.each(['takes', 'translations', 'dismissedFindings', 'comments', 'materials', 'cuts'])('B4 nor in %s', async (collection) => {
    const { connect, room } = await build()
    const sami = (await connect('sami'))!
    await ops(room, sami, { op: 'create', collection, id: 'page-cost:t1', properties: { id: 't1', documentId: 'page-film', body: 'x', author: { id: 'sami', name: 'sami' }, state: 'open', createdAt: 'x', updatedAt: 'x', anchor: { sectionId: 's1' }, order: 'a0' } })
    expect(live(room)[collection]['page-cost:t1']).toBeUndefined()
  })
})

describe.skipIf(!DatabaseSync)('C. a comment on what belongs to the whole project', () => {
  it.each(['editor', 'commenter'] as const)('C1 %s may not put a question or an answer on a fact', async (role) => {
    const { connect, room } = await build({ role, limits: { only: { ...SOME, facts: true } } })
    const sami = (await connect('sami'))!
    await ops(room, sami, { op: 'create', collection: 'comments', id: 'fact1:c9', properties: { ...comment('c9', 'page-film', 'No.'), factId: 'fact1', author: { id: 'sami', name: 'sami' } } })
    expect(live(room).comments['fact1:c9']).toBeUndefined()
    await ops(room, sami, { op: 'create', collection: 'comments', id: 'page-film:c9', properties: { ...comment('c9', 'page-film', 'No.'), factId: 'fact1', author: { id: 'sami', name: 'sami' } } })
    expect(live(room).comments['page-film:c9']).toBeUndefined()
  })
  it('C2 nor turn his own comment into one', async () => {
    const { connect, room } = await build()
    const sami = (await connect('sami'))!
    await ops(room, sami, { op: 'create', collection: 'comments', id: 'page-film:c9', properties: { ...comment('c9', 'page-film', 'No.'), author: { id: 'sami', name: 'sami' } } })
    await ops(room, sami, { op: 'set', collection: 'comments', id: 'page-film:c9', properties: { factId: 'fact1' } })
    expect(live(room).comments['page-film:c9']?.factId).toBeUndefined()
  })
})

describe.skipIf(!DatabaseSync)('D. the list of members, told late', () => {
  it('D1 an older list that arrives after a newer one does not open the project again', async () => {
    const { connect, room, received, held } = await build()
    await connect('sami')
    const newer = readProjectAccess({ generalAccess: 'off', members: { noura: 'owner', hala: 'editor', sami: { role: 'editor', only: SOME, until: null } }, requestsWaiting: 0 })!
    const older = readProjectAccess({ generalAccess: 'off', members: { noura: 'owner', hala: 'editor', sami: 'editor' }, requestsWaiting: 0 })!
    room.core.updateAccess(newer, 8)
    received.length = 0
    room.core.updateAccess(older, 7)
    await room.settle()
    expect(held()).not.toContain(PLANT)
  })
  it('D2 the numbers grow, after a restore of the database too, and end with the project', async () => {
    const { sqlite, store, room, call } = await build()
    const number = async (at = AT) => (await store.accessTold(PROJECT, at))!.number
    const first = await number()
    expect(await number()).toBeGreaterThan(first)
    // The database as it was a month before the last list, which the object still has.
    sqlite.prepare('UPDATE shared_project SET access_number = 0').run()
    expect(await number(AT + 1)).toBeGreaterThan(first)
    expect(await store.accessTold('no-project', AT)).toBeNull()
    await call('noura', 'PUT', `/${PROJECT}/people/hala`, { role: 'commenter' })
    expect(Number(room.store.meta('access_number'))).toBeGreaterThanOrEqual(AT)
    await room.core.purge()
    room.core.updateAccess({ generalAccess: 'off', members: {}, requestsWaiting: 0 }, 9)
    expect(room.store.meta('access_number')).toBeNull()
  })
})

const limitTo = (pages: Chosen | null, untilDay: string | null = null) => ({ limits: { pages, untilDay, timeZone: 'Asia/Riyadh' } })
/** What he was sent since, but for his own carets and answers. */
const hears = (received: string[]) => received.map((text) => { try { return JSON.parse(text).t as string } catch { return text.slice(0, 40) } })

describe.skipIf(!DatabaseSync)('E. files', () => {
  it('E1 a file whose material was removed is not opened by writing a line that names it', async () => {
    const { connect, room, call } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    noura.client.changeRecords([{ op: 'delete', collection: 'sharedMaterials', id: 'material-invoice' }])
    await room.settle()
    expect((await call('noura', 'GET', `/${PROJECT}/materials/files/file-invoice`)).status).toBe(200)
    await ops(room, sami, { op: 'create', collection: 'materials', id: 'page-film:m9', properties: { id: 'm9', documentId: 'page-film', title: 'x', body: '', sources: [], file: { name: 'a', key: 'file-invoice', type: 'application/pdf', size: 4 }, order: 'b0' } })
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-invoice`)).status).toBe(404)
  })
  it('E2 nor by a set, a section, a comment or a version, while the material is there', async () => {
    const { connect, room, call } = await build()
    const sami = (await connect('sami'))!
    const file = { name: 'a', key: 'file-invoice', type: 'application/pdf', size: 4 }
    await ops(room, sami, { op: 'set', collection: 'materials', id: 'page-film:own', properties: { file } })
    await ops(room, sami, { op: 'create', collection: 'sections', id: 'page-film:s1', properties: { documentId: 'page-film', key: 'file-invoice' } })
    await ops(room, sami, { op: 'create', collection: 'sections', id: 'page-film:s1', properties: { documentId: 'page-film', deep: [{ a: { key: 'file-invoice' } }] } })
    await ops(room, sami, { op: 'set', collection: 'document', id: 'page-film', properties: { packaging: { key: 'file-invoice' } } })
    for (const key of ['file-invoice', 'file%2Dinvoice', 'file-invoice/', 'file-invoice%00', '../p1/file-invoice', 'file-shots/../file-invoice']) {
      const answer = await call('sami', 'GET', `/${PROJECT}/materials/files/${key}`)
      expect([key, answer.status, answer.text.includes(PLANT)]).toEqual([key, 404, false])
    }
    // What is his is his.
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-shots`)).status).toBe(200)
  })
  it('E3 an upload under the key of a hidden file changes nothing and says nothing', async () => {
    const { call } = await build()
    const [there, not] = [await call('sami', 'PUT', `/${PROJECT}/materials/files/file-invoice`, 'mine'), await call('sami', 'PUT', `/${PROJECT}/materials/files/file-nowhere`, 'mine')]
    expect(there).toEqual(not)
    expect((await call('noura', 'GET', `/${PROJECT}/materials/files/file-invoice`)).text).toBe(PLANT)
  })
  const material = (id: string, key: string) => ({ op: 'create' as const, collection: 'materials', id: `page-film:${id}`, properties: { id, documentId: 'page-film', title: 'x', body: '', sources: [], file: { name: 'a', key, type: 'application/pdf', size: 4 }, order: 'b0' } })
  const kept = (room: Harness) => ['file-his', 'file-shots'].filter((key) => room.store.hasOwnFile('sami', key))
  it('E5 a file he sent himself is his to put on his page, before the file or after it', async () => {
    const { connect, room, call } = await build()
    const sami = (await connect('sami'))!
    expect((await call('sami', 'PUT', `/${PROJECT}/materials/files/file-his`, 'mine')).status).toBe(200)
    // Until his page names it, it is nobody's to open, and nobody else's to name.
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-his`)).status).toBe(404)
    expect(kept(room)).toEqual(['file-his'])
    sami.client.changeRecords([material('m9', 'file-his'), material('m8', 'file-to-come')])
    await room.settle()
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-his`)).text).toBe('mine')
    expect((await call('sami', 'PUT', `/${PROJECT}/materials/files/file-to-come`, 'later')).status).toBe(200)
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-to-come`)).text).toBe('later')
    expect(kept(room)).toEqual([])
  })
  it('E6 one he took off his page can be put back, by Undo, and one another took off cannot', async () => {
    const { connect, room, call } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    sami.client.changeRecords([{ op: 'delete', collection: 'materials', id: 'page-film:own' }])
    await room.settle()
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-shots`)).status).toBe(404)
    sami.client.changeRecords([material('m9', 'file-shots')])
    await room.settle()
    expect((await call('sami', 'GET', `/${PROJECT}/materials/files/file-shots`)).status).toBe(200)
    noura.client.changeRecords([{ op: 'delete', collection: 'materials', id: 'page-film:m9' }])
    await room.settle()
    sami.client.changeRecords([material('m7', 'file-shots')])
    await room.settle()
    expect(live(room).materials['page-film:m7']).toBeUndefined()
  })
  it('E7 what he sent is forgotten when he has the whole project, or none of it', async () => {
    for (const change of [(call: Awaited<ReturnType<typeof build>>['call']) => call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null)), (call: Awaited<ReturnType<typeof build>>['call']) => call('noura', 'DELETE', `/${PROJECT}/people/sami`)]) {
      const { room, call } = await build()
      await call('sami', 'PUT', `/${PROJECT}/materials/files/file-his`, 'mine')
      await call('noura', 'PUT', `/${PROJECT}/people/hala`, { role: 'commenter' })
      expect(kept(room)).toEqual(['file-his'])
      await change(call)
      expect(kept(room)).toEqual([])
    }
  })
  it('E8 a change that waits for a look at a file is not overtaken by the next, nor taken after his place is gone', async () => {
    const { connect, room, call } = await build()
    const sami = (await connect('sami'))!
    const has = room.fileBucket.has.bind(room.fileBucket)
    let answer = () => {}
    room.fileBucket.has = (key) => new Promise((done) => (answer = () => done(has(key))))
    const [first, second] = [ops(room, sami, material('m9', 'file-new')), ops(room, sami, { op: 'set', collection: 'document', id: 'page-film', properties: { spark: 'the next' } })]
    await new Promise((done) => setTimeout(done))
    expect(live(room).document['page-film'].spark).toBeUndefined()
    answer()
    await Promise.all([first, second])
    expect([Boolean(live(room).materials['page-film:m9']), live(room).document['page-film'].spark]).toEqual([true, 'the next'])
    const last = ops(room, sami, material('m8', 'file-newer'))
    await new Promise((done) => setTimeout(done))
    room.fileBucket.has = has
    await call('noura', 'DELETE', `/${PROJECT}/people/sami`)
    answer()
    await last
    expect(live(room).materials['page-film:m8']).toBeUndefined()
  })
  it('E9 nor when his day ends while it waits: he is closed, and it is not taken', async () => {
    const { connect, room } = await build({ limits: { only: SOME, untilDay: '2026-12-31' } })
    const sami = (await connect('sami'))!
    const has = room.fileBucket.has.bind(room.fileBucket)
    let answer = () => {}
    room.fileBucket.has = (key) => new Promise((done) => (answer = () => done(has(key))))
    const late = ops(room, sami, material('m9', 'file-new'))
    await new Promise((done) => setTimeout(done))
    room.now = Date.parse('2026-12-31T21:00:00.000Z')
    answer()
    await late
    expect(sami.socket.closeCode).toBe(4403)
    expect(live(room).materials['page-film:m9']).toBeUndefined()
  })
  it('E4 a file deleted for good answers an upload that it is, as it does everybody: whoever has its key knows it was there', async () => {
    const { call, connect, room } = await build()
    const noura = (await connect('noura'))!
    expect(noura.client.recordIds('sharedMaterials')).toContain('material-invoice')
    expect((await call('noura', 'POST', `/${PROJECT}/materials/delete`, { materials: [{ id: 'material-invoice' }] })).status).toBe(200)
    await room.settle()
    const answers = [await call('sami', 'PUT', `/${PROJECT}/materials/files/file-invoice`, 'mine'), await call('hala', 'PUT', `/${PROJECT}/materials/files/file-invoice`, 'hers')]
    expect(answers.map(({ status }) => status)).toEqual([410, 410])
    expect(answers[0]!.text).toBe(answers[1]!.text)
  })
})

describe.skipIf(!DatabaseSync)('F. signals', () => {
  it('F1 he hears nothing while somebody goes about on hidden pages', async () => {
    const { connect, room, received } = await build()
    await connect('sami')
    const hala = (await connect('hala'))!
    hala.client.setPresence('page-cost', { anchor: 1, head: 1 })
    await room.settle()
    received.length = 0
    for (const at of [2, 3, 4]) {
      hala.client.setPresence('page-cost', { anchor: at, head: at })
      await room.settle()
    }
    hala.client.setPresence('page-plan', { anchor: 1, head: 1 })
    await room.settle()
    expect(hears(received)).toEqual([])
  })
  it('F2 nor when somebody opens or leaves the project', async () => {
    const { connect, room, received } = await build()
    await connect('sami')
    received.length = 0
    const hala = (await connect('hala'))!
    await room.drop(hala)
    await room.settle()
    expect(hears(received)).toEqual([])
  })
  it('F6 but at once who comes to his page and who leaves it, after the project has slept too', async () => {
    const { connect, room, received } = await build()
    const sami = (await connect('sami'))!
    const hala = (await connect('hala'))!
    const here = () => sami.client.people().map(({ userId }) => userId).sort()
    hala.client.setPresence('page-cost', { anchor: 1, head: 1 })
    await room.settle()
    expect(here()).toEqual(['sami'])
    room.rebuildCore()
    received.length = 0
    hala.client.setPresence('page-cost', { anchor: 2, head: 2 })
    await room.settle()
    expect(hears(received)).toEqual([])
    hala.client.setPresence('page-film', { anchor: 1, head: 1 })
    await room.settle()
    expect(here()).toEqual(['hala', 'sami'])
    hala.client.setPresence('page-cost', { anchor: 1, head: 1 })
    await room.settle()
    expect(here()).toEqual(['sami'])
  })
  it('F7 and who is here again when he is given all of it and then some, with nobody of the rest left on his screen', async () => {
    const { connect, room, call } = await build()
    const [sami, hala] = [(await connect('sami'))!, (await connect('hala'))!]
    hala.client.setPresence('page-cost', { anchor: 1, head: 1 })
    await room.settle()
    const here = () => sami.client.people().map(({ userId }) => userId).sort()
    for (const [pages, people] of [[null, ['hala', 'sami']], [SOME, ['sami']]] as const) {
      await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(pages))
      await room.settle()
      expect(here()).toEqual(people)
    }
  })
  it('F3 nor when hidden pages, the Brief, the folders or the facts change', async () => {
    const { connect, room, received } = await build()
    await connect('sami')
    const hala = (await connect('hala'))!
    received.length = 0
    type(hala, 'page-cost', 's1', 'more')
    say(hala, 'project', PROJECT, { brief: 'other', 'folder:folder-new': 'New', 'inFolder:page-plan': 'folder-new' })
    say(hala, 'facts', 'fact1', { why: 'other' })
    say(hala, 'sharedMaterials', 'material-invoice', { title: 'other' })
    say(hala, 'projectDocuments', 'page-plan', { order: 'a9' })
    await room.settle()
    expect(hears(received)).toEqual([])
  })
  it('F4 the numbers of his versions count every change of the project, and say nothing of where (decided: the ADR says so)', async () => {
    const { connect, room, call } = await build()
    const [sami, hala] = [(await connect('sami'))!, (await connect('hala'))!]
    type(sami, 'page-film', 's1', ' a')
    await room.settle()
    await room.historyDue()
    for (let i = 0; i < 25; i += 1) {
      type(hala, 'page-cost', 's1', 'x')
      await room.settle()
    }
    type(sami, 'page-film', 's1', ' b')
    await room.settle()
    await room.historyDue()
    const versions = (await call('sami', 'GET', `/${PROJECT}/documents/page-film/versions`)).json.versions as { id: number }[]
    expect(versions.length).toBeGreaterThan(1)
    expect(versions[0]!.id - versions[1]!.id).toBeGreaterThan(25)
    for (const version of versions) expect(Object.keys(version).sort()).toEqual(['at', 'editors', 'id', 'name'])
  })
  it('F5 the numbers his frames have do not count them either', async () => {
    const { connect, room, received } = await build()
    const [sami, hala] = [(await connect('sami'))!, (await connect('hala'))!]
    const numbers = () => received.flatMap((text) => { try { const { seq } = JSON.parse(text); return typeof seq === 'number' ? [seq] : [] } catch { return [] } })
    type(sami, 'page-film', 's1', ' a')
    await room.settle()
    const first = numbers().at(-1)!
    for (let i = 0; i < 25; i += 1) {
      type(hala, 'page-cost', 's1', 'x')
      await room.settle()
    }
    type(sami, 'page-film', 's1', ' b')
    await room.settle()
    expect(numbers().at(-1)! - first).toBeLessThan(5)
  })
})

describe.skipIf(!DatabaseSync)('G. asking whether something is there', () => {
  it('G1 a new line under a hidden page\'s record is answered as one under none', async () => {
    const { connect, room, received } = await build()
    const sami = (await connect('sami'))!
    const answer = async (id: string) => {
      received.length = 0
      await ops(room, sami, { op: 'create', collection: 'sections', id, properties: { documentId: 'page-film', soundCue: 'x' } })
      return hears(received).filter((t) => t !== 'presence')
    }
    expect(await answer('page-cost:x')).toEqual(await answer('no-page:x'))
  })
  it('G2 a comment that names a hidden page is refused, and one that names none is taken: who has the id learns that it is one, and no more (the ADR says so). In what a question holds up, both are refused', async () => {
    const { connect, room, received } = await build()
    const sami = (await connect('sami'))!
    const answer = async (id: string, said: Record<string, unknown>) => {
      received.length = 0
      await ops(room, sami, { op: 'create', collection: 'comments', id: `page-film:${id}`, properties: { ...comment(id, 'page-film', 'x'), author: { id: 'sami', name: 'sami' }, ...said } })
      return received.filter((text) => !text.includes('"presence"')).map((text) => { const { t, reason } = JSON.parse(text); return [t, reason] })
    }
    // A page, one in the Trash, a material: all alike.
    for (const [index, held] of ['page-cost', 'page-trashed', 'material-invoice'].entries()) expect(await answer(`q${index}`, { body: held })).toEqual([['refused', 'not-allowed']])
    expect(await answer('q9', { body: 'no-such-page' })).toEqual([['records', undefined]])
    for (const [index, held] of ['page-cost', 'no-such-page'].entries()) expect(await answer(`h${index}`, { holds: [held] })).toEqual([['refused', 'not-allowed']])
  })
  it('G3 steps, a move, presence and a new page on a hidden page, as on none', async () => {
    const { connect, room, received } = await build()
    const sami = (await connect('sami'))!
    const answer = async (frame: Record<string, unknown>) => {
      received.length = 0
      await raw(room, sami, frame)
      return received.filter((text) => !text.includes('"presence"')).join('\n').replaceAll(/page-cost|page-trashed|no-such/g, 'P').replaceAll(/"ref":\d+/g, '')
    }
    for (const page of ['page-cost', 'page-trashed']) {
      for (const make of [
        (id: string) => ({ t: 'steps', documentId: id, version: 0, steps: [{ stepType: 'replace', from: 1, to: 1 }] }),
        (id: string) => ({ t: 'steps', documentId: id, version: 99, steps: [{ stepType: 'replace', from: 1, to: 1 }] }),
        (id: string) => ({ t: 'move', ref: (ref += 1), documentId: id, version: 0, sectionId: 's1', before: null }),
        (id: string) => ({ t: 'add-document', ref: (ref += 1), documentId: id, doc: makeDoc([{ id: 's1', text: 'x' }]).toJSON() }),
      ]) expect(await answer(make(page))).toBe(await answer(make('no-such')))
    }
    expect(room.store.document('page-cost')).toBeTruthy()
  })
})

describe.skipIf(!DatabaseSync)('H. membership', () => {
  it('H1 a project keeps its owner when the person it was offered to is limited meanwhile', async () => {
    const { call, sqlite, db } = await build()
    expect((await call('noura', 'POST', `/${PROJECT}/transfer`, { userId: 'hala', lang: 'en' })).status).toBe(200)
    expect((await call('noura', 'PUT', `/${PROJECT}/people/hala`, limitTo(SOME))).status).toBe(200)
    expect((await call('hala', 'POST', `/${PROJECT}/transfer/accept`, {})).status).not.toBe(200)
    // And where the two requests crossed: the offer was written after the limits.
    sqlite.prepare('DELETE FROM ownership_transfer').run()
    const columns = (sqlite.prepare('PRAGMA table_info(ownership_transfer)').all() as { name: string }[]).map(({ name }) => name)
    expect(columns).toContain('to_user_id')
    sqlite.prepare('INSERT INTO ownership_transfer (project_id, from_user_id, to_user_id, created_at) VALUES (?, ?, ?, ?)').run(PROJECT, 'noura', 'hala', AT)
    await new D1SharingStore(db).acceptTransfer(PROJECT, 'hala')
    expect(sqlite.prepare("SELECT user_id FROM project_member WHERE project_id = ? AND role = 'owner'").all(PROJECT).map((row) => ({ ...row }))).toEqual([{ user_id: 'noura' }])
  })
  it('H2 invited again in full, or in other letters, he keeps his limits', async () => {
    const { call, connect, nothingLeft } = await build()
    for (const emails of [['SAMI@Example.com'], [' sami@example.com ']]) await call('noura', 'POST', `/${PROJECT}/people`, { emails, role: 'editor', notify: false, note: '' })
    await connect('sami')
    nothingLeft()
  })
  it('H3 an address asked twice before it signs in has the last, and one row', async () => {
    const { call, sqlite, db, connect } = await build()
    const ask = (email: string, rest: object) => call('noura', 'POST', `/${PROJECT}/people`, { emails: [email], notify: false, note: '', lang: 'en', ...rest })
    await ask('New@Example.com', { role: 'editor' })
    await ask('new@example.com', { limited: { role: 'editor', pages: SOME, untilDay: null, timeZone: 'Asia/Riyadh' } })
    insertUser(sqlite, 'new', 'new@example.com')
    await new D1ProjectStore(db).claimPending('new', AT + 1)
    const rows = (table: string) => Number((sqlite.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE user_id = 'new'`).get() as { n: number }).n)
    expect([rows('project_member'), rows('limited_member')]).toEqual([0, 1])
    expect((await connect('new'))!.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
  })
  it('H4 nobody limited raises himself or another, by any route', async () => {
    const { call, sqlite } = await build()
    const all = { pages: null, untilDay: null, timeZone: 'UTC' }
    const before = JSON.stringify([sqlite.prepare('SELECT * FROM project_member').all(), sqlite.prepare('SELECT * FROM limited_member').all(), sqlite.prepare('SELECT * FROM limited_invitation').all(), sqlite.prepare('SELECT * FROM invitation').all()])
    const answers = [
      await call('sami', 'PUT', `/${PROJECT}/people/sami`, { limits: all }),
      await call('sami', 'PUT', `/${PROJECT}/people/hala`, { role: 'viewer' }),
      await call('sami', 'DELETE', `/${PROJECT}/people/hala`),
      await call('sami', 'POST', `/${PROJECT}/people`, { emails: ['sami@example.com'], role: 'editor', notify: false, note: '' }),
      await call('sami', 'POST', `/${PROJECT}/people`, { emails: ['x@example.com'], notify: false, note: '', limited: { role: 'viewer', ...all, untilDay: '2027-01-01' } }),
      await call('sami', 'POST', `/${PROJECT}/requests/sami/approve`, { role: 'editor' }),
      await call('sami', 'POST', `/${PROJECT}/transfer`, { userId: 'sami', lang: 'en' }),
      await call('sami', 'POST', `/${PROJECT}/transfer/accept`, {}),
      await call('sami', 'PUT', `/${PROJECT}/general-access`, { access: 'editor' }),
      await call('sami', 'POST', `/${PROJECT}/trash`, {}),
      await call('sami', 'DELETE', `/${PROJECT}`),
      await call('sami', 'POST', `/${PROJECT}/restore`, {}),
    ]
    expect(answers.map(({ status }) => status).filter((status) => status < 400)).toEqual([])
    expect(JSON.stringify([sqlite.prepare('SELECT * FROM project_member').all(), sqlite.prepare('SELECT * FROM limited_member').all(), sqlite.prepare('SELECT * FROM limited_invitation').all(), sqlite.prepare('SELECT * FROM invitation').all()])).toBe(before)
  })
  it('H5 while the link gives an editor all of it, he does not make it his own for after', async () => {
    const { call, connect, received, held } = await build({ link: 'editor' })
    await call('sami', 'POST', `/${PROJECT}/requests`, { note: '' })
    for (const answer of [
      await call('sami', 'PUT', `/${PROJECT}/people/sami`, { limits: { pages: null, untilDay: null, timeZone: 'UTC' } }),
      await call('sami', 'PUT', `/${PROJECT}/people/sami`, { role: 'viewer' }),
      await call('sami', 'POST', `/${PROJECT}/requests/sami/approve`, { role: 'editor' }),
      // Nor does an editor who has all of it change his own.
      await call('hala', 'PUT', `/${PROJECT}/people/hala`, { role: 'viewer' }),
    ]) expect(answer.status).toBe(403)
    expect((await call('sami', 'POST', `/${PROJECT}/people`, { emails: ['sami@example.com'], role: 'editor', note: '', notify: false, lang: 'en' })).json).toMatchObject({ added: [], invited: [] })
    expect((await call('noura', 'PUT', `/${PROJECT}/general-access`, { access: 'off' })).status).toBe(200)
    received.length = 0
    await connect('sami')
    expect(held()).not.toContain(PLANT)
  })
  it('H6 a longest choice of pages is held by an open socket, and the people after him are told', async () => {
    const { connect, room } = await build({ limits: { only: SOME } })
    const [sami] = [(await connect('sami'))!, await connect('hala')]
    const set = sami.socket.setAttachment.bind(sami.socket)
    // As the platform has it: 16,384 bytes at most.
    let most = 0
    sami.socket.setAttachment = (value) => {
      const bytes = new TextEncoder().encode(JSON.stringify(value)).length
      most = Math.max(most, bytes)
      set(value)
    }
    const chosen = (pages: string[]) => readProjectAccess({ generalAccess: 'off', members: { noura: 'owner', sami: { role: 'editor', only: { pages, folders: [] }, until: null } }, requestsWaiting: 0 })
    const pages = (length: number, of: (index: number) => string) => Array.from({ length }, (_, index) => of(index))
    // As many as the studio lets one person have, by the ids it gives them; and the longest ids there may be.
    for (const choice of [pages(150, () => crypto.randomUUID()), pages(120, (i) => `${i}`.padEnd(64, 'x'))]) room.core.updateAccess(chosen(choice)!)
    expect(most).toBeGreaterThan(8_000)
    expect(most).toBeLessThanOrEqual(10_000)
    expect(chosen(pages(150, (i) => `${i}`.padEnd(64, 'x')))).toBeNull()
    expect(chosen(['page-عمل'])).toBeNull()
  })
  it('H7 the list of projects says when the project last changed, wherever that was (decided: the ADR says so)', async () => {
    const { call, db } = await build()
    const mine = async () => ((await call('sami', 'GET', '')).json.projects as { updatedAt: number }[])[0]!
    const before = await mine()
    await new D1SharingStore(db).touch(PROJECT, AT + 5_000_000)
    expect(await mine()).toEqual({ ...before, updatedAt: AT + 5_000_000 })
  })
})

describe.skipIf(!DatabaseSync)('I. what a full member meets of B and C', () => {
  const pageOf = (pipe: Pipe, id: string) => readDocument(pipe.client as never, id, { title: '', sections: [{ id: 's1', title: '', body: '' }] } as never) as any
  it('I1 words he wrote stand as the note of a part of a page he never saw', async () => {
    const { connect, room } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    await ops(room, sami, { op: 'create', collection: 'sections', id: 'page-cost:s1', properties: { documentId: 'page-film', handoffNote: 'written by sami' } })
    expect(pageOf(noura, 'page-cost').sections[0].handoffNote).toBeUndefined()
  })
  it('I2 and once he has deleted it, what the studio of a full member writes there is lost', async () => {
    const { connect, room } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    await ops(room, sami, { op: 'create', collection: 'sections', id: 'page-cost:s1', properties: { documentId: 'page-film', handoffNote: 'x' } }, { op: 'delete', collection: 'sections', id: 'page-cost:s1' })
    const was = pageOf(noura, 'page-cost')
    const now = { ...was, sections: [{ ...was.sections[0], handoffNote: 'The owner writes here' }] }
    noura.client.changeRecords(documentChanges(noura.client as never, now, () => 'k1', was) as never)
    await room.settle()
    expect(pageOf(noura, 'page-cost').sections[0].handoffNote).toBe('The owner writes here')
  })
  it('I3 the studio of a full member puts the page right when it writes there, and sends him none of it', async () => {
    const { connect, room, received, held } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    await ops(room, sami, { op: 'create', collection: 'sections', id: 'page-cost:s1', properties: { documentId: 'page-film', handoffNote: 'x' } })
    received.length = 0
    const was = pageOf(noura, 'page-cost')
    noura.client.changeRecords(documentChanges(noura.client as never, { ...was, sections: [{ ...was.sections[0], handoffNote: PLANT }] }, () => 'k1', was) as never)
    await room.settle()
    expect(held()).not.toContain(PLANT)
  })
  it('I4 a commenter with some pages gives no answer on a fact of the project', async () => {
    const { connect, room } = await build({ role: 'commenter' })
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    await ops(room, sami, { op: 'create', collection: 'comments', id: 'page-film:c9', properties: { ...comment('c9', 'page-film', 'Yes'), factId: 'fact1', author: { id: 'sami', name: 'sami' }, verdict: { said: 'approved', whole: true, covers: [{ id: 'fact1/en', title: '', body: PLANT }] } } })
    const fact = (readProject(noura.client as never) as any).facts.find((one: any) => one.id === 'fact1')
    expect(fact.comments?.map((one: any) => one.body) ?? []).not.toContain('Yes')
  })
})

describe.skipIf(!DatabaseSync)('J. the routes, two at once', () => {
  it('J1 somebody given less while another change of the people is on its way stays with less', async () => {
    const { call, connect, deps, received, held } = await build({ limits: { only: SOME } })
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null)) // whole again
    await connect('sami')
    const real = deps.rooms.get
    let late: Request | null = null
    ;(deps.rooms as any).get = (id: unknown) => {
      const room = real(id)
      return { fetch: async (request: Request) => {
        if (new URL(request.url).pathname !== '/access' || late) return room.fetch(request)
        late = request.clone() as Request // read before, delivered after
        return new Response(null, { status: 200 })
      } }
    }
    await call('noura', 'PUT', `/${PROJECT}/people/hala`, { role: 'commenter' })
    expect(late).not.toBeNull()
    expect((await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))).status).toBe(200)
    received.length = 0
    await real(null).fetch(late!)
    expect(held()).not.toContain(PLANT)
  })
})

describe.skipIf(!DatabaseSync)('K. what is on its way when it is cut', () => {
  const mail = (db: any, room: Harness, emails: RecordingEmailSender) => new CommentNoticeMailer({ directory: new D1NoticeStore(db), emailSender: emails, emailFrom: 'a@katibstudio.com', studioUrl: STUDIO, nowMs: () => room.now })
  const notice = (commentId: string, page: string | null) => ({ kind: 'comment' as const, commentId, replyId: null, page, authorId: 'noura', authorName: 'Noura', quote: PLANT, text: PLANT, mentions: ['sami'], asked: 'sami', by: null, participants: ['sami'], thread: null, at: AT })
  it('K1 an email kept while he had the whole project is not sent once he has not', async () => {
    const { room, db, call } = await build({ limits: { only: SOME } })
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null))
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))
    const emails = new RecordingEmailSender()
    await new D1NoticeStore(db).setNoticeSetting('sami', { choice: 'all', lang: 'en' }, AT)
    await mail(db, room, emails).send(PROJECT, [notice('c2', 'page-cost'), notice('c3', null)] as never, room.core.sees.bind(room.core))
    expect(emails.sent.filter(({ to }) => to === 'sami@example.com')).toEqual([])
  })
  it('K2 nor after his day', async () => {
    const { room, db } = await build({ limits: { only: null, untilDay: '2026-12-31' } })
    room.now = endOfDay('2026-12-31', 'Asia/Riyadh')!
    const emails = new RecordingEmailSender()
    await new D1NoticeStore(db).setNoticeSetting('sami', { choice: 'all', lang: 'en' }, AT)
    await mail(db, room, emails).send(PROJECT, [notice('c1', 'page-film'), notice('c2', 'page-cost')] as never, room.core.sees.bind(room.core))
    expect(emails.sent.filter(({ to }) => to === 'sami@example.com')).toEqual([])
  })
  it('K3 a second tab and a socket left from before are held to less too', async () => {
    const { call, connect, room, received, held } = await build({ limits: { only: SOME } })
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null))
    const [one, two] = [(await connect('sami'))!, (await connect('sami'))!]
    const noura = (await connect('noura'))!
    room.rebuildCore()
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))
    await room.settle()
    received.length = 0
    type(noura, 'page-cost', 's1', PLANT)
    say(noura, 'comments', 'page-cost:c2', { body: `${PLANT}.` })
    say(noura, 'project', PROJECT, { brief: `${PLANT}..` })
    await room.settle()
    expect(held()).not.toContain(PLANT)
    for (const tab of [one, two]) expect(tab.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
    // And what a hand-made client sends on either.
    await raw(room, two, { t: 'records', ref: (ref += 1), ops: [{ op: 'set', collection: 'comments', id: 'page-cost:c2', properties: { body: 'x' } }] })
    expect(live(room).comments['page-cost:c2'].body).toBe(`${PLANT}.`)
  })
  it('K4 a place that has lost one of his two limits is no place: he is closed, and sent nothing', async () => {
    for (const lost of ['only', 'until']) {
      const { connect, room, received, held } = await build()
      const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
      const { [lost]: _gone, ...left } = (sami.socket.getAttachment() as { limited: Record<string, unknown> }).limited
      for (const broken of [left, { limited: left }, { limited: { ...left, [lost]: undefined } }, { limited: null }]) {
        sami.socket.setAttachment(broken)
        room.rebuildCore()
        received.length = 0
        type(noura, 'page-cost', 's1', PLANT)
        await room.settle()
        expect(held()).not.toContain(PLANT)
      }
      await raw(room, sami, { t: 'presence', documentId: null, version: null, anchor: null, head: null, away: false })
      expect(sami.socket.open).toBe(false)
    }
  })
})

describe.skipIf(!DatabaseSync)('L. the end of the day', () => {
  it.each([
    ['2026-10-31', 'America/New_York', '2026-11-01T04:00:00.000Z'],
    ['2026-11-01', 'America/New_York', '2026-11-02T05:00:00.000Z'],
    ['2027-03-14', 'America/New_York', '2027-03-15T04:00:00.000Z'],
    ['2027-04-29', 'Africa/Cairo', '2027-04-29T22:00:00.000Z'], // the clocks go on at that midnight
    ['2026-12-31', 'Pacific/Kiritimati', '2026-12-31T10:00:00.000Z'],
    ['2026-12-31', 'Pacific/Pago_Pago', '2027-01-01T11:00:00.000Z'],
    ['2028-02-29', 'Asia/Riyadh', '2028-02-29T21:00:00.000Z'],
    ['2026-12-31', 'Asia/Kolkata', '2026-12-31T18:30:00.000Z'],
  ])('L1 %s in %s', (day, zone, at) => {
    expect(new Date(endOfDay(day, zone)!).toISOString()).toBe(at)
  })
  it('L2 what is no day or zone gives no end that is far away', () => {
    for (const day of ['2026-02-30', '2026-13-01', '', null, 7, '9999-12-31', '2026-12-31T00:00', '02026-12-31']) {
      const end = endOfDay(day, 'Asia/Riyadh')
      expect(end === null || Number.isSafeInteger(end)).toBe(true)
    }
    for (const zone of ['Nowhere/Land', '', null, 3, '__proto__']) expect(endOfDay('2026-12-31', zone)).toBeNull()
  })
  it('L3 at the last moment he is in, and at the next out: every way', async () => {
    const { call, connect, room, received } = await build({ limits: { only: null, untilDay: '2026-12-31' } })
    const end = endOfDay('2026-12-31', 'Asia/Riyadh')!
    room.now = end - 1
    const sami = (await connect('sami'))!
    expect(sami.client.documentIds()).toHaveLength(5)
    room.now = end
    received.length = 0
    const noura = (await connect('noura'))!
    type(noura, 'page-film', 's1', 'after')
    await room.settle()
    const before = JSON.stringify(live(room).document['page-film'])
    await raw(room, sami, { t: 'records', ref: (ref += 1), ops: [{ op: 'set', collection: 'document', id: 'page-film', properties: { notes: 'late' } }] })
    expect(JSON.stringify(live(room).document['page-film'])).toBe(before)
    expect(received.join()).not.toContain('after')
    for (const [method, path, body] of [
      ['GET', `/${PROJECT}/documents/page-film/versions`], ['GET', `/${PROJECT}/materials/files/file-shots`], ['PUT', `/${PROJECT}/materials/files/file-late`, 'x'],
      ['GET', `/${PROJECT}/catch-up`], ['POST', `/${PROJECT}/opened`, { pages: ['page-film'] }], ['POST', `/${PROJECT}/remind`, { commentId: 'c1' }],
      ['GET', `/${PROJECT}/people`], ['GET', `/${PROJECT}`], ['POST', `/${PROJECT}/people`, { emails: ['a@example.com'], role: 'viewer', notify: false, note: '' }],
    ] as const) {
      const answer = await call('sami', method, path, body)
      expect([method, path, answer.status >= 400, answer.text.includes(HIS)]).toEqual([method, path, true, false])
    }
    expect(await connect('sami')).toBeNull()
    expect(JSON.stringify((await call('sami', 'GET', '')).json)).not.toContain('Project p1')
  })
})

describe.skipIf(!DatabaseSync)('M. odd names, and pages that move', () => {
  it('M1 collections, ids and properties that are no ordinary names', async () => {
    const { connect, room, received, held, call } = await build()
    const sami = (await connect('sami'))!
    received.length = 0
    const before = JSON.stringify(room.store.liveRecords())
    for (const collection of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'nope', '', 'Document', 'document '])
      for (const op of ['create', 'set', 'delete']) await ops(room, sami, { op, collection, id: 'page-film', ...(op !== 'delete' && { properties: { documentId: 'page-film', a: 1 } }) }).catch(() => {})
    for (const id of ['__proto__', 'constructor', 'page-cost', 'page-trashed', 'page-film ', 'PAGE-FILM', 'page-film/page-cost'])
      for (const collection of ['document', 'project', 'projectDocuments']) await ops(room, sami, { op: 'set', collection, id, properties: { notes: 'taken' } }, { op: 'create', collection, id, properties: { notes: 'taken' } })
    await raw(room, sami, JSON.parse(`{"t":"records","ref":${(ref += 1)},"ops":[{"op":"set","collection":"document","id":"page-film","properties":{"__proto__":{"a":1},"constructor":1,"fromIdea":"x"}}]}`))
    await raw(room, sami, { t: 'records', ref: (ref += 1), ops: [{ op: 'create', collection: 'sections', id: 'page-film:s1', properties: { documentId: ['page-film'] } }] })
    {
      const [a, b] = [JSON.parse(before), JSON.parse(JSON.stringify(room.store.liveRecords()))]
      const differs: string[] = []
      for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) for (const i of new Set([...Object.keys(a[c] ?? {}), ...Object.keys(b[c] ?? {})])) if (JSON.stringify(a[c]?.[i]) !== JSON.stringify(b[c]?.[i])) differs.push(`${c}/${i} ${JSON.stringify(b[c]?.[i])}`)
      expect(differs).toEqual([])
    }
    for (const id of ['__proto__', 'constructor', '%00', 'page-cost%2F', 'page-film/../page-cost', 'PAGE-COST']) expect((await call('sami', 'GET', `/${PROJECT}/documents/${id}/versions`)).status).toBeGreaterThanOrEqual(400)
    expect(held()).not.toContain(PLANT)
  })
  it('M2 a page taken out of his folder while he was away, with his unsent words, sends none of it', async () => {
    const { connect, room, received, held, nothingLeft } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    await room.drop(sami)
    type(sami, 'page-mail', 's1', ' written away')
    sami.client.changeRecords([{ op: 'set', collection: 'document', id: 'page-mail', properties: { notes: 'away' } }])
    say(noura, 'project', PROJECT, { 'inFolder:page-mail': 'folder-money' })
    type(noura, 'page-mail', 's1', PLANT)
    await room.settle()
    received.length = 0
    await connect('sami', { client: sami.client })
    await room.settle()
    expect(sami.client.documentIds()).toEqual(['page-film'])
    expect(live(room).document['page-mail'].notes).not.toBe('away')
    expect(held()).not.toContain('page-mail')
    nothingLeft()
  })
  it('M3 into and out of his folder while he is there, many times, with one change to a frame', async () => {
    const { connect, room, received, held } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    received.length = 0
    for (const [folder, sees] of [['folder-mail', true], ['folder-money', false], ['folder-mail', true], [null, false]] as const) {
      say(noura, 'project', PROJECT, { 'inFolder:page-mail': folder, brief: `${PLANT}${folder}` })
      await room.settle()
      expect(sami.client.documentIds().includes('page-mail')).toBe(sees)
    }
    expect(held()).not.toContain(PLANT)
  })
  it('M4 the two of a pair in two languages: the hidden one is not said', async () => {
    const { connect, room, nothingLeft, sqlite: _ } = await build()
    const noura = (await connect('noura'))!
    say(noura, 'project', PROJECT, { 'other:page-mail': { page: 'page-cost', is: 'ar' }, 'other:page-cost': { page: 'page-mail', is: 'en' }, 'inFolder:page-cost': null })
    await room.settle()
    const sami = (await connect('sami'))!
    expect(sami.client.documentIds().sort()).toContain('page-film')
    if (!sami.client.documentIds().includes('page-cost')) nothingLeft()
    else expect(sami.client.documentIds()).toContain('page-mail')
  })
  it('M5 a page made from a page whose name was hidden by its missing source is not opened by naming one of his', async () => {
    const { connect, room, received, held } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    say(noura, 'document', 'page-mail', { sectionLinks: { s1: { sourceSectionId: 'x', sourceTitle: PLANT, sourceText: PLANT, linkedAt: 'x' } } })
    await room.settle()
    received.length = 0
    await ops(room, sami, { op: 'set', collection: 'document', id: 'page-mail', properties: { ancestry: { kind: 'duplicate', sourceDocumentId: 'page-film', sourceTitle: 'x', duplicatedAt: 'x' } } })
    await connect('sami')
    expect(held()).not.toContain(PLANT)
  })
})

describe.skipIf(!DatabaseSync)('N. whoever has all of it notices nothing', () => {
  it('N1 is sent what he was sent, whoever else is there', async () => {
    const run = async (withSami: boolean) => {
      const { connect, room } = await build()
      const hala = (await connect('hala'))!
      const noura = (await connect('noura'))!
      if (withSami) await connect('sami')
      const heard: string[] = []
      hala.socket.onSend = (text) => heard.push(text)
      type(noura, 'page-cost', 's1', 'a')
      say(noura, 'facts', 'fact1', { why: 'b' })
      say(noura, 'project', PROJECT, { 'inFolder:page-mail': 'folder-money' })
      say(noura, 'comments', 'page-cost:c2', { body: 'c' })
      type(hala, 'page-film', 's1', 'd')
      await room.settle()
      return heard.map((text) => JSON.parse(text)).filter(({ t }) => t !== 'presence')
    }
    expect(await run(true)).toEqual(await run(false))
  })
  it('N2 a page and its records made while away arrive, limited people there or not', async () => {
    const { connect, room } = await build()
    await connect('sami')
    const hala = (await connect('hala'))!
    await room.drop(hala)
    hala.client.addDocument('page-new', makeDoc([{ id: 's1', text: 'written away' }]))
    hala.client.changeRecords([{ op: 'create', collection: 'document', id: 'page-new', properties: { formatId: 'format.video' } }, { op: 'create', collection: 'projectDocuments', id: 'page-new', properties: { documentId: 'page-new', order: 'a9' } }])
    room.reopen(hala, 'editor')
    await room.settle()
    expect(live(room).document['page-new']).toBeTruthy()
    expect(room.store.document('page-new')).toBeTruthy()
    expect(hala.client.documentIds()).toContain('page-new')
  })
  it('N3 a full member is not refused nor put back by what a limited one does to the same page', async () => {
    const { connect, room } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    say(noura, 'materials', 'page-film:m1', { id: 'm1', documentId: 'page-film', title: 'keeps', body: '', sources: [], file: { name: 'a', key: 'file-other', type: 'x/y', size: 1 }, order: 'a5' }, 'create')
    await room.settle()
    say(sami, 'materials', 'page-film:m1', { title: 'his' })
    say(noura, 'materials', 'page-film:m1', { body: 'hers' })
    await room.settle()
    expect(live(room).materials['page-film:m1']).toMatchObject({ title: 'his', body: 'hers' })
    // He may not touch what is held back from him on his own page.
    await ops(room, sami, { op: 'delete', collection: 'comments', id: 'page-film:names-cost' }, { op: 'delete', collection: 'links', id: 'page-film:names-material' }, { op: 'set', collection: 'links', id: 'page-film:names-material', properties: { body: 'x' } })
    expect(live(room).links['page-film:names-material'].material.quote).toBe(PLANT)
    expect(live(room).comments['page-film:names-cost'].body).toBe(PLANT)
  })
  it('N4 putting back an earlier version of his page keeps what he was not shown on it', async () => {
    const { connect, room, call } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    type(sami, 'page-film', 's1', ' a')
    await room.settle()
    await room.historyDue()
    say(noura, 'links', 'page-film:later', { id: 'later', documentId: 'page-film', materialId: 'material-invoice', sectionId: 's1', note: PLANT, order: 'a7' }, 'create')
    say(noura, 'worries', 'page-film:later', { id: 'later', documentId: 'page-film', about: { pageId: 'page-cost' }, text: PLANT, order: 'a7' }, 'create')
    await room.settle()
    const versions = (await call('sami', 'GET', `/${PROJECT}/documents/page-film/versions`)).json.versions as { id: number }[]
    const answer = await call('sami', 'POST', `/${PROJECT}/documents/page-film/versions/${versions[0]!.id}/restore`, { name: 'Restored' })
    expect(answer.status).toBe(200)
    expect([Boolean(live(room).links['page-film:later']), Boolean(live(room).worries['page-film:later'])]).toEqual([true, true])
  })
  it('N5 nor does he put back what a line of his page said when its words are held from him now', async () => {
    for (const who of ['sami', 'noura']) {
      const { connect, room, call } = await build()
      const noura = (await connect('noura'))!
      type(noura, 'page-film', 's1', ' a')
      say(noura, 'document', 'page-film', { spark: 'then', target: 'then' })
      await room.settle()
      await room.historyDue()
      say(noura, 'document', 'page-film', { goesTo: { page: 'page-plan', name: PLANT }, spark: { about: 'page-plan', words: PLANT }, target: 'now' })
      say(noura, 'materials', 'page-film:own', { id: 'own', title: 'now' })
      await room.settle()
      const versions = (await call(who, 'GET', `/${PROJECT}/documents/page-film/versions`)).json.versions as { id: number }[]
      expect((await call(who, 'POST', `/${PROJECT}/documents/page-film/versions/${versions[0]!.id}/restore`, { name: 'Restored' })).status).toBe(200)
      const page = live(room).document['page-film']
      expect([page.target, live(room).materials['page-film:own'].title]).toEqual(['then', HIS])
      // Noura, who sees them, puts them back; from Sami they are held, and stand.
      if (who === 'noura') expect([page.spark, page.goesTo.page]).toEqual(['then', 'page-cost'])
      else expect([page.spark.words, page.goesTo.page, page.ancestry.sourceTitle]).toEqual([PLANT, 'page-plan', PLANT])
    }
  })
})

describe.skipIf(!DatabaseSync)('O. the tables, and the servers beside each other', () => {
  it('O1 (order of release) the tables come before the server: without them it lets nobody in, and says nothing', async () => {
    const { sqlite, call, connect, received } = await build()
    for (const table of ['limited_page_opened', 'limited_member', 'limited_invitation']) sqlite.exec(`DROP TABLE ${table}`)
    await expect(call('noura', 'GET', `/${PROJECT}/people`)).rejects.toThrow(/no such table/)
    await expect(connect('sami')).rejects.toThrow(/no such table/)
    expect(received).toEqual([])
  })
  it('O2 (going back) the server before this one deletes an account that has limits somewhere once its row here is gone', async () => {
    const { sqlite } = await build()
    sqlite.exec('PRAGMA foreign_keys = ON')
    // What the older server deletes for a person (`removePersonFromProjects`), then Better Auth the user.
    const older = () => {
      sqlite.prepare('DELETE FROM project_member WHERE user_id = ?').run('sami')
      sqlite.prepare('DELETE FROM "user" WHERE id = ?').run('sami')
    }
    expect(older).toThrow(/FOREIGN KEY/)
    // As the runbook has it (`runbook-restore-2026-10-16.md`, part 6).
    sqlite.exec("DELETE FROM limited_member WHERE user_id = 'sami'")
    expect(older).not.toThrow()
  })
  it('O3 this server deletes such an account, and nothing of it is left', async () => {
    const { sqlite, db } = await build()
    sqlite.exec('PRAGMA foreign_keys = ON')
    await new D1ProjectStore(db).removePersonFromProjects('sami')
    sqlite.prepare('DELETE FROM "user" WHERE id = ?').run('sami')
    expect(sqlite.prepare("SELECT * FROM limited_member WHERE user_id = 'sami'").all()).toEqual([])
  })
  it('O4 a place in both tables is the limited one', async () => {
    const { sqlite, connect, nothingLeft, room, call } = await build()
    insertMember(sqlite, PROJECT, 'sami', 'editor')
    await connect('sami')
    await call('noura', 'PUT', `/${PROJECT}/people/hala`, { role: 'commenter' })
    await room.settle()
    nothingLeft()
  })
  it('O5 a project deleted, or left, or ended takes his place with it', async () => {
    const { sqlite, call, connect } = await build()
    sqlite.exec('PRAGMA foreign_keys = ON')
    const sami = (await connect('sami'))!
    expect((await call('sami', 'POST', `/${PROJECT}/leave`, {})).status).toBe(200)
    expect(sami.socket.open).toBe(false)
    expect(sqlite.prepare("SELECT * FROM limited_member WHERE user_id = 'sami'").all()).toEqual([])
    expect(await connect('sami')).toBeNull()
  })
  it('O6 the count of the most people in a project has the limited in it', async () => {
    const { db } = await build()
    expect((await new D1SharingStore(db).projectCounts(PROJECT)) as unknown).toMatchObject({ members: 3 })
  })
  it('O7 his account\'s own export carries nothing of a project he does not own but his row', async () => {
    const { db } = await build()
    const text = JSON.stringify(await new D1ProjectStore(db).exportFor('sami'))
    for (const word of [PLANT, 'page-cost', 'hala']) expect(text).not.toContain(word)
  })
})

describe.skipIf(!DatabaseSync)('P. more of what may be sent or asked', () => {
  it('P1 frames of every kind with odd contents never answer with anything hidden', async () => {
    const { connect, room, received, nothingLeft } = await build()
    const sami = (await connect('sami'))!
    const odd = [null, [], {}, 0, -1, 1e999, 'page-cost', '__proto__', ['page-cost'], { documentId: 'page-cost' }]
    for (const t of ['join', 'steps', 'move', 'records', 'presence', 'add-document', 'project', 'document', 'returned', 'piece', 'requests', 'role', 'nope'])
      for (const value of odd) {
        await room.core.onMessage(sami.socket, JSON.stringify({ t, ref: (ref += 1), documentId: value, documents: value, ops: value, steps: value, version: value, sectionId: value, before: value, doc: value, id: value, clientId: value, have: value })).catch(() => {})
        if (!sami.socket.open) break
      }
    sami.socket.toClient.length = 0
    // Only what he said himself may be repeated to him.
    const text = received.filter((one) => !one.includes('"refused"')).join()
    expect(text).not.toContain(PLANT)
    expect(text).not.toContain('page-cost')
    void nothingLeft
  })
  it('P2 a socket that has not joined is sent nothing', async () => {
    const { room, received, connect } = await build()
    const quiet = room.open('quiet', 'sami', 'editor', undefined, { only: SOME })
    quiet.toServer = []
    const socket = quiet.socket
    const heard: string[] = []
    socket.onSend = (text) => heard.push(text)
    const noura = (await connect('noura'))!
    room.pipes.find(({ name }) => name === 'quiet')!.toServer = []
    type(noura, 'page-film', 's1', 'x')
    await room.up(noura)
    expect(heard).toEqual([])
    void received
  })
  it('P3 a refusal of his says no more than what he sent', async () => {
    const { connect, room, received, nothingLeft } = await build()
    const sami = (await connect('sami'))!
    received.length = 0
    await raw(room, sami, { t: 'steps', documentId: 'page-film', version: 0, steps: [{ stepType: 'replace', from: 9999, to: 99999 }] })
    await ops(room, sami, { op: 'set', collection: 'project', id: PROJECT, properties: { title: 'Mine' } })
    await ops(room, sami, { op: 'set', collection: 'facts', id: 'fact1', properties: { name: 'Mine' } })
    await ops(room, sami, { op: 'delete', collection: 'sharedMaterials', id: 'material-invoice' })
    nothingLeft()
    expect(live(room).project[PROJECT].title).toBe('Bayt Oud')
    expect(live(room).facts.fact1.name).toBe(PLANT)
    expect(live(room).sharedMaterials['material-invoice']).toBeTruthy()
  })
  it('P4 a person taken from full to some pages keeps nothing in later frames, and his unanswered change is answered', async () => {
    const { connect, room, call, received, held } = await build({ limits: { only: SOME } })
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null))
    const sami = (await connect('sami'))!
    sami.client.changeRecords([{ op: 'set', collection: 'comments', id: 'page-cost:c2', properties: { state: 'resolved' } }])
    type(sami, 'page-film', 's1', ' his words')
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))
    received.length = 0
    await room.settle()
    expect(held()).not.toContain(PLANT)
    expect(live(room).comments['page-cost:c2'].state).toBe('open')
    expect(sami.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
    expect(room.store.document('page-film')).toBeTruthy()
    expect(JSON.stringify(sami.client.documentState('page-film')!.doc.toJSON())).toContain('his words')
    const noura = (await connect('noura'))!
    expect(JSON.stringify(noura.client.documentState('page-film')!.doc.toJSON())).toContain('his words')
  })
  it('P5 a viewer and a commenter with some pages change no more than their role', async () => {
    for (const role of ['viewer', 'commenter'] as const) {
      const { connect, room, call } = await build({ role })
      const sami = (await connect('sami'))!
      const before = JSON.stringify([room.store.liveRecords().document, room.store.liveRecords().materials, room.store.document('page-film')])
      await ops(room, sami, { op: 'set', collection: 'document', id: 'page-film', properties: { notes: 'x' } })
      await ops(room, sami, { op: 'set', collection: 'materials', id: 'page-film:own', properties: { title: 'x' } })
      await raw(room, sami, { t: 'steps', documentId: 'page-film', version: 0, steps: [{ stepType: 'replace', from: 1, to: 1, slice: { content: [{ type: 'text', text: 'x' }] } }] })
      expect(JSON.stringify([room.store.liveRecords().document, room.store.liveRecords().materials, room.store.document('page-film')])).toBe(before)
      expect((await call('sami', 'PUT', `/${PROJECT}/materials/files/file-new`, 'x')).status).toBeGreaterThanOrEqual(400)
    }
  })
  it('P6 a record he makes that names nobody\'s words is there for the others whole', async () => {
    const { connect, room } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    say(sami, 'worries', 'page-film:w9', { id: 'w9', documentId: 'page-film', text: 'his', order: 'a8' }, 'create')
    await room.settle()
    expect(noura.client.record('worries', 'page-film:w9')).toMatchObject({ text: 'his' })
  })
  it('P7 a set may not put on his own record what a new one may not have', async () => {
    const { connect, room } = await build()
    const sami = (await connect('sami'))!
    await ops(room, sami, { op: 'set', collection: 'materials', id: 'page-film:own', properties: { from: { pageId: 'page-cost' } } })
    await ops(room, sami, { op: 'set', collection: 'document', id: 'page-film', properties: { guestIds: ['page-cost'], creator: 'page-cost' } })
    expect([live(room).materials['page-film:own'].from, live(room).document['page-film'].guestIds, live(room).document['page-film'].creator]).toEqual([undefined, undefined, undefined])
  })
})

describe.skipIf(!DatabaseSync)('Q. the link, the role, the list, an unsent mixture', () => {
  it('Q1 the link is closed while he is there by it: he has his pages, and no more', async () => {
    const { connect, room, call, received, held } = await build({ link: 'editor' })
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    expect(sami.client.documentIds()).toHaveLength(5)
    received.length = 0
    expect((await call('noura', 'PUT', `/${PROJECT}/general-access`, { access: 'off' })).status).toBe(200)
    type(noura, 'page-cost', 's1', PLANT)
    await room.settle()
    expect(sami.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
    expect(held()).not.toContain(PLANT)
  })
  it('Q2 another role leaves the limits as they are', async () => {
    const { connect, room, call, received, held } = await build()
    const sami = (await connect('sami'))!
    received.length = 0
    for (const role of ['viewer', 'commenter', 'editor']) expect((await call('noura', 'PUT', `/${PROJECT}/people/sami`, { role })).status).toBe(200)
    await room.settle()
    expect(sami.client.documentIds().sort()).toEqual(['page-film', 'page-mail'])
    await connect('sami')
    expect(held()).not.toContain(PLANT)
  })
  it('Q3 the project\'s own line, its people and Catch up name no hidden page', async () => {
    const { call, nothingLeft } = await build()
    for (const path of ['', `/${PROJECT}`, `/${PROJECT}/people`, `/${PROJECT}/catch-up`]) await call('sami', 'GET', path)
    nothingLeft()
  })
  it('Q4 a last day alone gives nobody anything either', async () => {
    const { call } = await build({ limits: { only: null, untilDay: '2027-06-30' } })
    const answers = [
      await call('sami', 'PUT', `/${PROJECT}/people/sami`, { limits: { pages: null, untilDay: null, timeZone: 'UTC' } }),
      await call('sami', 'POST', `/${PROJECT}/people`, { emails: ['x@example.com'], role: 'editor', notify: false, note: '' }),
      await call('sami', 'PUT', `/${PROJECT}/general-access`, { access: 'editor' }),
      await call('sami', 'POST', `/${PROJECT}/materials/delete`, { materials: [{ id: 'material-invoice' }] }),
    ]
    expect(answers.map(({ status }) => status)).toEqual([403, 403, 403, 403])
  })
  it('Q5 what he wrote away on his own page is kept when the same frame had a page taken from him', async () => {
    const { connect, room, call } = await build({ limits: { only: SOME } })
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null))
    const sami = (await connect('sami'))!
    await room.drop(sami)
    sami.client.changeRecords([{ op: 'set', collection: 'document', id: 'page-film', properties: { spark: 'his own' } }, { op: 'set', collection: 'document', id: 'page-cost', properties: { spark: 'x' } }])
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))
    await connect('sami', { client: sami.client })
    expect(live(room).document['page-film'].spark).toBe('his own')
    expect(live(room).document['page-cost'].spark).toBeUndefined()
  })
  it('Q6 the same for a whole member and a page the project has no more', async () => {
    const { connect, room } = await build()
    const hala = (await connect('hala'))!
    await room.drop(hala)
    hala.client.changeRecords([{ op: 'set', collection: 'document', id: 'page-film', properties: { goesTo: 'hers' } }, { op: 'set', collection: 'comments', id: 'page-cost:c2', properties: { state: 'resolved' } }])
    room.reopen(hala, 'editor')
    await room.settle()
    expect(live(room).document['page-film'].goesTo).toBe('hers')
  })
  it('Q7 what he moved to a page that is taken from him stays where it was', async () => {
    const { connect, room, call } = await build()
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null))
    const sami = (await connect('sami'))!
    await room.drop(sami)
    const own = live(room).materials['page-film:own']
    sami.client.changeRecords([{ op: 'delete', collection: 'materials', id: 'page-film:own' }, { op: 'create', collection: 'materials', id: 'page-cost:own', properties: { ...own, documentId: 'page-cost' } }])
    const unsent: unknown[] = []
    sami.client.subscribe((event) => { if (event.type === 'pages-gone') unsent.push(...(event.unsent?.outbox ?? [])) })
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))
    await connect('sami', { client: sami.client })
    expect(live(room).materials['page-film:own']).toEqual(own)
    expect(sami.client.record('materials', 'page-film:own')).toMatchObject({ title: HIS })
    expect(unsent).toHaveLength(1)
  })
})

describe.skipIf(!DatabaseSync)('R. a socket that slept through the release', () => {
  // Cloudflare: a hibernated socket stays connected when the object wakes with new code.
  // What the server of 04e19faa, the one before this, kept with a socket: written by its own code.
  const WRITTEN_BEFORE = { userId: 'hala', name: 'hala0', role: 'editor', standing: 'member', protocol: 11, picture: null, requestsWaiting: 0, animal: null, socketId: 'socket-1', clientId: 'hala:hala0', color: 1, documentId: null, version: null, anchor: null, head: null, away: false }
  const asBefore = (pipe: Pipe) => {
    const { socketId, clientId, color } = pipe.socket.getAttachment() as typeof WRITTEN_BEFORE
    pipe.socket.setAttachment({ ...WRITTEN_BEFORE, socketId, clientId, color })
  }
  it('R1 a whole member still hears what the others change, or is closed so that his studio joins again', async () => {
    const { connect, room } = await build()
    const [hala, noura] = [(await connect('hala'))!, (await connect('noura'))!]
    asBefore(hala)
    room.rebuildCore()
    type(noura, 'page-film', 's1', ' after the release')
    await room.settle()
    const has = JSON.stringify(hala.client.documentState('page-film')!.doc.toJSON()).includes('after the release')
    expect({ open: hala.socket.open, has }).toEqual({ open: true, has: true })
  })
  it('R2 and what he types is taken, or he is closed', async () => {
    const { connect, room } = await build()
    const hala = (await connect('hala'))!
    asBefore(hala)
    room.rebuildCore()
    type(hala, 'page-film', 's1', ' typed after')
    await room.settle()
    expect({ open: hala.socket.open, unsent: hala.client.unconfirmed() }).toEqual({ open: true, unsent: 0 })
  })
  it('R3 and he is still shut out when he is removed', async () => {
    const { connect, room, call } = await build()
    const hala = (await connect('hala'))!
    asBefore(hala)
    room.rebuildCore()
    await call('noura', 'DELETE', `/${PROJECT}/people/hala`)
    expect(hala.socket.open).toBe(false)
  })
  it('R4 and held to some pages when he is given them: his studio of before is asked to update', async () => {
    const { connect, room, call, received } = await build()
    const [hala, noura] = [(await connect('hala'))!, (await connect('noura'))!]
    asBefore(hala)
    room.rebuildCore()
    hala.socket.onSend = (text) => received.push(text)
    await call('noura', 'PUT', `/${PROJECT}/people/hala`, limitTo(SOME))
    received.length = 0
    type(noura, 'page-cost', 's1', PLANT)
    await room.settle()
    expect([hala.socket.open, received]).toEqual([false, []])
  })
  it('R5 the server of before, brought back, finds no connection in what this one kept for him, and the whole one of the others', async () => {
    const { connect } = await build({ limits: { only: null, untilDay: '2027-01-31' } })
    const [sami, hala] = [(await connect('sami'))!, (await connect('hala'))!]
    // What that server looks for in it (`isConnection` at 04e19faa).
    const reads = (pipe: Pipe) => { const { socketId, userId, role } = pipe.socket.getAttachment() as Record<string, unknown>; return [typeof socketId, userId, role] }
    expect([reads(sami), reads(hala)]).toEqual([['undefined', undefined, undefined], ['string', 'hala', 'editor']])
  })
})
