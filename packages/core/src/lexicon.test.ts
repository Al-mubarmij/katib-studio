import { describe, expect, it } from 'vitest'
import {
  addLexiconEntry,
  isBlankLexiconEntry,
  lexiconHasWord,
  lexiconWords,
  projectLexiconOf,
  PROJECT_LEXICON_KEY,
  removeLexiconEntry,
  updateLexiconEntry,
  withProjectLexicon,
  type LexiconCarrier,
  type LexiconEntry,
} from './lexicon'

const entry = (id: string, word: string, note?: string): LexiconEntry =>
  note === undefined ? { id, word } : { id, word, note }

describe('the words this project spells its own way (ADR 0186)', () => {
  it('reads EMPTY, never null, from a project that has never had one — the whole migration', () => {
    // The record never lived anywhere else, so "no key" is the true answer for every
    // project on disk rather than a state to migrate out of. No caller has a second case.
    expect(projectLexiconOf({})).toEqual([])
    expect(projectLexiconOf({ metadata: {} })).toEqual([])
    expect(projectLexiconOf({ metadata: { projectTypeId: 'project.long-video' } })).toEqual([])
  })

  it('writes NOTHING for a list that was only looked at', () => {
    const project = { metadata: { projectTypeId: 'project.long-video' } }
    expect(withProjectLexicon(project, [])).toBe(project)
    expect(withProjectLexicon({}, [])).toEqual({})
  })

  it('returns the SAME reference when nothing actually changed, so a caller can skip a write', () => {
    const stored = withProjectLexicon({}, [entry('a', 'Khartoum')])
    expect(withProjectLexicon(stored, [entry('a', 'Khartoum')])).toBe(stored)
    expect(withProjectLexicon(stored, [entry('a', 'Khartoum', 'the capital')])).not.toBe(stored)
  })

  it('keeps an emptied list rather than deleting the key — a cleared list must not come back', () => {
    const stored = withProjectLexicon<LexiconCarrier>({}, [entry('a', 'Khartoum')])
    const cleared = withProjectLexicon(stored, [])
    expect(cleared.metadata?.[PROJECT_LEXICON_KEY]).toEqual([])
    expect(projectLexiconOf(cleared)).toEqual([])
  })

  it('leaves every other key on the project alone', () => {
    const project = { metadata: { projectTypeId: 'project.long-video', nameChosen: true } }
    const next = withProjectLexicon(project, [entry('a', 'Khartoum')])
    expect(next.metadata?.projectTypeId).toBe('project.long-video')
    expect(next.metadata?.nameChosen).toBe(true)
  })

  it('drops a stored row that is not the shape, rather than handing a caller a broken one', () => {
    const project = {
      metadata: { [PROJECT_LEXICON_KEY]: [{ id: 'a', word: 'Khartoum' }, { id: 'b' }, 'nonsense', null] },
    }
    expect(projectLexiconOf(project)).toEqual([entry('a', 'Khartoum')])
  })

  it('adds, changes and removes one row at a time', () => {
    let rows: readonly LexiconEntry[] = []
    rows = addLexiconEntry(rows, 'a')
    expect(rows).toEqual([entry('a', '')])
    rows = updateLexiconEntry(rows, 'a', { word: 'Khartoum', note: 'the capital' })
    expect(rows).toEqual([entry('a', 'Khartoum', 'the capital')])
    // An emptied note is ABSENT rather than an empty string, so a row round-trips to the
    // same object it was written as.
    rows = updateLexiconEntry(rows, 'a', { note: '' })
    expect(rows).toEqual([entry('a', 'Khartoum')])
    expect(updateLexiconEntry(rows, 'missing', { word: 'x' })).toBe(rows)
    expect(removeLexiconEntry(rows, 'missing')).toBe(rows)
    expect(removeLexiconEntry(rows, 'a')).toEqual([])
  })

  it('mints a row with a word in it, for the two routes that already know the word', () => {
    expect(addLexiconEntry([], 'a', 'خديجة')).toEqual([entry('a', 'خديجة')])
  })

  it('knows a word is already there whatever case it was typed in — and Arabic has no case', () => {
    const rows = [entry('a', 'Khartoum'), entry('b', 'خديجة')]
    expect(lexiconHasWord(rows, 'khartoum')).toBe(true)
    expect(lexiconHasWord(rows, '  KHARTOUM ')).toBe(true)
    expect(lexiconHasWord(rows, 'خديجة')).toBe(true)
    // A different Arabic word is a different word: `toLowerCase` leaves Arabic exactly as
    // written, which is why this needs no second branch.
    expect(lexiconHasWord(rows, 'خديجه')).toBe(false)
    expect(lexiconHasWord(rows, '   ')).toBe(false)
  })

  it('hands the checks only the words a writer actually wrote', () => {
    // A row opened and never filled in is not a word. Passing "" to a matcher that
    // compares on equality would silence every empty token it ever saw.
    expect(lexiconWords([entry('a', 'Khartoum'), entry('b', '  '), entry('c', ' خديجة ')])).toEqual([
      'Khartoum',
      'خديجة',
    ])
  })

  it('calls a row blank only when there is nothing in it a reader could use', () => {
    expect(isBlankLexiconEntry(entry('a', ''))).toBe(true)
    expect(isBlankLexiconEntry(entry('a', '  ', '  '))).toBe(true)
    expect(isBlankLexiconEntry(entry('a', 'Khartoum'))).toBe(false)
    expect(isBlankLexiconEntry(entry('a', '', 'a note with no word'))).toBe(false)
  })

  /** Its other spellings, "Also written" (ADR 0257 VD-2): one optional field, no migration. */
  it('keeps a name’s other spellings through a store and a read, and a list without them is unchanged', () => {
    const named: LexiconEntry = { ...entry('a', 'Khartoum'), aliases: ['Al-Khartum', 'كرتوم'] }
    const project = withProjectLexicon({}, [named, entry('b', 'Omdurman')])
    expect(projectLexiconOf(project)).toEqual([named, entry('b', 'Omdurman')])
    // The same list again is no write; the same words with one spelling fewer is one.
    expect(withProjectLexicon(project, [{ ...named }, entry('b', 'Omdurman')])).toBe(project)
    expect(withProjectLexicon(project, [{ ...named, aliases: ['Al-Khartum'] }, entry('b', 'Omdurman')])).not.toBe(project)
    expect(withProjectLexicon(project, [entry('a', 'Khartoum'), entry('b', 'Omdurman')])).not.toBe(project)
  })

  it('reads only spellings out of a stored list, and no key where there are none', () => {
    const stored = (aliases: unknown) => projectLexiconOf({ metadata: { [PROJECT_LEXICON_KEY]: [{ id: 'a', word: 'Khartoum', aliases }] } })
    expect(stored([' Al-Khartum ', '', 7, null, 'Al-Khartum'])).toEqual([{ ...entry('a', 'Khartoum'), aliases: ['Al-Khartum'] }])
    expect(stored('Al-Khartum')).toEqual([entry('a', 'Khartoum')])
    expect(stored([])).toEqual([entry('a', 'Khartoum')])
  })

  it('puts a spelling on and takes it off, and knows when nothing changed', () => {
    const rows: readonly LexiconEntry[] = [entry('a', 'Khartoum')]
    const one = updateLexiconEntry(rows, 'a', { aliases: ['Al-Khartum'] })
    expect(one).toEqual([{ ...entry('a', 'Khartoum'), aliases: ['Al-Khartum'] }])
    expect(updateLexiconEntry(one, 'a', { aliases: ['Al-Khartum'] })).toBe(one)
    // The word is not another spelling of itself, and a repeat is one spelling.
    expect(updateLexiconEntry(one, 'a', { aliases: ['Al-Khartum', 'Khartoum', ' Al-Khartum'] })).toBe(one)
    expect(updateLexiconEntry(rows, 'a', { aliases: ['Khartoum'] })).toBe(rows)
    // The last one off leaves no key behind.
    expect(updateLexiconEntry(one, 'a', { aliases: [] })).toEqual(rows)
    // Every other edit carries them.
    expect(updateLexiconEntry(one, 'a', { note: 'the capital' })[0]?.aliases).toEqual(['Al-Khartum'])
    // A word typed letter by letter passes through a spelling, which stays.
    expect(updateLexiconEntry(one, 'a', { word: 'Al-Khartum' })[0]?.aliases).toEqual(['Al-Khartum'])
    expect(projectLexiconOf(withProjectLexicon({}, updateLexiconEntry(one, 'a', { word: 'Al-Khartum' })))[0]?.aliases).toEqual(['Al-Khartum'])
  })

  it('counts another spelling as one of the project’s own words', () => {
    const rows: LexiconEntry[] = [{ ...entry('a', 'الخرطوم'), aliases: ['كرتوم', 'Khartum'] }, entry('b', 'خديجة')]
    expect(lexiconWords(rows)).toEqual(['الخرطوم', 'كرتوم', 'Khartum', 'خديجة'])
    expect(lexiconHasWord(rows, 'كرتوم')).toBe(true)
    expect(lexiconHasWord(rows, 'khartum')).toBe(true)
    expect(lexiconHasWord(rows, 'كرتون')).toBe(false)
    expect(isBlankLexiconEntry({ ...entry('a', ''), aliases: ['كرتوم'] })).toBe(false)
  })
})
