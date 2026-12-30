/**
 * Katib core: an exact quote in another language, a draft or attested (ADR 0257 VD-6).
 *
 * THE ORIGINAL is the source's words, or the page's where the writer said a change was meant
 * (`MaterialPassageLink.edited`). A quote that drifted is not a new original: Findings says so, and
 * its translation stands.
 *
 * ATTESTED IS READ AND NEVER SET. A person attests words as a translation of words, and both are
 * kept with their name and the day (`QuoteAttestation`). A translation is attested while it is still
 * that pair, letter for letter after NFC, and a draft otherwise. So an edit makes a draft of it, a
 * new original does too (as a changed source string does in Weblate), and in a shared project a name
 * never stands under words that person did not see, whichever change arrives last.
 *
 * `attestedWords` is the one reading of it: the captions below, and VD-14's dubbing script.
 *
 * Precedent: `docs/studio/reference/patterns/a-translation-under-its-original.md`. Pure.
 */
import { isolateAuto } from './bidiIsolate'
import { autoDirAttrs, inQuotes } from './deliveredWords'
import { dirOfText } from './passageLanguage'
import type { MaterialPassageLink, StudioDocument } from './document'
import { deliverablesOf, doNotTranslateForSection, linkTouchingNote, type ScreenNote } from './documentDeliverables'
import { escapeHtml } from './export'
import { listSemicolon } from './listComma'
import { deliveryDate, formatChromeTemplate, type PublishChrome, type PublishLanguage } from './publishChrome'
import { quotePlace } from './quotePlace'
import { arabicScriptShare } from './searchNormalization'
import { isArabicCode, type Translation } from './translations'

/** One translation of a quote as it stands. */
export interface QuoteTranslation {
  /** The language, BCP 47. */
  code: string
  text: string
  /** Who attested these words, and when; null for a draft. */
  attested: { by: string; on: string } | null
}

const TRANSLATION = 'translation:'
const nfc = (text: string) => text.normalize('NFC')
const isText = (value: unknown): value is string => typeof value === 'string'

/** The words a translation is of. */
export const quoteOriginal = (link: MaterialPassageLink): string => link.edited ?? link.material.quote

/** A quote's translations, by language; none on a link that is not an exact quote. A field that is
 *  damaged, in a file or in a shared project's record, is left out. */
export function translationsOfQuote(link: MaterialPassageLink): QuoteTranslation[] {
  if (!link.exact) return []
  return Object.keys(link)
    .filter((key) => key.startsWith(TRANSLATION))
    .sort()
    .flatMap((key): QuoteTranslation[] => {
      const code = key.slice(TRANSLATION.length)
      const text: unknown = link[`translation:${code}`]
      if (!code || !isText(text)) return []
      const { words, of, by, on } = link[`attested:${code}`] ?? {}
      const holds = text.trim() && isText(words) && isText(of) && isText(by) && isText(on) && nfc(words) === nfc(text) && nfc(of) === nfc(quoteOriginal(link))
      return [{ code, text, attested: holds ? { by, on } : null }]
    })
}

/** A quote's translations that have words, a draft among them: what is shown and handed off. */
export const writtenTranslations = (link: MaterialPassageLink | undefined): QuoteTranslation[] => (link ? translationsOfQuote(link).filter(({ text }) => text.trim()) : [])

/** The exact quote a card stands on, if it stands on one. */
export function quoteOfCard(note: ScreenNote, links: readonly MaterialPassageLink[] = []): MaterialPassageLink | undefined {
  const link = linkTouchingNote(note, links)
  return link?.exact ? link : undefined
}

/** A section's translated quotes that no card of it stands on. */
export function quotesOffCards(doc: StudioDocument, sectionId: string, cards: readonly ScreenNote[]): MaterialPassageLink[] {
  const shown = new Set(cards.map((note) => quoteOfCard(note, doc.passageLinks)?.id))
  return (doc.passageLinks ?? []).filter((link) => link.manuscript.sectionId === sectionId && link.manuscript.state === 'attached' && !shown.has(link.id) && writtenTranslations(link).length > 0)
}

/** Arabic is one language here whichever of its varieties a translation names (ADR 0067). */
export const sameLanguage = (a: string, b: string) => a === b || (isArabicCode(a) && isArabicCode(b))

/** The words attested for this quote in this language, or null: a draft's are nobody's word yet. */
export function attestedWords(link: MaterialPassageLink, code: string): string | null {
  return translationsOfQuote(link).find((one) => one.attested && sameLanguage(one.code, code))?.text.trim() ?? null
}

/* ---- the acts ------------------------------------------------------------------------ */

const withLink = (doc: StudioDocument, linkId: string, change: (link: MaterialPassageLink) => MaterialPassageLink): StudioDocument =>
  doc.passageLinks?.some(({ id, exact }) => id === linkId && exact)
    ? { ...doc, passageLinks: doc.passageLinks.map((link) => (link.id === linkId ? change(link) : link)) }
    : doc

