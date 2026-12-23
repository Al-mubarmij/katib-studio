/**
 * Katib core: a passage quoted word for word (ADR 0257 VD-5). A source's words are put into the
 * writing with a link to where they stand (`insertPassageIntoSection`), and the link keeps them as
 * they were taken; so whether the page still holds them is a comparison and not an opinion.
 *
 * THE COMPARISON is letter for letter after NFC, which joins a letter and its mark however they were
 * typed and changes nothing a reader sees: one diacritic more or less is a difference. It is made
 * against the words as they were taken, never against the source as it reads today.
 *
 * WHAT IS READ ON THE PAGE is the link's own range and any letter joined to its first or last word:
 * "foxes" is a change of "fox", and a letter typed at a record's edge stays outside the record
 * (ADR 0245 §2). The letters Arabic joins to the front of a word that is not theirs, و ف ب ل ك, are
 * the writer's own and no change.
 *
 * Loaded with the first quote read or put in, never at the start (ADR 0129). Pure.
 */
import type { TextEdit } from './arabicOperations'
import type { CheckFinding } from './checks'
import type { CheckId } from './types'
import { addMaterialPassageLink, updateSection, type MaterialPassageLink, type MaterialPassageLinkStamp, type StudioDocument } from './document'
import { editInPlace, exactQuotesIn, isQuoted } from './editsInPlace'
import type { ScreenNote } from './documentDeliverables'
import { captureDurableTextRange } from './textRange'

const WORD = /[\p{L}\p{M}\p{N}\u0640]/u
const JOINED_LETTERS = /^(?:[وف]\p{M}*)?(?:[بلك]\p{M}*)?$/u

/** One exact quote as it stands. */
export interface QuoteReading {
  linkId: string
  sectionId: string
  /** Where its words are in the section's body, and the words. */
  start: number
  end: number
  words: string
  /** The source's words, as they were taken. */
  source: string
  /** `kept` is letter for letter; `edited` is different and the writer said so; `changed` is not. */
  state: 'kept' | 'changed' | 'edited'
  /** Does the source still hold the words taken from it? */
  origin: 'here' | 'changed' | 'gone'
}

/** One exact quote read, or null where the link is not one or its words are not on the page. */
export function readQuote(doc: StudioDocument, link: MaterialPassageLink): QuoteReading | null {
  const { sectionId, state, quote } = link.manuscript
  const body = doc.sections.find((section) => section.id === sectionId)?.body
  let { start, end } = link.manuscript
  if (!link.exact || state !== 'attached' || body?.slice(start, end) !== quote) return null
  if (WORD.test(body.charAt(end - 1))) while (WORD.test(body.charAt(end))) end += 1
  if (WORD.test(body.charAt(start))) {
    let from = start
    while (from > 0 && WORD.test(body.charAt(from - 1))) from -= 1
    if (!JOINED_LETTERS.test(body.slice(from, start))) start = from
  }
  const words = body.slice(start, end)
  const source = link.material.quote
  const material = doc.materials?.find(({ id }) => id === link.material.materialId)
  const same = (other: string | undefined) => other?.normalize('NFC') === words.normalize('NFC')
  return {
    linkId: link.id,
    sectionId,
    start,
    end,
    words,
    source,
    state: same(source) ? 'kept' : same(link.edited) ? 'edited' : 'changed',
    origin: !material ? 'gone' : material.body.normalize('NFC').includes(source.normalize('NFC')) ? 'here' : 'changed',
  }
}

/** Said wherever a quote's words are not its source's: Findings, and a quote card. */
export const QUOTE_CHANGED = 'This quote no longer matches its source.'

const SAID: Record<QuoteReading['origin'], string> = {
  here: QUOTE_CHANGED,
  changed: 'This quote no longer matches its source, and the source has changed since.',
  gone: 'This quote no longer matches its source, which is no longer in this project.',
}

/** The quotes whose words changed on the page, a finding each, in reading order. */
export function findChangedQuotes(doc: StudioDocument): CheckFinding[] {
  const readings = (doc.passageLinks ?? []).flatMap((link) => readQuote(doc, link) ?? [])
  return doc.sections.flatMap((section) =>
    readings
      .filter((quote) => quote.state === 'changed' && quote.sectionId === section.id)
      .sort((a, b) => a.start - b.start)
      .map((quote): CheckFinding => ({
        check: 'quote',
        label: 'Exact quotes',
        message: SAID[quote.origin],
        sectionId: section.id,
        sectionTitle: section.title,
        snippet: quote.words,
        at: { start: quote.start, end: quote.end },
        quote,
      })),
  )
}

