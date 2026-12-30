/**
 * Katib core: the dubbing script (ADR 0257 VD-14). Who says what, about when, in every language the
 * script is translated into, as a table and as the files a dubbing studio reads.
 *
 * AN EVENT is one paragraph said by one speaker. Where a translation has another number of paragraphs
 * nobody knows which goes with which, so the section is one event. The events are cut once for every
 * language, so event 12 is the same line in the table and in each file.
 *
 * EVERY TIME IS AN ESTIMATE. A section's length is its kept read (VD-8) while its words are still the
 * ones that were read, and the writer's pace otherwise; a line's place in it is counted from its words.
 * So a time wears `~` and its heading says what it is.
 *
 * THE DAPT FILE HAS NO TIMES. W3C DAPT (Candidate Recommendation Draft, 17 December 2026) defines
 * `begin` and `end` as places on the programme's own timeline, which starts with a recording that does
 * not exist yet, and has nothing that marks a time as an estimate. It asks for them with SHOULD, so an
 * untimed file is still one of its files. The estimate is in it as a description, for a person to read.
 *
 * NOTHING IS TRANSLATED OR GUESSED HERE. A quote's words in another language are the attested ones
 * (VD-6). A draft is never sent as them. An event with no speaker or no translation has an empty cell.
 *
 * Precedent: `docs/studio/reference/patterns/a-dubbing-script.md`. Pure.
 */
import { isolateAuto } from './bidiIsolate'
import { CSV_MIME, toCsv } from './csv'
import { beside, inQuotes } from './deliveredWords'
import { spanWithinSection } from './derivedSpans'
import { sectionPlayableRuntimeMinutes, type MaterialPassageLink, type Section, type StudioDocument } from './document'
import { escapeHtml } from './export'
import { fileNameStem, slugify, type ExportedFile } from './exportPresets'
import { cutName, fileNamed, LANGUAGE_BYTES } from './fileNames'
import { counted, listSemicolon, nameOfLanguage, type CountedForms } from './listWords'
import { formatFrontTime } from './packaging'
import type { PaceDefaults } from './pace'
import { bodyParagraphRanges } from './paragraphDirection'
import { dialectOfPassage, dialectOfScript, STANDARD_ARABIC } from './passageVariety'
import { languageOfText, primaryLanguage } from './passageLanguage'
import { DEFAULT_PUBLISH_LANGUAGE, deliverySectionTitle, formatChromeTemplate, localizeDigits, type PublishLanguage } from './publishChrome'
import { quotePlace } from './quotePlace'
import { attestedWords, placeOf, quoteOriginal, sameLanguage, writingLanguage, writtenTranslations } from './quoteTranslations'
import { readChanged } from './rehearsal'
import { frontTimes, runtimeMinutesForText } from './runtime'
import { arabicScriptShare } from './searchNormalization'
import { sectionReadOf } from './sectionRead'
import { whoSpeaks } from './speakers'
import { paceBasis } from './targets'
import { isArabicCode, translationsOf, type Translation } from './translations'
import { type Format } from './types'

/** The words the table and the files use, from the pack: one set for each language. */
export interface DubbingWords {
  /** What the script is called, over the Word file. */
  name: string
  ordinal: string
  section: string
  start: string
  end: string
  speaker: string
  original: string
  notes: string
  /** What every time is. `{wpm}` is the writer's pace. */
  /** `{count}` is the words a minute. */
  estimate: CountedForms
  /** Added where the pace is an English one and the writing is Arabic. */
  englishPace: string
  /** Added where a kept read gives a section its length. */
  read: string
  /** Why the DAPT file has no times. */
  untimed: string
  /** One event's time in the DAPT file: `{start}`, `{end}`. */
  span: string
  /** The counts at the top; `{n}`, and `{language}` in `without` and `quotes`. */
  counts: { events: string; noSpeaker: string; several: string; part: string; without: string; quotes: string; sections: string }
  /** What a row says of itself. */
  row: { several: string; comma: string; part: string; noTranslation: string; attested: string; wholeSection: string }
}

/** A language the script is translated into. */
export interface DubbingLanguage {
  /** The translation's own id. */
  id: string
  name: string
  /** BCP 47; `und` where the project does not say which language it is. */
  tag: string
  /** How many events have no words in it. */
  without: number
  /** How many have a quote with no attested translation into it. */
  quotes: number
}

