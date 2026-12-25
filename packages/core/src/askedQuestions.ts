/**
 * Katib core: AN INTERVIEW'S QUESTIONS, AND THE SHOW'S (ADR 0238 point 10;
 * `patterns/a-question-bank.md`).
 *
 * ON THE PAGE a question is a paragraph of a part whose job is to ask (`SectionSlot.asks`), and the
 * lines under it in the same paragraph are its follow-ups and notes. Its number is drawn and never
 * kept (`podcast/questionNumbers.ts`).
 *
 * THE SHOW'S OWN are a page of themes, a section each, with their questions written the same way.
 * One put into an episode is the writer's from then on: they word it for the guest. So the section
 * keeps a record on its words (`pins.ts`) with the question as the show had it, and that is how the
 * show's page knows where each was asked. A question in the show's own words is the show's too,
 * typed or pasted, and needs no record. Where a question was asked is worked out and never stored.
 *
 * Every field is read through these functions, so a damaged record is none. Pure. Fetched with a
 * podcast, never at the start (ADR 0129).
 */
import { updateSection, type Section, type StudioDocument } from './document'
import { bodyParagraphRanges, paragraphRangeAt } from './paragraphDirection'
import { isPin, type Pin } from './pins'
import { captureDurableTextRange } from './textRange'
import type { Format } from './types'

/** The record on a question's words: the question as it read in the show's when it was taken. */
export interface AskedQuestion extends Pin {
  question: string
}

export interface Question {
  /** Where its paragraph is in the section's body. */
  start: number
  end: number
  /** The question: the paragraph's first line. */
  words: string
  /** What is written under it. */
  under: string[]
}

/** Do paragraphs of this part ask, one question each? */
export const asksIn = ({ role }: Pick<Section, 'role'>, format: Format | null | undefined): boolean =>
  format?.structureTemplate.some((slot) => slot.asks && slot.role === role) === true

/** Does this Format have parts that ask? */
export const asksQuestions = (format: Format | null | undefined): format is Format => format?.structureTemplate.some((slot) => slot.asks) === true

/** The questions in a body, in reading order. An empty paragraph is none. */
export const questionsIn = (body: string): Question[] =>
  bodyParagraphRanges(body).flatMap(({ start, end }) => {
    const [words, ...under] = body.slice(start, end).split('\n').map((line) => line.trim()).filter(Boolean)
    return words === undefined ? [] : [{ start, end, words, under }]
  })

/** One question told from another: letter for letter, however its marks were typed. */
export const sameWords = (words: string): string => words.trim().normalize('NFC')

const isAsked = (value: unknown): value is AskedQuestion => isPin(value) && typeof (value as AskedQuestion).question === 'string'

export interface AskedPlace {
  sectionId: string
  start: number
  end: number
}

/** Every question an episode asks, by the show's words for it, and where it is first asked. */
export function askedIn(doc: StudioDocument, format: Format | null | undefined): Map<string, AskedPlace> {
  const asked = new Map<string, AskedPlace>()
  for (const section of doc.sections) {
    if (!asksIn(section, format)) continue
    const at = [
      ...Object.entries(section).flatMap(([key, value]) => (key.startsWith('asked:') && isAsked(value) && value.state === 'attached' ? [{ words: value.question, start: value.start, end: value.end }] : [])),
      ...questionsIn(section.body).map(({ words, start }) => ({ words, start, end: start + words.length })),
    ].sort((a, b) => a.start - b.start)
    for (const { words, start, end } of at) if (!asked.has(sameWords(words))) asked.set(sameWords(words), { sectionId: section.id, start, end })
  }
  return asked
}

/** A place among a part's questions: after the paragraph at an offset, or before it. */
export interface QuestionPlace {
  sectionId: string
  at: number
  before?: boolean
}

/** Where a question goes with the caret here: after the question it is in, or last in the part whose title
 *  it is in, or, from a part that does not ask, last in the nearest part before it that does, or in the first. Null where none does. */
