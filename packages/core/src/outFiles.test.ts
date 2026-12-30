import { describe, expect, it } from 'vitest'
import { csvRows } from './csvRead'
import { changesHtml } from './changesPage'
import type { StudioDocument } from './document'
import { heldBy, withHandOver, withNamesOut, KEYS } from './handOver'
import { changesSince } from './outChanges'
import { DEFAULT_PUBLISH_CHROME } from './publishChrome'
import { joinedCsv, joinedText, pagesHtml, pagesIn, sentCsv, stringsCsv, stringsJson, versionWords } from './outFiles'
import { changePage, passageUntil } from './projectPlaces'
import { keysOf, outGroups, stateOf, type OutSource } from './outPages'
import type { Format } from './types'

const EN = { code: 'en', dir: 'ltr' as const }
const AR = { code: 'ar', dir: 'rtl' as const, digits: 'arab' } as never
const PAGE = { id: 'format.landing-page', label: 'Landing page', piece: 'pages', structureTemplate: [{ role: 'hero', label: 'Hero', labels: { ar: 'الواجهة' } }, { role: 'cta', label: 'Call to action' }] } as unknown as Format
const MAIL = { id: 'format.email', label: 'Email', piece: 'emails', sentAs: 'email', structureTemplate: [] } as unknown as Format
const page = (id: string, title: string, parts: [string, string, string, string?][], formatId = PAGE.id, more: Partial<StudioDocument> = {}): StudioDocument =>
  ({ id, title, formatId, sections: parts.map(([part, role, body, note]) => ({ id: part, role, title: role === 'hero' ? 'Opening line' : 'The button', body, ...(note && { handoffNote: note }) })), createdAt: '2026-03-01T00:00:00Z', updatedAt: '2026-03-01T00:00:00Z', ...more }) as StudioDocument
const source = (typed: StudioDocument, format = PAGE): OutSource => ({ typed, shown: typed, format })
const untilIn = ({ ends, now, words }: { ends: string; now: string; words: string }) => `Until ${ends}: ${now}. After: ${words}`
const booking = page('b', 'Booking page', [['h', 'hero', 'Two days left', 'Over the photo'], ['c', 'cta', '=Book now']])
const arabic = page('a', 'صفحة الحجز', [['ha', 'hero', 'بقي يومان'], ['ca', 'cta', 'احجز الآن']])
const pair = { metadata: { otherLanguage: { b: { page: 'a', in: 'en' }, a: { page: 'b', in: 'ar' } } }, documentIds: ['b', 'a'] }
const options = { title: 'Rawa in Riyadh', who: 'Sara', generatedAt: '2026-03-12T21:40:00', folderOf: () => null, keys: () => true }

