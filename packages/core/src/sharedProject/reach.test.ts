/**
 * Whose place it is, what may be chosen, and when a day is over (ADR 0259 point 10). What each person is sent
 * is read from the network, in `apps/share/src/somePages.test.ts`.
 */
import { describe, expect, it } from 'vitest'
import { collectionsView, readDocument } from './read'
import { nextRecordState, type RecordOp, type RecordProperties } from './records'
import { accessNow, chosenFrom, endOfDay, isPast, mayChangeHere, mayWith, readChosen, readPlace, sameSight, saysTwoPages, seenRecord, sightOf, type Sight } from './reach'
import type { ProjectAbility } from './roles'

const FOUR = { pages: ['four'], folders: [] }
const NOW = Date.UTC(2026, 1, 25, 12)

describe('the end of a day', () => {
  it('is the first moment of the next day, where the project is', () => {
    expect(endOfDay('2026-02-25', 'Asia/Riyadh')).toBe(Date.UTC(2026, 1, 25, 21))
    expect(endOfDay('2026-02-25', 'Pacific/Kiritimati')).toBe(Date.UTC(2026, 1, 25, 10))
    expect(endOfDay('2026-02-25', 'Pacific/Pago_Pago')).toBe(Date.UTC(2026, 1, 26, 11))
  })
  it('is right on the nights the clocks change', () => {
    // Beirut's clocks go from midnight to one: the next day begins at one, two hours from UTC until then.
    expect(endOfDay('2026-03-28', 'Asia/Beirut')).toBe(Date.UTC(2026, 2, 28, 22))
    expect(endOfDay('2026-10-25', 'Europe/London')).toBe(Date.UTC(2026, 9, 26))
  })
  it('is nothing for what is no day or no zone', () => {
    for (const [day, zone] of [['2026-02-30', 'Asia/Riyadh'], ['', 'Asia/Riyadh'], [null, 'Asia/Riyadh'], ['2026-02-25', 'Asia/Nowhere'], ['2026-02-25', 3]] as const) expect(endOfDay(day, zone)).toBeNull()
  })
  it('is past at the moment itself, and so is a moment that cannot be read', () => {
    expect([isPast(null, NOW), isPast(NOW + 1, NOW), isPast(NOW, NOW), isPast(Number.NaN, NOW)]).toEqual([false, false, true, true])
  })
})

describe('what somebody has now', () => {
  const row = { generalAccess: 'off', memberRole: 'editor', only: FOUR, until: NOW + 1 } as const
  it('is their pages until their day, then nothing', () => {
    expect(accessNow(row, NOW)).toEqual({ role: 'editor', only: FOUR, until: NOW + 1 })
    expect(accessNow(row, NOW + 1)).toBeNull()
  })
  it('is the link where it gives as much, and their own where it gives less', () => {
    expect(accessNow({ ...row, generalAccess: 'editor' }, NOW)).toEqual({ role: 'editor', only: null, until: null })
    expect(accessNow({ ...row, generalAccess: 'viewer' }, NOW)?.only).toEqual(FOUR)
    expect(accessNow({ ...row, generalAccess: 'viewer' }, NOW + 1)).toEqual({ role: 'viewer', only: null, until: null })
  })
  it('is never less than everything for the owner', () => {
    expect(accessNow({ ...row, memberRole: 'owner', until: 0 }, NOW)).toEqual({ role: 'owner', only: null, until: null })
  })
  it('gives nobody anything while it is limited, by pages or by a day alone', () => {
    const shares: ProjectAbility[] = ['share', 'change-role', 'remove-member', 'transfer-ownership', 'delete-project']
    for (const ability of shares) {
      expect(mayWith({ role: 'editor', only: FOUR, until: null }, ability)).toBe(false)
      expect(mayWith({ role: 'editor', only: null, until: NOW }, ability)).toBe(false)
    }
    expect(mayWith({ role: 'editor', only: FOUR, until: null }, 'edit')).toBe(true)
    expect(mayWith({ role: 'editor', only: null, until: null }, 'share')).toBe(true)
    expect(mayWith(null, 'read')).toBe(false)
  })
})

