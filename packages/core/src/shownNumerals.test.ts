/** How digits and dates go out (ADR 0257 VD-19). */
import { describe, expect, it } from 'vitest'
import { derivedCaptions } from './captions'
import { countWords } from './runtime'
import type { Section, StudioDocument } from './document'
import { autocueBlocks, manuscriptBlocks } from './export'
import { pageCommentsOntoDocument } from './pageComments'
import { deliveryDate, type PublishLanguage } from './publishChrome'
import { exportDocument } from './textExports'
import { inShownNumerals, NEVER_CHANGED, outgoingOf, withOutgoing, type ScriptNumerals } from './shownNumerals'
import { captureDurableTextRange } from './textRange'

const NOW = '2026-12-24T09:00:00.000Z'
const LRM = '\u200E'
const EVERY: readonly ScriptNumerals[] = ['latn', 'arab', 'arabext', 'context']

const section = (body: string, more: Partial<Section> = {}): Section => ({ id: 's1', title: 'Part', body, ...more })
const docOf = (body: string, more: Partial<StudioDocument> = {}, own: Partial<Section> = {}): StudioDocument => ({
  id: 'd1',
  title: 'Doc',
  formatId: 'format.long-video',
  status: 'draft',
  sections: [section(body, own)],
  createdAt: NOW,
  updatedAt: NOW,
  ...more,
})
const shown = (body: string, numerals: ScriptNumerals, more: Partial<StudioDocument> = {}, own: Partial<Section> = {}) =>
  inShownNumerals(docOf(body, more, own), numerals).sections[0]!.body
const at = (body: string, words: string) => ({ ...captureDurableTextRange(body, body.indexOf(words), body.indexOf(words) + words.length, `a-${words}`)!, sectionId: 's1' })

describe('the choice', () => {
  it('is the project’s, and the default keeps no key', () => {
    const project = { metadata: { projectTypeId: 'x' } as Record<string, unknown> }
    const chosen = withOutgoing(withOutgoing(project, 'numerals', 'context'), 'calendar', 'both')
    expect(outgoingOf(chosen)).toEqual({ numerals: 'context', calendar: 'both' })
    expect(chosen.metadata).toEqual({ projectTypeId: 'x', numerals: 'context', calendar: 'both' })
    expect(withOutgoing(withOutgoing(chosen, 'numerals', ''), 'calendar', '').metadata).toEqual(project.metadata)
    expect(withOutgoing(project, 'numerals', '')).toBe(project)
    expect(withOutgoing(chosen, 'calendar', 'both')).toBe(chosen)
  })
  it('reads anything it does not know as the default', () => {
    expect(outgoingOf({ metadata: { numerals: 'roman', calendar: 7 } })).toEqual({})
    expect(outgoingOf(undefined)).toEqual({})
  })
})

describe('as typed', () => {
  it('is the same document', () => {
    const doc = docOf('عام 2020، in 2021')
    expect(inShownNumerals(doc, undefined)).toBe(doc)
  })
})

describe('by the words around', () => {
  it('gives a number the digits of the letter before it', () => {
    expect(shown('في 3 أيام\n\nIn 3 days', 'context')).toBe('في ٣ أيام\n\nIn 3 days')
    expect(shown('هاتف iPhone 15 بسعر 900', 'context')).toBe('هاتف iPhone 15 بسعر ٩٠٠')
    expect(shown('She read الثلاثية 3 times in 2020', 'context')).toBe('She read الثلاثية ٣ times in 2020')
  })
  it('gives a number with no letter before it the way its paragraph is read', () => {
    expect(shown('3 أيام', 'context')).toBe('٣ أيام')
    expect(shown('3 days', 'context')).toBe('3 days')
    expect(shown('3 أيام', 'context', {}, { paragraphDirections: [{ start: 0, end: 6, dir: 'ltr' }] })).toBe('3 أيام')
  })
  it('gives a number alone the way of the paragraph before it, or of the script', () => {
    expect(shown('قبل ذلك\n\n1956\n\nIn Cairo\n\n1957', 'context')).toBe('قبل ذلك\n\n١٩٥٦\n\nIn Cairo\n\n1957')
    expect(shown('1956\n\nفي القاهرة', 'context')).toBe('١٩٥٦\n\nفي القاهرة')
    expect(shown('1956', 'context')).toBe('1956')
  })
  it('turns a number typed the other way too, with its own point and comma', () => {
    expect(shown('In ٢٠٢٠ it was ٣٫٥٪ of ١٬٠٠٠', 'context')).toBe('In 2020 it was 3.5% of 1,000')
  })
  it('never needs a mark: the order is the one typed', () => {
    expect(shown('الثلاثية 1956-1957, and in 2020-2021', 'context')).toBe('الثلاثية ١٩٥٦-١٩٥٧, and in 2020-2021')
  })
})