/** What one event says in one language. */
export interface DubbingLine {
  words: string
  /** It has a quote nobody has attested a translation of into this language. */
  unattested: boolean
  /** Attested words of a quote whose place in the translation is not known. */
  attested: readonly string[]
}

export interface DubbingEvent {
  id: string
  ordinal: number
  section: Section
  /** The whole section, where its paragraphs and a translation's do not line up. */
  whole: boolean
  /** Seconds from the start, both estimates. */
  start: number
  end: number
  /** Who speaks it; null where no shot row says, or where more than one person does. */
  speaker: string | null
  /** Everyone the shot rows name in it. */
  speakers: readonly string[]
  /** The shot rows name its speaker on some of its words and nobody on the rest. */
  part: boolean
  original: string
  /** The dialect it is in, a BCP 47 tag, where the writer said one (VD-18). */
  dialect?: string
  /** By translation id. */
  lines: Readonly<Record<string, DubbingLine>>
}

export interface DubbingScript {
  events: readonly DubbingEvent[]
  languages: readonly DubbingLanguage[]
  /** The pace the times are counted at. */
  wpm: number
  /** That pace is one measured for English, and the writing is Arabic (ADR 0042 §2). */
  caution: boolean
  /** A section's kept read gives it its length. */
  read: boolean
  /** The language the writing is in. */
  original: 'ar' | 'en'
  /** The one dialect the whole of it is in, where there is one. */
  dialect?: string
}

const nfc = (text: string) => text.normalize('NFC')
const HAS_WORDS = /[\p{L}\p{N}]/u
const swap = (text: string, at: number, length: number, words: string) => text.slice(0, at) + words + text.slice(at + length)

/** What a line says once its quotes are looked at. `body` is the section's, `from` and `to` the line's
 *  place in it, `text` the writer's translation of the line. */
function lineOf(body: string, from: number, to: number, text: string, code: string, links: readonly MaterialPassageLink[]): DubbingLine {
  let words = nfc(text).trim()
  let unattested = false
  const attested: string[] = []
  for (const link of links) {
    const place = quotePlace(body, link)
    if (!place || place.start < from || place.end > to) continue
    const original = nfc(quoteOriginal(link).trim())
    const alone = !HAS_WORDS.test(body.slice(from, place.start) + body.slice(place.end, to))
    const signed = attestedWords(link, code)
    if (signed) {
      const said = nfc(signed)
      if (placeOf(words, said) >= 0) continue
      const kept = [original, nfc(link.manuscript.quote.trim()), nfc(link.material.quote.trim())].find((one) => placeOf(words, one) >= 0)
      if (kept) words = swap(words, placeOf(words, kept), kept.length, said)
      else if (alone) words = said
      else attested.push(said)
      continue
    }
    const draft = writtenTranslations(link).find((one) => sameLanguage(one.code, code))
    // A quote already in this language needs no translation.
    if (!draft && (arabicScriptShare(original) > 0.5) === isArabicCode(code) && (isArabicCode(code) || primaryLanguage(code) === 'en')) continue
    unattested = true
    const at = draft ? placeOf(words, nfc(draft.text.trim())) : -1
    if (alone && placeOf(words, original) < 0) words = ''
    else if (draft && at >= 0) words = swap(words, at, nfc(draft.text.trim()).length, original)
  }
  return { words, unattested, attested }
}

/** The places of a section's events: its paragraphs, those one quote runs over together, or the whole. */
function placesOf(section: Section, texts: readonly string[], links: readonly MaterialPassageLink[]): { from: number; to: number; first: number; last: number; whole: boolean }[] {
  const ranges = bodyParagraphRanges(section.body)
  // A blank paragraph at the end is one still to be written.
  const lined = texts.every((text) => !text.trim() || [text, text.trimEnd()].some((one) => bodyParagraphRanges(one).length === ranges.length))
  if (!lined) return [{ from: 0, to: section.body.length, first: 0, last: Infinity, whole: true }]
  const places = links.flatMap((link) => quotePlace(section.body, link) ?? [])
  return ranges.reduce<{ from: number; to: number; first: number; last: number; whole: boolean }[]>((out, { start, end }, index) => {
    const before = out.at(-1)
    if (before && places.some((place) => place.start < before.to && place.end > start)) Object.assign(before, { to: end, last: index })
    else out.push({ from: start, to: end, first: index, last: index, whole: false })
    return out
  }, [])
}