describe('a choice that cannot be read', () => {
  it('is refused as it is sent, and is nothing where it is kept', () => {
    for (const bad of [null, [], {}, { pages: 'four', folders: [] }, { pages: [''], folders: [] }, { pages: [], folders: [], brief: true }, { pages: [], folders: [], facts: false }, { pages: Array(151).fill('a'), folders: [] }, { pages: ['صفحة'], folders: [] }, { pages: ['a:b'], folders: [] }, { pages: Array.from({ length: 150 }, (_, i) => `${i}`.padEnd(64, 'x')), folders: [] }]) expect(readChosen(bad), JSON.stringify(bad)).toBeNull()
    for (const text of [undefined, '', 'null', '{"pages":["a"]}', '{']) expect(chosenFrom(text), String(text)).toEqual({ pages: [], folders: [] })
    expect(chosenFrom(null)).toBeNull()
    const most = { pages: Array.from({ length: 150 }, () => crypto.randomUUID()), folders: [] }
    expect(readChosen(most)).toEqual(most)
    for (const bad of [{ role: 'editor' }, { role: 'editor', only: { pages: 1 }, until: null }, { role: 'editor', only: null, until: '1' }, { role: 'boss', only: null, until: null }, 'boss']) expect(readPlace(bad)).toBeNull()
  })
})

type Records = Record<string, Record<string, RecordProperties>>
const HIS = { pages: ['film'], folders: [] }
const project = (): Records => ({
  project: { p: { title: 'P', brief: 'brief' } },
  projectDocuments: { film: { order: 'a0' }, cost: { order: 'a1' }, plan: { order: 'a2' } },
  document: {
    film: { notes: 'his', status: 'draft', goesTo: { page: 'cost', name: 'cost words' }, ancestry: { kind: 'derived', sourceDocumentId: 'cost', sourceTitle: 'cost words' }, sectionLinks: { s1: { sourceText: 'cost words' } } },
    cost: { notes: 'cost words' },
    plan: { notes: 'plan words' },
  },
  sharedMaterials: { invoice: { id: 'invoice', title: 'cost words' } },
  facts: { f1: { id: 'f1', state: 'settled', name: 'fact words' } },
  materials: { 'film:own': { id: 'own', documentId: 'film', title: 'his' }, 'cost:theirs': { id: 'theirs', documentId: 'cost', title: 'cost words' } },
  links: { 'film:l1': { id: 'l1', documentId: 'film', materialId: 'invoice', quote: 'cost words' }, 'film:l2': { id: 'l2', documentId: 'film', materialId: 'own', quote: 'his' } },
  sections: { 'film:s1': { documentId: 'film', soundCue: 'his', from: { pageId: 'plan', words: 'plan words' } }, 'cost:s1': { documentId: 'cost', soundCue: 'cost words' } },
  comments: { 'film:c1': { id: 'c1', documentId: 'film', body: 'his' }, 'film:c2': { id: 'c2', documentId: 'film', factId: 'f1', body: 'fact words' }, 'fact:c3': { id: 'c3', factId: 'f1', body: 'fact words' } },
  promises: { 'film:p1': { id: 'p1', documentId: 'film', text: 'his' }, 'cost:p1': { id: 'p1', documentId: 'cost', text: 'cost words' } },
})
const seeing = (records: Records, chosen = HIS): Sight =>
  sightOf(chosen, {
    ...collectionsView(records),
    documentIds: () => Object.keys(records.document!),
    materialsHeld: () => [...Object.values(records.materials ?? {}).map((one) => ({ id: String(one.id), page: String(one.documentId) })), ...Object.values(records.sharedMaterials ?? {}).map((one) => ({ id: String(one.id), page: null }))],
  })