describe('one family for all', () => {
  it('changes a number whole, with the marks inside it', () => {
    expect(shown('سعره 1,250.50 يوم 24/12/2026 الساعة 10:30', 'arab')).toBe('سعره ١,٢٥٠.٥٠ يوم ٢٤/١٢/٢٠٢٦ الساعة ١٠:٣٠')
    expect(shown('كان ٣ و3 و۳', 'latn')).toBe('كان 3 و3 و3')
    expect(shown('كان ٣ و3', 'arabext')).toBe('كان ۳ و۳')
  })
  it('holds the order of numbers in a line read left to right', () => {
    expect(shown('From 2020-2024, then 5%.', 'arab')).toBe(`From ٢٠٢٠${LRM}-٢٠٢٤${LRM}, then ٥%.`.replace(`٢٠٢٤${LRM}`, '٢٠٢٤'))
    expect(shown('Parts 3, 4 and 5', 'arab')).toBe(`Parts ٣${LRM}, ٤ and ٥`)
    expect(shown('In 1956 الثلاثية', 'arab')).toBe(`In ١٩٥٦${LRM} الثلاثية`)
    expect(shown('At 5/6 or 10:30', 'arab')).toBe('At ٥/٦ or ١٠:٣٠')
    expect(shown('من 2020-2024', 'arab')).toBe('من ٢٠٢٠-٢٠٢٤')
  })
})

describe('what never changes', () => {
  const role: Record<string, string> = {
    'a link': 'https://example.com/2020/a?b=3',
    'an e-mail address': 'sara.2020@example.com',
    'a hashtag or a handle': '#رؤية2030',
    'a file name': 'تقرير-2024.pdf',
    'an id or a code': 'COVID-19',
  }
  for (const { what, pattern } of NEVER_CHANGED) {
    if (!pattern) continue
    it(`${what}, under every choice`, () => {
      const typed = role[what]!
      for (const numerals of EVERY) {
        expect(shown(`انظر ${typed} الآن`, numerals)).toBe(`انظر ${typed} الآن`)
        expect(shown(`See ${typed} now`, numerals)).toBe(`See ${typed} now`)
      }
    })
  }
  it('nor what looks like one of those only in part', () => {
    for (const kept of ['MP3', '4K', '1080p', 'v2.1', '4.5K', 'clip_07', 'IMG_2034', 'F-16', 'GPT-4', 'curiomaps.com/24', '@user_99', 'www.example.com/7'])
      expect(shown(`في ${kept} شيء`, 'arab')).toBe(`في ${kept} شيء`)
    for (const [typed, out] of [['و20', 'و٢٠'], ['#3', '#٣'], ['50%', '٥٠%'], ['5-10', '٥-١٠'], ['ال3', 'ال٣'], ['pre-2020', `pre-٢٠٢٠`]] as const) expect(shown(`في ${typed} شيء`, 'arab')).toBe(`في ${out} شيء`)
  })
  it('words marked to be kept as they are: a phone number, a code', () => {
    const body = 'اتصل على 920 000 123 قبل 5 أيام'
    const deliverables = { doNotTranslate: [{ id: 'k', anchor: at(body, '920 000 123'), createdAt: NOW }] }
    for (const numerals of EVERY) expect(shown(body, numerals, { deliverables })).toContain('920 000 123')
    expect(shown(body, 'arab', { deliverables })).toBe('اتصل على 920 000 123 قبل ٥ أيام')
  })
  it('a held beat’s seconds, and a count of the words', () => {
    const doc = docOf('في 3 أيام و5 ليالٍ', { heldBeats: [{ id: 'b', sectionId: 's1', durationSeconds: 3, createdAt: NOW } as never] })
    for (const numerals of EVERY) {
      const out = inShownNumerals(doc, numerals)
      expect(autocueBlocks(out)[0]!.cues).toEqual(autocueBlocks(doc)[0]!.cues)
      expect(countWords(out.sections[0]!.body)).toBe(countWords(doc.sections[0]!.body))
    }
  })
})

