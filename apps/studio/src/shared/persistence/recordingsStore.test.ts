/**
 * The recordings' store (ADR 0257 VD-9), the browser's and the one in memory, by the same rules:
 * one recording to a document, replaced whole; read without its sound; taken away by document, by
 * project or by section; and the documents that have one told after every write.
 */
import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { beforeEach, describe, expect, it } from 'vitest'
import { createRecordings, type Recording, type SectionSound } from './recordingsStore'

const sound = (byte: number, seconds = 5): SectionSound => ({ seconds, mark: 7, type: 'audio/webm', pieces: [new Uint8Array([byte, byte]).buffer] })
const bytesOf = (pieces: readonly ArrayBuffer[]) => pieces.map((piece) => [...new Uint8Array(piece)])
const recording = (documentId: string, sections: Record<string, SectionSound>, sharedId: string | null = null): Recording<SectionSound> => ({ documentId, sharedId, sections })

describe.each([
  ['in the browser', true],
  ['in memory', false],
])('%s', (_, inIndexedDb) => {
  let listed = ''
  let store: ReturnType<typeof createRecordings>
  beforeEach(() => {
    globalThis.indexedDB = new IDBFactory()
    listed = 'nothing told'
    store = createRecordings(inIndexedDb, (ids) => {
      listed = ids
    })
  })

  it('keeps one to a document, and a new one takes its place whole', async () => {
    await store.keep(recording('a', { s1: sound(1), s2: sound(2, 9) }, 'shared-1'))
    await store.keep(recording('b', { s1: sound(3) }))
    expect(await store.get('a')).toEqual({ documentId: 'a', sharedId: 'shared-1', sections: { s1: { seconds: 5, mark: 7, type: 'audio/webm' }, s2: { seconds: 9, mark: 7, type: 'audio/webm' } } })
    expect(bytesOf(await store.pieces('a', 's2'))).toEqual([[2, 2]])
    expect(listed.split(' ').sort()).toEqual(['a', 'b'])

    await store.keep(recording('a', { s3: sound(4) }))
    expect(Object.keys((await store.get('a'))!.sections)).toEqual(['s3'])
    expect(await store.pieces('a', 's1')).toEqual([])
    expect(bytesOf(await store.pieces('b', 's1'))).toEqual([[3, 3]])
  })

  it('goes by document or by project, and comes back whole when it is kept again', async () => {
    await store.keep(recording('a', { s1: sound(1) }, 'shared-1'))
    await store.keep(recording('b', { s1: sound(2) }))
    const whole = await store.whole('a')
    await store.remove(({ sharedId }) => sharedId === 'shared-1')
    expect(await store.get('a')).toBeNull()
    expect(await store.whole('a')).toBeNull()
    expect(await store.pieces('a', 's1')).toEqual([])
    expect(listed).toBe('b')
    await store.keep(whole!)
    expect(bytesOf(await store.pieces('a', 's1'))).toEqual([[1, 1]])
  })

  it('lets go of a section, and of the recording with its last one', async () => {
    await store.keep(recording('a', { s1: sound(1), s2: sound(2) }))
    await store.drop('a', (id) => id === 's1')
    expect(Object.keys((await store.get('a'))!.sections)).toEqual(['s2'])
    expect(await store.pieces('a', 's1')).toEqual([])
    await store.drop('a', () => false)
    expect(Object.keys((await store.get('a'))!.sections)).toEqual(['s2'])
    await store.drop('a', () => true)
    expect(await store.get('a')).toBeNull()
    expect(listed).toBe('')
    await store.drop('nowhere', () => true)
  })
})

it('a write that fails leaves the last recording as it was', async () => {
  globalThis.indexedDB = new IDBFactory()
  const store = createRecordings(true, () => {})
  await store.keep(recording('a', { s1: sound(1) }))
  // A function cannot be kept by IndexedDB: the write is refused after the old sounds are cleared.
  const broken = { ...sound(2), pieces: [() => {}] as unknown as ArrayBuffer[] }
  await expect(store.keep(recording('a', { s1: broken }))).rejects.toThrow()
  expect(bytesOf(await store.pieces('a', 's1'))).toEqual([[1, 1]])
})
