/**
 * Katib core — the hand-off packet's own DELIVERY LANGUAGE (ADR 0101).
 *
 * The packet has always mixed two kinds of text: the WRITER's own words (the script,
 * the packaging, the translations — already in whatever language the writer wrote
 * them), and the packet's own CHROME (every word the studio itself writes — column
 * headers, section headings, the index page's prose, "attached"/"detached", the
 * naming-rule paragraph). Every chrome string used to be an English literal typed
 * directly into `publish.ts`/`deliverableExports.ts` — this file gives it a SHAPE
 * (`PublishChrome`) and an English default (`DEFAULT_PUBLISH_CHROME`), so a serializer
 * reads a lookup instead of a literal.
 *
 * THE CATALOG DATA ITSELF splits across two packages, on purpose:
 *
 *  - this file (core) defines the SHAPE and the studio's own unconditional English
 *    default — the exact strings every packet already shipped, kept here so every
 *    existing caller of `deliverableExports.ts`'s functions (the Deliverables node's
 *    own download buttons, every test) keeps working with NO changes and BYTE-IDENTICAL
 *    output when it passes no language at all. This is the same "absent falls back to
 *    X, unchanged" posture `PublishContext.pace`/`.brief` already use.
 *  - `packages/packs/src/publishChrome.ts` (packs) defines the ARABIC translation and
 *    the `code → catalog` resolver (`publishChromeFor`), because a second language is
 *    genuinely a DATA decision (ADR 0002) — the studio has no opinion about Arabic
 *    wording, a translator does — and it re-exports this file's English catalog as its
 *    own `'en'` entry rather than typing English out a second time.
 *
 * WHAT THIS IS NOT. It does not translate the WRITER's own material (the script, the
 * packaging text, a translation) — that is what the Translations node is for, and
 * `Section.body` is untouched by any of this. It also does not (yet) translate the
 * deliverables-profile DATA already living in `packages/packs/src/deliverableSpecs.ts`/
 * `publishRecipes.ts` (shot-list column names, footage types, delivery marks, screen-
 * note primary/secondary labels, item labels and notes) — that is pack data ALREADY in
 * the right SEAM (ADR 0002), just English-only today, and giving it a second language
 * is its own follow-up pass, named in ADR 0101 as remaining work.
 *
 * ARABIC QUALITY. The Arabic catalog in `packages/packs/src/publishChrome.ts` is a
 * careful first pass at professional Modern Standard Arabic — the register a MENA video
 * team would expect, not casual or machine-literal — but it has NOT been checked by a
 * native speaker. ADR 0101 and `HANDOFF.md` both say so; treat every Arabic string as
 * needing owner verification before relying on it for real delivery.
 */
import { englishLocale } from './englishLocale'
import { counted, listComma, type CountedForms } from './listWords'
import { toNumerals } from './numerals'
import { documentIsPredominantlyArabic, type PaceBasis, type PaceRung, type Section, type StudioDocument } from './document'
import type { Format } from './types'

/** The packet's own chrome language — separate from any writer content's direction. */
export interface PublishLanguage {
  /** BCP 47 code. `'en'` and `'ar'` are catalogued; anything else falls back to English. */
  code: string
  dir: 'ltr' | 'rtl'
  /** The calendar the studio's own dates are in, where it is not the Gregorian alone. */
  calendar?: OutgoingCalendar
}

/** Hijri dates, or each date in both calendars (ADR 0257 VD-19). */
export type OutgoingCalendar = 'hijri' | 'both'

/** Absent means English — exactly what every packet has always shipped. */
export const DEFAULT_PUBLISH_LANGUAGE: PublishLanguage = { code: 'en', dir: 'ltr' }

/**
 * The packet-chrome string catalog. One value per bare literal `docs/studio/reference/
 * handoff-packet-localization-assessment-2026-08-23.md` §1c inventoried — not the
 * pack-data fields already threaded through `DeliverableExportLabels` (§1a; those stay
 * English-only until their own follow-up pass, ADR 0101).
 */