describe('the document', () => {
  const body = 'في 2020 كان **3** أيام\n\nIn 2020-2024 there were 3'
  const quote = at(body, '2020-2024 there')
  const doc = docOf(
    body,
    {
      title: 'رؤية 2030',
      breathMarks: [{ id: 'b', sectionId: 's1', position: body.length - 1, createdAt: NOW } as never],
      passageLinks: [{ id: 'l', material: { ...quote, materialId: 'm' }, manuscript: quote, createdAt: NOW, exact: true } as never],
      deliverables: { screenNotes: [{ id: 'n', kind: 'lower-third', anchor: at(body, 'كان'), primary: 'د. أحمد، 45 عامًا', secondary: 'Room 12', createdAt: NOW }] },
    },
    { marks: [{ start: 3, end: 7, kind: 'bold' }] },
  )
  it('is not touched', () => {
    const before = JSON.stringify(doc)
    for (const numerals of EVERY) inShownNumerals(doc, numerals)
    expect(JSON.stringify(doc)).toBe(before)
  })
  it('takes its records with it, and they stand on the same words', () => {
    const out = inShownNumerals(doc, 'arab')
    const { body: now, marks } = out.sections[0]!
    expect(out.title).toBe('رؤية ٢٠٣٠')
    expect(now).toBe(`في ٢٠٢٠ كان **٣** أيام\n\nIn ٢٠٢٠${LRM}-٢٠٢٤ there were ٣`)
    expect(marks).toEqual([{ start: 3, end: 7, kind: 'bold' }])
    const link = out.passageLinks![0]!
    expect(link.manuscript.state).toBe('attached')
    expect(now.slice(link.manuscript.start, link.manuscript.end)).toBe(`٢٠٢٠${LRM}-٢٠٢٤ there`)
    expect(link.material.quote).toBe('2020-2024 there')
    expect(out.breathMarks![0]!.position).toBe(now.length - 1)
    expect(out.deliverables!.screenNotes![0]).toMatchObject({ primary: 'د. أحمد، ٤٥ عامًا', secondary: 'Room ١٢' })
  })
  it('reaches the prompter, the captions, the manuscript and the files', () => {
    const out = inShownNumerals(doc, 'context')
    expect(autocueBlocks(out)[0]!.lines.map(({ text }) => text).join('|')).toBe('في ٢٠٢٠ كان **٣** أيام In 2020-2024 there were 3')
    expect(derivedCaptions(out, { charactersPerLine: 42, linesPerCaption: 2 }).flatMap(({ lines }) => lines).join('|')).toContain('٢٠٢٠')
    expect(JSON.stringify(manuscriptBlocks(out))).toContain('٢٠٢٠')
    expect(exportDocument(out, 'export.plaintext').content).toContain('في ٢٠٢٠')
  })
})

describe('a comment left on a page sent out with its numbers shown another way', () => {
  it('comes back to the words it was left on', () => {
    const typed = docOf('In 2020-2024 there were 3 of them')
    const page = inShownNumerals(typed, 'arab').sections[0]!.body
    const words = `٢٠٢٠${LRM}-٢٠٢٤ there`
    const anchor = captureDurableTextRange(page, page.indexOf(words), page.indexOf(words) + words.length, 'x')!
    const back = pageCommentsOntoDocument(typed, { id: 'p', forWhom: 'Editor' }, [
      { ...anchor, id: 'c1', sectionId: 's1', body: 'Which years?', authorName: 'Sara', createdAt: NOW } as never,
    ])
    expect(back.document.comments![0]!.anchor).toMatchObject({ state: 'attached', quote: '2020-2024 there' })
  })
})

describe('a date the studio writes', () => {
  const en: PublishLanguage = { code: 'en', dir: 'ltr' }
  const ar: PublishLanguage = { code: 'ar', dir: 'rtl' }
  const day = '2026-12-24T12:00'
  it('is Gregorian unless the writer chose', () => {
    expect(deliveryDate(day, en)).toBe('24 December 2026')
    expect(deliveryDate(day, ar)).toBe('٢٤ ديسمبر ٢٠٢٦')
  })
  it('is Hijri, by Umm al-Qura', () => {
    expect(deliveryDate(day, { ...en, calendar: 'hijri' })).toBe('15 Rajab 1448 AH')
    expect(deliveryDate(day, { ...ar, calendar: 'hijri' })).toBe('١٥ رجب ١٤٤٨ هـ')
  })
  it('or both', () => {
    expect(deliveryDate(day, { ...en, calendar: 'both' })).toBe('24 December 2026 (15 Rajab 1448 AH)')
    expect(deliveryDate(day, { ...ar, calendar: 'both' })).toBe('١٥ رجب ١٤٤٨ هـ الموافق ٢٤ ديسمبر ٢٠٢٦')
  })
})
