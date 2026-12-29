/**
 * What a second reviewer tried on some pages until a day (C9-12, ADR 0259 point 10), after `somePagesAttacks.test.ts`:
 * the person with some pages at their own work, where the wall took something from them that was theirs; studios
 * and projects from before; and what comes after a source is gone.
 */

import { describe, expect, it } from 'vitest'
import { documentChanges, readDocument } from '../../../packages/core/src/sharedProject/read'
import { removeMaterial } from '../../../packages/core/src/materialRemoval'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import type { Chosen } from '@katib/core/sharedProject/reach'
import { type, type Harness, type Pipe } from './testSupport/projectRoomFakes'
import { build, comment, DatabaseSync, HIS, PLANT, PROJECT, say, SOME } from './testSupport/somePagesProject'

let ref = 9000
let key = 0
const raw = async (room: Harness, pipe: Pipe, frame: Record<string, unknown>) => {
  pipe.socket.onSend ??= () => {}
  await room.core.onMessage(pipe.socket, JSON.stringify(frame))
  await room.settle()
}
const live = (room: Harness): any => room.store.liveRecords()
const limitTo = (pages: Chosen | null, untilDay: string | null = null) => ({ limits: { pages, untilDay, timeZone: 'Asia/Riyadh' } })
/** The page as his studio reads it. The fixture's own marked passages have no words to rest on, so they are left out. */
const pageOf = (pipe: Pipe, id: string): any => {
  const page = readDocument(pipe.client as never, id, { title: 'x', sections: [{ id: 's1', title: '', body: HIS }] } as never) as any
  return { ...page, ...(page.markedPassages && { markedPassages: page.markedPassages.filter((one: any) => one.material) }), ...(page.passageLinks && { passageLinks: page.passageLinks.filter((one: any) => one.material) }) }
}
const write = (pipe: Pipe, now: any, was: any) => {
  const ops = documentChanges(pipe.client as never, now, () => `k${(key += 1)}`, was)
  pipe.client.changeRecords(ops as never)
}
const refusals = (pipe: Pipe) => {
  const list: unknown[] = []
  pipe.client.subscribe((event) => { if (event.type === 'refused') list.push(event.reason) })
  return list
}
const link = (materialId: string) => ({ id: 'link1', documentId: 'page-film', material: { id: 'a1', materialId, start: 0, end: 3, quote: 'The', prefix: '', suffix: '', state: 'attached' }, manuscript: { id: 'a2', sectionId: 's1', start: 0, end: 3, quote: 'The', prefix: '', suffix: '', state: 'attached' }, createdAt: 'x', order: 'a5' })

