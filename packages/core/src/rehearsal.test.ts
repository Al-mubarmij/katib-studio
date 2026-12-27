import { describe, expect, it } from 'vitest'
import { duplicateDocument, updateSection, type StudioDocument } from './document'
import { parseKtb, serializeKtb } from './ktb'
import {
  beginRehearsal,
  dayOf,
  elapsedMs,
  endSection,
  goToRehearsed,
  pauseRehearsal,
  readChanged,
  readTotal,
  repeatSection,
  resumeRehearsal,
  totalSeconds,
  withRead,
  wordsMark,
} from './rehearsal'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { sectionReadOf } from './sectionRead'
import { makeVersion } from './version'

const NOW = '2026-12-23T08:00:00.000Z'
const ME = { id: 'u1', name: 'Lina' }
const doc = (bodies: Record<string, string> = { one: 'Alpha bravo charlie. Delta echo.', two: 'كان النيل عاليا.', three: 'End here.' }): StudioDocument => ({
  id: 'doc',
  title: 'Script',
  formatId: 'long',
  status: 'draft',
  sections: Object.entries(bodies).map(([id, body]) => ({ id, title: id, body })),
  createdAt: NOW,
  updatedAt: NOW,
})
const reads = (document: StudioDocument) => Object.fromEntries(document.sections.map((s) => [s.id, s.read?.seconds ?? null]))

describe('the clock of a rehearsal', () => {
  it('times each section from Next to Next, and the whole', () => {
    let r = beginRehearsal('one', 1_000)
    expect(elapsedMs(r, 13_400)).toBe(12_400)
    expect(totalSeconds(r, 13_400)).toBe(12)
    r = goToRehearsed(endSection(r, 'a b c', 13_400), 'two', 13_400)
    expect(r.ended.one).toEqual({ seconds: 12, words: 3, mark: wordsMark('a b c') })
    expect(elapsedMs(r, 13_400)).toBe(0)
    expect(totalSeconds(r, 20_400)).toBe(19)
  })

  it('stands still while paused, and goes on from there', () => {
    let r = pauseRehearsal(beginRehearsal('one', 0), 5_000)
    expect(r.since).toBeNull()
    expect(elapsedMs(r, 60_000)).toBe(5_000)
    expect(pauseRehearsal(r, 90_000)).toEqual(r)
    r = resumeRehearsal(r, 60_000)
    expect(elapsedMs(r, 62_000)).toBe(7_000)
    expect(resumeRehearsal(r, 99_000)).toBe(r)
  })

  it('Repeat drops this section’s time and no other, and runs', () => {
    let r = goToRehearsed(endSection(beginRehearsal('one', 0), 'a', 4_000), 'two', 4_000)
    r = goToRehearsed(endSection(r, 'b', 10_000), 'one', 10_000)
    r = repeatSection(pauseRehearsal(r, 11_000), 20_000)
    expect(Object.keys(r.ended)).toEqual(['two'])
    expect(elapsedMs(r, 23_000)).toBe(3_000)
    expect(r.at).toBe('one')
  })

  it('going back gives no time and leaves an earlier one standing until Next', () => {
    let r = goToRehearsed(endSection(beginRehearsal('one', 0), 'a', 4_000), 'two', 4_000)
    r = goToRehearsed(r, 'one', 9_000)
    expect(r.ended).toEqual({ one: { seconds: 4, words: 1, mark: wordsMark('a') } })
    // The total counts the read under way in place of the earlier one.
    expect(totalSeconds(r, 10_000)).toBe(1)
    expect(endSection(r, 'a', 16_000).ended.one!.seconds).toBe(7)
  })

  it('counts every arrival as a new take, which is what a recording follows', () => {
    let r = beginRehearsal('one', 0)
    r = repeatSection(r, 1_000)
    r = goToRehearsed(r, 'two', 2_000)
    expect(r.take).toBe(3)
    expect(pauseRehearsal(r, 3_000).take).toBe(3)
  })

  it('gives no time to a section passed in under a second, and never a negative one', () => {
    expect(endSection(beginRehearsal('one', 0), 'a', 400).ended).toEqual({})
    expect(elapsedMs(beginRehearsal('one', 50_000), 10_000)).toBe(0)
  })
})

