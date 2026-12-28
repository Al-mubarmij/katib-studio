/**
 * The links this device has sent (ADR 0235 L-2): one list per document, read back after each
 * write, a value that does not parse read as none, and no key left once a document has none.
 */
import { describe, expect, it } from 'vitest'
import type { KeyValueStore } from '@/shared/persistence/studioStorage'
import { allSentPages, readSentPages, replaceSentPage, SENT_PAGES_KEY, writeSentPages, type SentPage } from './sentPages'

function memory(): KeyValueStore & { values: Map<string, string> } {
  const values = new Map<string, string>()
  return {
    values,
    get: (key) => values.get(key) ?? null,
    set: (key, value) => {
      values.set(key, value)
    },
  }
}

const page = (id: string): SentPage => ({
  id,
  url: `https://share.katibstudio.com/p/${id}`,
  ownerKey: `key-${id}`,
  forWhom: 'Sam',
  createdAt: '2026-10-16T09:00:00.000Z',
  expiresAt: '2026-10-30T09:00:00.000Z',
  broughtCommentIds: [],
})

describe('the links this device has sent', () => {
  it('keeps one list per document and reads it back', () => {
    const store = memory()
    expect(writeSentPages(store, 'd1', [page('a'), page('b')])).toBe(true)
    expect(writeSentPages(store, 'd2', [page('c')])).toBe(true)
    expect(readSentPages(store, 'd1').map((row) => row.id)).toEqual(['a', 'b'])
    expect(readSentPages(store, 'd2').map((row) => row.id)).toEqual(['c'])
    expect(readSentPages(store, 'd3')).toEqual([])
  })

  it('says a write was not kept when the value read back differs', () => {
    const store: KeyValueStore = { get: () => null, set: () => {} }
    expect(writeSentPages(store, 'd1', [page('a')])).toBe(false)
  })

  it('reads a value that does not parse, or a row missing a field, as no links', () => {
    const store = memory()
    store.values.set(SENT_PAGES_KEY, '{not json')
    expect(readSentPages(store, 'd1')).toEqual([])
    store.values.set(SENT_PAGES_KEY, JSON.stringify({ d1: [page('a'), { id: 'b' }] }))
    expect(readSentPages(store, 'd1').map((row) => row.id)).toEqual(['a'])
  })

  it('leaves no entry once a document has no link', () => {
    const store = memory()
    writeSentPages(store, 'd1', [page('a')])
    writeSentPages(store, 'd1', [])
    expect(JSON.parse(store.values.get(SENT_PAGES_KEY)!)).toEqual({})
  })

  it('shows a link of several pages at each of them, and keeps it once', () => {
    const store = memory()
    const both: SentPage = { ...page('both'), createdAt: '2026-10-17T09:00:00.000Z', asks: [{ on: '0', documentId: 'd1', covers: [] }, { on: '1', documentId: 'd2', covers: [] }] }
    writeSentPages(store, 'd1', [both, page('a')])
    writeSentPages(store, 'd2', [both, page('b')])
    expect(allSentPages(store).map(({ id }) => id)).toEqual(['both', 'a', 'b'])
    expect(readSentPages(store, 'd2').map(({ id }) => id)).toEqual(['both', 'b'])
    // Changed from the other document, and then deleted from it.
    expect(replaceSentPage(store, { ...both, answerCount: 2 })).toBe(true)
    expect(readSentPages(store, 'd1')[0]?.answerCount).toBe(2)
    writeSentPages(store, 'd2', readSentPages(store, 'd2').filter(({ id }) => id !== 'both'))
    expect(readSentPages(store, 'd1').map(({ id }) => id)).toEqual(['a'])
    // One deleted meanwhile does not come back.
    replaceSentPage(store, both)
    expect(allSentPages(store).map(({ id }) => id)).toEqual(['a', 'b'])
  })

  it('lists a campaign’s posts to approve wherever that campaign asks, and no other does', () => {
    const store = memory()
    const posts: SentPage = { ...page('posts'), asks: [{ on: '1', documentId: 'p1', covers: [] }], posts: { projectId: 'rawa', at: ['1'], shown: [''], writtenAt: '' } }
    writeSentPages(store, 'message', [posts], 'rawa')
    expect(readSentPages(store, 'p7', 'rawa').map(({ id }) => id)).toEqual(['posts'])
    expect(readSentPages(store, 'p7', 'other')).toEqual([])
    expect(readSentPages(store, 'p7')).toEqual([])
    // Changed and deleted from a post that is not on it.
    writeSentPages(store, 'p7', [{ ...posts, answerCount: 3 }, page('own')], 'rawa')
    expect(readSentPages(store, 'message', 'rawa').find(({ id }) => id === 'posts')?.answerCount).toBe(3)
    writeSentPages(store, 'p7', [page('own')], 'rawa')
    expect(allSentPages(store).map(({ id }) => id)).toEqual(['own'])
  })
})