export interface PublishChrome {
  code: string
  dir: 'ltr' | 'rtl'
  /** The ordinal column header, kept as the symbol every language's table already uses. */
  hash: string
  anchorHeader: string
  attached: string
  detached: string
  /** No parentheses, no leading/trailing space — callers wrap it as `(...)` themselves. */
  detachedCheckLine: string
  shotList: {
    pageTitle: string
    note: string
  }
  onScreenText: {
    pageTitle: string
    note: string
    anchoredLineHeader: string
  }
  quoteCards: {
    pageTitle: string
    note: string
    cardTextHeader: string
    detachedCardNote: string
    /** A quote's translation (ADR 0257 VD-6): the column's header, then the line under the words. */
    translationHeader: string
    /** `{name}`, `{date}`: who attested it, and when. */
    translationByTemplate: string
    translationDraft: string
  }
  /** What each line rests on, and the lines that still need a source (ADR 0257 VD-15). */
  sourcesTable: {
    pageTitle: string
    note: string
    lineHeader: string
    sourcesHeader: string
    needsHeader: string
    reasonHeader: string
    /** The kinds a material may have, by id: the pack's (`materialKinds.ts`). */
    kinds: Readonly<Record<string, string>>
  }
  /** The wording rules the writing goes by (ADR 0257 VD-17); a rule's reason is `sourcesTable`'s word. */
  wordingRules: {
    avoidHeading: string
    checkHeading: string
    sayInstead: string
  }
  pronunciation: {
    pageTitle: string
    note: string
    termHeader: string
    sayItLikeHeader: string
    transliterationHeader: string
    ipaHeader: string
    variantHeader: string
  }
  shorts: {
    pageTitle: string
    /** `{basis}` is `paceIn`'s sentence. */
    noteTemplate: string
  }
  captionDraft: {
    titleSuffix: string
    deleteBeforeUploading: string
  }
  editorHandoff: {
    titleSuffix: string
    readOnlyNotice: string
    /** The heading over the project's own names and terms (ADR 0186). */
    namesAndTermsHeading: string
    /** Before a name's other spellings, under its note (ADR 0257 VD-2). */
    alsoWrittenLabel: string
    pronunciationHeading: string
    shortsHeading: string
    captionsHeading: string
    untitledSection: string
    removedSection: string
    translatorNoteLabel: string
    doNotTranslateLabel: string
    keptAsIsSuffix: string
  }
  comments: {
    quotedLineHeader: string
    noteHeader: string
    stateHeader: string
    open: string
    resolved: string
  }
  teaser: {
    picture: string
    caption: string
    premiere: string
  }
  /** From when to when, on the running clock: `{start}`, `{end}`. */
  span: string
  /**
   * What the times were counted at, by who set the pace; `{rate}` is `rate` with its number. English has
   * none: it says the sentence the studio's own screens say (`paceBasis`, ADR 0042 §1).
   */
  pace?: { rate: CountedForms; english: string } & Readonly<Record<PaceRung, string>>
  /** The column that names a part of the page, in a sheet of its lines. */
  sectionHeader: string
  /** Words that have a last day, and what comes after them (ADR 0259 point 8). `{day}`, `{now}`, `{words}`. */
  until: {
    template: string
    /** The same where nothing stands there now. */
    afterTemplate: string
    /** What they stand under in a type whose sections have no note of their own. */
    noteHeader: string
  }
  packaging: {
    chosenPrefix: string
    alsoConsideredPrefix: string
    /** Over the candidates marked for the destination's test, in its own words (ADR 0257 VD-12). */
    testHeading: string
    /** `{basis}` is `paceIn`'s sentence. */
    chaptersTrailerTemplate: string
  }
  index: {
    titleSuffix: string
    /** By how many documents there are: `{count}`, `{names}`, `{date}`. */
    madeFrom: CountedForms
    namingRule: string
    /**
     * The published cap on the field a packaging file holds, stated beside that file
     * in the listing (ADR 0208). `{counted}` is the number and what was counted, from
     * `capUnitWords` below. The SOURCE sentence is deliberately not
     * printed here: it is English prose owned by the destination profile, and an
     * Arabic packet must not carry an English paragraph. The writer meets the source
     * at the field itself, in the studio.
     */
    capTemplate: string
    /** A number of what a cap counted, by `CountedIn`; a cap is never 1. */
    capUnitWords: { graphemes: CountedForms; utf16: CountedForms; bytes: CountedForms }
    notInFolderHeading: string
    fileHeader: string
    whatItIsHeader: string
    /** The algorithm's own name — a technical identifier, not translated in any language. */
    sha256Header: string
    footer: string
    /** `{runtime}` — a spoken document's estimated runtime line (C-083, ADR 0105). */
    runtimeTemplate: string
  }
  /**
   * THE VERSION PANEL (ADR 0198), printed under each page's title in `pages.html` only by a recipe that
   * declares one. A copy deck's title page carries the version it was handed off at;
   * a video packet does not, and says none of this.
   */
  version: {
    /** `{label}`, `{number}`, `{total}`, `{date}` — a version the writer NAMED. */
    panelTemplate: string
    /**
     * `{number}`, `{total}`, `{date}` — a version the writer never named, whose label
     * is its own `createdAt` (`isNamedVersion`, `version.ts`, draws the same line).
     * Without this the panel printed a raw ISO timestamp at the head of the sentence
     * and then the same moment again, humanised, three words later.
     */
    unnamedTemplate: string
    /** `{number}`, `{added}`, `{removed}`, `{changed}`, `{before}`, `{after}`. */
    sinceTemplate: string
    /** Printed when the writing moved on after that version was saved. */
    unsaved: string
  }
}

