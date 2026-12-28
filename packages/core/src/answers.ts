/**
 * ANSWERS (ADR 0259 point 3): somebody approves a page, one section or a picture, or asks for a
 * change, in the studio or on a sent page.
 *
 * WHAT IS KEPT. An answer is a comment with a verdict: who, when, how, and the words it was given
 * for, as they read then (`RangeComment.verdict`, `document.ts`, where what stands is worked out
 * too). It is never edited. A second one is a second comment, so two people who approve in the
 * same second keep one each, and nothing has to be merged.
 *
 * WHERE IT STANDS ON THE PAGE. A yes is on the words it holds, so its anchor is detached and quotes
 * what was approved; an older studio lists it as a comment that says Approved. A request for a
 * change is an open comment like any other, on the words that were selected when there were some.
 *
 * Fetched with the first answer (ADR 0129). Pure.
 */
import {
  answererOf,
  answersTo,
  pictureKeyOf,
  sameWords,
  writtenSections,
  type CommentAuthor,
  type Covered,
  type MaterialItem,
  type RangeComment,
  type Section,
  type SeenPicture,
  type Standing,
  type StudioDocument,
  type Verdict,
} from './document'
import type { PageAnswer } from './handoffPage'
import { isOnlyItsKind, isUnasked, rowSlotOf, unitsOf, withRoles } from './numberedRows'
import { pageAuthorId, pageCommentId, type SentPageOrigin } from './pageComments'
import { captureDurableTextRange } from './textRange'
import { picturesSeen, samePictures } from './pictures'
import type { Format } from './types'

export type Said = Verdict['said']
type Holder = Pick<Format, 'structureTemplate'> | null

/** What is answered: the page whole, some of its sections, or a picture among its materials. */
export type AnswerOn = { page: true } | { sectionIds: readonly string[] } | { materialId: string }

export interface AnswerStamp {
  commentId: string
  anchorId: string
  now: string
  author?: CommentAuthor
  fromSentPage?: RangeComment['fromSentPage']
}

/** The words of an answer's comment, which an older studio shows and an email carries. */
export const APPROVED = 'Approved'

const cover = ({ id, title, body }: Section): Covered => ({ id, title, body })
const picture = ({ id, title, file }: MaterialItem): Covered => ({ id, title, body: file?.key ?? '' })

/** What an answer covers, as it reads now: only what there is something in. */
export function coveredNow(doc: StudioDocument, on: AnswerOn): Covered[] {
  if ('materialId' in on) return (doc.materials ?? []).filter(({ id, file }) => id === on.materialId && file).map(picture)
  const written = writtenSections(doc)
  return ('page' in on ? written : written.filter(({ id }) => on.sectionIds.includes(id))).map(cover)
}

/** The pictures it is answered with: a page's, or those of its parts that are answered. */
export const picturesFor = (doc: StudioDocument, on: AnswerOn): SeenPicture[] =>
  'materialId' in on ? [] : picturesSeen(doc).filter((one) => 'page' in on || on.sectionIds.includes(one.on))

const QUOTED = 60
/** The start of these words, never cut through a character. */
function startOf(text: string): string {
  const [line = ''] = text.trim().split('\n')
  if (line.length <= QUOTED) return line
  let out = ''
  for (const { segment } of new Intl.Segmenter(undefined, { granularity: 'word' }).segment(line)) {
    if (out.length + segment.length > QUOTED) break
    out += segment
  }
  return `${(out || line.slice(0, QUOTED)).trimEnd()}…`
}

/** A part where its name is kept or the part is gone: its own title, or the words it opens with. A
 *  slide's number, or a shot's, is only its place now (`numberedRows.ts`), and says which it was no longer. */
export function partAsKept({ title, body }: Pick<Covered, 'title' | 'body'>, format?: Holder): string {
  const own = format?.structureTemplate.some((slot) => rowSlotOf(format, slot) && isOnlyItsKind(title, slot)) ? '' : title.trim()
  return own || startOf(body)
}

/** What an answer is on, in a few words: the page's name, the section's, or the picture's. */
export function answeredOn(doc: StudioDocument, verdict: Verdict, format?: Holder): string {
  const [first] = verdict.covers
  return (verdict.whole ? doc.title.trim() : '') || (first && partAsKept(first, format)) || doc.title.trim() || '…'
}

/**
 * The page with one more answer. The same page when there is nothing to answer, no place to keep it
 * or, for a request, no words in it. `words` are the ones selected in one section, for a request.
 */
