import { describe, expect, it } from 'vitest'
import type { LexiconEntry } from './lexicon'
import { mergeLexiconEntries, sharedSpellings, splitLexiconSpelling } from './lexiconMerge'

/**
 * Two names into one, and one back out (ADR 0257 VD-3): what counts as shared, what a merge
 * keeps and what a split makes. What either sends for a shared project is `sharedProject/read.test.ts`.
 */

const entry = (id: string, word: string, note?: string, aliases?: string[]): LexiconEntry => ({
  id,
  word,
  ...(note === undefined ? {} : { note }),
  ...(aliases === undefined ? {} : { aliases }),
})
const shares = (entries: readonly LexiconEntry[], id: string) =>
  sharedSpellings(entries, id).map(({ entry: other, spelling, isName }) => [other.id, spelling, isName])

describe('which entries share a spelling', () => {
  it('reads a shared word, a shared spelling, and which of the two it is', () => {
    const list = [entry('a', 'Khartoum'), entry('b', ' Khartoum '), entry('c', 'Omdurman', undefined, ['Umm Durman']), entry('d', 'Umm Durman')]
    expect(shares(list, 'a')).toEqual([['b', 'Khartoum', true]])
    expect(shares(list, 'b')).toEqual([['a', 'Khartoum', true]])
    expect(shares(list, 'c')).toEqual([['d', 'Umm Durman', true]])
    // From the other side it is not the other's name, and is not said to be.
    expect(shares(list, 'd')).toEqual([['c', 'Umm Durman', false]])
  })

  it('does not call two alike the same: another case, another alef, a longer word', () => {
    const list = [entry('a', 'Nimbus'), entry('b', 'nimbus'), entry('c', 'أحمد'), entry('d', 'احمد'), entry('e', 'Nimbus Two')]
    for (const { id } of list) expect(shares(list, id)).toEqual([])
  })

  it('finds nothing in a blank word, a blank row or an id that is gone', () => {
    const list = [entry('a', ''), entry('b', '  '), entry('c', 'Khartoum')]
    expect(shares(list, 'a')).toEqual([])
    expect(shares(list, 'b')).toEqual([])
    expect(shares(list, 'gone')).toEqual([])
    // A nameless entry is called by the spelling it has.
    expect(shares([entry('a', 'Khartum'), entry('b', '', undefined, ['Khartum'])], 'a')).toEqual([['b', 'Khartum', true]])
  })
})

describe('a merge', () => {
  it('keeps this entry’s word, id and place, both notes, and every spelling once', () => {
    const list = [
      entry('x', 'Atbara'),
      entry('a', 'Khartoum', 'The capital.', ['Khartum']),
      entry('b', 'Khartum', 'Where the rivers meet.', ['Al-Khartum', 'Khartoum', 'Khurtum']),
      entry('y', 'Omdurman'),
    ]
    expect(mergeLexiconEntries(list, 'a')).toEqual([
      entry('x', 'Atbara'),
      entry('a', 'Khartoum', 'The capital. · Where the rivers meet.', ['Khartum', 'Al-Khartum', 'Khurtum']),
      entry('y', 'Omdurman'),
    ])
  })

  it('keeps the word the documents still write, this entry’s and the other’s', () => {
    const list = [entry('a', 'Khartoum'), entry('b', 'Khartoum')]
    const was = new Map([['a', 'Khartum'], ['b', 'El Khartum']])
    expect(mergeLexiconEntries(list, 'a', ({ id }) => was.get(id) ?? '')).toEqual([entry('a', 'Khartoum', undefined, ['Khartum', 'El Khartum'])])
  })

  it('does not repeat a note, or add an empty one', () => {
    const merged = (mine?: string, theirs?: string) => mergeLexiconEntries([entry('a', 'خديجة', mine), entry('b', 'خديجة', theirs)], 'a')[0]?.note
    expect(merged('المراسلة', 'المراسلة ')).toBe('المراسلة')
    expect(merged('المراسلة', '  ')).toBe('المراسلة')
    expect(merged(undefined, 'المراسلة')).toBe('المراسلة')
    expect(merged()).toBeUndefined()
  })

  it('takes in every entry that shares a spelling, in the list’s order, and not one that does not', () => {
    const list = [entry('b', 'Khartum', 'two'), entry('a', 'Khartoum', 'one', ['Khartum']), entry('c', 'Al-Khartum', 'three', ['Khartoum']), entry('d', 'Al-Khartum')]
    const merged = mergeLexiconEntries(list, 'a')
    expect(merged).toEqual([entry('a', 'Khartoum', 'one · two · three', ['Khartum', 'Al-Khartum']), entry('d', 'Al-Khartum')])
    // What the merge brought in can be another's name: it is read again, not guessed ahead.
    expect(shares(merged, 'a')).toEqual([['d', 'Al-Khartum', true]])
  })

  it('names an entry that had spellings and no word, and is nothing where nothing is shared', () => {
    expect(mergeLexiconEntries([entry('a', '', undefined, ['Khartum']), entry('b', 'Khartum')], 'a')).toEqual([entry('a', 'Khartum')])
    const list = [entry('a', 'Khartoum'), entry('b', 'Omdurman')]
    expect(mergeLexiconEntries(list, 'a')).toBe(list)
    expect(mergeLexiconEntries(list, 'gone')).toBe(list)
  })
})

describe('a split', () => {
  it('makes a name of the spelling, right after the one it came from, with no note', () => {
    const list = [entry('a', 'Khartoum', 'The capital.', ['Khartum', 'كرتوم']), entry('b', 'Omdurman')]
    expect(splitLexiconSpelling(list, 'a', 'كرتوم', 'new')).toEqual([entry('a', 'Khartoum', 'The capital.', ['Khartum']), entry('new', 'كرتوم'), entry('b', 'Omdurman')])
    // The last one out leaves no key behind.
    expect(splitLexiconSpelling([entry('a', 'Khartoum', undefined, ['Khartum'])], 'a', 'Khartum', 'new')).toEqual([entry('a', 'Khartoum'), entry('new', 'Khartum')])
  })

  it('is nothing for a spelling the entry does not have', () => {
    const list = [entry('a', 'Khartoum', undefined, ['Khartum'])]
    expect(splitLexiconSpelling(list, 'a', 'Khartoum', 'new')).toBe(list)
    expect(splitLexiconSpelling(list, 'gone', 'Khartum', 'new')).toBe(list)
  })

  it('takes back what a merge of two plain words did, but for the note', () => {
    const list = [entry('a', 'Khartoum'), entry('b', 'Khartum')]
    const merged = mergeLexiconEntries([entry('a', 'Khartoum', undefined, ['Khartum']), list[1]!], 'a')
    expect(splitLexiconSpelling(merged, 'a', 'Khartum', 'b')).toEqual(list)
  })
})