/**
 * The English catalog — the studio's one unconditional default;
 * `packages/packs/src/publishChrome.ts` re-exports it as the `'en'` entry rather than
 * typing English out a second time. It shipped as ADR 0101's byte-identical copy of the
 * old hardcoded strings; on 2026-08-31 the owner ordered the packet's own words read
 * against `docs/studio/reference/ai-writing-signs.md`, and the strings that failed were
 * rewritten plainly (ADR 0027 addendum). The owner's second read the same day revoked
 * round one's label-dash and explainer exemptions: the naming rationale is gone, the
 * label dashes are gone, and every note says its one thing once (addendum, round two).
 */
export const DEFAULT_PUBLISH_CHROME: PublishChrome = {
  code: 'en',
  dir: 'ltr',
  hash: '#',
  anchorHeader: 'Anchor',
  attached: 'attached',
  detached: 'detached',
  detachedCheckLine: 'detached; check the line',
  shotList: {
    pageTitle: 'shot list',
    note: 'The shot list: one row per marked passage of the script.',
  },
  onScreenText: {
    pageTitle: 'on-screen text',
    note: 'The exact words that go on screen, and the script line each one sits under.',
    anchoredLineHeader: 'Anchored line',
  },
  quoteCards: {
    pageTitle: 'quote cards',
    note: 'The words on each card, who said them, and where the script says they came from. These are attributions; nothing here has been checked.',
    cardTextHeader: 'Card text',
    detachedCardNote: 'The line this was pinned to is no longer in the script. Check it before use.',
    translationHeader: 'Translation',
    translationByTemplate: 'Translation: {name}, {date}',
    translationDraft: 'Translation: Draft',
  },
  sourcesTable: {
    pageTitle: 'sources table',
    note: 'The lines linked to a source, then the lines that need one.',
    lineHeader: 'Line',
    sourcesHeader: 'Sources',
    needsHeader: 'Needs a source',
    reasonHeader: 'Reason',
    kinds: {},
  },
  wordingRules: {
    avoidHeading: 'Words we do not use',
    checkHeading: 'Words to check',
    sayInstead: 'Say instead',
  },
  pronunciation: {
    pageTitle: 'pronunciation',
    note: 'How the writer wants each name said.',
    termHeader: 'Term',
    sayItLikeHeader: 'Say it like',
    transliterationHeader: 'Transliteration',
    ipaHeader: 'IPA',
    variantHeader: 'Variant',
  },
  shorts: {
    pageTitle: 'shorts to cut',
    noteTemplate:
      "The sections marked to become a short, with the words written for each. Each one's estimated duration is the script read {basis}",
  },
  captionDraft: {
    titleSuffix: ' — UNTIMED CAPTION DRAFT',
    deleteBeforeUploading: 'Delete before uploading.',
  },
  editorHandoff: {
    titleSuffix: ' — editor handoff',
    readOnlyNotice:
      'The script and everything derived from it, read-only. Nothing in it has been fact checked.',
    namesAndTermsHeading: 'Names and terms',
    alsoWrittenLabel: 'Also written:',
    pronunciationHeading: 'Pronunciation',
    shortsHeading: 'Shorts to cut',
    captionsHeading: 'Captions',
    untitledSection: 'Untitled section',
    removedSection: 'Section removed',
    translatorNoteLabel: 'Note for the translator:',
    doNotTranslateLabel: 'Do not translate:',
    keptAsIsSuffix: '[kept as-is]',
  },
  comments: {
    quotedLineHeader: 'Quoted line',
    noteHeader: 'Note',
    stateHeader: 'State',
    open: 'open',
    resolved: 'resolved',
  },
  teaser: {
    picture: 'Picture',
    caption: 'Caption',
    premiere: 'Premiere time',
  },
  span: '{start} → {end}',
  sectionHeader: 'Section',
  until: { template: 'Until {day}: “{now}”. After: “{words}”.', afterTemplate: 'After {day}: “{words}”.', noteHeader: 'Note' },
  packaging: {
    chosenPrefix: 'CHOSEN: ',
    alsoConsideredPrefix: 'also considered: ',
    testHeading: 'A/B test',
    chaptersTrailerTemplate:
      'These times are the script read {basis} They include any silence the writer wrote in. There is no recording yet; check them against the cut.\n',
  },
  version: {
    panelTemplate: '{label} — V{number} of {total}, saved {date}.',
    unnamedTemplate: 'V{number} of {total}, saved {date}.',
    sinceTemplate:
      'Since V{number} — sections added: {added}, removed: {removed}, changed: {changed}; words: {before} to {after}.',
    unsaved: 'This folder also carries writing done after that version was saved.',
  },
  index: {
    titleSuffix: ' — start here',
    madeFrom: { one: 'Made from the document {names} on {date}.', other: 'Made from {count} documents: {names} on {date}.' },
    // The naming rationale that used to open this paragraph was cut on the owner's
    // second read (ADR 0027 addendum, round two): the packet explaining its own naming
    // scheme is an explanation nobody asked for — the listing shows the names. Only
    // the folder order remains, in the folders' own plain words.
    namingRule:
      'The numbered folders are ordered the way you would use them: the script first, ' +
      'then the packaging, then what the edit needs, then your own working notes, if ' +
      'you chose to send them.',
    capTemplate: 'Up to {counted}.',
    capUnitWords: { graphemes: { other: '{count} characters' }, utf16: { other: '{count} UTF-16 units' }, bytes: { other: '{count} UTF-8 bytes' } },
    notInFolderHeading: 'Not in this folder',
    fileHeader: 'File',
    whatItIsHeader: 'What it is',
    sha256Header: 'SHA-256',
    footer:
      'The SHA-256 under each file’s name is the checksum of that file’s own bytes. Run <code>shasum -a 256 &lt;file&gt;</code> (or <code>Get-FileHash</code> on Windows) and you should get the same value; a different value means the file has changed since it was written. Nothing in this folder has been fact checked; the sources listed are the writer’s attributions.',
    runtimeTemplate: 'This script runs about {runtime}.',
  },
}