export function withAnswer(
  doc: StudioDocument,
  answer: { said: Said; on: AnswerOn; note?: string; words?: { sectionId: string; start: number; end: number }; covers?: Covered[]; pictures?: SeenPicture[]; format?: Holder },
  stamp: AnswerStamp,
): StudioDocument {
  const covers = answer.covers ?? coveredNow(doc, answer.on)
  const pictures = answer.pictures ?? (answer.covers ? [] : picturesFor(doc, answer.on))
  const note = answer.note?.trim() ?? ''
  const home = doc.sections.find(({ id }) => id === covers[0]?.id) ?? doc.sections[0]
  const said = answer.said === 'approved'
  if (covers.length + pictures.length === 0 || !home || (!said && note === '')) return doc
  const verdict: Verdict = { said: answer.said, ...('page' in answer.on ? { whole: true as const } : {}), covers, ...(pictures.length > 0 && { pictures }) }
  const { words } = answer
  const chosen = words && doc.sections.find(({ id }) => id === words.sectionId)
  const captured = chosen && captureDurableTextRange(chosen.body, words.start, words.end, stamp.anchorId)
  const quote = answeredOn(doc, verdict, answer.format)
  const comment: RangeComment = {
    id: stamp.commentId,
    anchor: captured
      ? { ...captured, sectionId: chosen.id }
      : { id: stamp.anchorId, sectionId: home.id, start: 0, end: quote.length, quote, prefix: '', suffix: '', state: 'detached' },
    body: said ? APPROVED : note,
    // Nothing waits on a yes.
    state: said ? 'resolved' : 'open',
    createdAt: stamp.now,
    updatedAt: stamp.now,
    ...(stamp.author ? { author: { id: stamp.author.id, name: stamp.author.name } } : {}),
    ...(said && note !== ''
      ? { replies: [{ id: `${stamp.commentId}-note`, body: note, createdAt: stamp.now, updatedAt: stamp.now, ...(stamp.author ? { author: { ...stamp.author } } : {}) }] }
      : {}),
    ...(stamp.fromSentPage ? { fromSentPage: { ...stamp.fromSentPage } } : {}),
    verdict,
    ...('materialId' in answer.on ? { material: { materialId: answer.on.materialId } } : {}),
  }
  return { ...doc, comments: [...(doc.comments ?? []), comment] }
}

/** What one mark on a sent page stands for, kept by the studio that sent it (`pagesTogether.ts`). */
export interface Asked {
  on: string
  documentId: string
  materialId?: string
  /** What it said when it was sent, which is what an answer to it covers. */
  covers: Covered[]
  /** And the pictures it was sent with. */
  pictures?: SeenPicture[]
}

/**
 * The answers a sent page holds for one document, each kept as one of its own (ADR 0259 point 3).
 * An answer covers what the page said, whatever the document says by now. Its id is made from the
 * page's and its own, so the same answer read twice is there once.
 */
export function pageAnswersOntoDocument(doc: StudioDocument, page: SentPageOrigin, asks: readonly Asked[], answers: readonly PageAnswer[]): StudioDocument {
  return answers.reduce((held, answer) => {
    const asked = asks.find(({ on, documentId }) => on === answer.on && documentId === doc.id)
    const id = pageCommentId(page.id, answer.id)
    const { said } = answer
    if (!asked || said === 'published' || said === 'not-published' || held.comments?.some((comment) => comment.id === id)) return held
    return withAnswer(
      held,
      { said, on: asked.materialId === undefined ? { page: true } : { materialId: asked.materialId }, note: answer.body, covers: asked.covers, pictures: asked.pictures },
      {
        commentId: id,
        anchorId: `${id}-anchor`,
        now: answer.createdAt,
        author: { id: pageAuthorId(page.id, answer.authorName), name: answer.authorName },
        fromSentPage: { id: page.id, forWhom: page.forWhom },
      },
    )
  }, doc)
}

/** One person's answers to a page, together. */
export interface Answerer {
  who: string
  name: string
  /** Their last answer, whichever it was. */
  last: RangeComment
  /** How many of the page's written parts their yes stands on (`writtenUnits`). */
  approved: number
  /** They asked for a change, and the page is still what they asked about. */
  asked: boolean
}

/** The parts of a page there is something to answer in, as its lists count them: a table's row is one. */
export const writtenUnits = (doc: StudioDocument, format?: Holder): Section[][] => {
  const written = new Set(writtenSections(doc).filter((part) => !isUnasked(format ?? null, part)))
  return unitsOf(doc.sections, format).flatMap((unit) => (unit.some((part) => written.has(part)) ? [unit.filter((part) => written.has(part))] : []))
}

/** Everybody who answered the page or a part of it, the last to answer first. Answers to pictures
 *  stand with the pictures. */
