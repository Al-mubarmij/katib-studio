/** Each line of Catch up in words somebody new to the project understands (C9-7, ADR 0259 point 7). */
import { describe, expect, it } from 'vitest'
import type { RangeComment, StudioDocument } from '@katib/core'
import type { Waiting } from '@katib/core/catchUp'
import type { Until } from '@katib/core/lastDay'
import { dayWordsIn } from '@katib/core/posts'
import { dueLines, type HeldUntil } from './caught'
import { changedLine, dueOf, dueWords, heldLine, heldUp, lineOf, momentWords, movedWords, suggestsWords, type Told } from './catchUpWords'

const AT = '2027-03-01T09:00:00.000Z'
const page = (id: string, title: string, sections: readonly string[] = ['One', 'Two']) =>
  ({ id, title, formatId: 'format.article', sections: sections.map((name, at) => ({ id: `${id}-${at + 1}`, title: name, body: '' })) }) as unknown as StudioDocument
const pages = new Map([page('page', 'Page, English'), page('strings', 'Strings'), page('ad', ' ', ['Headline'])].map((one) => [one.id, one]))
const told = (language: 'en' | 'ar' = 'en', today = '2027-03-01'): Told => ({ pages, today, days: dayWordsIn(language, null) })
const comment = (over: Partial<RangeComment> = {}): RangeComment =>
  ({ id: 'c1', state: 'open', body: 'Is it 89 with tax?', createdAt: AT, author: { id: 'reem', name: 'Reem' }, for: { id: 'lina', name: 'Lina' }, by: '2027-03-02', anchor: { sectionId: 'page-2' }, ...over }) as unknown as RangeComment
const question = (over: Partial<RangeComment> = {}, said: unknown = null): Waiting => ({ kind: 'question', key: 'k', pageId: 'page', at: AT, comment: comment(over), said }) as unknown as Waiting
/** Without the marks that keep a name's own direction. */
const plain = (text: string) => text.replace(/[\u2066-\u2069]/g, '')
const facts = (waiting: Waiting, mine = false) => lineOf(waiting, told(), mine).facts.map(plain)