describe('the files of the one folder', () => {
  const groups = outGroups(pair, [source(booking), source(arabic)], 'en')

  it('puts the two languages of a string in one row and under one name, with nothing a sheet would run', () => {
    const sheet = stringsCsv(groups, EN)
    expect(sheet.startsWith('\uFEFF')).toBe(true)
    const rows = csvRows(sheet)
    expect(rows[0]).toEqual(['Key', 'Page', 'Section', 'English', 'Arabic', 'Notes'])
    expect(rows[1]).toEqual(['booking-page.opening-line', 'Booking page / صفحة الحجز', 'Opening line', 'Two days left', 'بقي يومان', 'Over the photo'])
    expect(rows[2]![3]).toBe('\t=Book now')
    expect(JSON.parse(stringsJson(groups))).toEqual({ 'booking-page.opening-line': { en: 'Two days left', ar: 'بقي يومان' }, 'booking-page.the-button': { en: '=Book now', ar: 'احجز الآن' } })
  })

  it('has one row for a pair that stands at other places of its two pages, at its place in the first', () => {
    const moved = { ...arabic, sections: [arabic.sections[1]!, arabic.sections[0]!] }
    const of = outGroups(pair, [source(booking), source(moved)], 'en')
    expect(csvRows(stringsCsv(of, EN)).slice(1).map((row) => row.slice(0, 5))).toEqual([
      ['booking-page.opening-line', 'Booking page / صفحة الحجز', 'Opening line', 'Two days left', 'بقي يومان'],
      ['booking-page.the-button', 'Booking page / صفحة الحجز', 'The button', '\t=Book now', 'احجز الآن'],
    ])
    expect(pagesHtml(of, { ...options, language: EN }).match(/بقي يومان/g)).toHaveLength(1)
    expect(Object.keys(JSON.parse(stringsJson(of)) as object)).toHaveLength(2)
  })

  it('matches them as Side by side does, where one of a kind has no words yet', () => {
    const faq = (id: string, ...words: string[]) => page(id, id, words.map((body, at) => [`${id}${at}`, 'cta', body]))
    const of = outGroups(pair, [source(faq('b', 'Can I cancel?', 'Is it fresh?', 'Where to?')), source(faq('a', 'هل ألغي؟', '', 'إلى أين؟'))], 'en')
    expect(csvRows(stringsCsv(of, EN)).slice(1).map((row) => row.slice(3, 5))).toEqual([['Can I cancel?', 'هل ألغي؟'], ['Is it fresh?', ''], ['Where to?', 'إلى أين؟']])
  })

  it('leaves out no words where a page is mostly names, or two translations are one language', () => {
    const checkout = { ...page('t', 'Checkout', [['a', 'button', 'تخطَّ هذا الأسبوع'], ['b', 'heading', 'Start again {date}']]), translations: [{ id: '1', language: 'English', code: 'en', sections: { a: 'Skip this week' } }, { id: '2', language: 'Arabic', code: 'ar', register: 'arz', sections: { a: 'فوّت الأسبوع ده' } }, { id: '3', language: 'English', code: 'en', sections: { a: 'Skip a week' } }] } as never as StudioDocument
    const [of] = outGroups(null, [source(checkout)], 'ar')
    expect(Object.values(of!.rows[0]!.cells).map(({ part, words }) => words ?? part.body).sort()).toEqual(['Skip a week', 'Skip this week', 'تخطَّ هذا الأسبوع', 'فوّت الأسبوع ده'].sort())
    expect(csvRows(stringsCsv([of!], EN))[0]!.slice(3, 7).sort()).toEqual(['Arabic', 'Egyptian Arabic', 'English', 'english'])
  })

  it('draws a page with its languages beside each other, its notes, and its names where they went out', () => {
    const html = pagesHtml(groups, { ...options, language: EN })
    expect(html).toContain('for Sara')
    expect(html.match(/<h2 /g)).toHaveLength(1)
    expect(html).toContain('<code dir="ltr">booking-page.opening-line</code>')
    expect(html.indexOf('Two days left')).toBeLessThan(html.indexOf('بقي يومان'))
    expect(html).toContain('Over the photo')
    expect(pagesHtml(groups, { ...options, language: EN, keys: () => false })).not.toContain('booking-page.opening-line')
    const right = pagesHtml(groups, { ...options, language: AR })
    expect(right).toContain('dir="rtl"')
    expect(right).toContain('إلى \u2068Sara\u2069')
  })

  it('says which version a page is, with what the writer wrote of it', () => {
    const versionOf = () => versionWords({ label: 'Second round', number: 2, total: 3, savedAt: '2026-03-12T09:30:00', note: 'Shorter <b>', since: { number: 1, addedSections: 0, removedSections: 1, changedSections: 2, wordsBefore: 410, wordsAfter: 366 }, unsaved: true }, DEFAULT_PUBLISH_CHROME, EN)
    const html = pagesHtml(groups, { ...options, language: EN, versionOf })
    expect(html).toContain('Second round — V2 of 3, saved Thursday 12 March, 09:30.')
    expect(html).toContain('Shorter &lt;b&gt;')
    expect(html).toContain('Since V1 — sections added: 0, removed: 1, changed: 2; words: 410 to 366.')
    expect(html).toContain('This folder also carries writing done after that version was saved.')
    expect(versionWords(undefined, DEFAULT_PUBLISH_CHROME, EN)).toEqual([])
    expect(versionWords({ number: 2, total: 3, savedAt: '2026-03-12T09:30:00', note: '', unsaved: false }, DEFAULT_PUBLISH_CHROME, EN)).toEqual(['V2 of 3, saved Thursday 12 March, 09:30.'])
  })

  it('has a row for each email in the language it is in', () => {
    const mail = page('m', 'Last call', [['s', 'subject', 'Two days, {name}'], ['d', 'dek', 'Then it is over'], ['t', 'body', 'Come on Friday.']], MAIL.id, { day: '2026-03-12', hour: '18:30', goesTo: 'Everybody' } as never)
    const rows = csvRows(sentCsv(null, outGroups(null, [source(mail, MAIL)], 'en'), 'email', { subject: 'subject', second: 'dek' }, EN))
    expect(rows).toHaveLength(2)
    expect(rows[1]!.slice(0, 4)).toEqual(['Last call', '2026-03-12', '18:30', 'Everybody'])
    expect(rows[1]!.slice(6, 9)).toEqual(['Two days, {name}', 'Then it is over', 'Come on Friday.'])
  })

  it('knows which pages are in an item', () => {
    const recipe = { sheets: { emails: { pieces: ['emails'] }, strings: { others: ['format.message'] } } }
    const all = [source(booking), source(page('m', 'M', [], MAIL.id), MAIL), source(page('x', 'X', [], 'format.message'), null as never)]
    expect(pagesIn(recipe, 'emails', all)!.map(({ typed }) => typed.id)).toEqual(['m'])
    expect(pagesIn(recipe, 'strings', all)!.map(({ typed }) => typed.id)).toEqual(['b'])
    expect(pagesIn(recipe, 'pages', all)).toBeNull()
  })

  it('joins what each page has of its own', () => {
    expect(joinedText([{ title: 'One', text: 'a' }, { title: 'Two', text: ' ' }])).toBe('a')
    expect(joinedText([{ title: 'One', text: 'a' }, { title: 'Two', text: 'b' }])).toBe('One\n===\n\na\n\n\nTwo\n===\n\nb\n')
    expect(csvRows(joinedCsv([{ title: 'One', rows: [['Said'], ['a']] }, { title: 'Two', rows: [['Said']] }], EN))).toEqual([['Page', 'Said'], ['One', 'a']])
  })
})

