/** The dubbing script (ADR 0257 VD-14): its events, whose they are, their estimated times, their words. */
import { describe, expect, it } from 'vitest'
import type { MaterialPassageLink, Section, StudioDocument } from './document'
import type { Deliverables } from './documentDeliverables'
import { daptLeaf, dubbingCounts, dubbingCsv, dubbingDapt, dubbingEstimate, dubbingNotes, dubbingScript, type DubbingWords } from './dubbingScript'
import { wordsMark } from './rehearsal'
import type { Translation } from './translations'
import type { Format } from './types'

const NOW = '2026-12-24T09:00:00.000Z'
const WPM = 60
const FORMAT = { id: 'format.long-video', timelineLanes: [] } as unknown as Format
const WORDS: DubbingWords = {
  name: 'Dubbing script', ordinal: '#', section: 'Section', start: 'Start (estimate)', end: 'End (estimate)', speaker: 'Speaker', original: 'Original', notes: 'Notes',
  estimate: { other: 'Estimates at {count}.' }, englishPace: 'English pace.', read: 'Timed.', untimed: 'No timecodes.', span: 'Estimate: {start} to {end}',
  counts: { events: 'events {n}', noSpeaker: 'no speaker {n}', several: 'several {n}', part: 'part {n}', without: 'without {language} {n}', quotes: 'quotes {language} {n}', sections: 'sections {n}' },
  row: { several: 'several: {names}', comma: ', ', part: 'part: {name}', noTranslation: 'none: {language}', attested: 'attested {language}: {words}', wholeSection: 'whole' },
}
const PLAIN = /[\u2066-\u2069]/g
const plain = (text: string) => text.replace(PLAIN, '')

const range = (body: string, quote: string, id = 'a', sectionId = 's') => {
  const start = body.indexOf(quote)
  return { id, sectionId, quote, start, end: start + quote.length, prefix: '', suffix: '', state: 'attached' as const }
}
const shot = (body: string, quote: string, speaker: string) => ({ id: `row-${quote}`, visual: '', footageType: '', source: '', notes: '', createdAt: NOW, anchor: range(body, quote, `anchor-${quote}`), speaker })
const translation = (id: string, code: string | undefined, language: string, text: string, more: Partial<Translation> = {}): Translation => ({ id, language, ...(code ? { code } : {}), sections: { s: text }, ...more }) as Translation
const doc = (body: string, translations: Translation[] = [], shots: object[] = [], more: Partial<StudioDocument> = {}, section: Partial<Section> = {}): StudioDocument => ({
  id: 'd', title: 'The river', formatId: 'format.long-video', status: 'draft', createdAt: NOW, updatedAt: NOW,
  sections: [{ id: 's', title: 'Opening', body, ...section }], materials: [], translations, deliverables: { shots } as unknown as Deliverables, ...more,
})
const quoteLink = (body: string, quote: string, more: Partial<MaterialPassageLink> = {}): MaterialPassageLink =>
  ({ id: `link-${quote}`, exact: true, createdAt: NOW, manuscript: range(body, quote, 'm'), material: { ...range(body, quote, 'x'), materialId: 'mat' }, ...more }) as unknown as MaterialPassageLink
const signed = (code: string, words: string, of: string) => ({ [`translation:${code}`]: words, [`attested:${code}`]: { words, of, by: 'Sara', on: NOW } })
const script = (d: StudioDocument) => dubbingScript(d, FORMAT, { speakingWpm: WPM })
const said = (d: StudioDocument, id = 'en') => script(d).events.map(({ lines }) => lines[id]!.words)

const BODY = 'مرحبا بكم جميعا.\n\nالنهر ارتفع الليلة.'
const ENGLISH = 'Welcome, everyone.\n\nThe river rose tonight.'