/**
 * What an exact quote is not asked (ADR 0257 VD-5): how it is spelled, spaced and worded, which is
 * its source's doing, as Word asks nothing of words set to "Do not check spelling or grammar". What
 * the job, the law or the other language asks of the words on the page is asked of a quote too.
 */
const NOT_ASKED_OF_A_QUOTE: readonly CheckId[] = ['filler', 'echo', 'weak-opening', 'cliche', 'filter-word', 'bidi', 'arabic']

/** What the other checks found, less what an exact quote is not asked. */
export function findingsOutsideQuotes(doc: StudioDocument, findings: readonly CheckFinding[]): CheckFinding[] {
  return findings.filter(
    ({ check, sectionId, at }) => !at || !NOT_ASKED_OF_A_QUOTE.includes(check) || !isQuoted(exactQuotesIn(doc, sectionId), at.start, at.end),
  )
}

/** Words both texts have, words only the source has, and words only the page has, in order. */
export interface QuotePart {
  kind: 'same' | 'source' | 'page'
  text: string
}

/** A longer pair than this is compared as one change between its common start and end. */
const LONGEST_COMPARED = 1200

/** The source's words against the page's, word by word: a word with one letter changed is read as
 *  the word it was and the word it is, not as letters out of both. */
export function compareQuote(source: string, words: string): QuotePart[] {
  const cut = (text: string) => text.normalize('NFC').match(/\s+|[\p{L}\p{M}\p{N}\u0640]+|[^\s\p{L}\p{M}\p{N}\u0640]/gu) ?? []
  const a = cut(source)
  const b = cut(words)
  let from = 0
  while (from < a.length && from < b.length && a[from] === b[from]) from += 1
  let tail = 0
  while (tail < a.length - from && tail < b.length - from && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail += 1
  const parts: QuotePart[] = []
  const add = (kind: QuotePart['kind'], text: string) => {
    const last = parts.at(-1)
    if (last?.kind === kind) last.text += text
    else if (text) parts.push({ kind, text })
  }
  add('same', a.slice(0, from).join(''))
  const left = a.slice(from, a.length - tail)
  const right = b.slice(from, b.length - tail)
  if (left.length > LONGEST_COMPARED || right.length > LONGEST_COMPARED) {
    add('source', left.join(''))
    add('page', right.join(''))
  } else {
    // The longest run of words the two have in common.
    const longest = Array.from({ length: left.length + 1 }, () => new Uint16Array(right.length + 1))
    for (let i = left.length - 1; i >= 0; i -= 1) {
      for (let j = right.length - 1; j >= 0; j -= 1) {
        longest[i]![j] = left[i] === right[j] ? longest[i + 1]![j + 1]! + 1 : Math.max(longest[i + 1]![j]!, longest[i]![j + 1]!)
      }
    }
    let i = 0
    let j = 0
    while (i < left.length || j < right.length) {
      if (i < left.length && j < right.length && left[i] === right[j]) {
        add('same', left[i]!)
        i += 1
        j += 1
      } else if (j >= right.length || (i < left.length && longest[i + 1]![j]! >= longest[i]![j + 1]!)) add('source', left[i++]!)
      else add('page', right[j++]!)
    }
  }
  add('same', a.slice(a.length - tail).join(''))
  return parts
}

/**
 * The words a quote card shows, where they are no longer its source's: the card's own words, or the
 * writing's where it has none. Null for a link that is not an exact quote, for a part of the quote
 * taken as it is, and for the change the writer said was meant.
 */
export function changedOnCard(note: ScreenNote, link: MaterialPassageLink): string | null {
  const words = (note.quoteText?.trim() || note.anchor.quote).normalize('NFC')
  const kept = [link.material.quote, link.edited].some((text) => text?.normalize('NFC').includes(words))
  return link.exact && !kept ? words : null
}

const withLink = (doc: StudioDocument, linkId: string, change: (link: MaterialPassageLink) => MaterialPassageLink): StudioDocument => {
  const passageLinks = (doc.passageLinks ?? []).map((link) => (link.id === linkId ? change(link) : link))
  return passageLinks.some((link, index) => link !== doc.passageLinks?.[index]) ? { ...doc, passageLinks } : doc
}

/** Say that a link is an exact quote, or that it is not; a link that is not one holds nothing of it. */
export const setExactQuote = (doc: StudioDocument, linkId: string, on: boolean): StudioDocument =>
  withLink(doc, linkId, (link) => {
    if (on === (link.exact === true)) return link
    const { exact: _exact, edited: _edited, ...rest } = link
    return on ? { ...rest, exact: true } : rest
  })

const readingOf = (doc: StudioDocument, linkId: string): QuoteReading | null => {
  const link = doc.passageLinks?.find(({ id }) => id === linkId)
  return link ? readQuote(doc, link) : null
}

/** The change was meant: these words, and only these, are no longer reported. `seen` is what the
 *  writer was shown; where the words have moved on since, nothing is marked. */
export function markQuoteEdited(doc: StudioDocument, linkId: string, seen?: string): StudioDocument {
  const quote = readingOf(doc, linkId)
  return quote?.state === 'changed' && (seen ?? quote.words) === quote.words ? withLink(doc, linkId, (link) => ({ ...link, edited: quote.words })) : doc
}

/**
 * The source's words back in the quote's place. Only the words that differ are replaced, one place
 * at a time, so formatting, comments and links on the rest of the quote, and around it, hold.
 * Nothing is changed where the source no longer has the words, or the page no longer has the ones
 * the writer was shown (`seen`).
 */
export function restoreQuote(doc: StudioDocument, linkId: string, seen?: string): StudioDocument {
  const quote = readingOf(doc, linkId)
  if (!quote || (seen ?? quote.words) !== quote.words || quote.state === 'kept' || quote.origin !== 'here') return doc
  const { sectionId, start, source } = quote
  const body = doc.sections.find((section) => section.id === sectionId)?.body ?? ''
  const edits: TextEdit[] = []
  let at = start
  // Compared as the page has them, so each part's length is its length there.
  for (const { kind, text } of compareQuote(source, quote.words.normalize('NFC') === quote.words ? quote.words : '')) {
    const last = edits.at(-1)
    const open = last && last.end === at ? last : undefined
    if (kind === 'same') at += text.length
    else if (kind === 'source') {
      if (open) open.replacement += text
      else edits.push({ start: at, end: at, replacement: text })
    } else {
      if (open) open.end += text.length
      else edits.push({ start: at, end: at + text.length, replacement: '' })
      at += text.length
    }
  }
  // Words not in NFC are replaced whole: a part of them has no sure length on the page.
  if (quote.words.normalize('NFC') !== quote.words) edits.splice(0, edits.length, { start, end: quote.end, replacement: source })
  const end = edits.reduce((to, edit) => to + edit.replacement.length - (edit.end - edit.start), quote.end)
  // Where the space after the quote went with its last word, the next word does not join it.
  const next = edits.at(-1)
  if (next?.end === quote.end && WORD.test(body.charAt(quote.end)) && /\s$/.test(quote.words)) next.replacement += ' '
  const restored = editInPlace(doc, sectionId, edits)
  const words = restored.sections.find((section) => section.id === sectionId)?.body ?? ''
  const placed = captureDurableTextRange(words, start, end, 'quote')
  if (!placed || placed.quote.normalize('NFC') !== source.normalize('NFC')) return doc
  return withLink(restored, linkId, ({ edited: _edited, ...link }) => ({ ...link, manuscript: { ...link.manuscript, ...placed, id: link.manuscript.id } }))
}

/** Which words of which Material go where in the writing (ADR 0230). */
export interface InsertPassageInput {
  materialId: string
  materialStart: number
  materialEnd: number
  sectionId: string
  /** Where the words go in the section's body. */
  at: number
  /** Given, the body from `at` to here is REPLACED by the words — insert at a selection. */
  replaceTo?: number
}

/**
 * PUT A SOURCE'S OWN WORDS INTO THE WRITING, CITED (ADR 0230).
 *
 * The writer is reading a source and wants a phrase of it in the draft. This writes the
 * words into one Section's body and records the passage link over exactly the range it
 * wrote, in ONE document — so the caller commits once and ⌘Z takes the words and the
 * citation back together. Two halves in two commits would let a writer undo the words
 * and keep a link pointing at nothing.
 *
 * THE WORDS ARE VERBATIM. No quotation marks are added, no "— source" is appended: the
 * citation is the link record, which the canvas decoration, the Inspector's source links
 * and the reader's own row already show. A copywriter puts a customer's phrase in a
 * headline as often as in a quote, and punctuation the writer did not ask for is text
 * they then have to delete. Only the surrounding whitespace is trimmed, and the link is
 * pinned to the trimmed range so both ends of it hold the same words.
 *
 * THE BODY IS SPLICED THROUGH `updateSection` — the one funnel (see its own head
 * comment) that re-anchors comments, source links, screen notes, shot rows,
 * do-not-translate marks and pronunciation terms and remaps formatting marks and breath
 * marks against the new string. `applyArabicOperation` writes one small edit at a time
 * through it for the same reason: a body rewritten any other way detaches half the
 * writer's annotations. The link is captured AFTER the splice, so its manuscript anchor
 * reads the new body and its prefix/suffix are the real ones.
 *
 * A space is added before or after the words only where the character beside them is not
 * already whitespace and there is a character there at all, so inserted words never fuse
 * with their neighbours and an insertion at either end of the body gains no stray space.
 * The rule is the same character in Arabic and in English.
 *
 * The link it writes is an exact quote (ADR 0257 VD-5): these are the source's words.
 *
 * Returns `null` — and no document — when there is nothing honest to write: an empty
 * result after trimming, a missing Material or Section, a range either text cannot carry,
 * or a stamp id this document already owns (the refusal `addMaterialPassageLink` makes,
 * checked here BEFORE the body is touched so a refused insert leaves no words behind).
 */
export function insertPassageIntoSection(
  doc: StudioDocument,
  input: InsertPassageInput,
  stamp: MaterialPassageLinkStamp,
): { doc: StudioDocument; start: number; end: number } | null {
  const material = (doc.materials ?? []).find((candidate) => candidate.id === input.materialId)
  const section = doc.sections.find((candidate) => candidate.id === input.sectionId)
  if (!material || !section) return null

  // The trimmed range, not merely the trimmed string: the link is pinned to these same
  // offsets, so the source end and the manuscript end quote one text.
  const { materialStart: from, materialEnd: to } = input
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to > material.body.length || to <= from) {
    return null
  }
  const raw = material.body.slice(from, to)
  const start = from + (raw.length - raw.trimStart().length)
  const end = to - (raw.length - raw.trimEnd().length)
  const words = material.body.slice(start, end)
  if (!words) return null

  const body = section.body
  const at = input.at
  const until = input.replaceTo ?? at
  if (!Number.isInteger(at) || !Number.isInteger(until) || at < 0 || until < at || until > body.length) return null

  const ownedIds = new Set((doc.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]))
  if (ownedIds.has(stamp.linkId) || ownedIds.has(stamp.materialAnchorId) || ownedIds.has(stamp.manuscriptAnchorId)) {
    return null
  }

  const before = body.slice(0, at)
  const after = body.slice(until)
  // A space on each side, but none inside an opened bracket or quotation mark, nor before what
  // closes one or ends a sentence.
  const spaceBefore = before.length > 0 && !/[\s\p{Ps}\p{Pi}]$/u.test(before) ? ' ' : ''
  const spaceAfter = after.length > 0 && !/^[\s.,;:!?…،؛؟\p{Pe}\p{Pf}]/u.test(after) ? ' ' : ''
  const landedStart = at + spaceBefore.length
  const landedEnd = landedStart + words.length
  const spliced = updateSection(doc, input.sectionId, {
    body: `${before}${spaceBefore}${words}${spaceAfter}${after}`,
  })
  const linked = addMaterialPassageLink(
    spliced,
    input.materialId,
    start,
    end,
    input.sectionId,
    landedStart,
    landedEnd,
    stamp,
  )
  // `addMaterialPassageLink` returns the document it was handed when it refuses, so the
  // splice is thrown away with it rather than shipped uncited.
  return linked === spliced ? null : { doc: setExactQuote(linked, stamp.linkId, true), start: landedStart, end: landedEnd }
}