/**
 * The script's events. `codeOf` gives the BCP 47 tag of a translation from before the language picker,
 * which has its name alone (ADR 0067).
 */
export function dubbingScript(
  doc: StudioDocument,
  format: Format | null | undefined,
  pace?: PaceDefaults,
  codeOf: (translation: Translation) => string | undefined = ({ code }) => code,
): DubbingScript {
  const { wpm, caution } = paceBasis(doc, format, pace)
  const translations = translationsOf(doc)
  const reads = doc.sections.map((section) => {
    const read = sectionReadOf(section)
    return read && !readChanged(section, read) ? read : undefined
  })
  const lengths = doc.sections.map((section, index) => reads[index]?.seconds ?? sectionPlayableRuntimeMinutes(doc, section, wpm, format) * 60)
  const { starts } = frontTimes(lengths)
  const events: DubbingEvent[] = []

  for (const [index, section] of doc.sections.entries()) {
    const { id, body } = section
    const links = (doc.passageLinks ?? []).filter((link) => link.exact && link.manuscript.sectionId === id)
    const texts = translations.map((translation) => translation.sections[id] ?? '')
    const read = reads[index]
    // A line's share of its section is by its words, whatever the section's length is taken from.
    const counted = runtimeMinutesForText(body, wpm) * 60
    const scale = read && counted > 0 ? read.seconds / counted : 1
    for (const { from, to, first, last, whole } of placesOf(section, texts, links)) {
      const original = body.slice(from, to).trim()
      const lines = Object.fromEntries(
        translations.map((translation, at) => {
          const text = texts[at]!
          const mine = whole ? text : bodyParagraphRanges(text).slice(first, last + 1).map(({ start, end }) => text.slice(start, end)).join('\n\n')
          return [translation.id, lineOf(body, from, to, mine, codeOf(translation) ?? '', links)]
        }),
      )
      if (!original && Object.values(lines).every(({ words }) => !words)) continue
      const said = whoSpeaks(doc, id, from, to)
      const speakers = [...new Set(said.flatMap(({ speaker }) => speaker ?? []))]
      const span = spanWithinSection(body, from, to, wpm, counted)
      const start = starts[index]! + span.start * scale
      events.push({
        id: `${id}:${from}`,
        ordinal: events.length + 1,
        section,
        whole,
        start,
        end: start + span.duration * scale,
        speaker: speakers.length === 1 ? speakers[0]! : null,
        speakers,
        part: speakers.length === 1 && said.length > 1,
        original,
        dialect: dialectOfPassage(section, from, to),
        lines,
      })
    }
  }

  return {
    events,
    languages: translations.map((translation) => {
      const code = codeOf(translation)
      const own = events.map(({ lines }) => lines[translation.id]!)
      return {
        id: translation.id,
        name: translation.language.trim() || code || '',
        // An Arabic translation says which Arabic it is in, where the writer has said.
        tag: (isArabicCode(code) && translation.register) || code || 'und',
        without: own.filter(({ words }) => !words).length,
        quotes: own.filter(({ unattested }) => unattested).length,
      }
    }),
    wpm,
    caution,
    read: reads.some(Boolean),
    original: writingLanguage(doc),
    dialect: dialectOfScript(doc),
  }
}

/* ---- in words ------------------------------------------------------------------------- */

/** What every time in it is, a sentence each. */
export const dubbingEstimate = ({ wpm, caution, read }: DubbingScript, words: DubbingWords, language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE): string =>
  [counted(wpm, language.code, words.estimate), ...(caution ? [words.englishPace] : []), ...(read ? [words.read] : [])].join(' ')

/** The counts at the top, each once and only where there is something to count. `only` is the one
 *  language shown. */