/** Add a language to a quote, empty, or write its words. */
export const setQuoteTranslation = (doc: StudioDocument, linkId: string, code: string, text: string): StudioDocument =>
  withLink(doc, linkId, (link) => ({ ...link, [`translation:${code}`]: text }))

export const removeQuoteTranslation = (doc: StudioDocument, linkId: string, code: string): StudioDocument =>
  withLink(doc, linkId, ({ [`translation:${code}` as const]: _text, [`attested:${code}` as const]: _signed, ...link }) => link as MaterialPassageLink)

/** Attest the words the person was shown (`seen`), and only those: where they have moved on since,
 *  nothing is signed. `by` null takes the attestation back. */
export function attestQuoteTranslation(doc: StudioDocument, linkId: string, code: string, seen: QuoteTranslation, by: string | null, on: string): StudioDocument {
  return withLink(doc, linkId, ({ [`attested:${code}` as const]: _signed, ...rest }) => {
    const link = rest as MaterialPassageLink
    const words = link[`translation:${code}`]
    return by?.trim() && words?.trim() && words === seen.text
      ? { ...link, [`attested:${code}`]: { words, of: quoteOriginal(link), by: by.trim(), on } }
      : link
  })
}

/* ---- the captions -------------------------------------------------------------------- */

/** One quote of a section with its attested words, and the paragraphs of the section it stands in. */
interface AttestedQuote {
  start: number
  end: number
  words: string
  /** What the page or the source has for it, as a translator who left it in its own language would. */
  original: readonly string[]
}

function attestedIn(doc: StudioDocument, section: { id: string; body: string }, code: string): AttestedQuote[] {
  return (doc.passageLinks ?? [])
    .flatMap((link) => {
      const words = link.manuscript.sectionId === section.id && attestedWords(link, code)
      const place = words && quotePlace(section.body, link)
      return words && place ? [{ ...place, words, original: [link.manuscript.quote, link.material.quote] }] : []
    })
    .sort((a, b) => a.start - b.start)
}

/** The language the writing itself is in, read as Read Aloud reads it, its exact quotes left out. */
export function writingLanguage(doc: StudioDocument): 'ar' | 'en' {
  const own = doc.sections.map(({ id, body }) => {
    const places = (doc.passageLinks ?? []).flatMap((link) => (link.manuscript.sectionId === id && quotePlace(body, link)) || [])
    return cut(body, places.map((place) => ({ ...place, words: ' ' })))
  })
  return arabicScriptShare(own.join('\n')) > 0.5 ? 'ar' : 'en'
}

/** The body with each place, in any order, given other words. */
const cut = (body: string, places: readonly { start: number; end: number; words: string }[]): string =>
  [...places].sort((a, b) => b.start - a.start).reduce((text, { start, end, words }) => text.slice(0, start) + words + text.slice(end), body)

/**
 * The writing's own sections as its captions have them: a quote in another language with an attested
 * translation into the writing's is captioned by those words.
 */
export function scriptCaptionBodies(doc: StudioDocument): { id: string; body: string }[] {
  if (!doc.passageLinks?.some((link) => link.exact)) return doc.sections
  const code = writingLanguage(doc)
  return doc.sections.map((section) => ({ id: section.id, body: cut(section.body, attestedIn(doc, section, code)) }))
}

const HAS_WORDS = /[\p{L}\p{N}]/u
const IN_A_WORD = /[\p{L}\p{M}\p{N}]/u

/** Where these words stand in a text, and not as part of a longer word; -1 where they do not. */
export function placeOf(text: string, words: string): number {
  for (let at = text.indexOf(words); words && at >= 0; at = text.indexOf(words, at + 1)) {
    const open = (inside: string, beside: string) => !IN_A_WORD.test(inside) || !IN_A_WORD.test(beside)
    if (open(words[0]!, text.charAt(at - 1)) && open(words.at(-1)!, text.charAt(at + words.length))) return at
  }
  return -1
}

/**
 * One section's translation with its quotes' attested words in their places, and those whose place in
 * it is not known. A place is known where the translation already has the words, where it kept the
 * original's, where the quote is a whole paragraph (paragraph for paragraph is how the two are
 * written, ADR 0053), and where the quote's paragraph is not translated yet. Anywhere else the words
 * would have to be put into the writer's own sentence, which the studio does not do (ADR 0004): the
 * Translations page has them beside that paragraph, to be put in.
 */
function withQuotes(body: string, text: string, quotes: readonly AttestedQuote[]): { text: string; left: { paragraph: number; words: string }[] } {
  const left: { paragraph: number; words: string }[] = []
  const parts = nfc(text).split(/(\n{2,})/)
  for (const { start, end, words, original } of [...quotes].reverse()) {
    if (placeOf(parts.join(''), nfc(words)) >= 0) continue
    const kept = original.map((one) => nfc(one.trim())).find((one) => parts.some((part) => placeOf(part, one) >= 0))
    if (kept) {
      const part = parts.findIndex((one) => placeOf(one, kept) >= 0)
      const at = placeOf(parts[part]!, kept)
      parts[part] = cut(parts[part]!, [{ start: at, end: at + kept.length, words }])
      continue
    }
    const paragraph = body.slice(0, start).split(/\n{2,}/).length - 1
    const last = paragraph + body.slice(start, end).split(/\n{2,}/).length - 1
    const around = body.slice(body.lastIndexOf('\n\n', start - 1) + 1, start) + body.slice(end).split('\n\n')[0]
    while (parts.length <= last * 2) parts.push('\n\n', '')
    if (!HAS_WORDS.test(around)) parts.splice(paragraph * 2, (last - paragraph) * 2 + 1, words)
    else if (!parts[paragraph * 2]!.trim()) parts[paragraph * 2] = words
    else left.unshift({ paragraph, words })
  }
  return { text: parts.join(''), left }
}