describe('what changed since, on the start page', () => {
  const keep = (project: object, docs: StudioDocument[], id: string, at: string) => {
    const groups = outGroups(project as never, docs.map((one) => source(one)), 'en')
    const keys = keysOf(groups)
    const states = docs.map((one) => stateOf(source(one), 'en', keys))
    return withNamesOut(withHandOver(project as never, { id, at, for: 'Sara', items: ['pages'], language: 'en' }, states), KEYS, keys) as never
  }
  it('says the old words and the new, what is new, gone and only moved, and nothing of what is as it was', () => {
    const project = keep({ metadata: {}, documentIds: [] }, [{ ...booking, sections: [...booking.sections, { id: 'm', role: 'cta', title: 'Parking', body: 'Free parking' }] as never }, page('q', 'Questions', [['q1', 'hero', 'Where is it?']])], 'one', '2026-03-10T10:00:00')
    const now = page('b', 'Booking page', [['m', 'cta', 'Free parking'], ['h', 'hero', 'One day left', 'Over the photo'], ['c', 'cta', '=Book now'], ['n', 'cta', 'Fresh']])
    const keys = keysOf(outGroups(project, [source(now)], 'en'))
    const changes = changesSince(heldBy(project, 'sara'), [stateOf(source(now), 'en', keys)], () => false)!
    const html = changesHtml(changes, { language: EN, since: '2026-03-10T10:00:00', approvedOf: () => null, titleOf: (_page, typed) => typed, linked: true, labelIn: (_page, label) => label, untilIn }).join('\n')
    expect(html).toContain('What changed since Tuesday 10 March')
    expect(html).toContain('<del>Two days</del> left')
    expect(html).toContain('<ins>One day</ins> left')
    expect(html).toContain('<ins>Fresh</ins>')
    expect(html).toMatch(/<small>Moved<\/small><\/th><td[^>]*><p dir="ltr">Free parking/)
    expect(html).not.toContain('=Book now')
    expect(html).toContain('Gone: <bdi>Questions</bdi>')
    // The names hold, whatever the place.
    expect(keys.h).toBe('booking-page.opening-line')
  })
})