/**
 * Fill a chrome TEMPLATE's `{token}` placeholders. Deliberately whole-sentence
 * templates rather than word-by-word concatenation (`prefix + count + suffix`) — a
 * translator needs to be free to reorder `{count}`/`{names}`/`{date}` for a language
 * whose grammar puts them in a different order, which a fixed concatenation order
 * could never allow (the exact trap ICU MessageFormat and every real i18n system exist
 * to avoid). An unknown token is left as literal text rather than silently dropped, so
 * a typo in a catalog entry is visible instead of eating a word.
 */
export function formatChromeTemplate(template: string, vars: Readonly<Record<string, string>>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? (vars[key] as string) : whole))
}

/** What the times of a file were counted at, as one sentence in its language. */
export function paceIn({ wpm, rung, caution, sentence }: PaceBasis, { pace, code }: PublishChrome): string {
  return pace ? formatChromeTemplate(caution ? pace.english : pace[rung], { rate: counted(wpm, code, pace.rate) }) : sentence
}

/**
 * Render `text`'s digits in the chosen language's own numeral family (LEX-015) — the
 * shipped, display-only `toNumerals` map, called here rather than left uncalled. Only
 * Arabic maps to Arabic-Indic today; every other language (including the default)
 * passes its text through unchanged, which is what `toNumerals`'s own `latn` identity
 * case already guarantees.
 */
export function localizeDigits(text: string, language: PublishLanguage): string {
  return language.code === 'ar' ? toNumerals(text, 'arab') : text
}

/**
 * The title a section is DELIVERED under, in the packet's own language (ADR 0219).
 *
 * The packet has always split its words two ways: the WRITER's own, printed exactly as
 * typed, and the studio's own CHROME, which this file translates. A seeded section title
 * sat in neither pile and was treated as the writer's, so a campaign written and handed
 * off in Arabic delivered a copy deck whose Section column read "Proposition" and
 * "Pillar" — words the studio typed into `packs/formats.ts`, not words the writer wrote.
 *
 * THE RULE, and it is the whole mechanism: a section title is the studio's own word only
 * while it is still, character for character, the Format's English label for that
 * section's role. The moment the writer types anything else it is theirs, in any
 * language, and no delivery ever touches it again. So this reads a translation only when
 * all four hold — the section carries a role, the Format declares that role, the title is
 * still that slot's English label, and the slot declares a form for this language — and
 * returns the writer's own title in every other case, which includes every document
 * written before this existed and every English packet.
 *
 * A role word with no attested Arabic form declares none, and its section is delivered
 * under its English label: an untranslated label is honest, an invented one is not
 * (ADR 0219 §4).
 */