/**
 * A translation's sections as its captions have them. A section with no translated text yet gives
 * what reads the same whoever translates it: the phrases marked to be kept (ADR 0072) and the quotes'
 * attested words, in the order they stand. A translation from before the picker names no code
 * (ADR 0067), so no quote is known to be in its language.
 */
export function translationCaptionBodies(doc: StudioDocument, translation: Translation): { id: string; body: string }[] {
  const deliverables = deliverablesOf(doc)
  return doc.sections.map((section) => {
    const text = translation.sections[section.id] ?? ''
    const quotes = attestedIn(doc, section, translation.code ?? '')
    if (text.trim()) return { id: section.id, body: quotes.length > 0 ? withQuotes(section.body, text, quotes).text : text }
    const kept = doNotTranslateForSection(deliverables, section.id)
      .filter(({ anchor }) => anchor.state === 'attached' && !quotes.some(({ start, end }) => anchor.start < end && start < anchor.end))
      .map(({ anchor }) => ({ start: anchor.start, words: anchor.quote.trim() }))
    const pieces = [...kept, ...quotes].filter(({ words }) => words).sort((a, b) => a.start - b.start)
    return { id: section.id, body: pieces.map(({ words }) => words).join('\n\n') || text }
  })
}

/** The attested words a section's translation has no place for, each with the paragraph its quote is in. */
export const quotesToPutIn = (doc: StudioDocument, section: { id: string; body: string }, translation: Translation) => {
  const text = translation.sections[section.id] ?? ''
  return text.trim() ? withQuotes(section.body, text, attestedIn(doc, section, translation.code ?? '')).left : []
}

/* ---- on a page or in a file handed off ------------------------------------------------ */

/** Which way each language is written; read from its own words where the pack does not say. */
interface Directions {
  languageDir?: (code: string) => 'ltr' | 'rtl' | undefined
}

/** The line under a quote's translation: who attested it and when, or that it is a draft. `name`
 *  sets the person's name apart from the words around it. */
const byLine = ({ attested }: QuoteTranslation, language: PublishLanguage, chrome: PublishChrome, name: (by: string) => string): string =>
  attested
    ? formatChromeTemplate(chrome.quoteCards.translationByTemplate, { name: name(attested.by), date: deliveryDate(attested.on, language) })
    : chrome.quoteCards.translationDraft

const byLineHtml = (translation: QuoteTranslation, language: PublishLanguage, chrome: PublishChrome): string =>
  byLine(translation, language, chrome, (by) => `<bdi${autoDirAttrs(by, language)}>${escapeHtml(by)}</bdi>`)

const inLanguage = ({ code, text }: QuoteTranslation, { languageDir }: Directions): string => ` dir="${languageDir?.(code) ?? dirOfText(text)}" lang="${escapeHtml(code)}"`

/** A quote's translations in a text file, each on its own line with its line under it. */
export const translationLines = (translations: readonly QuoteTranslation[], language: PublishLanguage, chrome: PublishChrome): string[] =>
  translations.flatMap((translation) => [inQuotes(translation.text), byLine(translation, language, chrome, isolateAuto)])

/** On a page, each in its own language and direction with its line under it. */
export const translationsHtml = (translations: readonly QuoteTranslation[], directions: Directions, language: PublishLanguage, chrome: PublishChrome): string =>
  translations
    .map(
      (translation) =>
        `<div${inLanguage(translation, directions)}>${escapeHtml(translation.text.trim())}</div><div class="by" dir="${language.dir}" lang="${language.code}">${byLineHtml(translation, language, chrome)}</div>`,
    )
    .join('')

/** The quotes of a section that are on no card, each a line with its translations. */
export const quotesOffCardsHtml = (links: readonly MaterialPassageLink[], directions: Directions, language: PublishLanguage, chrome: PublishChrome): string[] =>
  links.map((link) => {
    const original = quoteOriginal(link).trim()
    const own = writtenTranslations(link).map(
      (translation) => `<bdi${inLanguage(translation, directions)}>${escapeHtml(inQuotes(translation.text, (text) => text))}</bdi> ${byLineHtml(translation, language, chrome)}`,
    )
    return `<p class="note"><bdi${autoDirAttrs(original, language)}>${escapeHtml(inQuotes(original, (words) => words))}</bdi> ${own.join(listSemicolon(language.code))}</p>`
  })