describe('a kept read', () => {
  const kept = withRead(doc(), { one: { seconds: 6, words: 5, mark: wordsMark('Alpha bravo charlie. Delta echo.') }, two: { seconds: 3, words: 3, mark: 1 } }, '2026-12-23', ME)

  it('is each section’s own, with its words and the day', () => {
    expect(kept.sections[0]!.read).toEqual({ seconds: 6, words: 5, mark: wordsMark('Alpha bravo charlie. Delta echo.'), on: '2026-12-23', by: ME })
    expect('read' in kept.sections[2]!).toBe(false)
    expect(readTotal(kept)).toEqual({ seconds: 9, wpm: 53, sections: 2, of: 3, on: '2026-12-23', by: ME })
    expect(readTotal(doc())).toBeNull()
  })

  it('is replaced whole by the next, and cleared whole', () => {
    expect(reads(withRead(kept, { three: { seconds: 2, words: 2, mark: 3 } }, '2026-12-24'))).toEqual({ one: null, two: null, three: 2 })
    expect(withRead(kept, {}, '')).toEqual(doc())
    const none = doc()
    expect(withRead(none, {}, '')).toBe(none)
  })

  it('knows when the words have changed, and not when only the spaces have', () => {
    const one = kept.sections[0]!
    expect(readChanged(one, one.read!)).toBe(false)
    expect(readChanged({ body: 'Alpha bravo charlie.\n\nDelta  echo.' }, one.read!)).toBe(false)
    expect(readChanged({ body: 'Alpha bravo charlie. Delta foxtrot.' }, one.read!)).toBe(true)
    expect(wordsMark('كان النيل')).not.toBe(wordsMark('كان الليل'))
    expect(updateSection(kept, 'one', { body: 'New.' }).sections[0]!.read).toEqual(one.read)
  })

  it('goes out in a .ktb and comes back, in the document, a version and a cut', () => {
    const bundle = {
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '1',
      project: { id: 'p', title: 'P', createdAt: NOW, updatedAt: NOW, documentIds: ['doc'], sharedMaterials: [], metadata: {} },
      documents: [{ ...kept, projectId: 'p' }],
      materials: [],
      versions: { doc: [makeVersion(kept, NOW, 'first save')] },
      cuts: { doc: [{ id: 'c1', docId: 'doc', section: kept.sections[0]!, title: 'one', preview: '', cutAt: NOW }] },
    }
    const back = parseKtb(serializeKtb(bundle as never))
    const read = kept.sections[0]!.read
    expect(back.documents[0]!.sections[0]!.read).toEqual(read)
    expect(back.versions!.doc![0]!.snapshot.sections[0]!.read).toEqual(read)
    expect(back.cuts!.doc![0]!.section.read).toEqual(read)
  })

  it('goes with a copy of the document', () => {
    let n = 0
    const copy = duplicateDocument(kept, { id: 'copy', now: NOW, sectionId: () => `s${(n += 1)}` })
    expect(copy.sections.map((s) => s.read?.seconds)).toEqual([6, 3, undefined])
  })

  it('stays on the first part of a split, which has changed, and comes back whole when joined', () => {
    const split = splitSectionAt(kept, 'one', 'Alpha bravo charlie. '.length, { mintId: () => 'new' })
    expect(reads(split)).toEqual({ one: 6, new: null, two: 3, three: null })
    expect(readChanged(split.sections[0]!, split.sections[0]!.read!)).toBe(true)
    const joined = joinSectionWithNext(split, 'one')
    expect(readChanged(joined.sections[0]!, joined.sections[0]!.read!)).toBe(false)
  })

  it('adds up when two read sections are joined, and is still true of the words', () => {
    const two = withRead(doc(), { one: { seconds: 6, words: 5, mark: wordsMark(doc().sections[0]!.body) }, two: { seconds: 3, words: 3, mark: wordsMark(doc().sections[1]!.body) } }, '2026-12-23')
    const joined = joinSectionWithNext(two, 'one', { writtenApart: true })
    expect(joined.sections[0]!.read).toMatchObject({ seconds: 9, words: 8 })
    expect(readChanged(joined.sections[0]!, joined.sections[0]!.read!)).toBe(false)
  })

  it('reads as none where it is damaged', () => {
    expect(sectionReadOf({ read: { seconds: 1, words: 1, on: 'x', mark: 1, by: { id: 'u' } } })).toBeUndefined()
    expect(sectionReadOf({ read: null })).toBeUndefined()
    expect(sectionReadOf({})).toBeUndefined()
  })

  it('names the day on this device’s own calendar', () => {
    expect(dayOf(new Date(2026, 0, 5, 23, 59).getTime())).toBe('2026-01-05')
  })
})
