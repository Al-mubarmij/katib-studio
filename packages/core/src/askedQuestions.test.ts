/** An interview's questions and the show's (ADR 0238 P-2a). */
import { describe, expect, it } from 'vitest'
import { askedAsWritten, askedIn, askQuestion, asksQuestions, keepQuestions, placeForQuestion, questionsAt, questionsIn } from './askedQuestions'
import { updateSection, type StudioDocument } from './document'
import { addMaterialPassageLink } from './materialActs'
import { parseKtb, serializeKtb } from './ktb'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { linksHeldInPlace } from './sharedProject'
import { inShownNumerals } from './shownNumerals'
import { sourceNeedsOf } from './sourceNeeds'
import { markSourceNeed } from './sourcesOfLines'
import type { Format } from './types'

const NOW = '2026-12-25T00:00:00.000Z'
const FORMAT = { id: 'format.talk', structureTemplate: [{ role: 'intro', label: 'Intro' }, { role: 'topic', label: 'Topic', asks: true }] } as unknown as Format
const Q = 'What did you get wrong for years?'
const BODY = 'What did flour cost?\nAnd today?\n\nWho decides the price?'
const doc = (body = BODY): StudioDocument => ({
  id: 'e', title: 'E', formatId: FORMAT.id, status: 'draft', createdAt: NOW, updatedAt: NOW, materials: [],
  sections: [{ id: 'in', role: 'intro', title: 'Intro', body: Q }, { id: 't', role: 'topic', title: 'Bread', body }, { id: 'u', role: 'topic', title: 'Shop', body: '' }],
})
const ask = (d: StudioDocument, at: number, before?: boolean, under: string[] = []) => askQuestion(d, { words: Q, under }, { sectionId: 't', at, before }, 'a')!
const body = (d: StudioDocument, id = 't') => d.sections.find((section) => section.id === id)!.body
const write = (d: StudioDocument, text: string, id = 't') => updateSection(d, id, { body: text })
const place = (d: StudioDocument) => {
  const at = askedIn(d, FORMAT).get(Q)
  return at && d.sections.find(({ id }) => id === at.sectionId)!.body.slice(at.start, at.end)
}

describe('questions on the page', () => {
  it('are the paragraphs, each with the lines under it, and an empty one is none', () => {
    expect(questionsIn(`${BODY}\n\n\n\n  \n\nلماذا؟`).map(({ words, under }) => [words, under])).toEqual([
      ['What did flour cost?', ['And today?']],
      ['Who decides the price?', []],
      ['لماذا؟', []],
    ])
    expect(asksQuestions(FORMAT)).toBe(true)
    expect(asksQuestions({ ...FORMAT, structureTemplate: [FORMAT.structureTemplate[0]!] })).toBe(false)
  })
  it('are the ones a selection touches, or the caret is in', () => {
    expect(questionsAt(BODY, 25).map(({ words }) => words)).toEqual(['What did flour cost?'])
    expect(questionsAt(BODY, 3, BODY.length)).toHaveLength(2)
  })
})

describe('a question from the show', () => {
  it('goes after the question the caret is in, with what is written under it, and leaves a record', () => {
    const { doc: next, start, end } = ask(doc(), 4, false, ['Wait for it.'])
    expect(body(next)).toBe(`What did flour cost?\nAnd today?\n\n${Q}\nWait for it.\n\nWho decides the price?`)
    expect(body(next).slice(start, end)).toBe(`${Q}\nWait for it.`)
    expect(next.sections[1]!['asked:a']).toMatchObject({ question: Q, quote: Q, state: 'attached' })
    expect(place(next)).toBe(Q)
  })
  it('goes before one, after the last, and into an empty paragraph', () => {
    expect(body(ask(doc(), 0, true).doc)).toBe(`${Q}\n\n${BODY}`)
    expect(body(ask(doc(), BODY.length).doc)).toBe(`${BODY}\n\n${Q}`)
    expect(body(ask(doc(''), 0).doc)).toBe(Q)
    expect(body(ask(doc(`${BODY}\n\n`), BODY.length + 2).doc)).toBe(`${BODY}\n\n${Q}`)
  })
  it('goes to the nearest topic before a caret that is in none', () => {
    expect(placeForQuestion(doc(), FORMAT, { sectionId: 'in', position: 0 })).toEqual({ sectionId: 't', at: BODY.length })
    expect(placeForQuestion(doc(), FORMAT, null)).toEqual({ sectionId: 't', at: BODY.length })
    expect(placeForQuestion(doc(), FORMAT, { sectionId: 't', position: null })).toEqual({ sectionId: 't', at: BODY.length })
    const d = doc()
    const outro = { ...d, sections: [...d.sections, { id: 'out', role: 'outro', title: '', body: '' }] }
    expect(placeForQuestion(outro, FORMAT, { sectionId: 'out', position: 0 })).toEqual({ sectionId: 'u', at: 0 })
    expect(placeForQuestion({ ...d, sections: [d.sections[0]!] }, FORMAT, null)).toBeNull()
  })
})