const after = (records: Records, op: RecordOp): Records => {
  const was = records[op.collection]?.[op.id]
  const next = nextRecordState(was && { deleted: false, properties: was }, op)
  const { [op.id]: _gone, ...others } = records[op.collection] ?? {}
  return { ...records, [op.collection]: next && !next.deleted ? { ...others, [op.id]: next.properties } : others }
}
const may = (op: RecordOp, records = project()) => mayChangeHere(seeing(records), op, records[op.collection]?.[op.id])
const set = (collection: string, id: string, properties: RecordProperties): RecordOp => ({ op: 'set', collection, id, properties })
const create = (collection: string, id: string, properties: RecordProperties): RecordOp => ({ op: 'create', collection, id, properties })

describe('a source that is gone', () => {
  const sees = (...held: { id: string; page: string | null; gone?: boolean }[]) => {
    const sight = sightOf(HIS, { ...collectionsView(project()), documentIds: () => ['film', 'cost', 'plan'], materialsHeld: () => held })
    return sight.known.has('m') ? 'known' : sight.held.has('m') ? 'held' : 'neither'
  }
  it('is known where it stood on a page they see, and held anywhere else', () => {
    expect(sees({ id: 'm', page: 'film', gone: true })).toBe('known')
    expect(sees({ id: 'm', page: 'film', gone: true }, { id: 'm', page: 'cost' })).toBe('known')
    expect(sees({ id: 'm', page: 'cost', gone: true })).toBe('held')
    expect(sees({ id: 'm', page: null, gone: true })).toBe('held')
    expect(sees({ id: 'm', page: 'film', gone: true }, { id: 'm', page: null })).toBe('held')
    expect(sees({ id: 'm', page: 'film' }, { id: 'm', page: null, gone: true })).toBe('known')
  })
})

