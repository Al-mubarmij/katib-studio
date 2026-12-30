/**
 * Katib core: HOW DIGITS AND DATES GO OUT (ADR 0257 VD-19).
 *
 * The writer says it once for the project, and everything the script becomes is made from a copy of
 * the document whose numbers look that way: the prompter, Preview, the script's captions, the
 * hand-off, print, Word and the text files. The document itself is never touched, so its words, its
 * counts, its findings and what is saved of it are the same whatever is chosen.
 *
 * A digit is one character in every family, so a mark, a link or a breath stands where it stood.
 *
 * Fetched with what goes out, never at the start (ADR 0129). Pure.
 */
import { documentIsPredominantlyArabic, updateSection, type StudioDocument } from './document'
import { doNotTranslateForSection, deliverablesOf } from './documentDeliverables'
import type { ExportedFile } from './exportPresets'
import { foldDigitsToWestern, isNumeralSystem, toNumerals, type NumeralSystem } from './numerals'
import { directionOfText } from './passageLanguage'
import { bodyParagraphRanges, firstStrongDirection, paragraphDirectionAt, paragraphDirectionsOf, type ParagraphDirection } from './paragraphDirection'
import type { OutgoingCalendar } from './publishChrome'
import { placePins } from './pins'
import type { ProjectMetadata } from './project'
import type { DurableTextRange } from './textRange'

/** A family of digits for every number, or for each number the digits of the writing around it. */
export type ScriptNumerals = NumeralSystem | 'context'

/** What the writer has chosen for the project. Nothing: numbers as typed, and Gregorian dates. */
export interface Outgoing {
  numerals?: ScriptNumerals
  calendar?: OutgoingCalendar
}

/** The two are kept in the project's `metadata`, beside its language (`projectLanguage.ts`): so they
 *  travel with it in a `.ktb` and in a shared project, and a project that never chose has no key. */
interface OutgoingCarrier {
  metadata?: ProjectMetadata
}

export function outgoingOf(project: OutgoingCarrier | null | undefined): Outgoing {
  const { numerals, calendar } = project?.metadata ?? {}
  return {
    ...((isNumeralSystem(numerals) || numerals === 'context') && { numerals }),
    ...((calendar === 'hijri' || calendar === 'both') && { calendar }),
  }
}

/** The project with one of them chosen; any other answer is the default, which keeps no key. */
export function withOutgoing<T extends OutgoingCarrier>(project: T, field: keyof Outgoing, value: string): T {
  const { [field]: _, ...rest } = project.metadata ?? {}
  const chosen = outgoingOf({ metadata: { [field]: value } })
  return chosen[field] === outgoingOf(project)[field] ? project : { ...project, metadata: { ...rest, ...chosen } }
}

/**
 * WHAT NEVER CHANGES, whatever is chosen. A number any part of which is one of these stays as it was
 * typed, whole. Those with a pattern are found in the writer's words; the others are not in them.
 */