describe('an event', () => {
  it('is one paragraph with its translation, numbered through the script', () => {
    const d = { ...doc(BODY, [translation('en', 'en', 'English', ENGLISH)]) }
    d.sections = [...d.sections, { id: 't', title: 'After', body: 'وداعا.' }]
    expect(script(d).events.map((event) => [event.ordinal, event.section.id, event.original, event.lines.en!.words])).toEqual([
      [1, 's', 'مرحبا بكم جميعا.', 'Welcome, everyone.'],
      [2, 's', 'النهر ارتفع الليلة.', 'The river rose tonight.'],
      [3, 't', 'وداعا.', ''],
    ])
  })
  it('is the whole section where a translation has another number of paragraphs, for every language', () => {
    const d = doc(BODY, [translation('en', 'en', 'English', 'Welcome. The river rose.'), translation('fr', 'fr', 'French', 'Bienvenue.\n\nLe fleuve.')])
    const { events } = script(d)
    expect(events).toHaveLength(1)
    expect(events[0]).toMatchObject({ whole: true, original: BODY, lines: { en: { words: 'Welcome. The river rose.' }, fr: { words: 'Bienvenue.\n\nLe fleuve.' } } })
    expect(dubbingCounts(script(d), WORDS)).toContain('sections 1')
  })
  it('stays a paragraph where the last one is not translated yet, and where nothing is', () => {
    expect(said(doc(BODY, [translation('en', 'en', 'English', 'Welcome, everyone.\n\n')]))).toEqual(['Welcome, everyone.', ''])
    expect(said(doc(BODY, [translation('en', 'en', 'English', '')]))).toEqual(['', ''])
    expect(script(doc(BODY)).events).toHaveLength(2)
  })
  it('is not there for a blank paragraph, and is for words only the translation has', () => {
    expect(script(doc('\n\n')).events).toEqual([])
    expect(said(doc('', [translation('en', 'en', 'English', 'Only here.')]))).toEqual(['Only here.'])
  })
  it('holds the paragraphs one quote runs over', () => {
    const body = 'One. He said two\n\nthree four.\n\nFive.'
    const d = doc(body, [translation('ar', 'ar', 'Arabic', 'واحد\n\nاثنان\n\nخمسة')], [], { passageLinks: [quoteLink(body, 'two\n\nthree')] })
    expect(script(d).events.map((event) => [event.original, event.lines.ar!.words])).toEqual([['One. He said two\n\nthree four.', 'واحد\n\nاثنان'], ['Five.', 'خمسة']])
  })
})

describe('who speaks it', () => {
  const two = 'I read it. Nobody asked.\n\nWe waited.'
  it('is the shot rows’ speaker, one to a paragraph, and nobody where no row says', () => {
    const d = doc(two, [], [shot(two, 'I read it. Nobody asked.', 'Mona')])
    expect(script(d).events.map(({ speaker, part }) => [speaker, part])).toEqual([['Mona', false], [null, false]])
    expect(dubbingCounts(script(d), WORDS)).toEqual(['events 2', 'no speaker 1'])
  })
  it('named on some of the words is said to be, with the rest nobody’s', () => {
    const only = script(doc(two, [], [shot(two, 'I read it.', 'Mona')]))
    expect(only.events[0]).toMatchObject({ speaker: 'Mona', part: true })
    expect(dubbingNotes(only.events[0]!, WORDS, []).map(plain)).toEqual(['part: Mona'])
  })
  it('is left empty where two people speak in one paragraph, and the row names both', () => {
    const both = script(doc(two, [], [shot(two, 'I read it.', 'Mona'), shot(two, 'Nobody asked.', 'سالم')]))
    expect(both.events[0]).toMatchObject({ speaker: null, speakers: ['Mona', 'سالم'], part: false })
    expect(dubbingNotes(both.events[0]!, WORDS, []).map(plain)).toEqual(['several: Mona, سالم'])
    expect(dubbingCounts(both, WORDS)).toEqual(['events 2', 'no speaker 1', 'several 1'])
  })
})