describe('what somebody with some pages may change', () => {
  it('is what they would be shown of the record as it would stand', () => {
    expect(may(set('document', 'film', { notes: 'more', status: 'final' }))).toBe('yes')
    expect(may(create('materials', 'film:new', { id: 'new', documentId: 'film', title: 'x' }))).toBe('yes')
    for (const op of [
      set('document', 'film', { fromIdea: 'x' }), // held from them always
      set('document', 'film', { invented: 'x' }),
      set('document', 'film', { goesTo: 'elsewhere' }), // there, and not shown
      set('document', 'film', { notes: { page: 'cost' } }),
      set('document', 'film', { ancestry: { sourceDocumentId: 'film' } }), // would show what it was made from
      set('document', 'film', { ancestry: null }),
      set('materials', 'film:own', { id: 'invoice' }), // would show the quotes of it
      set('materials', 'film:own', { id: 'fresh' }),
      set('comments', 'film:c1', { factId: 'f1' }),
      set('comments', 'film:c1', { documentId: null }),
      create('comments', 'film:c9', { id: 'c9', documentId: 'film', factId: 'f1', body: 'yes' }),
      create('materials', 'film:new', { id: 'cost', documentId: 'film' }),
      create('sections', 'film:s2', { documentId: 'film', soundCue: 'x', from: { pageId: 'plan' } }), // half of it would be hidden from its writer
      create('sections', 'cost:s2', { documentId: 'film', soundCue: 'x' }),
      create('document', 'other', { notes: 'x' }),
      set('project', 'p', { title: 'Mine' }),
    ]) expect(may(op), JSON.stringify(op)).toBe('no')
    // The words a part had on a page that is gone stay held: no page of theirs is said to be it.
    const orphan = project()
    orphan.document!.film = { sectionLinks: orphan.document!.film!.sectionLinks }
    expect(may(set('document', 'film', { ancestry: { sourceDocumentId: 'film' } }), orphan)).toBe('no')
    // Not there, and there and not theirs, are one answer.
    for (const id of ['film:c2', 'fact:c3', 'cost:p1', 'nothing:x']) for (const collection of ['comments', 'promises']) expect(may(set(collection, id, { body: 'x' }))).toBe('nothing')
  })

  /** Every sort of change, by chance but the same each time: whatever is taken opens nothing. */
  it('shows them no more of anything, and leaves the other pages as they were, whatever is taken', () => {
    let seed = 7
    const pick = <T,>(from: readonly T[]): T => from[(seed = (seed * 16807) % 2147483647) % from.length]!
    const ids = ['film', 'cost', 'plan', 'invoice', 'theirs', 'own', 's1', 'f1', 'fresh', null]
    const values = () => pick<() => unknown>([() => pick(ids), () => 'words', () => ({ pageId: pick(ids) }), () => ({ materialId: pick(ids), quote: 'x' }), () => ({ sourceDocumentId: pick(ids) }), () => [pick(ids)]])()
    const keys = ['id', 'documentId', 'documentId', 'materialId', 'factId', 'ancestry', 'sectionLinks', 'goesTo', 'notes', 'soundCue', 'from', 'body', 'title', 'state']
    const collections = ['document', 'materials', 'links', 'sections', 'comments', 'promises', 'versions', 'project', 'sharedMaterials', 'projectDocuments', 'facts']
    let taken = 0
    for (let round = 0; round < 20_000; round += 1) {
      const records = project()
      const collection = pick(collections)
      const there = Object.keys(records[collection] ?? {})
      const id = pick([...there, ...there, `${pick(ids)}:${pick(ids)}`])
      const properties = Object.fromEntries(Array.from({ length: pick([1, 2, 3]) }, () => { const key = pick(keys); return [key, key === 'documentId' ? pick(['film', 'film', 'cost']) : values()] }))
      const op = pick<RecordOp>([set(collection, id, properties), create(collection, id, properties)])
      if (may(op, records) !== 'yes') continue
      taken += 1
      const [before, now] = [seeing(records), seeing(after(records, op))]
      const next = after(records, op)
      expect([...now.pages], JSON.stringify(op)).toEqual([...before.pages])
      for (const [name, of] of Object.entries(records)) for (const [one, stored] of Object.entries(of)) {
        const [was, is] = [seenRecord(before, name, one, stored), seenRecord(now, name, one, next[name]![one])]
        if (name !== collection || one !== id) expect(is, JSON.stringify([op, name, one])).toEqual(was)
        // Of the record itself, nothing that was held is there, nor written over.
        else for (const key of Object.keys(stored)) if (was === null || !Object.hasOwn(was, key)) expect([Object.hasOwn(is ?? {}, key), next[name]![one]![key]], JSON.stringify(op)).toEqual([false, stored[key]])
      }
      for (const page of ['cost', 'plan']) {
        const read = (view: Records) => readDocument(collectionsView(view), page, { title: '', sections: [{ id: 's1', title: '', body: '' }] })
        expect(read(next), JSON.stringify(op)).toEqual(read(records))
      }
    }
    expect(taken).toBeGreaterThan(500)
  })

  it('is told whole again when a material comes or goes, since what names it does too', () => {
    const records = project()
    const without = after(records, { op: 'delete', collection: 'materials', id: 'film:own' })
    expect(seenRecord(seeing(records), 'links', 'film:l2', records.links!['film:l2'])).not.toBeNull()
    expect(seenRecord(seeing(without), 'links', 'film:l2', records.links!['film:l2'])).toBeNull()
    expect([sameSight(seeing(records), seeing(project())), sameSight(seeing(records), seeing(without))]).toEqual([true, false])
  })
})

describe('a record that says two pages', () => {
  it('is known by its id and its page together, in the collections of a page', () => {
    expect(saysTwoPages(create('sections', 'cost:s1', { documentId: 'film' }))).toBe(true)
    expect(saysTwoPages(set('sections', 'film:s1', { documentId: 'cost' }))).toBe(true)
    for (const op of [create('sections', 'film:s1', { documentId: 'film' }), set('sections', 'film:s1', { soundCue: 'x' }), create('comments', 'fact:c1', { factId: 'f1' }), create('projectDocuments', 'peer:1', { documentId: 'film' }), { op: 'delete', collection: 'sections', id: 'film:s1' } as const]) expect(saysTwoPages(op), JSON.stringify(op)).toBe(false)
  })
})