export const NEVER_CHANGED: readonly { what: string; pattern?: RegExp }[] = [
  { what: 'a link', pattern: /(?:https?:\/\/|www\.)[^\s<>"“”«»،؛؟]+/giu },
  { what: 'an e-mail address', pattern: /[\w.+%-]+@[\w.-]+/gu },
  { what: 'a hashtag or a handle', pattern: /[#@][\p{M}\p{N}]*[\p{L}_][\p{L}\p{M}\p{N}_]*/gu },
  // A site or a file by its last part, "curiomaps.com/24", "تقرير-2024.pdf": in small letters, or in
  // capitals to four, so that "in 2020.The next" is no file.
  { what: 'a file name', pattern: /[\p{L}\p{M}\p{N}_-]+(?:\.[\p{L}\p{M}\p{N}_-]+)*\.(?:[a-z][a-z\d]{1,5}|[A-Z][A-Z\d]{1,3})(?![\p{L}\p{N}])(?:[/?#][^\s<>"“”«»،؛؟]*)?/gu },
  // Digits written with Latin letters as one name: "MP3", "4K", "clip_07", "COVID-19".
  { what: 'an id or a code', pattern: /(?<![\p{L}\p{N}_])(?:(?=\w*[A-Za-z_])(?=\w*\d)\w+|[a-z]*[A-Z][A-Za-z]*(?:-\w+)*-\d+)(?!\p{L})/gu },
  { what: 'words marked to be kept as they are' },
  { what: 'a time in a caption file, and the stamp of a chapter' },
  { what: 'the name of a file the studio makes' },
  { what: 'a count, a length or an order the studio works out' },
  { what: 'what is posted with the video: the packaging, and a Short’s own words' },
]

// Written out whole, never built from parts: a call to `RegExp` here would hold this file in the
// studio's first chunk.
const A_DIGIT = /^[0-9٠-٩۰-۹]/
/** A letter, or a number whole, with the marks inside it and an Arabic per cent sign after it. */
const LETTER_OR_NUMBER = /\p{L}|[0-9٠-٩۰-۹]+(?:[.,:\/٫٬،][0-9٠-٩۰-۹]+)*٪?/gu
const ARABIC_LETTER = /\p{Script=Arabic}/u
/** What comes after a number where the line would be read the other way round: another number, or a
 *  letter written right to left, with nothing between them that is written left to right. */
const TURNS = /^[^\p{L}0-9٠-٩۰-۹]*[0-9٠-٩۰-۹\p{Script=Arabic}\p{Script=Hebrew}]/u
const LEFT_TO_RIGHT_MARK = '\u200E'

interface Span {
  start: number
  end: number
}

/** A number in a family of digits. Western digits take their own point, comma and per cent sign:
 *  Arabic's, between them, would be read as another number. */
const inFamily = (number: string, system: NumeralSystem): string =>
  system === 'latn' ? foldDigitsToWestern(number) : toNumerals(number.replace(/[٠-٩۰-۹]/g, foldDigitsToWestern), system)

/**
 * One paragraph with its numbers shown, character for character, and the places where a left-to-right
 * mark is wanted. `dir` is the way the paragraph is read.
 *
 * BY THE WORDS AROUND: a number has the digits of the letter before it in its paragraph, and with no
 * letter before it, those of the way the paragraph is read. That is the rule of Windows' own text,
 * which Word's Context is ("the nearest preceding strong character or (if there is none) the reading
 * direction of the paragraph", DirectWrite).
 *
 * THE MARK. Unicode reads 2020-2024 left to right in an English line and ٢٠٢٠-٢٠٢٤ right to left, so
 * the first year would stand last. Where Arabic-Indic digits go into a line read left to right, a mark
 * after the number holds the order it was typed in.
 */
function showIn(text: string, numerals: ScriptNumerals, dir: ParagraphDirection, kept: readonly Span[]): { text: string; marks: number[] } {
  const spans = [...kept, ...NEVER_CHANGED.flatMap(({ pattern }) => (pattern ? [...text.matchAll(pattern)].map((found) => ({ start: found.index, end: found.index + found[0].length })) : []))]
  const marks: number[] = []
  let arabic = dir === 'rtl'
  let rightToLeft = false
  const shown = text.replace(LETTER_OR_NUMBER, (found, at: number) => {
    if (!A_DIGIT.test(found)) {
      arabic = ARABIC_LETTER.test(found)
      rightToLeft = firstStrongDirection(found) === 'rtl'
      return found
    }
    const end = at + found.length
    if (spans.some((span) => at < span.end && span.start < end)) return found
    const system = numerals === 'context' ? (arabic ? 'arab' : 'latn') : numerals
    if (system === 'arab' && dir === 'ltr' && !rightToLeft && TURNS.test(text.slice(end))) marks.push(end)
    return inFamily(found, system)
  })
  return { text: shown, marks }
}

const withMarks = (text: string, marks: readonly number[]): string =>
  marks.reduceRight((so, at) => so.slice(0, at) + LEFT_TO_RIGHT_MARK + so.slice(at), text)

/** Words outside a section's text: its title, or what a card says. `whole` is the script's own way. */
const showLine = (text: string, numerals: ScriptNumerals, whole: ParagraphDirection): string => {
  const { text: shown, marks } = showIn(text, numerals, directionOfText(text) ?? whole, [])
  return withMarks(shown, marks)
}

/** The way each paragraph is read: as the writer set it, or by its own words. One with no letter,
 *  a year on its own line, goes on as the one before it, as Return carries a direction on in Pages. */
function directionsOf(paragraphs: readonly { text: string; set: ParagraphDirection | null }[], whole: ParagraphDirection): ParagraphDirection[] {
  const own = paragraphs.map(({ text, set }) => set ?? directionOfText(text))
  let last = own.find((dir) => dir) ?? whole
  return own.map((dir) => (last = dir ?? last))
}

/** A file made from the document as it goes out, under the name the typed one gives it. */
export function shownFile(doc: StudioDocument, numerals: ScriptNumerals | undefined, make: (doc: StudioDocument) => ExportedFile): ExportedFile {
  const shown = inShownNumerals(doc, numerals)
  return shown === doc ? make(doc) : { ...make(shown), filename: make(doc).filename }
}

/** The document as it goes out, or the same document where numbers stay as typed. */
export function inShownNumerals(doc: StudioDocument, numerals: ScriptNumerals | undefined): StudioDocument {
  if (!numerals) return doc
  const whole: ParagraphDirection = documentIsPredominantlyArabic(doc) ? 'rtl' : 'ltr'
  const line = (text: string) => showLine(text, numerals, whole)
  const bodies = new Map<string, { typed: string; shown: string }>()
  const marked: { id: string; body: string; marks: number[] }[] = []

  /** A record keeps the words it stands on as they are shown there. */
  const moved = <A extends DurableTextRange>(anchor: A, sectionId: string): A => {
    const { typed, shown } = bodies.get(sectionId) ?? {}
    const { start, end, prefix, suffix } = anchor
    if (typed === undefined || shown === undefined || typed.slice(start, end) !== anchor.quote) return anchor
    return { ...anchor, quote: shown.slice(start, end), prefix: shown.slice(start - prefix.length, start), suffix: shown.slice(end, end + suffix.length) }
  }
  const anchored = <T extends { anchor: DurableTextRange & { sectionId: string } }>(record: T): T => ({ ...record, anchor: moved(record.anchor, record.anchor.sectionId) })

  const deliverables = deliverablesOf(doc)
  const sections = doc.sections.map((section) => {
    const { id, body } = section
    const kept = doNotTranslateForSection(deliverables, id).flatMap(({ anchor }) => (anchor.state === 'attached' ? [anchor] : []))
    const ranges = bodyParagraphRanges(body)
    const set = paragraphDirectionsOf(section)
    const ways = directionsOf(ranges.map(({ start, end }) => ({ text: body.slice(start, end), set: paragraphDirectionAt(set, start) })), whole)
    let shown = body
    const marks: number[] = []
    ranges.forEach(({ start, end }, index) => {
      const paragraph = showIn(body.slice(start, end), numerals, ways[index]!, kept.map((span) => ({ start: span.start - start, end: span.end - start })))
      shown = shown.slice(0, start) + paragraph.text + shown.slice(end)
      marks.push(...paragraph.marks.map((at) => at + start))
    })
    bodies.set(id, { typed: body, shown })
    if (marks.length > 0) marked.push({ id, body: shown, marks })
    return placePins({ ...section, title: line(section.title), body: shown }, (pin) => moved(pin, id))
  })

  const next: StudioDocument = {
    ...doc,
    title: line(doc.title),
    sections,
    ...(doc.passageLinks && { passageLinks: doc.passageLinks.map((link) => ({ ...link, manuscript: moved(link.manuscript, link.manuscript.sectionId) })) }),
    ...(doc.deliverables && {
      deliverables: {
        ...doc.deliverables,
        ...(deliverables.shots && { shots: deliverables.shots.map(anchored) }),
        ...(deliverables.terms && { terms: deliverables.terms.map((term) => (term.anchor ? { ...term, anchor: moved(term.anchor, term.anchor.sectionId) } : term)) }),
        ...(deliverables.screenNotes && {
          screenNotes: deliverables.screenNotes.map((note) => ({
            ...anchored(note),
            primary: line(note.primary),
            secondary: line(note.secondary),
            ...(note.quoteText !== undefined && { quoteText: line(note.quoteText) }),
          })),
        }),
      },
    }),
  }
  // A mark is one character more, so it goes in as a typed one would, and every record moves with it.
  return marked.reduce(
    (out, { id, body, marks }) => marks.reduceRight((so, _at, index) => updateSection(so, id, { body: withMarks(body, marks.slice(index)) }), out),
    next,
  )
}