describe.skipIf(!DatabaseSync)('some pages, the second time over', () => {
  // As the studio does it: `removeMaterial`, then Undo, which with nobody else writing is the page as it was.
  const RESTS = {
    links: { id: 'rest1', documentId: 'page-film', materialId: 'own', sectionId: 's1', createdAt: 'x', order: 'a5' },
    markedPassages: { id: 'rest1', documentId: 'page-film', material: link('own').material, keywords: ['price'], createdAt: 'x', order: 'a5' },
    passageLinks: { ...link('own'), id: 'rest1' },
  }
  for (const who of ['hala', 'sami'] as const)
    for (const [collection, record] of Object.entries(RESTS))
      it(`S1 Undo after removing a source that has ${collection} (${who})`, async () => {
        const { connect, room } = await build()
        const pipe = (await connect(who))!
        say(pipe, collection, 'page-film:rest1', record, 'create')
        await room.settle()
        const was = pageOf(pipe, 'page-film')
        expect(was[collection].some((one: any) => one.id === 'rest1')).toBe(true)
        const said = refusals(pipe)
        const without = removeMaterial(was, 'own')
        write(pipe, without, was)
        await room.settle()
        expect([said, live(room).materials['page-film:own']]).toEqual([[], undefined])
        const now = pageOf(pipe, 'page-film')
        write(pipe, was, now)
        await room.settle()
        const rest: any = Object.values(live(room)[collection]).find((one: any) => one.id === 'rest1')
        expect({ said, source: Object.values(live(room).materials).some((one: any) => one.id === 'own'), rest: Boolean(rest), state: rest?.material?.state ?? 'attached' }).toEqual({ said: [], source: true, rest: true, state: 'attached' })
      })

  it('S2 a change whose look at the files fails is not lost behind the next one', async () => {
    const { connect, room } = await build()
    const sami = (await connect('sami'))!
    const has = room.fileBucket.has.bind(room.fileBucket)
    let first = true
    room.fileBucket.has = async (k) => { if (first) { first = false; throw new Error('R2 is down') } return has(k) }
    sami.client.changeRecords([{ op: 'create', collection: 'materials', id: 'page-film:m9', properties: { id: 'm9', documentId: 'page-film', title: 'My recording', body: 'words of mine', sources: [], file: { name: 'a', key: 'file-new', type: 'application/pdf', size: 4 }, order: 'b0' } }])
    sami.client.changeRecords([{ op: 'set', collection: 'document', id: 'page-film', properties: { spark: 'the next' } }])
    // As the platform does: each message on its own, one that throws ends itself.
    const sent = sami.toServer.splice(0)
    await Promise.allSettled(sent.map((text) => room.core.onMessage(sami.socket, text)))
    await room.settle()
    if (!sami.socket.open) { await room.drop(sami); await connect('sami', { client: sami.client }) }
    expect({ next: live(room).document['page-film'].spark, waiting: sami.client.unconfirmed(), there: Boolean(live(room).materials['page-film:m9']) }).toEqual({ next: 'the next', waiting: 0, there: true })
  })

  for (const protocol of [11, 12, 13]) it(`S3 a whole member's studio on ${protocol} that comes back with unsent words after their access ended`, async () => {
    const { connect, call, received } = await build()
    const hala = (await connect('hala', { protocol }))!
    hala.client.disconnect()
    await call('noura', 'DELETE', `/${PROJECT}/people/hala`)
    received.length = 0
    await connect('hala', { protocol })
    // Only a studio that puts unsent words in the Notebook first (13) may be told to let its copy go.
    if (protocol < 13) expect(received.join()).not.toContain('4403')
    else expect(received.join()).toContain('4403')
  })

  it('S4 a request to edit is gone from the list once the owner gave the role in the person\'s row', async () => {
    const { call } = await build({ role: 'viewer' })
    await call('sami', 'POST', `/${PROJECT}/requests`, { note: '' })
    expect(((await call('noura', 'GET', `/${PROJECT}/requests`)).json.requests as unknown[]).length).toBe(1)
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, { role: 'editor' })
    expect(((await call('noura', 'GET', `/${PROJECT}/requests`)).json.requests as unknown[]).length).toBe(0)
  })

  it('S5 one frame of his asks the file store no more than a few times', async () => {
    const { connect, room } = await build()
    const sami = (await connect('sami'))!
    let asked = 0
    room.fileBucket.has = async () => { asked += 1; return false }
    await raw(room, sami, { t: 'records', ref: (ref += 1), ops: [{ op: 'set', collection: 'document', id: 'page-film', properties: { spark: Array.from({ length: 5000 }, (_, i) => ({ key: `f${i}` })) } }] })
    expect(asked).toBeLessThan(1000)
  })

  for (const who of ['hala', 'sami'] as const)
    for (const [collection, record] of Object.entries(RESTS))
      it(`S6 a version put back brings the source and its ${collection} (${who})`, async () => {
        const { connect, room, call } = await build()
        const noura = (await connect('noura'))!
        say(noura, collection, 'page-film:rest1', record, 'create')
        type(noura, 'page-film', 's1', ' a')
        await room.settle()
        await room.historyDue()
        const was = pageOf(noura, 'page-film')
        write(noura, removeMaterial(was, 'own'), was)
        type(noura, 'page-film', 's1', ' b')
        await room.settle()
        await room.historyDue()
        const versions = (await call('noura', 'GET', `/${PROJECT}/documents/page-film/versions`)).json.versions as { id: number }[]
        expect((await call(who, 'POST', `/${PROJECT}/documents/page-film/versions/${versions[1]!.id}/restore`, { name: 'R' })).status).toBe(200)
        const rest: any = Object.values(live(room)[collection]).find((one: any) => one.id === 'rest1')
        expect({ source: Object.values(live(room).materials).some((one: any) => one.id === 'own'), rest: Boolean(rest), state: rest?.material?.state ?? 'attached' }).toEqual({ source: true, rest: true, state: 'attached' })
      })

  const words = (pipe: Pipe, id: string) => pipe.client.documentState(id)?.doc.textContent ?? null
  const own = { id: 'm9', documentId: 'page-film', title: 'My source', body: 'its words', sources: [], order: 'b0' }
  it('S7 a source brought in together with what names it, in one change', async () => {
    const got: unknown[] = []
    for (const who of ['hala', 'sami']) {
      const { connect, room } = await build()
      const pipe = (await connect(who))!
      const said = refusals(pipe)
      pipe.client.changeRecords([
        { op: 'create', collection: 'links', id: 'page-film:l9', properties: { id: 'l9', documentId: 'page-film', materialId: 'm9', sectionId: 's1', createdAt: 'x', order: 'a9' } },
        { op: 'create', collection: 'materials', id: 'page-film:m9', properties: own },
      ])
      await room.settle()
      got.push([said, Boolean(live(room).materials['page-film:m9']), Boolean(live(room).links['page-film:l9'])])
    }
    expect(got[1]).toEqual(got[0])
  })

  it('S8 whole, then some, then whole again while away with unsent words', async () => {
    const { connect, room, call } = await build({ limits: { only: null } })
    const sami = (await connect('sami'))!
    await room.drop(sami)
    type(sami, 'page-film', 's1', ' FILM')
    type(sami, 'page-cost', 's1', ' COST')
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null))
    const back = (await connect('sami', { client: sami.client }))!
    await room.settle()
    const noura = (await connect('noura'))!
    expect([words(noura, 'page-film')?.includes('FILM'), words(noura, 'page-cost')?.includes('COST'), back.client.unconfirmed()]).toEqual([true, true, 0])
  })
  it('S9 some while away: his page is sent, the other page is given to him as unsent words', async () => {
    const { connect, room, call } = await build({ limits: { only: null } })
    const sami = (await connect('sami'))!
    await room.drop(sami)
    type(sami, 'page-cost', 's1', ' COST')
    type(sami, 'page-film', 's1', ' FILM')
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))
    const unsent: any[] = []
    sami.client.subscribe((event) => { if (event.type === 'pages-gone') unsent.push(event) })
    await connect('sami', { client: sami.client })
    await room.settle()
    const noura = (await connect('noura'))!
    expect([words(noura, 'page-film')?.includes('FILM'), words(noura, 'page-cost')?.includes('COST'), JSON.stringify(unsent).includes('COST'), sami.client.unconfirmed()]).toEqual([true, false, true, 0])
    // And goes on.
    type(sami, 'page-film', 's1', ' MORE')
    await room.settle()
    expect(words(noura, 'page-film')).toContain('MORE')
  })
  it('S10 a page of his put in the Trash and brought back while he is there is whole again, and he writes on', async () => {
    const { connect, room } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    const entry = noura.client.record('projectDocuments', 'page-film')!
    noura.client.changeRecords([{ op: 'delete', collection: 'projectDocuments', id: 'page-film' }])
    await room.settle()
    expect(words(sami, 'page-film')).toBeNull()
    say(noura, 'projectDocuments', 'again', { documentId: 'page-film', ...entry }, 'create')
    await room.settle()
    expect([words(sami, 'page-film') === words(noura, 'page-film'), sami.client.record('materials', 'page-film:own')?.title]).toEqual([true, HIS])
    type(sami, 'page-film', 's1', ' ON')
    await room.settle()
    expect(words(noura, 'page-film')).toContain('ON')
  })
  it('S11 a day passed, then another given: the same studio with words from between sends them', async () => {
    const { connect, room, call } = await build({ limits: { only: SOME, untilDay: '2026-12-31' } })
    const sami = (await connect('sami'))!
    await room.drop(sami)
    type(sami, 'page-film', 's1', ' BETWEEN')
    room.now = Date.parse('2027-01-01T09:00:00.000Z')
    expect((await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME, '2027-01-20'))).status).toBe(200)
    await connect('sami', { client: sami.client })
    await room.settle()
    const noura = (await connect('noura'))!
    expect(words(noura, 'page-film')).toContain('BETWEEN')
  })
  it('S12 a day put earlier than now closes him at once, in both tabs', async () => {
    const { connect, room, call } = await build({ limits: { only: SOME, untilDay: '2027-01-20' } })
    const tabs = [(await connect('sami'))!, (await connect('sami'))!]
    room.now = Date.parse('2027-01-10T09:00:00.000Z')
    const answer = await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME, '2027-01-09'))
    await room.settle()
    const noura = (await connect('noura'))!
    type(noura, 'page-film', 's1', ' LATER')
    await room.settle()
    if (answer.status === 200) expect(tabs.map(({ socket }) => socket.closeCode)).toEqual([4403, 4403])
    else expect(answer.status).toBe(400)
  })

  it('S13 a project whose row is not there now is not told to go from every device', async () => {
    const { connect, sqlite, received } = await build()
    sqlite.exec('PRAGMA foreign_keys = OFF')
    sqlite.exec("DELETE FROM shared_project WHERE id = 'p1'")
    received.length = 0
    await connect('noura')
    expect(received.join()).not.toContain('4403')
  })

  it('S14 a question for him on his own page, that holds up another page too, reaches him', async () => {
    const { connect, room } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    say(noura, 'comments', 'page-film:q1', { ...comment('q1', 'page-film', 'Which take is it?'), holds: ['page-film', 'page-cost'] }, 'create')
    await room.settle()
    expect(sami.client.record('comments', 'page-film:q1')?.body).toBe('Which take is it?')
  })

  for (const protocol of [11, 12]) it(`S15 a whole member on ${protocol} writes, and hears Sami write`, async () => {
    const { connect, room } = await build()
    const [hala, sami] = [(await connect('hala', { protocol }))!, (await connect('sami'))!]
    type(sami, 'page-film', 's1', ' HISWORD')
    say(sami, 'document', 'page-film', { spark: 'his' })
    type(hala, 'page-cost', 's1', ' HERWORD')
    say(hala, 'facts', 'fact2', { id: 'fact2', createdAt: 'x', state: 'settled', name: 'n' }, 'create')
    await room.settle()
    expect([words(hala, 'page-film')?.includes('HISWORD'), hala.client.record('document', 'page-film')?.spark, hala.client.unconfirmed(), Boolean(live(room).facts.fact2)]).toEqual([true, 'his', 0, true])
  })

  it('S16 what went out, ad names, refusals and figures: none is his to write or remove, also on his own page', async () => {
    const { connect, room } = await build()
    const sami = (await connect('sami'))!
    const before = JSON.stringify([live(room).wentOut, live(room).handOvers, live(room).project])
    for (const op of [
      { op: 'create', collection: 'wentOut', id: 'page-film:b', properties: { id: 'page-film:b', documentId: 'page-film', page: 'page-film' } },
      { op: 'set', collection: 'wentOut', id: 'page-film:a', properties: { title: 'x' } },
      { op: 'delete', collection: 'wentOut', id: 'page-film:a' },
      { op: 'delete', collection: 'handOvers', id: 'over1' },
      ...['adName:page-film', 'refused:page-film x', 'figure:page-film Cost', 'outKey:s1'].map((line) => ({ op: 'set', collection: 'project', id: PROJECT, properties: { [line]: null } })),
    ]) await raw(room, sami, { t: 'records', ref: (ref += 1), ops: [op] })
    expect(JSON.stringify([live(room).wentOut, live(room).handOvers, live(room).project])).toBe(before)
  })
  it('S17 what a whole member keeps of a page as it went is there, and he learns nothing, when the page comes into his folder', async () => {
    const { connect, room, nothingLeft } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    say(noura, 'wentOut', 'page-mail:a', { id: 'page-mail:a', page: 'page-mail', documentId: 'page-mail', title: PLANT, parts: [] }, 'create')
    say(noura, 'project', PROJECT, { 'adName:page-mail': PLANT, 'refused:page-mail k': PLANT })
    await room.settle()
    expect(sami.client.recordIds('wentOut')).toEqual([])
    nothingLeft()
  })
  it('S18 ownership: neither offered to him nor taken by him, and after he is given all of it he may take it with no limit left', async () => {
    const { call, connect, sqlite } = await build()
    const refused = await call('noura', 'POST', `/${PROJECT}/transfer`, { userId: 'sami' })
    expect(refused.status).toBeGreaterThanOrEqual(400)
    expect((await call('sami', 'POST', `/${PROJECT}/transfer/accept`)).status).toBe(404)
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(null))
    const offered = await call('noura', 'POST', `/${PROJECT}/transfer`, { userId: 'sami' })
    expect([offered.status, offered.text]).toEqual([200, offered.text])
    expect((await call('sami', 'POST', `/${PROJECT}/transfer/accept`)).status).toBe(200)
    expect(sqlite.prepare('SELECT COUNT(*) AS n FROM limited_member').all()).toEqual([{ n: 0 }])
    const sami = (await connect('sami'))!
    expect(words(sami, 'page-cost')).toContain(PLANT)
  })
  it('S4b the request answered late takes away the day the owner set', async () => {
    const { call, sqlite } = await build({ role: 'viewer', limits: { only: SOME, untilDay: '2027-01-20' } })
    await call('sami', 'POST', `/${PROJECT}/requests`, { note: '' })
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, { role: 'editor' })
    const before = sqlite.prepare('SELECT role, until_day FROM limited_member').all()
    const answer = await call('noura', 'POST', `/${PROJECT}/requests/sami/approve`, { role: 'editor', notify: false })
    expect([before, answer.status, sqlite.prepare('SELECT role, until_day FROM limited_member').all()]).toEqual([before, 200, before])
  })
  it('S4c the same for a member with the whole project', async () => {
    const { call } = await build()
    await call('noura', 'PUT', `/${PROJECT}/people/hala`, { role: 'viewer' })
    await call('hala', 'POST', `/${PROJECT}/requests`, { note: '' })
    expect(((await call('noura', 'GET', `/${PROJECT}/requests`)).json.requests as unknown[]).length).toBe(1)
    await call('noura', 'PUT', `/${PROJECT}/people/hala`, { role: 'editor' })
    expect(((await call('noura', 'GET', `/${PROJECT}/requests`)).json.requests as unknown[]).length).toBe(0)
  })
  for (const protocol of [11, 12]) it(`S19 somebody with the whole project until a day, on ${protocol}, is sent nothing his studio cannot read, and is out at the day`, async () => {
    const { connect, room, received } = await build({ limits: { only: null, untilDay: '2026-12-31' } })
    const sami = (await connect('sami', { protocol }))!
    expect(received.join()).not.toContain('"limits"')
    expect(words(sami, 'page-cost')).toContain(PLANT)
    room.now = Date.parse('2027-01-01T09:00:00.000Z')
    type(sami, 'page-film', 's1', ' LATE')
    await room.settle()
    expect(sami.socket.closeCode).toBe(4403)
  })
  for (const how of ['removed', 'in the Trash with its page']) it(`S20 a source he was not given, ${how}: its id made again on his page does not open the words quoted from it`, async () => {
    const { connect, room, call, received } = await build({ limits: { only: null } })
    // He had the whole project once, so he has the id. Then he has some pages, and the quote is written after.
    await call('noura', 'PUT', `/${PROJECT}/people/sami`, limitTo(SOME))
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    if (how === 'removed') noura.client.changeRecords([{ op: 'delete', collection: 'sharedMaterials', id: 'material-invoice' }])
    else {
      say(noura, 'materials', 'page-cost:inv', { id: 'of-cost', documentId: 'page-cost', title: PLANT, body: PLANT, sources: [], order: 'a0' }, 'create')
      say(noura, 'passageLinks', 'page-film:late', { ...link('of-cost'), id: 'late', material: { ...link('of-cost').material, quote: PLANT } }, 'create')
      await room.settle()
      noura.client.changeRecords([{ op: 'delete', collection: 'projectDocuments', id: 'page-cost' }])
    }
    await room.settle()
    received.length = 0
    // Said after he was given less, so he cannot have read it.
    say(noura, 'passageLinks', 'page-film:after', { ...link('material-invoice'), id: 'after', note: 'NEVER SHOWN TO HIM' }, 'create')
    await room.settle()
    expect(received.join()).not.toContain('NEVER SHOWN')
    const id = how === 'removed' ? 'material-invoice' : 'of-cost'
    await raw(room, sami, { t: 'records', ref: (ref += 1), ops: [{ op: 'create', collection: 'materials', id: 'page-film:m9', properties: { id, documentId: 'page-film', title: 'x', body: '', sources: [], order: 'b0' } }] })
    expect([received.join().includes(PLANT), received.join().includes('NEVER SHOWN')]).toEqual([false, false])
  })
  it('S21 a hidden source removed, and the words of it under another name than materialId', async () => {
    const { connect, room, received } = await build()
    await connect('sami')
    const noura = (await connect('noura'))!
    noura.client.changeRecords([{ op: 'delete', collection: 'sharedMaterials', id: 'material-invoice' }])
    await room.settle()
    received.length = 0
    for (const [n, record] of Object.entries({ links: { materialId: 'material-invoice', quote: PLANT }, passageLinks: { material: { materialId: 'material-invoice', quote: PLANT } }, comments: { material: { materialId: 'material-invoice' }, body: PLANT }, cuts: { links: [{ materialId: 'material-invoice', quote: PLANT }] } }))
      say(noura, n, 'page-film:z', { id: 'z', documentId: 'page-film', order: 'a8', ...record }, 'create')
    await room.settle()
    expect(received.join().includes(PLANT)).toBe(false)
  })
  it('S22 a server one protocol behind keeps every studio of the new one out, whole members too', async () => {
    const { connect, received } = await build()
    received.length = 0
    expect(await connect('hala', { protocol: SHARED_PROJECT_PROTOCOL + 1 })).toBeNull()
    expect(received.join()).toContain('4503')
  })

  const files = (n: number) => Array.from({ length: n }, (_, index) => ({ op: 'create', collection: 'materials', id: `page-film:n${index}`, properties: { id: `n${index}`, documentId: 'page-film', title: 'x', body: '', sources: [], file: { name: 'a', key: `new${index}`, type: 'image/png', size: 4 }, order: 'b0' } }))
  it('S23 two hundred new files in one change are taken, and one more is refused before the file store is asked', async () => {
    const { connect, room, received } = await build()
    const sami = (await connect('sami'))!
    let asked = 0
    room.fileBucket.has = async () => { asked += 1; return false }
    await raw(room, sami, { t: 'records', ref: (ref += 1), ops: files(201) })
    expect([asked, received.some((text) => text.includes('"too-large"')), Boolean(live(room).materials['page-film:n0'])]).toEqual([0, true, false])
    await raw(room, sami, { t: 'records', ref: (ref += 1), ops: files(200) })
    expect([asked, Boolean(live(room).materials['page-film:n199'])]).toEqual([200, true])
  })
  it('S24 of the files one person sent and nothing names, the last thousand are kept', async () => {
    const { room } = await build()
    for (let index = 0; index < 1005; index += 1) room.store.keepOwnFile('sami', `sent${index}`)
    room.store.keepOwnFile('other', 'theirs')
    expect(['sent4', 'sent5', 'sent1004'].map((file) => room.store.hasOwnFile('sami', file))).toEqual([false, true, true])
    expect(room.store.hasOwnFile('other', 'theirs')).toBe(true)
  })
  it('S25 what a question holds up is changed by them, and the pages they do not see stay in it', async () => {
    const { connect, room, received } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    say(noura, 'comments', 'page-film:q1', { ...comment('q1', 'page-film', 'Which take?'), author: { id: 'sami', name: 'sami' }, holds: ['page-film', 'page-cost'] }, 'create')
    await room.settle()
    expect(sami.client.record('comments', 'page-film:q1')?.holds).toEqual(['page-film'])
    received.length = 0
    const holds = () => live(room).comments['page-film:q1'].holds
    say(sami, 'comments', 'page-film:q1', { holds: [] })
    await room.settle()
    expect([holds(), sami.client.record('comments', 'page-film:q1')?.holds ?? []]).toEqual([['page-cost'], []])
    say(sami, 'comments', 'page-film:q1', { holds: ['page-film'] })
    await room.settle()
    expect([holds(), sami.client.record('comments', 'page-film:q1')?.holds]).toEqual([['page-film', 'page-cost'], ['page-film']])
    // The whole project's people have both, and nothing he was sent says the other.
    expect(noura.client.record('comments', 'page-film:q1')?.holds).toEqual(['page-film', 'page-cost'])
    expect(received.join()).not.toContain('page-cost')
  })
  it('S26 a source removed before the server kept their ids: its id is refused while something held back names it', async () => {
    const { connect, room, received } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    say(noura, 'passageLinks', 'page-film:old', { ...link('before'), id: 'old', note: PLANT }, 'create')
    await room.settle()
    const make = (id: string) => raw(room, sami, { t: 'records', ref: (ref += 1), ops: [{ op: 'create', collection: 'materials', id: `page-film:${id}`, properties: { ...own, id } }] })
    await make('before')
    await make('fresh')
    expect([live(room).materials['page-film:before'], Boolean(live(room).materials['page-film:fresh']), received.join().includes(PLANT)]).toEqual([undefined, true, false])
  })
  it('S27 a source of their page that the project took into its own list is held, there and once removed', async () => {
    const { connect, room, received } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    noura.client.changeRecords([
      { op: 'delete', collection: 'materials', id: 'page-film:own' },
      { op: 'create', collection: 'sharedMaterials', id: 'own', properties: { ...own, id: 'own', documentId: undefined, body: PLANT } as never },
    ])
    await room.settle()
    received.length = 0
    for (const gone of [false, true]) {
      if (gone) noura.client.changeRecords([{ op: 'delete', collection: 'sharedMaterials', id: 'own' }])
      say(noura, 'passageLinks', `page-film:late${gone}`, { ...link('own'), id: `late${gone}`, note: PLANT }, 'create')
      await room.settle()
      await raw(room, sami, { t: 'records', ref: (ref += 1), ops: [{ op: 'create', collection: 'materials', id: 'page-film:again', properties: { ...own, id: 'own' } }] })
      expect([live(room).materials['page-film:again'], received.join().includes(PLANT)]).toEqual([undefined, false])
    }
  })
  it('S28 a source that stands on another page too comes back to theirs with Undo', async () => {
    const { connect, room } = await build()
    const [sami, noura] = [(await connect('sami'))!, (await connect('noura'))!]
    say(noura, 'materials', 'page-cost:own', { ...own, id: 'own', documentId: 'page-cost' }, 'create')
    await room.settle()
    const was = pageOf(sami, 'page-film')
    const without = removeMaterial(was, 'own')
    write(sami, without, was)
    await room.settle()
    const now = pageOf(sami, 'page-film')
    write(sami, was, now)
    await room.settle()
    expect(Object.values(live(room).materials).filter((one: any) => one.id === 'own')).toHaveLength(2)
  })
  it('S29 a project deleted for good closes whoever is in it, and is no answer about the access of whoever comes later', async () => {
    const { connect, room, sqlite, received } = await build()
    const hala = (await connect('hala'))!
    await room.core.purge()
    sqlite.exec("DELETE FROM shared_project WHERE id = 'p1'")
    expect(hala.socket.closeCode).toBe(4403)
    received.length = 0
    await connect('hala')
    expect(received.join()).not.toContain('4403')
  })
})
