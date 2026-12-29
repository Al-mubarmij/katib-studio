/**
 * Nobody's sentence is lost when somebody returns from offline (C9-1; ADR 0259 point 1, ADR 0236
 * §4 "Offline"): job 23 of the campaign at the level of the server, real studios' clients
 * against the real object. Sami rewrites the opening of email 4 while Noura, with no connection,
 * rewrites the same paragraph; she comes back.
 */
import { describe, expect, it } from 'vitest'
import { SharedProjectClient, type ReturnedFrame } from '@katib/core/sharedProject'
import { readProjectSeed } from './projectRoom'
import { loadDatabaseSync } from './testSupport/sqliteD1'
import { endOfParagraph, Harness, makeDoc, sectionText, sqliteProjectSql, type Pipe } from './testSupport/projectRoomFakes'

const DatabaseSync = await loadDatabaseSync()

const PROJECT = 'project-1'
const OPENING = 'The opening of email four.'
const SAMI = 'بقي ساعات'
const BEFORE = "Before \u2068Noura\u2069's offline changes"
const NOURA = 'Noon is the last hour.'

async function setup() {
  const reading = readProjectSeed({
    name: 'Campaign',
    documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: OPENING }, { id: 's2', text: 'Two' }, { id: 's3', text: 'Three' }]).toJSON() }],
    collections: { project: { [PROJECT]: { title: 'Campaign' } }, projectDocuments: { d1: { order: 'a0' } } },
  })
  if (!reading.ok) throw new Error('the seed should read')
  const harness = new Harness(sqliteProjectSql(DatabaseSync!).sql)
  await harness.core.create(PROJECT, 'sami', reading.seed)
  await harness.historyDue()
  const sami = harness.open('Sami', 'sami', 'owner')
  const noura = harness.open('Noura', 'noura', 'editor')
  sami.client.setPresence('d1', null)
  noura.client.setPresence('d1', null)
  await harness.settle()
  return { harness, sami, noura, told: { sami: listen(sami.client), noura: listen(noura.client) } }
}

/** Every `returned` this studio is told of. */
function listen(client: SharedProjectClient): ReturnedFrame[] {
  const told: ReturnedFrame[] = []
  client.subscribe((event) => void (event.type === 'returned' && told.push(event.returned)))
  return told
}

/** Selects `from` characters in to the paragraph's end less `keep`, and types `text` over it. */
function write(pipe: Pipe, text: string, from = 0, keep = 0, sectionId = 's1'): void {
  const { client } = pipe
  const state = client.documentState('d1')!
  const end = endOfParagraph(state.doc, sectionId)
  const start = end - sectionText(state.doc, sectionId)!.length
  client.dispatch('d1', state.tr.insertText(text, start + from, end - keep))
}

const serverText = (harness: Harness, sectionId = 's1') => sectionText(harness.core.currentDocument('d1')!.doc, sectionId)
const versions = (harness: Harness) => harness.core.listHistory('d1', null, 50, null)!.versions

/** The words of every version the history holds, by its name. */
async function kept(harness: Harness): Promise<{ name: string | null; text: string }[]> {
  const out: { name: string | null; text: string }[] = []
  for (const version of versions(harness)) out.push({ name: version.name, text: JSON.stringify((await harness.core.historyVersion('d1', version.id, null))!.doc) })
  return out
}

