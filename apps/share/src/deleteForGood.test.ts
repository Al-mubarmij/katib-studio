/**
 * Delete for good (C9-4; ADR 0259 point 2) at the level of the server: job 52 and 70 of the
 * campaign, real studios' clients against the real object over SQLite. Maha asks for her voice to
 * be deleted. After it, one sentence of her transcript is looked for in every table of the
 * project's database and in every object of its buckets.
 */
import { describe, expect, it } from 'vitest'
import { documentRecordId, readProjectContent, collectionsView } from '@katib/core/sharedProject'
import { filesWithCopy, historyWithCopy, type CopyDeletions } from './backupCopy'
import { bringBackProject } from './restoreRoutes'
import { readProjectSeed } from './projectRoom'
import { FakeBucket, FakeFileBucket, Harness, makeDoc, sqliteProjectSql } from './testSupport/projectRoomFakes'
import { loadDatabaseSync } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()

const PROJECT = 'project-1'
/** One sentence of the transcript, on no page. */
const SENTENCE = 'اشتغلت وأنا أصبّ القهوة'
const TRANSCRIPT = `كنت أبيع من البيت. ${SENTENCE}. ثم فتحت المحل.`
const QUOTED = 'كنت أبيع من البيت'
const VOICE = 'file-voice'
const OTHER = 'The survey, March'

const maha = { id: 'maha', title: 'Maha, call', sources: [], body: TRANSCRIPT, file: { name: 'maha.m4a', type: 'audio/mp4', size: 4, key: VOICE } }
const survey = { id: 'survey', title: OTHER, sources: [], body: 'Two hundred answers.' }
const anchor = (id: string, quote: string) => ({ id, start: 0, end: quote.length, quote, prefix: '', suffix: SENTENCE, state: 'attached' })
const passage = { id: 'p1', material: { ...anchor('a1', QUOTED), materialId: 'maha' }, manuscript: { ...anchor('a2', QUOTED), sectionId: 's1' } }
const page = { id: 'd1', title: 'Landing page', materials: [maha, survey], links: [{ id: 'l1', materialId: 'maha', sectionId: 's1' }], passageLinks: [passage] }

const collections = {
  project: { [PROJECT]: { title: 'Campaign' } },
  projectDocuments: { d1: { order: 'a0' }, d2: { order: 'a1' } },
  document: { d1: { updatedAt: '2026-12-01T00:00:00.000Z' }, d2: { updatedAt: '2026-12-01T00:00:00.000Z' } },
  materials: {
    [documentRecordId('d1', 'maha')]: { ...maha, documentId: 'd1', order: 'a0' },
    [documentRecordId('d1', 'survey')]: { ...survey, documentId: 'd1', order: 'a1' },
    // The page was duplicated: the same call under another id.
    [documentRecordId('d2', 'maha-2')]: { ...maha, id: 'maha-2', documentId: 'd2', order: 'a0' },
  },
  links: { [documentRecordId('d1', 'l1')]: { ...page.links[0], documentId: 'd1', order: 'a0' } },
  passageLinks: { [documentRecordId('d1', 'p1')]: { ...passage, documentId: 'd1', order: 'a0' } },
  markedPassages: { [documentRecordId('d1', 'm1')]: { id: 'm1', material: { ...anchor('a3', SENTENCE), materialId: 'maha' }, keywords: [], documentId: 'd1', order: 'a0' } },
  cuts: { [documentRecordId('d1', 'c1')]: { id: 'c1', docId: 'd1', section: { id: 's9' }, passageLinks: [passage], documentId: 'd1', order: 'a0' } },
  versions: { [documentRecordId('d1', 'v1')]: { id: 'v1', docId: 'd1', label: 'For Rana', createdAt: '2026-12-01T00:00:00.000Z', snapshot: page, documentId: 'd1' } },
}