describe('its time', () => {
  // At sixty words a minute; a short paragraph is counted a little shorter (`runtime.ts`).
  const four = 'One two three four.\n\nFive six.'
  const at = (d: StudioDocument) => script(d).events.map(({ start, end }) => [Math.round(start), Math.round(end)])
  it('is counted from the words at the writer’s pace', () => {
    expect(at(doc(four))).toEqual([[0, 3], [3, 5]])
    expect(dubbingEstimate(script(doc(four)), WORDS)).toBe('Estimates at 60.')
  })
  it('takes a section’s length from its kept read, and the sections after it start then', () => {
    const read = { seconds: 12, words: 6, mark: wordsMark(four), on: NOW }
    const d = doc(four, [], [], {}, { read } as Partial<Section>)
    d.sections = [...d.sections, { id: 't', title: '', body: 'Seven.' }]
    expect(at(d)).toEqual([[0, 8], [8, 12], [12, 13]])
    expect(dubbingEstimate(script(d), WORDS)).toBe('Estimates at 60. Timed.')
  })
  it('says so where Arabic is counted at an English pace', () => {
    expect(dubbingEstimate(dubbingScript(doc(BODY), FORMAT), WORDS)).toBe('Estimates at 150. English pace.')
  })
  it('goes back to the pace once the words that were read have changed', () => {
    const read = { seconds: 12, words: 6, mark: wordsMark('other words'), on: NOW }
    const d = doc(four, [], [], {}, { read } as Partial<Section>)
    expect(at(d)).toEqual([[0, 3], [3, 5]])
    expect(script(d).read).toBe(false)
  })
})

describe('a quote in it', () => {
  const quote = 'النهر ارتفع'
  const words = 'The river rose'
  const body = `He said: ${quote}, and left.\n\n${quote}\n\nEnd.`
  const at = (text: string, more: object, code = 'en', source = body) => {
    // The first link stands in the first paragraph, the second is the whole of the next.
    const first = quoteLink(source, quote, more)
    const from = source.indexOf(quote, first.manuscript.end)
    const second = { ...first, id: 'second', manuscript: { ...first.manuscript, start: from, end: from + quote.length } }
    return script(doc(source, [translation('en', code, 'English', text)], [], { passageLinks: [first, second] })).events.map(({ lines }) => lines.en!)
  }
  it('has its attested words: in place of the original, and where it is the whole paragraph', () => {
    const [first, second] = at(`He said: ${quote}, and left.\n\nsomething else\n\nEnd.`, signed('en', words, quote))
    expect(first).toEqual({ words: `He said: ${words}, and left.`, unattested: false, attested: [] })
    expect(second).toEqual({ words, unattested: false, attested: [] })
  })
  it('gives the attested words beside a line it cannot place them in', () => {
    expect(at('He told us and left.\n\n\n\nEnd.', signed('en', words, quote))[0]).toBeDefined()
    const [first] = at('He told us and left.\n\nx\n\nEnd.', signed('en', words, quote))
    expect(first).toEqual({ words: 'He told us and left.', unattested: false, attested: [words] })
  })
  it('never has a draft for its words', () => {
    const draft = { 'translation:en': words }
    const [first, second] = at(`He said: ${words}, and left.\n\n${words}\n\nEnd.`, draft)
    expect(first).toEqual({ words: `He said: ${quote}, and left.`, unattested: true, attested: [] })
    expect(second).toEqual({ words: '', unattested: true, attested: [] })
  })
  it('says it has none, whatever the writer wrote for the whole of it', () => {
    const [first, second, third] = at('He said something and left.\n\nMy own version\n\nEnd.', {})
    expect(first).toMatchObject({ words: 'He said something and left.', unattested: true })
    expect(second).toMatchObject({ words: '', unattested: true })
    expect(third).toMatchObject({ words: 'End.', unattested: false })
  })
  it('needs none in the language it is already in', () => {
    const [first, second] = at('قال: النهر ارتفع، ومضى.\n\nالنهر ارتفع\n\nالنهاية.', {}, 'ar')
    expect(first).toEqual({ words: 'قال: النهر ارتفع، ومضى.', unattested: false, attested: [] })
    expect(second).toEqual({ words: 'النهر ارتفع', unattested: false, attested: [] })
  })
  it('is counted once at the top', () => {
    const d = doc(body, [translation('en', 'en', 'English', '')], [], { passageLinks: [quoteLink(body, quote)] })
    expect(dubbingCounts(script(d), WORDS)).toEqual(['events 3', 'no speaker 3', 'without English 3', 'quotes English 1'])
  })
})

