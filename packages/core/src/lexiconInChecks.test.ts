import { describe, expect, it } from 'vitest'
import { lexiconWithOwnWords, stemLexicon } from './arabicSpelling'
import { runChecks } from './checks'
import type { StudioDocument } from './document'

/**
 * ADR 0185 — what the writer's own words silence, and what they deliberately do not.
 *
 * The line these tests hold is the one every checker in the trade draws: a word list
 * answers a SPELLING question and nothing else. Word's own documentation says a custom
 * dictionary "plays no role in grammar/style checking", and no product surveyed extends
 * one further (research/writers-own-words-dictionaries-and-glossaries.md §1). So a name
 * the writer has declared still shows up as an echo — whether the repetition was meant is
 * the writer's decision, not a lookup — and the Arabic spelling check goes quiet.
 */

const SID = 'sec-1'

function mkDoc(body: string, title = 'Opening'): StudioDocument {
  return {
    id: 'doc',
    title: 'Piece',
    formatId: 'fmt',
    status: 'draft',
    sections: [{ id: SID, title, body }],
    createdAt: '2026-08-12T00:00:00.000Z',
    updatedAt: '2026-08-12T00:00:00.000Z',
  }
}

/** A stand-in for the shipped list. Every entry is a real Arabic stem. */
const STEMS = stemLexicon(['مدرسة', 'قرية', 'كتاب', 'التي', 'في', 'على', 'قول'])

const arabicFindings = (doc: StudioDocument, ownWords?: readonly string[]) =>
  runChecks(doc, { arabicStems: STEMS, ...(ownWords ? { ownWords } : {}) }).filter(
    (finding) => finding.unknownWord !== undefined,
  )

describe('the Arabic spelling check goes quiet on a word the writer has declared', () => {
  it('speaks about an unknown Arabic word until the writer says it is theirs', () => {
    const doc = mkDoc('زرنا قريه في الجنوب')
    const before = arabicFindings(doc)
    expect(before.map((finding) => finding.unknownWord)).toEqual(['قريه'])
    // The finding names the word, which is what the row's own control is handed.
    expect(before[0]?.fix?.replacement).toBe('قرية')

    expect(arabicFindings(doc, ['قريه'])).toEqual([])
  })

  it('matches the writer’s word through the marks Arabic writes inside it', () => {
    // The tokens this check reads have had their diacritics and their tatweel taken off
    // already, so a word stored with a fatha or a kashida has to fold the same way before
    // it can match one. `arabicTokenKey` is the one folding, applied on both sides.
    const doc = mkDoc('زرنا قريه في الجنوب')
    expect(arabicFindings(doc, ['قَرِيه'])).toEqual([])
    expect(arabicFindings(doc, ['قـريه'])).toEqual([])
  })

  it('offers the writer’s OWN spelling back, not only the dictionary’s', () => {
    // خديجة is in no stem list here. Once the writer has declared it, typing خديجه gets
    // their own word offered — the suggestion is the project's decision, not a lookup.
    const doc = mkDoc('قالت خديجه إن الأمر انتهى')
    expect(arabicFindings(doc)).toEqual([])
    const withOwn = arabicFindings(doc, ['خديجة'])
    expect(withOwn.map((finding) => finding.fix?.replacement)).toEqual(['خديجة'])
  })

  it('goes SILENT rather than choosing when an own word and a list word both fold onto it', () => {
    // Two candidates make the fold ambiguous, which is the refusal ADR 0173 already
    // applies to two dictionary words — reached here without a special case.
    const doc = mkDoc('مررنا على مدرسه قديمة')
    expect(arabicFindings(doc).map((finding) => finding.fix?.replacement)).toEqual(['مدرسة'])
    expect(arabicFindings(doc, ['مدرسه'])).toEqual([])
  })

  it('leaves a hamza seat alone, because the check itself refuses that question', () => {
    // The one Arabic-particular gap the research names and no product answers: a flat
    // word list cannot say which seat is right, and this check never speaks about seats,
    // so a word added with one seat quiets that word and no other spelling of it.
    const lexicon = lexiconWithOwnWords(STEMS, ['مؤسسة'])
    expect(lexicon.has('مؤسسة')).toBe(true)
    expect(lexicon.has('مءسسة')).toBe(false)
    expect(lexicon.has('مدرسة')).toBe(true)
  })

  it('leaves the six Arabic hygiene classes alone — they are not words a list could know', () => {
    // A tatweel inside a word is a character fact, so its finding carries no
    // `unknownWord` and the panel offers no "this word is mine" beside it.
    const doc = mkDoc('كتـــاب')
    const hygiene = runChecks(doc, { arabicStems: STEMS }).filter((f) => f.check === 'arabic')
    expect(hygiene.length).toBeGreaterThan(0)
    expect(hygiene.every((finding) => finding.unknownWord === undefined)).toBe(true)
  })
})

describe('a declared name is still reported by every other check', () => {
  it('still reports an English name that repeats close together', () => {
    const doc = mkDoc('Khartoum was quiet that morning and Khartoum stayed quiet all week.')
    const echo = (ownWords?: readonly string[]) =>
      runChecks(doc, ownWords ? { ownWords } : {}).filter((finding) => finding.check === 'echo')
    expect(echo().map((finding) => finding.snippet)).toContain('Khartoum was quiet that morning and Khartoum stayed quiet all week.')
    expect(echo(['Khartoum'])).toEqual(echo())
  })

  it('still reports an Arabic name that repeats close together', () => {
    // The same rule in the other language, which is the point: Arabic and English are
    // equal here, and the answer is the same in both.
    const doc = mkDoc('قالت خديجة ذلك مرة ثم قالت خديجة الشيء نفسه بعد قليل')
    const echo = (ownWords?: readonly string[]) =>
      runChecks(doc, ownWords ? { ownWords } : {}).filter((finding) => finding.check === 'echo')
    expect(echo().length).toBeGreaterThan(0)
    expect(echo(['خديجة'])).toEqual(echo())
  })
})

describe('a project with no words of its own is byte-identical to one before the list existed', () => {
  it('produces exactly the findings it produced without the input', () => {
    const doc = mkDoc('So, just really very quickly — Khartoum, Khartoum. زرنا قريه أمس')
    expect(runChecks(doc, { arabicStems: STEMS, ownWords: [] })).toEqual(
      runChecks(doc, { arabicStems: STEMS }),
    )
  })
})