export function dubbingCounts({ events, languages }: DubbingScript, { counts }: DubbingWords, language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE, only?: string): string[] {
  const shown = languages.filter(({ id }) => only === undefined || id === only)
  const count = (template: string, n: number, name = '') => (n > 0 ? [localizeDigits(formatChromeTemplate(template, { n: String(n), language: name }), language)] : [])
  const named = ({ name, tag }: Pick<DubbingLanguage, 'name' | 'tag'>) => beside(nameOfLanguage({ name, code: tag }, language.code), language.dir)
  return [
    ...count(counts.events, events.length),
    ...count(counts.noSpeaker, events.filter(({ speakers }) => speakers.length === 0).length),
    ...count(counts.several, events.filter(({ speakers }) => speakers.length > 1).length),
    ...count(counts.part, events.filter(({ part }) => part).length),
    ...shown.flatMap(({ without, ...one }) => count(counts.without, without, named(one))),
    ...shown.flatMap(({ quotes, ...one }) => count(counts.quotes, quotes, named(one))),
    ...count(counts.sections, events.filter(({ whole }) => whole).length),
  ]
}

/** What a row has to say of itself; nothing for most. `languages` are those shown. */
export function dubbingNotes({ speakers, part, lines, whole }: DubbingEvent, { row }: DubbingWords, languages: readonly DubbingLanguage[], sayWhole = false, language = DEFAULT_PUBLISH_LANGUAGE.code): string[] {
  return [
    ...(whole && sayWhole ? [row.wholeSection] : []),
    ...(speakers.length > 1 ? [formatChromeTemplate(row.several, { names: speakers.map((name) => isolateAuto(name)).join(row.comma) })] : []),
    ...(part ? [formatChromeTemplate(row.part, { name: isolateAuto(speakers[0]!) })] : []),
    ...languages.flatMap(({ id, name, tag }) => {
      const said = isolateAuto(nameOfLanguage({ name, code: tag }, language))
      const line = lines[id]!
      return [
        ...(line.unattested ? [formatChromeTemplate(row.noTranslation, { language: said })] : []),
        ...line.attested.map((words) => formatChromeTemplate(row.attested, { language: said, words: inQuotes(words) })),
      ]
    }),
  ]
}

const stamp = (seconds: number, language: PublishLanguage) => localizeDigits(formatFrontTime(seconds), language)

export interface DubbingFileOptions {
  words: DubbingWords
  format?: Format | null
  language?: PublishLanguage
}

/** The table a spreadsheet and a Word file hold, its heads first. Notes is there once a row has one. */
export function dubbingTable(script: DubbingScript, { words, format, language = DEFAULT_PUBLISH_LANGUAGE }: DubbingFileOptions, sayWhole: boolean): string[][] {
  const notes = script.events.map((event) => dubbingNotes(event, words, script.languages, sayWhole, language.code).join(listSemicolon(language.code)))
  const noted = notes.some(Boolean)
  return [
    [words.ordinal, words.section, words.start, words.end, words.speaker, words.original, ...script.languages.map(({ name, tag }) => nameOfLanguage({ name, code: tag }, language.code)), ...(noted ? [words.notes] : [])],
    ...script.events.map((event, index) => [
      localizeDigits(String(event.ordinal), language),
      deliverySectionTitle(event.section, format, language),
      stamp(event.start, language),
      stamp(event.end, language),
      event.speaker ?? '',
      event.original,
      ...script.languages.map(({ id }) => event.lines[id]!.words),
      ...(noted ? [notes[index]!] : []),
    ]),
  ]
}

/* ---- the files ------------------------------------------------------------------------ */

export const dubbingCsv = (doc: StudioDocument, script: DubbingScript, options: DubbingFileOptions): ExportedFile => ({
  filename: fileNamed(doc.title, '-dubbing-script.csv'),
  mime: CSV_MIME,
  content: script.events.length > 0 ? toCsv(dubbingTable(script, options, true)) : '',
})

export const DAPT_MIME = 'application/ttml+xml'

/** The languages of a set of files, each as a part of a file's name and none the same as another: the
 *  name as it is written, in Arabic letters too, else its code. */
export function languageStems(languages: readonly { name: string; code?: string }[]): string[] {
  return languages.reduce<string[]>((stems, { name, code }) => {
    const named = cutName(fileNameStem(name), LANGUAGE_BYTES)
    const stem = named === 'untitled' && code ? slugify(code) : named
    let own = stem
    for (let n = 2; stems.includes(own); n += 1) own = `${stem}-${n}`
    return [...stems, own]
  }, [])
}