describe('the words of a line', () => {
  it('says when an answer is wanted, by the project’s day and in its words', () => {
    const due = (by: string, language: 'en' | 'ar' = 'en') => plain(dueWords(by, told(language)).text)
    expect(due('2027-03-01')).toBe('by today')
    expect(due('2027-03-02')).toBe('by tomorrow')
    expect(due('2027-03-04')).toBe('by Thursday')
    expect(due('2027-03-04', 'ar')).toBe('by الخميس')
    expect(due('2027-03-20')).toBe(`by ${dayWordsIn('en', null).short('2027-03-20')}`)
    expect(due('2027-02-28')).toBe('1 day late')
    expect(due('2027-02-26')).toBe('3 days late')
    expect(dueWords('2027-02-26', told()).late).toBe(true)
    expect(dueWords('2027-03-01', told()).late).toBe(false)
  })

  it('a question that was answered or resolved is late no more', () => {
    const due = (over: Partial<RangeComment> = {}) => { const at = dueOf(pages.get('page')!, comment({ by: '2027-02-26', ...over }), told()); return at && [plain(at.text), at.late] }
    expect(due()).toEqual(['3 days late', true])
    expect(due({ replies: [{ id: 'r', body: 'Yes', createdAt: '2027-03-01T10:00:00.000Z', author: { id: 'lina', name: 'Lina' } }] as never })).toEqual(['by Feb 26', false])
    // What whoever asked adds is no answer.
    expect(due({ replies: [{ id: 'r', body: 'Well?', createdAt: '2027-03-01T10:00:00.000Z', author: { id: 'reem', name: 'Reem' } }] as never })).toEqual(['3 days late', true])
    expect(due({ state: 'resolved' })).toEqual(['by Feb 26', false])
    expect(due({ by: undefined })).toBeNull()
  })

  it('says when something happened by this device’s clock', () => {
    const now = new Date(2027, 2, 5, 9, 0)
    const at = (...parts: [number, number, number, number, number]) => momentWords(new Date(...parts).getTime(), now)
    expect(at(2027, 2, 5, 8, 20)).toEqual({ at: '8:20 AM', short: '8:20 AM' })
    expect(at(2027, 2, 4, 23, 59)).toEqual({ at: 'yesterday, 11:59 PM', short: 'yesterday' })
    expect(at(2027, 2, 1, 10, 20)).toEqual({ at: 'Monday, 10:20 AM', short: 'Monday' })
    expect(at(2027, 1, 20, 10, 20).short).toMatch(/Feb/)
    // A server a moment ahead of the device.
    expect(at(2027, 2, 5, 9, 1).short).toBe('9:01 AM')
  })

  it('a question: whom it waits for, where it is and what it holds up', () => {
    expect(facts(question({ holds: ['strings', 'gone'] }))).toEqual(['Lina', 'Page, English', 'Two', 'holds up Strings'])
    expect(facts(question(), true)).toEqual(['Reem asks', 'Page, English', 'Two'])
    // A page of one part has nothing to tell apart.
    expect(facts({ ...question({ for: undefined, anchor: { sectionId: 'ad-1' } as RangeComment['anchor'] }), pageId: 'ad' })).toEqual(['Untitled'])
    // A note to oneself, with a day.
    expect(facts(question({ for: undefined }))).toEqual(['Page, English', 'Two'])
    expect(lineOf(question({ by: undefined }), told(), true)).toMatchObject({ title: 'Is it 89 with tax?', typed: true, at: '', late: false })
    expect(plain(heldUp({ holds: ['page', 'strings', 'ad'] }, pages)!)).toBe('holds up Page, English, Strings and Untitled')
    expect(heldUp({ holds: ['gone'] }, pages)).toBeNull()
  })

  it('a sentence of the studio’s that begins with an Arabic name keeps the studio’s direction', () => {
    const [asks, place] = lineOf(question({ author: { id: 'reem', name: 'ريم' } }), told(), true).facts
    expect(asks).toBe('\u2066\u2068ريم\u2069 asks\u2069')
    expect(place).toBe('Page, English')
  })

  it('an answer, a yes and a request come back with who said them', () => {
    const said = (over: object) => facts(question({}, { id: 'r', name: 'Lina', at: AT, text: 'Yes, with tax.', ...over }), true)[0]
    expect(said({})).toBe('Lina answered “Yes, with tax.”')
    expect(said({ verdict: 'approved' })).toBe('Lina approved it')
    expect(said({ verdict: 'change' })).toBe('Lina asked for a change')
    expect(said({ name: '' })).toBe('A deleted account answered “Yes, with tax.”')
  })

  it('a suggestion by its words, since its page may not be open', () => {
    const words = (added: string, removed: string) => plain(suggestsWords({ name: 'Lina', added, removed }))
    expect(words('delivery included', 'with delivery')).toBe('Lina suggests “delivery included” for “with delivery”')
    expect(words('today', '')).toBe('Lina suggests adding “today”')
    expect(words('', 'today')).toBe('Lina suggests taking out “today”')
  })

  it('a day that moved: from when to when and by whom, in the project’s days', () => {
    const moved = (from: [string | null, string | null], to: [string | null, string | null], by = ['Noura'], language: 'en' | 'ar' = 'en') =>
      movedWords({ pageId: 'page', at: 0, from: { day: from[0], hour: from[1] }, to: { day: to[0], hour: to[1] }, by }, dayWordsIn(language, null))
    expect(plain(moved(['2027-03-01', '13:00'], ['2027-03-04', '13:00']))).toBe('Moved from Mon Mar 1 to Thu Mar 4 by Noura')
    expect(plain(moved(['2027-03-01', '13:00'], ['2027-03-04', '18:00'], ['Lina', 'Noura']))).toBe('Moved from Mon Mar 1, 13:00 to Thu Mar 4, 18:00 by Lina and Noura')
    expect(plain(moved(['2027-03-04', '13:00'], ['2027-03-04', '18:00']))).toBe('Moved from 13:00 to 18:00 on Thu Mar 4 by Noura')
    expect(plain(moved(['2027-03-04', null], ['2027-03-04', '18:00']))).toBe('Moved from no hour to 18:00 on Thu Mar 4 by Noura')
    expect(plain(moved(['2027-03-04', '18:00'], [null, '18:00'], ['']))).toBe('Moved from Thu Mar 4 to no day by A deleted account')
    // One sentence of the studio’s, with each Arabic day and name a piece of its own in it.
    expect(moved(['2027-03-01', null], ['2027-03-04', null], ['نورة'], 'ar')).toBe('\u2066Moved from \u2068الاثنين 1 مارس\u2069 to \u2068الخميس 4 مارس\u2069 by \u2068نورة\u2069\u2069')
  })

  it('a page others changed: one line, with everybody and what they did', () => {
    const line = changedLine(
      { pageId: 'page', at: Date.parse(AT), wrote: ['Lina', 'Sami'], comments: [{ name: 'Hala', count: 2 }], answers: [{ name: 'Tareq', said: 'approved' }, { name: 'Lina', said: 'change' }] } as never,
      told(),
    )
    expect(line.title).toBe('Page, English')
    expect(line.facts.map(plain)).toEqual(['Changed by Lina and Sami', 'Approved by Tareq', 'Change asked for by Lina', '2 comments by Hala'])
  })
})

describe('words with a last day', () => {
  const held = (pageId: string, over: Partial<Until> = {}): HeldUntil => ({ page: pages.get(pageId)!, until: { id: `${pageId}-${over.id ?? 1}`, words: 'Wednesday', stands: 'Thursday', ends: '2027-03-21', path: ['title'], changed: false, gone: false, ...over } as unknown as Until })

  it('counts the places that go back together, and says what goes back and where', () => {
    const line = heldLine([held('page'), held('strings'), held('strings', { id: '2' })], true, told())
    expect(line).toMatchObject({ key: 'until 2027-03-21', title: '3 places to put back' })
    expect(line.facts.map(plain)).toEqual(['“Wednesday” for “Thursday”', 'Page, English', 'Strings'])
    expect(plain(line.at)).toBe('until Sunday, March 21')
    expect(heldLine([held('page')], false, told()).title).toBe('1 place')
  })
  it('gives a place that was written again a line of its own, with both wordings', () => {
    const again = held('ad', { stands: 'Thursday or Friday', changed: true })
    const lines = dueLines([held('page'), again, held('strings')])
    expect(lines.map((one) => one.length)).toEqual([2, 1])
    const line = heldLine(lines[1]!, true, told())
    expect(plain(line.title)).toBe('“Thursday or Friday”, written since')
    expect(line.facts.map(plain)).toEqual(['“Wednesday” before', 'Untitled'])
  })
})