export function deliverySectionTitle(
  section: Section,
  format: Format | null | undefined,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
): string {
  const title = section.title
  if (!format || !section.role || language.code === DEFAULT_PUBLISH_LANGUAGE.code) return title
  const slot = format.structureTemplate.find((candidate) => candidate.role === section.role)
  if (!slot || title.trim() !== slot.label) return title
  return slot.labels?.[language.code] ?? title
}

/** The page with its parts named as the packet names them, for a file that takes a title off the page
 *  itself (its chapters, its cues, its shorts). The same page where no title changes. */
export function withDeliveryTitles(doc: StudioDocument, format: Format | null | undefined, language: PublishLanguage | undefined): StudioDocument {
  const sections = doc.sections.map((section) => {
    const title = deliverySectionTitle(section, format, language)
    return title === section.title ? section : { ...section, title }
  })
  return sections.every((section, at) => section === doc.sections[at]) ? doc : { ...doc, sections }
}

/** The same for words that are put out with the work, its chapters in a description or a player: a part is
 *  named in Arabic only where the work is in Arabic too. */
export const withPublishedTitles = (doc: StudioDocument, format: Format | null | undefined, language: PublishLanguage | undefined): StudioDocument =>
  documentIsPredominantlyArabic(doc) ? withDeliveryTitles(doc, format, language) : doc

/** A day as the packet's language writes it: "17 October 2026". The calendar is named because an
 *  Arabic locale can be the Hijri one (ADR 0104). */
export const deliveryDate = (iso: string, language: PublishLanguage): string =>
  inCalendar(
    localizeDigits(new Date(iso).toLocaleDateString(language.code === 'ar' ? 'ar' : 'en-GB', { calendar: 'gregory', ...WHOLE_DAY }), language),
    new Date(iso),
    language,
  )

const WHOLE_DAY = { numberingSystem: 'latn', day: 'numeric', month: 'long', year: 'numeric' } as const

/** A day in the Hijri calendar: "15 Rajab 1448 AH", «١٥ رجب ١٤٤٨ هـ». Umm al-Qura's, Saudi Arabia's
 *  own; a browser without it gives another calendar and says nothing, so it is asked, and the civil
 *  one by arithmetic, a day or two apart at most, stands in. Built from its parts, because Safari
 *  puts a comma in the Arabic one and the others do not. */
function hijriDay(date: Date, language: PublishLanguage): string {
  const arabic = language.code === 'ar'
  const format = (calendar: string) => new Intl.DateTimeFormat(arabic ? 'ar' : 'en-GB', { calendar, ...WHOLE_DAY })
  const own = format('islamic-umalqura')
  const parts = (own.resolvedOptions().calendar === 'islamic-umalqura' ? own : format('islamic-civil')).formatToParts(date)
  const part = (type: string) => parts.find((found) => found.type === type)?.value ?? ''
  return localizeDigits(`${part('day')} ${part('month')} ${part('year')} ${arabic ? 'هـ' : 'AH'}`, language)
}

/**
 * A date the studio writes on what goes out, given its Gregorian words: as they are, in the Hijri
 * calendar, or in both (ADR 0257 VD-19). Arabic puts the Hijri day first and joins the two with
 * «الموافق». `timed` where the words end with the time of day, which a Hijri date then keeps.
 */
export function inCalendar(written: string, date: Date, language: PublishLanguage, timed = false): string {
  // Safari's comma between an Arabic month and its year, which the other browsers do not write.
  const gregorian = written.replace(/،(?= [\d٠-٩]{4}(?![\d٠-٩]))/u, '')
  if (!language.calendar || Number.isNaN(date.getTime())) return gregorian
  const arabic = language.code === 'ar'
  const hijri = hijriDay(date, language)
  if (language.calendar === 'both') return arabic ? `${hijri} الموافق ${gregorian}` : `${gregorian} (${hijri})`
  if (!timed) return hijri
  const time = date.toLocaleTimeString(arabic ? 'ar' : englishLocale(), { hour: 'numeric', minute: '2-digit' })
  return `${hijri}${listComma(language.code)}${localizeDigits(time, language)}`
}