describe('words with a last day, and a page that was sent', () => {
  const held = (doc: StudioDocument, words = 'Two weeks left', ends = '2026-03-12') =>
    changePage(doc, passageUntil(doc, 'h', { start: 0, end: 13 }, { now: 'Two days left', words, id: 'u1', at: '2026-03-01T00:00:00Z', ends })).held
  /** With both wordings in the note of the part, as Hand off makes it. */
  const goes = (typed: StudioDocument, format = PAGE): OutSource => ({ typed, format, shown: { ...typed, sections: typed.sections.map((part) => (part.id === 'h' ? { ...part, handoffNote: 'Until Thursday' } : part)) } })
  const since = (was: StudioDocument, now: StudioDocument) => {
    const project = withHandOver({}, { id: '1', at: '2026-03-10T10:00:00', for: 'Sara', items: [], language: 'en' }, [stateOf(goes(was), 'en', {})])
    const changes = changesSince(heldBy(project, 'Sara'), [stateOf(goes(now), 'en', {})], () => true)!
    return { changes, html: changesHtml(changes, { language: EN, since: '2026-03-10T10:00:00', approvedOf: () => null, titleOf: (_page, typed) => typed, linked: false, labelIn: (_page, label) => label, untilIn }).join('\n') }
  }

  it('keeps both wordings and the day, and never what the folder says of them', () => {
    const [part] = stateOf(goes(held(booking)), 'en', {}).parts!
    expect(part).toMatchObject({ note: 'Over the photo', until: [{ ends: '2026-03-12', now: 'Two days left', words: 'Two weeks left' }] })
  })
  it('has them beside the string, in both files of rows, and words alone in the JSON', () => {
    const groups = outGroups(null, [goes(held(booking))], 'en')
    expect(csvRows(stringsCsv(groups, EN))[1]!.at(-1)).toBe('Until Thursday')
    expect(pagesHtml(groups, { ...options, language: EN })).toContain('Until Thursday')
    expect(stringsJson(groups)).not.toContain('Until')
  })
  it('runs the way of the folder, whichever way the words in it run', () => {
    const typed = held(booking)
    const note = 'حتى \u2068الخميس\u2069: «\u2068Two days left\u2069». وبعده: «\u2068Two weeks left\u2069».'
    const shown = { ...typed, sections: typed.sections.map((part) => (part.id === 'h' ? { ...part, handoffNote: note } : part)) }
    expect(pagesHtml(outGroups(null, [{ typed, shown, format: PAGE }], 'ar'), { ...options, language: AR })).toMatch(/<p dir="rtl"[^>]*>حتى/)
  })
  it('gives a part its row whose words are gone until a day', () => {
    const page = held(booking)
    const empty = { ...page, sections: page.sections.map((part) => (part.id === 'h' ? { ...part, body: '' } : part)) }
    const [group] = outGroups(null, [goes(empty)], 'en')
    expect(group!.rows).toHaveLength(2)
    expect(Object.keys(JSON.parse(stringsJson([group!])))).toHaveLength(1)
  })
  it('says a day that was put on, moved or taken off as a change', () => {
    expect(since(booking, held(booking)).html).toContain('<ins>Until 2026-03-12: Two days left. After: Two weeks left</ins>')
    expect(since(held(booking), held(booking)).changes[0]!.kind).toBe('same')
    expect(since(held(booking), held(booking, 'Two weeks left', '2026-03-14')).html).toMatch(/<del>[^<]*12[^<]*<\/del>.*<ins>[^<]*14[^<]*<\/ins>/s)
    expect(since(held(booking), booking).html).toContain('<del>Until 2026-03-12')
  })

  const SENT = { ...MAIL, goesOut: { id: 'sent', label: 'Sent' } } as Format
  const mail = page('m', 'Last call', [['h', 'subject', 'Two days left']], MAIL.id, { day: '2026-03-08' } as never)
  const sent = { ...mail, episodeStage: 'sent' } as StudioDocument
  it('says that a page was sent and when, and that its words are others now', () => {
    const groups = outGroups(null, [{ ...source(sent, SENT), changedSince: true }], 'en')
    const html = pagesHtml(groups, { ...options, language: EN })
    expect(html).toContain('Sent, Sunday 8 March')
    expect(html).toContain('Changed since it was sent')
    expect(pagesHtml(groups, { ...options, language: AR })).toContain('أُرسلت، الأحد ٨ مارس')
    const rows = csvRows(sentCsv(null, groups, 'email', { subject: 'subject', second: 'dek' }, EN))
    expect([rows[0]![1], rows[1]![1]]).toEqual(['Status', 'Sent'])
    expect(csvRows(sentCsv(null, outGroups(null, [source(mail, SENT)], 'en'), 'email', { subject: 'subject', second: 'dek' }, EN))[0]).not.toContain('Status')
  })
  it('says a page sent since as a change, and has no day to put back in it', () => {
    const [was, now] = [stateOf(source(mail, SENT), 'en', {}), stateOf(source(held(sent), SENT), 'en', {})]
    expect(now.parts!.some(({ until }) => until)).toBe(false)
    const changes = changesSince(new Map([['m', { at: 'x', state: was }]]), [now], () => true)!
    expect(changes[0]!.parts.map(({ id, kind }) => [id, kind])).toEqual([['@out', 'new']])
    const html = changesHtml(changes, { language: AR, since: '2026-03-10T10:00:00', approvedOf: () => null, titleOf: (_page, typed) => typed, linked: false, labelIn: (_page, label) => label, untilIn }).join('')
    // The status is of the page, and stands under no language's name.
    expect(html).toContain('<thead><tr><th scope="col">القسم</th><td></td></tr></thead>')
    expect(html).toMatch(/الحالة.*<td><p dir="rtl"><ins>أُرسلت<\/ins><\/p><\/td>/s)
  })
})