export function placeForQuestion(doc: StudioDocument, format: Format | null | undefined, caret: { sectionId: string; position: number | null } | null): QuestionPlace | null {
  const here = doc.sections.findIndex(({ id }) => id === caret?.sectionId)
  const caretIn = doc.sections[here]
  if (caret && caretIn && asksIn(caretIn, format)) return { sectionId: caretIn.id, at: caret.position ?? caretIn.body.length }
  const asking = doc.sections.filter((section) => asksIn(section, format))
  const nearest = asking.findLast((section) => doc.sections.indexOf(section) < here) ?? asking[0]
  return nearest ? { sectionId: nearest.id, at: nearest.body.length } : null
}

/** The show's question put into an episode, with its record; `end` is after its last line. An empty
 *  paragraph is filled. Null where the place is not one. */
export function askQuestion(doc: StudioDocument, { words, under }: Pick<Question, 'words' | 'under'>, { sectionId, at, before }: QuestionPlace, id: string): { doc: StudioDocument; start: number; end: number } | null {
  const body = doc.sections.find((section) => section.id === sectionId)?.body
  const here = body === undefined ? null : paragraphRangeAt(body, at)
  if (body === undefined || !here) return null
  const text = [words, ...under].join('\n')
  const empty = body.slice(here.start, here.end).trim() === ''
  const start = empty || before ? here.start : here.end + 2
  const next = empty ? body.slice(0, here.start) + text + body.slice(here.end) : before ? `${body.slice(0, here.start)}${text}\n\n${body.slice(here.start)}` : `${body.slice(0, here.end)}\n\n${text}${body.slice(here.end)}`
  const written = updateSection(doc, sectionId, { body: next })
  const pin = captureDurableTextRange(next, start, start + words.length, id)
  if (!pin) return null
  const record: AskedQuestion = { ...pin, question: words }
  return {
    doc: { ...written, sections: written.sections.map((section) => (section.id === sectionId ? { ...section, [`asked:${id}`]: record } : section)) },
    start,
    end: start + text.length,
  }
}

/** The questions a selection touches, or the one a caret is in. */
export const questionsAt = (body: string, start: number, end = start): Question[] => questionsIn(body).filter((question) => question.start <= end && question.end >= start)

/** Questions written in an episode, kept in the show's under a theme, each once. */
export function keepQuestions(doc: StudioDocument, themeId: string, questions: readonly Pick<Question, 'words' | 'under'>[]): StudioDocument {
  const theme = doc.sections.find(({ id }) => id === themeId)
  if (!theme) return doc
  const has = new Set(questionsIn(theme.body).map(({ words }) => sameWords(words)))
  const fresh = questions.filter(({ words }) => !has.has(sameWords(words)) && has.add(sameWords(words)))
  if (fresh.length === 0) return doc
  const body = [theme.body.replace(/\n+$/, ''), ...fresh.map(({ words, under }) => [words, ...under].join('\n'))].filter(Boolean).join('\n\n')
  return updateSection(doc, themeId, { body })
}

/** The record on questions the show has now too, so that one worded for a guest later still counts. */
export function askedAsWritten(doc: StudioDocument, sectionId: string, questions: readonly Question[], mintId: () => string): StudioDocument {
  return {
    ...doc,
    sections: doc.sections.map((section) => {
      if (section.id !== sectionId) return section
      const records = questions.flatMap(({ start, words }) => {
        // The page may have moved on since they were read.
        const at = [section.body.indexOf(words, start), section.body.indexOf(words)].find((found) => found >= 0)
        const pin = at === undefined ? null : captureDurableTextRange(section.body, at, at + words.length, mintId())
        return pin ? [[`asked:${pin.id}`, { ...pin, question: words }] as const] : []
      })
      return { ...section, ...Object.fromEntries(records) }
    }),
  }
}