async function setup(through?: ConstructorParameters<typeof Harness>[1]) {
  const reading = readProjectSeed({
    name: 'Campaign',
    documents: [
      { documentId: 'd1', doc: makeDoc([{ id: 's1', text: QUOTED }]).toJSON() },
      { documentId: 'd2', doc: makeDoc([{ id: 's2', text: 'Two' }]).toJSON() },
    ],
    collections: structuredClone(collections),
  })
  if (!reading.ok) throw new Error('the seed should read')
  const harness = new Harness(sqliteProjectSql(DatabaseSync!).sql, through)
  await harness.core.create(PROJECT, 'noura', reading.seed)
  await harness.core.putFile(VOICE, new TextEncoder().encode('voice').buffer as ArrayBuffer, 'audio/mp4')
  await harness.historyDue()
  const noura = harness.open('Noura', 'noura', 'owner')
  const sami = harness.open('Sami', 'sami', 'editor')
  await harness.settle()
  // Her transcript is corrected, so the log and a second version hold it as well; that version is named.
  sami.client.changeRecords([{ op: 'set', collection: 'materials', id: documentRecordId('d1', 'maha'), properties: { body: `${TRANSCRIPT} (corrected)` } }])
  await harness.settle()
  await harness.historyDue()
  harness.core.nameVersion('d1', harness.core.listHistory('d1', null, 1, null)!.versions[0]!.id, 'Sent to the client', null)
  return { harness, noura, sami }
}

/** Every row of every table, and every object of the history, as text. */
function everything(harness: Harness, bucket: FakeBucket = harness.bucket): string {
  const tables = harness.sql.exec<{ name: string }>(`SELECT name FROM sqlite_master WHERE type = 'table'`)
  const rows = tables.map(({ name }) => JSON.stringify(harness.sql.exec(`SELECT * FROM "${name}"`)))
  return [...rows, ...[...bucket.objects].map(([key, { body }]) => key + body)].join('\n')
}

const NOURA = { userId: 'noura', name: 'Noura', role: 'owner' as const, only: null, until: null }
const deleteMaha = (harness: Harness) => harness.core.deleteMaterials([{ id: 'maha' }], NOURA)