describe('where a question was asked', () => {
  it('stands when it is reworded, and goes when it is deleted; Undo of a letter-by-letter cut gives it back', () => {
    const { doc: asked } = ask(doc(), 4)
    const reworded = write(asked, body(asked).replace('get wrong for years', 'get wrong, Salma'))
    expect(place(reworded)).toBe('What did you get wrong, Salma?')
    const longer = write(reworded, body(reworded).replace('Salma?', 'Salma? And who told you?'))
    expect(askedIn(longer, FORMAT).has(Q)).toBe(true)
    const gone = write(reworded, BODY)
    expect(place(gone)).toBeUndefined()
    expect(place(write(gone, body(reworded)))).toBe('What did you get wrong, Salma?')
  })
  it('is known by its words too, where it was typed; and only in a part that asks', () => {
    expect(askedIn(doc(), FORMAT).has(Q)).toBe(false)
    expect(place(write(doc(), `${BODY}\n\n ${Q} `))).toBe(` ${Q}`.slice(0, Q.length))
  })
  it('goes where its section goes: a split, a join, a project file, another numeral', () => {
    const { doc: asked, start } = ask(doc(), 4)
    const split = splitSectionAt(asked, 't', start, { mintId: () => 'n' })
    expect(split.sections.map((section) => Boolean(section['asked:a']))).toEqual([false, false, true, false])
    const joined = joinSectionWithNext(split, 't')
    expect(place(joined)).toBe(Q)
    const file = serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0', materials: [], versions: {}, project: { id: 'p', title: 'P', createdAt: NOW, updatedAt: NOW, documentIds: ['e'], sharedMaterials: [], metadata: {} }, documents: [asked] })
    expect(parseKtb(file).documents[0]!.sections).toEqual(asked.sections)
    expect(place(inShownNumerals(asked, 'arab'))).toBe(Q)
  })
  it('is held in place as someone else types above it', () => {
    const { doc: asked } = ask(doc(), 4)
    // Their letters came; the record of it is still the one for the body before.
    const typed: StudioDocument = { ...asked, sections: asked.sections.map((section) => (section.id === 't' ? { ...section, body: `Before all that.\n\n${section.body}` } : section)) }
    expect(place(linksHeldInPlace(asked, typed))).toBe(Q)
  })
  it('is not taken off by a source linked to its words, as a mark that asks for one is', () => {
    const { doc: asked, start } = ask({ ...doc(), materials: [{ id: 'm', title: 'M', body: 'words', sources: [] }] }, 4)
    const marked = markSourceNeed(asked, 't', start, start + 4, { id: 'n', on: '2026-12-25' })
    const linked = addMaterialPassageLink(marked, 'm', 0, 5, 't', start, start + 4, { linkId: 'l', materialAnchorId: 'lm', manuscriptAnchorId: 'ls', now: NOW })
    expect(sourceNeedsOf(linked.sections[1]!)).toEqual([])
    expect(place(linked)).toBe(Q)
  })
  it('a damaged record is none', () => {
    const d = doc()
    const damaged = { ...d, sections: d.sections.map((section) => ({ ...section, 'asked:x': { quote: 4 }, 'asked:y': null })) } as unknown as StudioDocument
    expect(askedIn(damaged, FORMAT).size).toBe(2)
    expect(() => write(damaged, 'New')).not.toThrow()
  })
})

describe('a question kept in the show', () => {
  it('goes last under its theme, once', () => {
    const kept = keepQuestions(doc(''), 't', [{ words: Q, under: ['Wait.'] }, { words: Q, under: [] }])
    expect(body(kept)).toBe(`${Q}\nWait.`)
    expect(keepQuestions(kept, 't', [{ words: Q, under: [] }])).toBe(kept)
    expect(body(keepQuestions(kept, 't', [{ words: 'Why?', under: [] }]))).toBe(`${Q}\nWait.\n\nWhy?`)
  })
  it('counts as asked where it was written, when it is reworded there', () => {
    const own = askedAsWritten(doc(), 't', questionsAt(BODY, BODY.length), () => 'k')
    const reworded = write(own, body(own).replace('the price', 'the price, you or the street'))
    expect(askedIn(reworded, FORMAT).has('Who decides the price?')).toBe(true)
  })
})