describe('the files', () => {
  const body = 'أهلا، قال "نعم".\n\nوداعا & شكرا\nمرة أخرى'
  const d = doc(body, [translation('en', 'en', 'English', 'Hello, he said "yes".\n\n'), translation('x', undefined, 'Klingon', '')], [shot(body, 'أهلا، قال "نعم".', 'منى & سالم')])
  const events = script(d)
  it('the CSV has a column for each language, its heads say the times are estimates, and Arabic opens as Arabic', () => {
    const { content, filename } = dubbingCsv(d, events, { words: WORDS })
    expect(filename).toBe('the-river-dubbing-script.csv')
    expect(content.startsWith('\uFEFF')).toBe(true)
    expect(content.slice(1).split('\r\n')[0]).toBe('"#","Section","Start (estimate)","End (estimate)","Speaker","Original","English","Klingon"')
    expect(content).toContain('"1","Opening","~00:00","~00:02","منى & سالم","أهلا، قال ""نعم"".","Hello, he said ""yes"".",""')
  })
  it('has no Notes column until a row has one', () => {
    const noted = script(doc(body, [], [shot(body, 'أهلا', 'منى')]))
    expect(dubbingCsv(d, noted, { words: WORDS }).content).toContain('"Notes"')
  })
  it('the DAPT file has no time in it, and leaves out what is not written', () => {
    const { content, filename, mime } = dubbingDapt(d, events, events.languages[0]!, { words: WORDS })
    expect([filename, mime]).toEqual(['the-river-dubbing-script-english.ttml', 'application/ttml+xml'])
    expect(content).not.toMatch(/ (begin|end|dur)=/)
    expect(content).toContain('Estimate: ~00:00 to ~00:02')
    expect(content).toContain('<ttm:name type="alias">منى &amp; سالم</ttm:name>')
    expect(content.match(/<p /g)).toHaveLength(3)
    expect(content).toContain('وداعا &amp; شكرا<br/>مرة أخرى')
  })
  it('a translation from before the language picker is told as undetermined, or by the name the pack knows', () => {
    expect(events.languages[1]).toMatchObject({ tag: 'und', name: 'Klingon' })
    expect(dubbingScript(d, FORMAT, undefined, () => 'tlh').languages[1]!.tag).toBe('tlh')
    expect(daptLeaf(events, events.languages[1]!)).toBe('dubbing-script-klingon.ttml')
  })
  it('says which Arabic, and keeps standard Arabic beside it as another language', () => {
    const into = script(doc(BODY, [translation('ar', 'ar', 'Arabic', 'أهلا.\n\nالنيل علي.', { register: 'arz' })]))
    const { content } = dubbingDapt(d, into, into.languages[0]!, { words: WORDS })
    expect(content).toContain('xml:lang="arz"\n    daptm:langSrc="ar"')
    expect(content).toContain('<p xml:lang="ar" daptm:langSrc="ar" tts:direction="rtl">')
    expect(content).toContain('<p xml:lang="arz" daptm:langSrc="ar" tts:direction="rtl">')
  })
  it('leaves out an original that is in the target language already', () => {
    const mixed = script(doc('A line in English.\n\nالنهر ارتفع.', [translation('en', 'en', 'English', 'A line in English.\n\nThe river rose.')]))
    const { content } = dubbingDapt(d, mixed, mixed.languages[0]!, { words: WORDS })
    expect(content.match(/A line in English/g)).toHaveLength(1)
    expect(content).toContain('<p xml:lang="en" daptm:langSrc="en">A line in English.</p>')
  })
  it('drops a character XML cannot write', () => {
    const odd = doc('a\u0007b \uD800 😀')
    odd.translations = [translation('ar', 'ar', 'Arabic', '')]
    const events = script(odd)
    expect(dubbingDapt(odd, events, events.languages[0]!, { words: WORDS }).content).toContain('>ab  😀</p>')
  })
  it('an empty script makes no file', () => {
    const none = doc('')
    expect(dubbingCsv(none, script(none), { words: WORDS }).content).toBe('')
  })
})