export function answerers(doc: StudioDocument, format?: Holder): Answerer[] {
  const people = new Map<string, Answerer>()
  for (const comment of [...(doc.comments ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const who = answererOf(comment)
    if (!comment.verdict || comment.material || people.has(who)) continue
    people.set(who, { who, name: comment.author?.name ?? '', last: comment, approved: 0, asked: false })
  }
  for (const unit of writtenUnits(doc, format)) {
    const answers = unit.map((part) => answersTo(doc, part))
    for (const person of people.values()) {
      const all = answers.map((to) => to.get(person.who)?.is)
      if (all.every((is) => is === 'approved')) person.approved += 1
      if (all.includes('change')) person.asked = true
    }
  }
  // The page's own picture is no part of it: with another, what they said of the page whole was of another page.
  for (const person of people.values()) {
    const { verdict } = person.last
    if (!verdict?.whole) continue
    if (verdict.pictures?.find(({ on }) => on === '')?.key !== pictureKeyOf(doc, '')) [person.approved, person.asked] = [0, false]
    // Of a picture and no words.
    else if (verdict.covers.length === 0) person.asked = verdict.said === 'change' && samePictures(doc, verdict)
  }
  return [...people.values()]
}

/** What the page says beside one section. */
export interface SectionAnswers {
  section: Section
  /** Each person's answer to it, the last first. */
  answers: Standing[]
  /** The page was approved whole, and this section came after; never one nobody is asked about. */
  addedSince: boolean
}

export function answersBySection(doc: StudioDocument, format?: Holder): SectionAnswers[] {
  const wholes = (doc.comments ?? []).filter(({ verdict }) => verdict?.said === 'approved' && verdict.whole)
  return writtenSections(doc).map((section) => {
    const answers = [...answersTo(doc, section).values()].sort((a, b) => b.comment.createdAt.localeCompare(a.comment.createdAt))
    return { section, answers, addedSince: answers.length === 0 && wholes.length > 0 && !isUnasked(format, section) }
  })
}

/** The parts approved with the page that are gone from it, as they read then; a table's row by its first. */
export function goneSince(doc: StudioDocument, format?: Holder): Covered[] {
  const here = new Set(writtenSections(doc).map(({ id }) => id))
  const last = new Map<string, Verdict>()
  for (const comment of [...(doc.comments ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
    if (comment.verdict?.said === 'approved' && comment.verdict.whole) last.set(answererOf(comment), comment.verdict)
  const gone = new Map([...last.values()].flatMap(({ covers }) => covers.filter(({ id }) => !here.has(id)).map((part) => [part.id, part] as const)))
  return unitsOf(withRoles([...gone.values()], format), format).map(([first]) => first!)
}

/** Each person's answer to a picture, the last first. */
export function answersToPicture(doc: StudioDocument, material: MaterialItem): Standing[] {
  return [...answersTo(doc, picture(material)).values()].sort((a, b) => b.comment.createdAt.localeCompare(a.comment.createdAt))
}

/** Whether this person's yes already stands on all of it: Approve again would say nothing new. */
export function alreadyApproved(doc: StudioDocument, on: AnswerOn, personId: string): boolean {
  const covers = coveredNow(doc, on)
  if (covers.length === 0 && picturesFor(doc, on).length === 0) return false
  const wholes = (doc.comments ?? []).flatMap((comment) => (comment.verdict?.said === 'approved' && comment.verdict.whole && answererOf(comment) === personId ? [comment.verdict] : []))
  if ('page' in on && !(wholes.length > 0 ? wholes : [{}]).some((yes) => samePictures(doc, yes))) return false
  return covers.every((part) => answersTo(doc, part).get(personId)?.is === 'approved')
}

/** A stretch of words, and whether only this reading has it. */
export interface Stretch {
  text: string
  changed: boolean
}

const MOST_CELLS = 250_000
const tokens = (text: string) => text.match(/\s+|[^\s]+/g) ?? []

/** Both readings, word by word, with what differs marked in each. */
export function bothReadings(before: string, after: string): { before: Stretch[]; after: Stretch[] } {
  const a = tokens(before)
  const b = tokens(after)
  let head = 0
  while (head < a.length && head < b.length && a[head] === b[head]) head += 1
  let tail = 0
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail += 1
  const n = a.length - head - tail
  const m = b.length - head - tail
  const keptA = new Set<number>()
  const keptB = new Set<number>()
  if (n > 0 && m > 0 && (n + 1) * (m + 1) <= MOST_CELLS) {
    const width = m + 1
    const table = new Uint32Array((n + 1) * width)
    for (let i = n - 1; i >= 0; i -= 1)
      for (let j = m - 1; j >= 0; j -= 1)
        table[i * width + j] = a[head + i] === b[head + j] ? table[(i + 1) * width + j + 1]! + 1 : Math.max(table[(i + 1) * width + j]!, table[i * width + j + 1]!)
    for (let i = 0, j = 0; i < n && j < m; ) {
      if (a[head + i] === b[head + j]) {
        keptA.add(head + i)
        keptB.add(head + j)
        i += 1
        j += 1
      } else if (table[(i + 1) * width + j]! >= table[i * width + j + 1]!) i += 1
      else j += 1
    }
  }
  const stretches = (list: string[], kept: Set<number>, middle: number): Stretch[] => {
    const same = list.map((_, at) => at < head || at >= head + middle || kept.has(at))
    const out: Stretch[] = []
    list.forEach((text, at) => {
      // A space alone between two changed words is part of the change, so it reads as one.
      const changed = !same[at] || (/^\s+$/.test(text) && at > 0 && !same[at - 1] && at + 1 < list.length && !same[at + 1])
      const last = out.at(-1)
      if (last?.changed === changed) last.text += text
      else out.push({ text, changed })
    })
    return out
  }
  return { before: stretches(a, keptA, n), after: stretches(b, keptB, m) }
}

export { answererOf, answersTo, sameWords, writtenSections, type Covered, type Standing, type Verdict }