describe.skipIf(!DatabaseSync)('a material deleted for good', () => {
  it('leaves nothing of the transcript, the links or the file in the database or in R2', async () => {
    const { harness } = await setup()
    expect(everything(harness)).toContain(SENTENCE)
    expect(harness.core.bytesHeld()).toBeGreaterThan(0)
    expect(await deleteMaha(harness)).toEqual({ finished: true })
    await harness.settle()
    await harness.historyDue()
    const held = everything(harness)
    expect(held).not.toContain(SENTENCE)
    expect(held).not.toContain('maha.m4a')
    expect(harness.fileBucket.objects.size).toBe(0)
    expect(held).toContain(OTHER)
    expect(harness.core.bytesHeld()).toBe([...harness.bucket.objects.values()].reduce((sum, { body }) => sum + new TextEncoder().encode(body).length, 0))
  })

  it("keeps the page's own words, the other material, and that it was deleted, by whom and when", async () => {
    const { harness, noura, sami } = await setup()
    await deleteMaha(harness)
    await harness.settle()
    for (const { client } of [noura, sami]) {
      const content = readProjectContent(client, () => ({ title: 'Landing page', sections: [{ id: 's1', title: '', body: QUOTED }] }))!
      expect(content.documents[0]!.materials!.map(({ id }) => id)).toEqual(['survey'])
      expect(content.documents[1]!.materials).toBeUndefined()
      expect(content.documents[0]!.passageLinks).toBeUndefined()
      expect(content.project.deletedMaterials).toEqual([
        { id: 'maha', files: [VOICE], at: expect.any(String) as string, by: { id: 'noura', name: 'Noura' } },
        { id: 'maha-2', files: [VOICE], at: expect.any(String) as string, by: { id: 'noura', name: 'Noura' } },
      ])
      expect(JSON.stringify(content)).not.toContain(SENTENCE)
    }
  })

  it('is gone from a version somebody named, which keeps its page and its name, and from one put back', async () => {
    const { harness, noura } = await setup()
    const named = harness.core.listHistory('d1', null, 50, null)!.named![0]!
    await deleteMaha(harness)
    const reading = (await harness.core.historyVersion('d1', named.id, null))!
    expect(reading.version.name).toBe('Sent to the client')
    expect(JSON.stringify(reading.doc)).toContain(QUOTED)
    expect(Object.keys(reading.records.materials!)).toEqual([documentRecordId('d1', 'survey')])
    expect(await harness.core.restoreVersion('d1', named.id, NOURA, 'Restored')).toMatchObject({ ok: true })
    await harness.settle()
    expect(everything(harness)).not.toContain(SENTENCE)
    expect(JSON.stringify(noura.client.recordIds('materials'))).not.toContain('maha')
  })

  it('does not come back with a device that was offline, its page kept as a version, or its file', async () => {
    const { harness, sami } = await setup()
    await harness.drop(sami)
    sami.client.changeRecords([
      { op: 'set', collection: 'materials', id: documentRecordId('d1', 'maha'), properties: { body: `${TRANSCRIPT} (offline)` } },
      // An Undo, which makes the material again under a record of its own, and its link.
      { op: 'create', collection: 'materials', id: documentRecordId('d1', 'fresh'), properties: { ...maha, documentId: 'd1', order: 'a2' } },
      { op: 'create', collection: 'passageLinks', id: documentRecordId('d1', 'fresh'), properties: { ...passage, documentId: 'd1', order: 'a2' } },
      { op: 'create', collection: 'versions', id: documentRecordId('d1', 'v2'), properties: { id: 'v2', docId: 'd1', label: 'Offline changes', createdAt: 'x', snapshot: page, documentId: 'd1' } },
      { op: 'set', collection: 'document', id: 'd1', properties: { notes: 'Written on the train' } },
    ])
    await deleteMaha(harness)
    harness.reopen(sami, 'editor')
    await harness.settle()
    expect(everything(harness)).not.toContain(SENTENCE)
    expect(JSON.stringify(sami.client.snapshot())).not.toContain(SENTENCE)
    // What else was written on that device arrived.
    expect(harness.store.record('document', 'd1')).toMatchObject({ properties: { notes: 'Written on the train' } })
    expect(harness.store.record('versions', documentRecordId('d1', 'v2'))).toMatchObject({ properties: { label: 'Offline changes', snapshot: { title: 'Landing page' } } })
    expect(await harness.core.putFile(VOICE, new ArrayBuffer(4), 'audio/mp4')).toBe('gone')
    expect(await harness.core.getFile(VOICE, null)).toBeNull()
    expect(await harness.core.getFilePart(VOICE, 0, 1, null)).toBeNull()
  })

  it('is whole when the versions cannot be read, and finished by the alarm when they cannot be written', async () => {
    const { harness, noura } = await setup()
    harness.bucket.failing = true
    await expect(deleteMaha(harness)).rejects.toThrow()
    await harness.settle()
    expect(noura.client.recordIds('materials')).toHaveLength(3)

    harness.bucket.failing = false
    const put = harness.bucket.put.bind(harness.bucket)
    harness.bucket.put = () => Promise.reject(new Error('R2 is down'))
    expect(await deleteMaha(harness)).toEqual({ finished: false })
    // The project itself has let go of it, and a version still to be written again shows none of it.
    expect(JSON.stringify(harness.core.exportContent())).not.toContain(SENTENCE)
    const [version] = harness.core.listHistory('d1', null, 1, null)!.versions
    expect(JSON.stringify(await harness.core.historyVersion('d1', version!.id, null))).not.toContain(SENTENCE)
    // The object is thrown away in the middle; its alarm finds what is left.
    harness.bucket.put = put
    harness.rebuildCore()
    expect(harness.alarms.at).not.toBeNull()
    await harness.historyDue()
    expect(everything(harness)).not.toContain(SENTENCE)
    expect(harness.fileBucket.objects.size).toBe(0)
  })

  it('waits for a version being written while it is deleted', async () => {
    const { harness, sami } = await setup()
    sami.client.changeRecords([{ op: 'set', collection: 'document', id: 'd1', properties: { notes: 'One more change' } }])
    await harness.settle()
    let land = () => {}
    const put = harness.bucket.put.bind(harness.bucket)
    harness.bucket.put = async (...args) => {
      harness.bucket.put = put
      await new Promise<void>((resolve) => (land = resolve))
      return put(...args)
    }
    const writing = harness.core.writeHistory()
    const deleting = deleteMaha(harness)
    await new Promise((resolve) => setTimeout(resolve, 5))
    land()
    await writing
    await deleting
    expect(everything(harness)).not.toContain(SENTENCE)
  })

  it("is the owner's alone, and what is written down as deleted is nobody's to write", async () => {
    const { harness, sami } = await setup()
    for (const role of ['editor', 'commenter', 'viewer'] as const) expect(await harness.core.deleteMaterials([{ id: 'maha' }], { ...NOURA, role })).toBe('not-allowed')
    sami.client.changeRecords([{ op: 'create', collection: 'deletedMaterials', id: 'survey', properties: { id: 'survey', at: 'now' } }])
    await harness.settle()
    expect(harness.store.recordsOf('deletedMaterials')).toEqual([])
  })

  it('leaves a file that a material which stays still names', async () => {
    const { harness, sami } = await setup()
    // The call was replaced by a cleaner one; the old recording went on as a material of its own.
    sami.client.changeRecords([
      { op: 'set', collection: 'materials', id: documentRecordId('d1', 'maha'), properties: { file: { ...maha.file, key: 'file-clean' }, body: 'Clean.' } },
      { op: 'create', collection: 'materials', id: documentRecordId('d1', 'old'), properties: { ...maha, id: 'old', title: 'maha.m4a', body: TRANSCRIPT, documentId: 'd1', order: 'a3' } },
      { op: 'delete', collection: 'materials', id: documentRecordId('d2', 'maha-2') },
    ])
    await harness.settle()
    await deleteMaha(harness)
    await harness.settle()
    expect(harness.fileBucket.objects.size).toBe(1)
    expect(harness.store.recordsOf('materials').map(({ properties }) => properties.id)).toEqual(['old', 'survey'])
  })

  it('leaves the copy of the history at once, and the copy of the file after 30 days, even through a restore', async () => {
    const copy = new FakeBucket()
    const fileCopy = new FakeFileBucket()
    const rows: { bucket: string; key: string }[] = []
    const deletions: CopyDeletions = {
      record: async (bucket, keys) => void rows.push(...keys.map((key) => ({ bucket, key }))),
      due: async () => [],
      forget: async (bucket, keys) => void rows.splice(0, rows.length, ...rows.filter((row) => row.bucket !== bucket || !keys.includes(row.key))),
    }
    const first = new FakeBucket()
    const files = new FakeFileBucket()
    const { harness } = await setup({ history: historyWithCopy(first, copy, deletions, () => 0), files: filesWithCopy(files, fileCopy, deletions, () => 0) })
    await deleteMaha(harness)
    expect(everything(harness, first)).not.toContain(SENTENCE)
    expect(everything(harness, copy)).not.toContain(SENTENCE)
    expect(rows.filter(({ bucket }) => bucket === 'files')).toEqual([{ bucket: 'files', key: `${PROJECT}/${VOICE}` }])
    // The project is restored to a moment after the deletion: the copy's files come back, and hers goes again.
    await bringBackProject(harness.core, { history: { first, copy }, files: { first: files, copy: fileCopy }, deletions, nowMs: () => 0 })
    expect(files.objects.size).toBe(0)
    expect(rows).toEqual([{ bucket: 'files', key: `${PROJECT}/${VOICE}` }])
  })

  it('is kept as deleted by a project that moves to the account with it', async () => {
    const reading = readProjectSeed({ name: 'Moved', documents: [], collections: { project: { p: { title: 'Moved' } }, deletedMaterials: { maha: { id: 'maha', at: '2026-12-26T00:00:00.000Z' } } } })
    if (!reading.ok) throw new Error('the seed should read')
    const harness = new Harness(sqliteProjectSql(DatabaseSync!).sql)
    await harness.core.create(PROJECT, 'noura', reading.seed)
    expect(readProjectContent(collectionsView(harness.store.liveRecords()), () => null)!.project.deletedMaterials).toEqual([{ id: 'maha', at: '2026-12-26T00:00:00.000Z' }])
  })
})
