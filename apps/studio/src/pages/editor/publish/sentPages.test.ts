/**
 * The links this device has sent (ADR 0235 L-2): one list per document, read back after each
 * write, a value that does not parse read as none, and no key left once a document has none.
 */
import { describe, expect, it } from 'vitest'
import type { KeyValueStore } from '@/shared/persistence/studioStorage'
import { readSentPages, SENT_PAGES_KEY, writeSentPages, type SentPage } from './sentPages'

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
})