describe.skipIf(!DatabaseSync)('somebody returns from offline (C9-1)', () => {
  it("keeps the page as it stood when their edit takes out a sentence written since, and says whose", async () => {
    const { harness, sami, noura } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    expect(serverText(harness)).toBe(SAMI)
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(serverText(harness)).toBe(NOURA)
    const before = (await kept(harness)).filter(({ text }) => text.includes(SAMI))
    expect(before).toHaveLength(1)
    expect(before[0]!.name).toBe(BEFORE)
  })

  it('keeps it when only two words were added inside the paragraph', async () => {
    const { harness, sami, noura } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, 'last hours ', 4, OPENING.length - 4)
    await harness.settle()
    expect(serverText(harness)).toBe(`The last hours ${OPENING.slice(4)}`)
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(serverText(harness)).not.toContain('last hours')
    expect((await kept(harness)).filter(({ text }) => text.includes('last hours'))).toHaveLength(1)
  })

  it('tells both people once, with the version kept and whose changes they were', async () => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.settle()
    const { id } = versions(harness).find((version) => version.name === BEFORE)!
    for (const frames of [told.sami, told.noura]) {
      expect(frames).toHaveLength(1)
      expect(frames[0]).toMatchObject({ documentId: 'd1', by: 'noura', name: 'Noura', before: { id, name: BEFORE } })
    }
    // Nothing is told twice: not on the next page change, nor on the next connection.
    await harness.drop(sami)
    harness.reopen(sami, 'owner')
    write(noura, 'More. ')
    await harness.settle()
    expect(told.sami).toHaveLength(1)
    expect(told.noura).toHaveLength(1)
  })

  it("names on the page before only who wrote it: a change time her studio set offline is no edit of hers", async () => {
    const { harness, sami, noura } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    noura.client.changeRecords([{ op: 'set', collection: 'document', id: 'd1', properties: { updatedAt: '2026-12-26T10:00:00.000Z' } }])
    write(sami, SAMI)
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(versions(harness).find((version) => version.name === BEFORE)!.editors).toEqual(['sami'])
  })

  it('keeps one page and tells both when a day has gone by, and the history was written in it', async () => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    await harness.historyDue()
    harness.now += 24 * 60 * 60 * 1000
    await harness.historyDue()
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(serverText(harness)).toBe(NOURA)
    expect((await kept(harness)).filter(({ text }) => text.includes(SAMI)).map(({ name }) => name)).toEqual([BEFORE])
    expect(told.sami).toHaveLength(1)
    expect(told.noura).toHaveLength(1)
  })

  it('tells someone who is not here the next time they open the project', async () => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    await harness.drop(sami)
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(told.noura).toHaveLength(1)
    harness.rebuildCore()
    harness.reopen(sami, 'owner')
    await harness.settle()
    expect(told.sami).toHaveLength(1)
  })

  it('keeps the page when the other person returns second, both having been away', async () => {
    const { harness, sami, noura } = await setup()
    await harness.drop(noura)
    await harness.drop(sami)
    write(noura, NOURA)
    write(sami, SAMI)
    harness.reopen(sami, 'owner')
    await harness.settle()
    expect(serverText(harness)).toBe(SAMI)
    expect(versions(harness).filter((version) => version.name !== null)).toHaveLength(0)
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect((await kept(harness)).filter(({ text }) => text.includes(SAMI)).map(({ name }) => name)).toContain(BEFORE)
  })

  it('keeps it once for each return: the job done twice makes two', async () => {
    const { harness, sami, noura } = await setup()
    for (const round of ['one', 'two']) {
      await harness.drop(noura)
      write(noura, `${NOURA} ${round}`)
      write(sami, `${SAMI} ${round}`)
      await harness.settle()
      harness.reopen(noura, 'editor')
      await harness.settle()
    }
    const named = (await kept(harness)).filter(({ name }) => name === BEFORE)
    expect(named).toHaveLength(2)
    expect(named.some(({ text }) => text.includes(`${SAMI} one`)) && named.some(({ text }) => text.includes(`${SAMI} two`))).toBe(true)
  })

  it('makes no version and says nothing when people type at the same time', async () => {
    const { harness, sami, noura, told } = await setup()
    write(sami, SAMI)
    write(noura, NOURA)
    await harness.settle()
    expect(versions(harness).filter((version) => version.name !== null)).toHaveLength(0)
    expect([...told.sami, ...told.noura]).toHaveLength(0)
  })

  it("makes none when the return leaves the others' words where they are", async () => {
    const { harness, sami, noura, told } = await setup()
    const before = versions(harness).length
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI, 0, 0, 's2')
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(serverText(harness)).toBe(NOURA)
    expect(serverText(harness, 's2')).toBe(SAMI)
    expect(versions(harness)).toHaveLength(before)
    expect([...told.sami, ...told.noura]).toHaveLength(0)
  })

  it('makes none when the words the return takes out are the ones that were there before', async () => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, 'My ending.', OPENING.length)
    write(sami, 'Hello. ', 0, OPENING.length)
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(serverText(harness)).toBe(`Hello. ${OPENING}My ending.`)
    expect([...told.sami, ...told.noura]).toHaveLength(0)
  })

  it("makes none for the returning person's own words, written on their other device", async () => {
    const { harness, noura, told } = await setup()
    const phone = harness.open('phone', 'noura', 'editor')
    await harness.settle()
    await harness.drop(noura)
    write(noura, NOURA)
    write(phone, SAMI)
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(told.noura).toHaveLength(0)
  })

  it('keeps the page when a section moved since holds what somebody wrote in it', async () => {
    const { harness, sami, noura } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    sami.client.moveSection('d1', 's1', 's3')
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.settle()
    const gone = !serverText(harness)!.includes(SAMI)
    expect((await kept(harness)).filter(({ name }) => name === BEFORE)).toHaveLength(gone ? 1 : 0)
  })

  it('makes none for a section somebody only moved', async () => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    sami.client.moveSection('d1', 's1', 's3')
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect([...told.sami, ...told.noura]).toHaveLength(0)
  })

  it('applies nothing while the page cannot be kept, and makes one version once it can', async () => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    harness.bucket.failing = true
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(serverText(harness)).toBe(SAMI)
    expect(noura.socket.open).toBe(false)
    harness.bucket.failing = false
    await harness.drop(noura)
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(serverText(harness)).toBe(NOURA)
    expect((await kept(harness)).filter(({ name }) => name === BEFORE)).toHaveLength(1)
    expect(told.sami).toHaveLength(1)
  })

  it.each([false, true])('makes no second version when the connection is lost between the keeping and the applying (the studio closed too: %s)', async (closed) => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.up(noura)
    harness.down(noura)
    // The page is kept, and the object is gone before the steps are applied.
    const put = harness.bucket.put.bind(harness.bucket)
    const store = harness.store as unknown as { transaction: (act: () => unknown) => unknown }
    const transaction = store.transaction.bind(harness.store)
    let armed = false
    harness.bucket.put = async (...args) => {
      armed = true
      await put(...args)
    }
    store.transaction = (act) => {
      const named = harness.store.history('d1', Number.MAX_SAFE_INTEGER, 1)[0]?.name === BEFORE
      if (armed && named) throw new Error('the object was thrown away')
      return transaction(act)
    }
    await harness.up(noura).catch(() => undefined)
    store.transaction = transaction
    harness.bucket.put = put
    expect(versions(harness).filter(({ name }) => name === BEFORE)).toHaveLength(1)
    harness.rebuildCore()
    expect(serverText(harness)).toBe(SAMI)
    await harness.drop(noura)
    let back = noura
    const heard = [told.noura]
    if (closed) {
      const again = new SharedProjectClient({ clientId: noura.client.clientId })
      again.restore(JSON.parse(JSON.stringify(noura.client.snapshot())) as NonNullable<ReturnType<SharedProjectClient['snapshot']>>)
      heard.push(listen(again))
      back = harness.open('Noura', 'noura', 'editor', again)
    } else harness.reopen(noura, 'editor')
    await harness.settle()
    expect(back.client.unconfirmedSteps('d1')).toBe(0)
    expect(serverText(harness)).toBe(NOURA)
    expect(versions(harness).filter(({ name }) => name === BEFORE)).toHaveLength(1)
    expect(told.sami).toHaveLength(1)
    expect(heard.flat()).toHaveLength(1)
  })

  it('keeps the later page when others wrote on in between, under the one name', async () => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    // Sami writes once more in the moment the page is being kept.
    const put = harness.bucket.put.bind(harness.bucket)
    let once = false
    harness.bucket.put = async (...args) => {
      if (!once) {
        once = true
        write(sami, 'ي ثم أغلقنا ', 2, SAMI.length - 2)
        await harness.up(sami)
      }
      await put(...args)
    }
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(once).toBe(true)
    expect(serverText(harness)).toBe(NOURA)
    const named = (await kept(harness)).filter(({ name }) => name === BEFORE)
    expect(named).toHaveLength(1)
    expect(named[0]!.text).toContain('ثم أغلقنا')
    expect(told.sami).toHaveLength(1)
  })

  it('leaves a version somebody has named under the name they gave it', async () => {
    const { harness, sami, noura, told } = await setup()
    await harness.drop(noura)
    write(noura, NOURA)
    write(sami, SAMI)
    await harness.settle()
    await harness.core.keepCurrentVersion('d1', 'As sent', null)
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect((await kept(harness)).filter(({ text }) => text.includes(SAMI)).map(({ name }) => name)).toEqual(['As sent'])
    expect(told.sami[0]!.before.name).toBe('As sent')
  })

  it('serves a studio on protocol 6 beside it, which is sent nothing it does not know', async () => {
    const { harness, noura, told } = await setup()
    const old = harness.open('Huda', 'huda', 'editor', undefined, { protocol: 6 })
    old.client.setPresence('d1', null)
    await harness.settle()
    const sent: string[] = []
    const send = old.socket.send.bind(old.socket)
    old.socket.send = (text: string) => {
      sent.push(text)
      send(text)
    }
    await harness.drop(noura)
    write(noura, NOURA)
    write(old, SAMI)
    await harness.settle()
    harness.reopen(noura, 'editor')
    await harness.settle()
    expect(told.noura).toHaveLength(1)
    expect(sent.some((text) => text.includes('"returned"'))).toBe(false)
    expect(sent.length).toBeGreaterThan(0)
    // Once her studio has updated, she is told.
    await harness.drop(old)
    const updated = new SharedProjectClient({ clientId: 'huda:updated' })
    const heard = listen(updated)
    harness.open('Huda', 'huda', 'editor', updated)
    await harness.settle()
    // Not while the studio only keeps its copy of the project: once she opens a page of it.
    expect(heard).toHaveLength(0)
    updated.setPresence('d1', null)
    await harness.settle()
    expect(heard).toHaveLength(1)
  })
})