/** The end of a DAPT file's name: `dubbing-script-arabic.ttml`. */
export const daptLeaf = ({ languages }: DubbingScript, into: DubbingLanguage): string =>
  `dubbing-script-${languageStems(languages.map(({ name, tag }) => ({ name, code: tag })))[languages.findIndex(({ id }) => id === into.id)]}.ttml`

/** Characters XML 1.0 has no way to write. */
// eslint-disable-next-line no-control-regex
const NOT_IN_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g
const xml = (text: string) => escapeHtml(text.replace(NOT_IN_XML, ''))

/**
 * One language as a DAPT document. `preRecording` is the type for words written to be recorded, and
 * the target is the document's language. The original stands beside it for context, except where it is
 * already in the target language, which the type rules out.
 */
export function dubbingDapt(doc: StudioDocument, script: DubbingScript, into: DubbingLanguage, options: DubbingFileOptions): ExportedFile {
  const { words, language = DEFAULT_PUBLISH_LANGUAGE } = options
  const characters = [...new Set(script.events.flatMap(({ speaker }) => speaker ?? []))]
  const told = ` xml:lang="${language.code}"`
  const say = (tag: string, from: string, text: string) =>
    `      <p xml:lang="${xml(tag)}" daptm:langSrc="${from}"${isArabicCode(tag) || arabicScriptShare(text) > 0.5 ? ' tts:direction="rtl"' : ''}>${text.split('\n').filter((line) => line.trim()).map((line) => xml(line.trim())).join('<br/>')}</p>`
  const events = script.events.map((event) => {
    const written = languageOfText(event.original, script.original) ?? script.original
    const from = (written === STANDARD_ARABIC && event.dialect) || written
    const line = event.lines[into.id]!.words
    // Standard Arabic and Egyptian are two languages here, `ar` and `arz`.
    const same = primaryLanguage(from) === primaryLanguage(into.tag)
    const span = formatChromeTemplate(words.span, { start: stamp(event.start, language), end: stamp(event.end, language) })
    return [
      `    <div xml:id="event-${event.ordinal}"${event.speaker ? ` ttm:agent="character-${characters.indexOf(event.speaker) + 1}"` : ''} daptm:represents="audio.dialogue">`,
      `      <ttm:desc${told} daptm:descType="x-estimate">${xml(span)}</ttm:desc>`,
      ...dubbingNotes(event, words, [into], true, language.code).map((note) => `      <ttm:desc${told} daptm:descType="x-note">${xml(note)}</ttm:desc>`),
      ...(event.original && !same ? [say(from, from, event.original)] : []),
      ...(line ? [say(into.tag, same ? into.tag : from, line)] : []),
      '    </div>',
    ].join('\n')
  })
  const content = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<tt xmlns="http://www.w3.org/ns/ttml"',
    '    xmlns:ttp="http://www.w3.org/ns/ttml#parameter"',
    '    xmlns:ttm="http://www.w3.org/ns/ttml#metadata"',
    '    xmlns:tts="http://www.w3.org/ns/ttml#styling"',
    '    xmlns:daptm="http://www.w3.org/ns/ttml/profile/dapt#metadata"',
    '    ttp:contentProfiles="http://www.w3.org/ns/ttml/profile/dapt1.0/content"',
    `    xml:lang="${xml(into.tag)}"`,
    `    daptm:langSrc="${script.dialect ?? script.original}"`,
    '    daptm:scriptRepresents="audio.dialogue"',
    '    daptm:scriptType="preRecording">',
    '  <head>',
    '    <metadata>',
    `      <ttm:title xml:lang="${languageOfText(doc.title, script.original) ?? script.original}">${xml(doc.title)}</ttm:title>`,
    `      <ttm:desc${told}>${xml(`${words.untimed} ${dubbingEstimate(script, words, language)}`)}</ttm:desc>`,
    ...characters.flatMap((name, index) => [
      `      <ttm:agent type="character" xml:id="character-${index + 1}">`,
      `        <ttm:name type="alias">${xml(name)}</ttm:name>`,
      '      </ttm:agent>',
    ]),
    '    </metadata>',
    '  </head>',
    '  <body>',
    ...events,
    '  </body>',
    '</tt>',
    '',
  ].join('\n')
  return { filename: fileNamed(doc.title, `-${daptLeaf(script, into)}`), mime: DAPT_MIME, content: script.events.length > 0 ? content : '' }
}
