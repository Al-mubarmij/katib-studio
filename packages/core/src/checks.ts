/**
 * Katib core — the deterministic writing-checks engine.
 *
 * These are PLAIN, PURE heuristics that read a document and surface honest,
 * plainly-labeled observations for the writer to eyeball — never a grade, a
 * score, or a verdict (ADR 0004: "the labels lie" — no fake metrics). A finding
 * says WHAT was noticed and WHERE; the writer decides whether it matters.
 *
 * Every function here is:
 *  - deterministic (no clock, no random, regex only), and
 *  - pure (no I/O), so the whole engine is trivially unit-testable.
 *
 * The word lists are small, opinionated, and commented on purpose. They are
 * craft heuristics, not truth — easy to read, easy to extend by adding a string.
 * Core owns them; nothing here depends on @katib/packs.
 */
import {
  arabicTokenKey,
  ARABIC_BOUNDARY_SOURCE,
  ARABIC_PROCLITIC_SOURCE,
  ARABIC_SKIPPABLE_SOURCE,
  findDetachedWaw,
  findLatinPunctuation,
  findPresentationForms,
  findSpaceBeforePunctuation,
  findTatweelRuns,
} from './arabicText'
import { PREDOMINANTLY_ARABIC_SHARE, updateSection, type Section, type StudioDocument } from './document'
// Read directly rather than through `document.ts`'s wrappers, the posture `publish.ts`
// states for the same two records: this file already takes `StudioDocument` structurally,
// and both readers accept the same shape.
import { deliverablesOf, doNotTranslateForSection } from './documentDeliverables'
import { translationsOf } from './translations'
import { type CheckId, type Format } from './types'
import { foldDigitsToWestern, numeralFamiliesIn, type NumeralSystem } from './numerals'
import {
  packagingOf,
  setPackagingText,
  updatePackagingOption,
  type Packaging,
} from './packaging'
import { arabicScriptShare, ARABIC_SCRIPT, BIDI_CONTROL } from './searchNormalization'
import { findArabicSpellingHits, lexiconWithOwnWords, type ArabicStemLexicon } from './arabicSpelling'
import {
  applyTextEdits,
  arabicOperationEdits,
  type ArabicOperationId,
} from './arabicOperations'
import { constraintsOf, type ActiveConstraint } from './craftInstruments'
import { splitSentences } from './sentences'
import type { QuoteReading } from './exactQuotes'
import type { WrittenForm } from './writtenForms'

/**
 * WHICH CHECKS RUN, AND WHO DECIDES.
 *
 * The closed set itself is `CheckId` in `types.ts` — it moved there when a Format gained
 * the right to declare its own list (ADR 0191), because from that moment it is part of
 * the vocabulary a pack chooses from rather than a private detail of this file.
 *
 * The set splits in two, and the split is the whole of the rule:
 *
 *  · **Declarable.** A check that belongs to some kinds of writing and not others. It
 *    runs when the document's Format names it in `Format.checkIds`, and never otherwise.
 *  · **Universal.** A check whose real condition has nothing to do with what kind of
 *    writing this is. Two members are the Arabic ones, and their condition is
 *    has-Arabic-content, which they test paragraph by paragraph for themselves
 *    (`findBidiHazards`, `findArabicHygiene`). Gating those on a Format would be gating
 *    them on the wrong thing — an Arabic paragraph in a video script is exactly as
 *    bidi-hazardous as one in an advert. The third is the language pair (ADR 0203),
 *    whose condition is that the document carries another language with words in it.
 */
export const DECLARABLE_CHECKS = [
  'filler',
  'echo',
  'weak-opening',
  'number',
  'cliche',
  'filter-word',
  'coverage',
  // The writer's own declared constraints (ADR 0187), landed on main while this seam was
  // being built. Declarable rather than universal: it is silent until the writer pulls a
  // constraint on, and every Format the studio ships declares it, so nothing about it
  // moves — but it is a craft instrument, and the craft catalogue is itself becoming
  // per-project-type data (seam 3), so the Format is where it belongs.
  'constraint',
  'must-say',
  'must-not-say',
  'superlative',
  // Declared here and run beside this engine, over the project's own list and from a module of
  // its own (`writtenForms.ts`, ADR 0257 VD-4).
  'consistency',
  // The same, for a quote whose words are no longer its source's (`exactQuotes.ts`, VD-5).
  'quote',
] as const satisfies readonly CheckId[]

/** The checks no Format declares, because their condition is the text and not the kind. */
export const UNIVERSAL_CHECKS = [
  'bidi',
  'arabic',
  // The language pair (ADR 0203). Universal by this file's own test: its condition is
  // that the document carries another language with words in it, which it reads for
  // itself, and a figure that is in the English and in neither version of the Arabic is
  // exactly as much a difference in an advert as in a video script.
  'translation',
] as const satisfies readonly CheckId[]

/**
 * THE ONE CORRECTION A FINDING KNOWS (ADR 0176).
 *
 * Present only where the finding's own words have exactly ONE correct replacement,
 * decidable from the characters, without a dictionary of meaning and without knowing what
 * the sentence is trying to say — the same rule ADR 0174 wrote for the six operations, and
 * the reason most findings do not carry one. A filler word's fix is a judgement; a space
 * before a closing mark's is a fact.
 */
export interface CheckFindingFix {
  /**
   * The span's text EXACTLY as the check saw it. Carried on the fix rather than left to
   * the caller, because it is what makes a stale fix refusable: findings are a snapshot,
   * the writer keeps typing, and an offset that meant one thing when the checks ran can
   * mean another by the time the button is pressed. A caller that had to supply this
   * could supply the wrong thing; carrying it here means it cannot.
   */
  was: string
  /** What the span becomes. Empty string is a legitimate value: it means "delete this". */
  replacement: string
  /**
   * The result, for the writer to read BEFORE pressing — the whole span as it will stand,
   * never a description of the change. A writer approving a rewrite of their own words has
   * to be able to see the words.
   */
  preview: string
}

export interface CheckFinding {
  /** Which check produced this — one of the CheckId values. */
  check: CheckId
  /** Short human label, e.g. "Filler word". */
  label: string
  /** A plain sentence: what was noticed and where. No verdict. */
  message: string
  /** The section it was found in. */
  sectionId: string
  sectionTitle: string
  /** The offending text with a little surrounding context, for the writer to locate it. */
  snippet: string
  /**
   * WHERE the finding is, in the same UTF-16 offsets as everything else in the studio
   * (ADR 0176) — into the SECTION BODY for a real section, and into that field's own text
   * for a Packaging pseudo-section. Absent only where a check has no one place to point
   * at: Coverage speaks about a whole section.
   *
   * A snippet was never enough for this. It is context-padded and trimmed for reading, so
   * it cannot be searched back to an exact place, and two identical snippets in one
   * paragraph are indistinguishable.
   *
   * ADR 0176 added this and set it only where a FIX also existed, since applying a
   * correction was the only thing that needed it. ADR 0177 needed a second thing — telling
   * one finding from an identical-looking one, so a writer's judgement lands on the right
   * words — and the two English checks it first reached for (Filler, Echoes) had spans
   * they simply were not reporting. So every check that computes a span now carries it,
   * whether or not it knows a fix: a finding that knows where it is has no business
   * keeping it to itself.
   */
  at?: { start: number; end: number }
  /** The correction, where there is exactly one. See `CheckFindingFix`. */
  fix?: CheckFindingFix
  /**
   * THE WORD THIS FINDING COULD NOT FIND IN ANY LIST (ADR 0186).
   *
   * Present only where "this word is mine, and it is spelled correctly" is an answer to
   * the finding — which is the spelling check and nothing else. Every product that ships
   * "Add to Dictionary" puts it on a spelling flag and on no other kind, for the plain
   * reason that a style flag is not answered by teaching a checker a word: deciding
   * whether "just" should go is the writer's work, not a lookup
   * (research/writers-own-words-dictionaries-and-glossaries.md §1).
   *
   * So a row carrying this is offered a second control beside its fix, and the six Arabic
   * hygiene classes — which share this finding's own `check` id — are not, because a
   * tatweel inside a word is not a word a list could know.
   */
  unknownWord?: string
  /** The name this finding is about and the forms the document writes it in (`writtenForms.ts`,
   *  ADR 0257 VD-4): it stands in many places and has no one correction. */
  name?: { entryId: string; forms: readonly WrittenForm[] }
  /** What setting it aside is a judgement on, where that is not the words at one place. */
  ignoredAs?: string
  /** The quote whose words changed, on that finding alone (ADR 0257 VD-5). */
  quote?: QuoteReading
}

/* ------------------------------------------------------------------------- *
 * Word / phrase lists — small, sensible, commented. Heuristics, not truth.
 * ------------------------------------------------------------------------- */

/** Crutch words that usually add nothing — each occurrence is surfaced. */
const FILLER_WORDS = [
  'just',
  'really',
  'very',
  'actually',
  'basically',
  'literally',
  'simply',
  'quite',
] as const

/** Multi-word crutches. Hyphens are normalised to spaces, so no hyphen variants needed. */
const FILLER_PHRASES = ['kind of', 'sort of'] as const

/**
 * Throat-clearing a piece can open with. Matched only at the very start of a
 * section. Longer phrases are preferred over shorter ones ("today i want to"
 * beats "so"). Apostrophes normalise to spaces, hence "today i m going to".
 */
const OPENERS = [
  'today i want to',
  'today i am going to',
  'today i m going to',
  'in this video',
  'in this article',
  'in this post',
  'you know',
  'basically',
  'actually',
  'literally',
  'so',
  'well',
  'okay',
  'alright',
  'just',
  'really',
  'um',
  'uh',
] as const

/** A short list of worn-out clichés. Hyphen/spacing variants collapse via normalise(). */
const CLICHES = [
  'at the end of the day',
  'think outside the box',
  'low hanging fruit', // also catches "low-hanging fruit"
  'game changer', // also catches "game-changer"
  'needle in a haystack',
  'tip of the iceberg',
  'the fact of the matter',
  'when all is said and done',
  'at this point in time',
] as const

/** Perception filters that put a narrator between the reader and the scene. */
const FILTER_WORDS = [
  'saw',
  'felt',
  'noticed',
  'realized',
  'realised',
  'seemed',
  'watched',
  'heard',
  'thought',
  'wondered',
] as const

/**
 * Common, low-signal words skipped by the echo check — repeating "with" or
 * "there" is not the "you used X twice" nudge we mean. (Words shorter than 4
 * letters are already skipped, so only 4+ ones need listing.)
 */
const STOPWORDS = new Set<string>([
  'that', 'this', 'with', 'from', 'have', 'will', 'your', 'they', 'them', 'their',
  'then', 'than', 'what', 'when', 'were', 'where', 'which', 'while', 'would', 'could',
  'should', 'been', 'being', 'into', 'over', 'some', 'such', 'only', 'also', 'just',
  'about', 'there', 'here', 'these', 'those', 'onto', 'upon', 'very', 'much', 'more',
  'most', 'said', 'like', 'them', 'each', 'because',
])

/* ------------------------------------------------------------------------- *
 * The Arabic halves of the same lists — authored from published Arabic authorities,
 * never translated from the English ones above.
 * ------------------------------------------------------------------------- */

/**
 * WHY THESE LISTS ARE NOT TRANSLATIONS, and why two of the five are empty.
 *
 * ADR 0163 shipped an honest note in the Findings panel saying five checks read English
 * word lists and so find nothing in Arabic. Naming the absence was the instance fix. The
 * cause fix is an Arabic list per check — but only where an Arabic authority actually
 * publishes one. A calque of an English filler list is an English list in Arabic
 * letters: جداً is not "very" and ببساطة is not "simply", and nothing published treats
 * them as crutches. So each list below is transcribed from a named source, and where no
 * source exists the list is EMPTY with the reason written beside it. An empty list here
 * is a finding, not a gap waiting to be filled by feel.
 *
 * The sources, all read 2026-09-04 and recorded in
 * `docs/studio/research/arabic-editorial-style-and-language-technology.md`:
 *
 *  · Saudi Aramco, دليل التحرير العربي, 2nd ed. May 2019, ISBN 978-1-64316-653-7.
 *  · Baianat, دليل كتابة المحتوى باللغة العربية, chapter «ممارسات خاطئة», whose section
 *    «كلمات الحشو المطلوب تجنبها» is the one published Arabic padding list found.
 *  · عارف حجاوي، «أساليب الحذف والاختصار، وأدوات البلاغة الصحفية»، معهد الجزيرة للإعلام,
 *    31 January 2023 — the broadcaster's own training arm, and the same practitioner the
 *    corpus already cites twice.
 *
 * THE SHAPE IS DIFFERENT FROM THE ENGLISH ONE, and that is the substantive finding.
 * Arabic authorities do not publish crutch-word lists; they publish PLEONASMS — fixed
 * noun-plus-adjective pairs where the adjective repeats what the noun already means. The
 * classical definition says why: «الحشو ما يتعين أنه الزائد» makes حشو a judgement about
 * one word in one sentence, not a property of a word class. Which is also the cleanest
 * Arabic-side argument for ADR 0004: a finding says "worth a second look", never "wrong".
 */

/**
 * Arabic stopwords for the echo check. Jacques Savoy's Arabic stopword list
 * (University of Neuchâtel CLEF resources, <http://members.unine.ch/jacques.savoy/clef/>),
 * as it ships in Apache Lucene at
 * `lucene/analysis/common/src/resources/org/apache/lucene/analysis/ar/stopwords.txt`
 * — 119 forms, fetched and transcribed 2026-09-04. Its own header states the terms:
 * "This file was created by Jacques Savoy and is distributed under the BSD license."
 * The BSD notice is retained here; that is the whole obligation, and it is why this list
 * and not a larger one is in the app. Taha Zerrouki's `linuxscout/arabicstopwords` ships
 * 24,850 inflected forms and would be the better data, but it is GPL and this app is
 * closed-source and statically bundled (root LICENSE, "All Rights Reserved"), so shipping
 * it would relicense the bundle. Licence, not quality, decided this. The permissive
 * alternatives were audited too and fail on fitness: spaCy's 386-form MIT list is an
 * information-retrieval stoplist, so it drops content words (قال، قالت، يوم، مساء، أبو،
 * ابن، أقل، أكثر) that an echo check exists to show; `stopwords-iso` merges some 35
 * untraceable upstreams; NLTK's Arabic data states no licence at all.
 *
 * The list is deliberately not normalised — Savoy's header says so — and carries both
 * spellings where Arabic has two (أن and ان, إلى and الى, في and فى) and the common
 * clitic-attached forms (ومن، وفي، فيها، بها). That is what makes a 119-row list usable
 * against a matcher that does no morphology.
 *
 * Stated limit: 119 forms is a fraction of Arabic's function-word surface, so an unusual
 * clitic stack (بأنكما) repeating inside the window will surface as a finding. That is the
 * safe direction to be wrong in — the finding says the word repeats, never that it is
 * wrong (ADR 0004), and repetition is a named Arabic device (التكرار under الإطناب), not
 * an error.
 */
const ARABIC_STOPWORDS = new Set<string>([
  'من', 'ومن', 'منها', 'منه', 'في', 'وفي', 'فيها', 'فيه',
  'و', 'ف', 'ثم', 'او', 'أو', 'ب', 'بها', 'به',
  'ا', 'أ', 'اى', 'اي', 'أي', 'أى', 'لا', 'ولا',
  'الا', 'ألا', 'إلا', 'لكن', 'ما', 'وما', 'كما', 'فما',
  'عن', 'مع', 'اذا', 'إذا', 'ان', 'أن', 'إن', 'انها',
  'أنها', 'إنها', 'انه', 'أنه', 'إنه', 'بان', 'بأن', 'فان',
  'فأن', 'وان', 'وأن', 'وإن', 'التى', 'التي', 'الذى', 'الذي',
  'الذين', 'الى', 'الي', 'إلى', 'إلي', 'على', 'عليها', 'عليه',
  'اما', 'أما', 'إما', 'ايضا', 'أيضا', 'كل', 'وكل', 'لم',
  'ولم', 'لن', 'ولن', 'هى', 'هي', 'هو', 'وهى', 'وهي',
  'وهو', 'فهى', 'فهي', 'فهو', 'انت', 'أنت', 'لك', 'لها',
  'له', 'هذه', 'هذا', 'تلك', 'ذلك', 'هناك', 'كانت', 'كان',
  'يكون', 'تكون', 'وكانت', 'وكان', 'غير', 'بعض', 'قد', 'نحو',
  'بين', 'بينما', 'منذ', 'ضمن', 'حيث', 'الان', 'الآن', 'خلال',
  'بعد', 'قبل', 'حتى', 'عند', 'عندما', 'لدى', 'جميع',
])

/**
 * Arabic padding — fixed redundant phrases. Every entry is a multi-word phrase on
 * purpose: the three single-word candidates the sources offer (وغيرهم، جميع، الوحيد) are
 * struck in one sentence being edited rather than declared bad everywhere, and جميع is
 * an ordinary Arabic word that would fire constantly. Phrases also very largely sidestep
 * Arabic morphology, since only the first word of a fixed phrase can take a proclitic.
 */
const ARABIC_FILLER_PHRASES = [
  // Baianat, «كلمات الحشو المطلوب تجنبها». The first, third and fifth are also in Hijawi,
  // independently — three items two unrelated Arabic sources arrived at separately.
  'الضروريات الأساسية', // "basic necessities" — ضروريات already means what is necessary
  'المبالغ المالية', // "financial sums" — a مبلغ is already a sum of money
  'القصيدة الشعرية', // "poetic poem"
  'الأبيات الشعرية', // "poetic verses"
  'لغز محير', // "puzzling riddle"
  'ورشة العمل', // "work workshop" — the guide's correction is ورشة alone
  'سوف لن', // "will will-not" — لن already carries future and negation
  // Hijawi, معهد الجزيرة للإعلام.
  'تراجع إلى الخلف', // "retreated backwards" — تراجع is already backwards
  'ما زلنا نواصل', // "we still continue to continue"
  'مفاجأة غير متوقعة', // "unexpected surprise"
  'واحد ووحيد', // "one and only"
  'وما إلى ذلك', // a closing tic; he names it a fear of leaving something out
  'وغير ذلك', // the same tic
] as const

/**
 * Arabic openings, each with the rule its own authority states — so the finding can name
 * the reason instead of asserting "throat-clearing", which is an English judgement.
 *
 * ONE ENTRY IS DELIBERATELY ABSENT AND MUST STAY ABSENT: a sentence-initial و. Opening an
 * Arabic sentence with و is normal and correct — واو الاستئناف is a standard connective
 * and Arabic prose chains sentences with it as a matter of course. The English instinct
 * that a leading conjunction is throat-clearing is simply false here, and porting "so"
 * and "well" across would produce a wrong finding on almost every Arabic paragraph.
 *
 * Also absent: any Arabic counterpart to "in this video" or "today I want to". Nothing
 * published was found on worn openings of an Arabic script or broadcast item, and the
 * spoken half of the English list (um, uh, you know) has no Arabic source either.
 */
const ARABIC_OPENERS: readonly { readonly opener: string; readonly why: string }[] = [
  {
    opener: 'إن',
    why: 'Saudi Aramco’s Arabic style guide rules against opening a sentence with the intensifying إنّ where nothing is being intensified',
  },
  {
    opener: 'هناك',
    why: 'the existential هناك displaces the real subject; the Baianat guide rewrites «هناك خطأ في الجملة» as «في الجملة خطأ»',
  },
  {
    opener: 'هي',
    why: 'a copular هي between subject and predicate is padding in Arabic; Hijawi strikes it in «مكافحة الفساد هي إحدى الخطوات»',
  },
]

/**
 * EMPTY ON PURPOSE — Arabic clichés. Three independent Arabic authorities name the
 * category and not one publishes an enumeration: Hijawi's «الرواسم والكليشيهات», which he
 * puts at 95% of the criticism levelled at journalists; Aramco's النزعة الخطابية; and the
 * classical الحشو / الإطناب / الركاكة. A named disease with no published list of symptoms
 * is not a check. Fill this only from a real Arabic source, never by translating CLICHES.
 */
const ARABIC_CLICHES: readonly string[] = []

/**
 * EMPTY ON PURPOSE, and this one should probably stay empty forever. No Arabic authority
 * names the filter-word concept, and the words that would go in the list are أفعال القلوب
 * — a named grammatical class (علم، وجد، رأى، ظنَّ، حسب، خال، زعم، عدَّ) that governs two
 * objects. Flagging them flags Arabic syntax. They are also the hardest thing here to
 * match: verbs inflect for person, number, gender, tense and mood, and unlike every other
 * list on this page they have no fixed phrase form to hide the morphology behind.
 */
const ARABIC_FILTER_WORDS: readonly string[] = []

/** How close (in words) two uses of the same word must be to read as an echo. */
const ECHO_WINDOW = 40

/** How close (in characters) two figures must be to be "nearby" for a consistency nudge. */
const NUMBER_NEARBY_CHARS = 60

/**
 * A non-empty section reads as a "stub" when its length is under this fraction of
 * the piece's average section length (a quarter — clearly, not marginally, shorter).
 */
const STUB_FRACTION = 0.25

/**
 * The stub comparison only runs once the piece has at least this many sections with
 * real bodies — below that an "average" is meaningless and a short first draft would
 * be nagged for no reason.
 */
const COVERAGE_MIN_BODIES = 3

/**
 * Numeric claims: an optional `$`, digits (with commas / a decimal), and an
 * optional unit suffix. The unit's trailing `(?![a-z])` stops "5 monsters" from
 * reading as "5 m". Kept as a source string so a fresh, state-free RegExp is
 * built per call (deterministic — no shared lastIndex).
 */
/**
 * A decimal digit in ANY of the three families a bilingual script actually uses — Western
 * `0-9`, Arabic-Indic `٠-٩` (U+0660–U+0669) and Extended Arabic-Indic `۰-۹`
 * (U+06F0–U+06F9), the same CLDR families `numerals.ts` already owns the ranges for.
 *
 * This was `\\d` until 2026-09-03, which in a JavaScript RegExp means ASCII `[0-9]` and
 * nothing else — so every figure in a script written with Arabic-Indic digits was
 * invisible to the number check, in a studio whose whole point is that it works in both
 * languages. Grouping and decimal separators are widened the same way: Arabic writes them
 * as `٬` (U+066C) and `٫` (U+066B), and the percent sign as `٪` (U+066A).
 */
const DIGIT = '[0-9\u0660-\u0669\u06F0-\u06F9]'
const GROUPING = '[,\u066C]'
const DECIMAL_POINT = '[.\u066B]'

const NUMBER_SRC =
  `\\$?${DIGIT}(?:${DIGIT}|${GROUPING})*(?:${DECIMAL_POINT}${DIGIT}+)?` +
  '(?:\\s?(?:%|\u066A|percent|k|m|bn|b|million|billion|thousand)(?![a-z]))?'

/* ------------------------------------------------------------------------- *
 * Small shared helpers.
 * ------------------------------------------------------------------------- */

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** A letter, a mark or a digit — what stays a word character in `normalize` below. */
const WORD_CHARACTER = /[\p{L}\p{M}\p{N}]/u

/**
 * A length-preserving, lowercased copy of the text where every character that is not
 * part of a word becomes a space. Because it is the SAME length as the original, match
 * indices found here map straight back onto the original for snippets, and
 * hyphens/apostrophes/punctuation collapse to word boundaries for phrase search.
 *
 * UNTIL 2026-09-04 THIS KEPT `[a-z0-9]` AND NOTHING ELSE, which meant every Arabic
 * letter became a space and the five list-driven checks below saw an Arabic manuscript
 * as one long run of whitespace. They did not report Arabic badly; they had no tokens at
 * all. ADR 0163 stated that absence honestly in the Findings panel and left the cause;
 * this is the cause. Arabic letters, Arabic marks and Arabic-Indic digits now survive
 * the fold, and Arabic punctuation (، ؛ ؟) becomes a boundary the same way a Latin comma
 * does. For text that is entirely ASCII the output is byte-identical to before.
 */
function normalize(text: string): string {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const character = text.charAt(i)
    const lower = character.toLowerCase()
    if (lower.length === 1 && /[a-z0-9]/.test(lower)) {
      out += lower
      continue
    }
    out += ARABIC_SCRIPT.test(character) && WORD_CHARACTER.test(character) ? character : ' '
  }
  return out
}

/**
 * A word-bounded RegExp for a single word or a multi-word phrase, run over normalise()
 * output. Two shapes, because the two scripts need different boundaries and Arabic needs
 * to be matched through its marks and its attached prefixes (`arabicText.ts` §8 holds the
 * character facts and the source that each piece is transcribed from).
 */
function phraseRegex(phrase: string): RegExp {
  const words = phrase.trim().split(/\s+/)
  if (!ARABIC_SCRIPT.test(phrase)) {
    const parts = words.map(escapeRegExp).join('\\s+')
    return new RegExp(`(?<![a-z0-9])${parts}(?![a-z0-9])`, 'g')
  }
  const throughMarks = (word: string) =>
    [...word].map(escapeRegExp).join(ARABIC_SKIPPABLE_SOURCE)
  const body = words
    .map((word, index) =>
      index === 0 ? `${ARABIC_PROCLITIC_SOURCE}${throughMarks(word)}` : throughMarks(word),
    )
    .join('\\s+')
  return new RegExp(
    `(?<!${ARABIC_BOUNDARY_SOURCE})${body}(?!${ARABIC_BOUNDARY_SOURCE})`,
    'gu',
  )
}

interface Span {
  start: number
  end: number
}

/** All occurrences of any of `phrases` in `normalized`, as char spans, in reading order. */
function phraseSpans(normalized: string, phrases: readonly string[]): Span[] {
  const spans: Span[] = []
  for (const phrase of phrases) {
    const re = phraseRegex(phrase)
    let m: RegExpExecArray | null
    while ((m = re.exec(normalized)) !== null) {
      spans.push({ start: m.index, end: m.index + m[0].length })
      if (m.index === re.lastIndex) re.lastIndex++ // guard against a zero-width loop
    }
  }
  spans.sort((a, b) => a.start - b.start)
  return spans
}

/**
 * A readable excerpt around [start, end): a little context on each side, expanded
 * out to word boundaries, whitespace collapsed, with "…" where it was trimmed.
 */
function contextSnippet(text: string, start: number, end: number, radius = 28): string {
  const len = text.length
  let a = Math.max(0, start - radius)
  let b = Math.min(len, end + radius)
  while (a > 0 && /\S/.test(text.charAt(a - 1))) a-- // don't cut a word on the left
  while (b < len && /\S/.test(text.charAt(b))) b++ // …or the right
  const slice = text.slice(a, b).replace(/\s+/g, ' ').trim()
  return `${a > 0 ? '… ' : ''}${slice}${b < len ? ' …' : ''}`
}

function makeFinding(
  check: CheckId,
  label: string,
  sectionId: string,
  sectionTitle: string,
  message: string,
  snippet: string,
  // Both optional and both residue-free: a check that knows neither produces exactly the
  // object it produced before ADR 0176, so nothing downstream can tell a finding without
  // a place from one written before places existed. Since ADR 0177 the only check that
  // knows no place is Coverage, whose subject is a whole section rather than any words
  // in it.
  at?: { start: number; end: number },
  fix?: CheckFindingFix,
  unknownWord?: string,
): CheckFinding {
  const finding: CheckFinding = { check, label, message, sectionId, sectionTitle, snippet }
  if (at) finding.at = at
  if (fix) finding.fix = fix
  if (unknownWord) finding.unknownWord = unknownWord
  return finding
}

/**
 * A finding the JOB makes rather than a passage (ADR 0193) - the one door
 * `jobFindings.ts` builds its rows through, so every finding in the studio is minted in
 * this file and carries the same shape.
 *
 * The snippet is the anchor section's own opening, exactly as Coverage's is: a job-wide
 * observation is about a document or a slot, so there is no offending span to quote.
 */
export function makeJobFinding(
  check: CheckId,
  label: string,
  section: Pick<Section, 'id' | 'title' | 'body'>,
  message: string,
): CheckFinding {
  return makeFinding(check, label, section.id, section.title, message, contextSnippet(section.body, 0, 0))
}

/** Is the position the start of a sentence (start of text, or just after . ! ? ; :)? */
function isSentenceInitial(text: string, start: number): boolean {
  let i = start - 1
  while (i >= 0 && /\s/.test(text.charAt(i))) i--
  if (i < 0) return true
  return /[.!?;:]/.test(text.charAt(i))
}

/* ------------------------------------------------------------------------- *
 * The individual checks. Each takes ONE (sectionId, sectionTitle, text) and
 * returns findings for it, in reading order.
 * ------------------------------------------------------------------------- */

/**
 * Official Unicode names for the `Bidi_Control` characters (UAX #9 / UnicodeData.txt) —
 * U+061C plus the legacy embeddings/overrides (202A-202E) and the modern isolates
 * (2066-2069). `Bidi_Control` is exactly this set, so every codepoint `BIDI_CONTROL` can
 * match has a name here; the fallback exists only in case a future Unicode version
 * widens the property.
 */
const BIDI_CONTROL_NAMES: Readonly<Record<number, string>> = {
  0x061c: 'ARABIC LETTER MARK',
  0x200e: 'LEFT-TO-RIGHT MARK',
  0x200f: 'RIGHT-TO-LEFT MARK',
  0x202a: 'LEFT-TO-RIGHT EMBEDDING',
  0x202b: 'RIGHT-TO-LEFT EMBEDDING',
  0x202c: 'POP DIRECTIONAL FORMATTING',
  0x202d: 'LEFT-TO-RIGHT OVERRIDE',
  0x202e: 'RIGHT-TO-LEFT OVERRIDE',
  0x2066: 'LEFT-TO-RIGHT ISOLATE',
  0x2067: 'RIGHT-TO-LEFT ISOLATE',
  0x2068: 'FIRST STRONG ISOLATE',
  0x2069: 'POP DIRECTIONAL ISOLATE',
}

/** A run of plain Latin letters / Western digits — what needs isolating inside RTL text. */
const LATIN_OR_DIGIT_RUN = /[A-Za-z0-9]+/

/** Paragraphs split the same way the canvas does — on a blank line (`splitBody`, `sync.ts`). */
const PARAGRAPH_SPLIT = /(\n{2,})/

/** `U+XXXX NAME`, the form Unicode's own charts use, for a bidi-control finding's message. */
function bidiControlName(codePoint: number): string {
  const hex = codePoint.toString(16).toUpperCase().padStart(4, '0')
  return `U+${hex} ${BIDI_CONTROL_NAMES[codePoint] ?? 'BIDI CONTROL CHARACTER'}`
}

/**
 * RTL/bidi hygiene (COMIC-010) — two read-only hazard classes over the section's own text,
 * never a fix (ADR 0004): (i) an invisible bidi control/format character, one finding per
 * occurrence, named and located; (ii) a Latin/digit run sitting un-isolated inside an
 * Arabic-dominant paragraph, ONE finding per paragraph (not per run/word — kept low-noise
 * on purpose). "Arabic-dominant" reuses the same share and threshold the manuscript-level
 * `documentIsPredominantlyArabic` already uses (`PREDOMINANTLY_ARABIC_SHARE`, ADR 0042 §2),
 * so a paragraph is judged by the identical rule the rest of the app judges the document by.
 * `Section.body` never contains isolate characters by construction (ADR 0035 keeps marks
 * beside the string, never in it), so any Latin/digit run found here IS un-isolated —
 * nothing more to check. See `research/rtl-and-localization.md` for the sources.
 */
export function findBidiHazards(sectionId: string, sectionTitle: string, text: string): CheckFinding[] {
  if (!text.trim()) return []
  const out: CheckFinding[] = []

  // (i) Every invisible bidi control/format character, named and located.
  let offset = 0
  for (const ch of text) {
    if (BIDI_CONTROL.test(ch)) {
      out.push(
        makeFinding(
          'bidi',
          'Bidi',
          sectionId,
          sectionTitle,
          `A hidden bidi control character (${bidiControlName(ch.codePointAt(0) ?? 0)}) appears in "${sectionTitle}".`,
          contextSnippet(text, offset, offset + ch.length),
        ),
      )
    }
    offset += ch.length
  }

  // (ii) A Latin/digit run un-isolated inside an Arabic-dominant paragraph — one finding
  // per paragraph. The capturing split keeps the separators, so offsets stay exact
  // (the same shape `sync.ts`'s `splitBody`/`joinBody` use).
  let paraStart = 0
  const parts = text.split(PARAGRAPH_SPLIT)
  for (let i = 0; i < parts.length; i += 2) {
    const para = parts[i] ?? ''
    if (para.trim() && arabicScriptShare(para) > PREDOMINANTLY_ARABIC_SHARE) {
      const run = LATIN_OR_DIGIT_RUN.exec(para)
      if (run) {
        out.push(
          makeFinding(
            'bidi',
            'Bidi',
            sectionId,
            sectionTitle,
            `A Latin/number run sits un-isolated inside an Arabic paragraph in "${sectionTitle}".`,
            contextSnippet(text, paraStart + run.index, paraStart + run.index + run[0].length),
          ),
        )
      }
    }
    paraStart += para.length + (parts[i + 1]?.length ?? 0)
  }

  return out
}

/**
 * The SAME check (`findBidiHazards`), run over Packaging's own text (ROOM-007,
 * `reference/p6-grounding-2026-08-22.md` §2) — no new detection logic, only a missing
 * CALLER. `runChecks` only ever walks `doc.sections`, so a title, a thumbnail text, the
 * description or the tags were invisible to this engine even though they are exactly
 * the kind of writer-typed text the mechanism already judges. Each field gets its own
 * pseudo-section id/label, purely so a finding still names WHERE it is; nothing here
 * writes those ids anywhere or treats Packaging as a section.
 *
 * No gate on "is this project Arabic": `findBidiHazards` already gates itself, per
 * PARAGRAPH, on whether that field's own text is Arabic-dominant — the universal
 * condition CLAUDE.md's data-per-type rule asks for, matching the manuscript check's
 * own precedent exactly.
 */
export function findPackagingBidiHazards(packaging: Packaging): CheckFinding[] {
  return packagingTextFields(packaging).flatMap((field) =>
    findBidiHazards(field.id, field.label, field.text),
  )
}

/**
 * The writer-typed text Packaging holds, each field with the pseudo-section id and label a
 * finding names it by. Extracted so the two checks that run over Packaging walk ONE list:
 * a field added to Packaging and forgotten in a second copy of this walk is exactly the
 * gap ROOM-007 found in the first place.
 */
function packagingTextFields(
  packaging: Packaging,
): { id: string; label: string; text: string }[] {
  return [
    { id: 'packaging:description', label: 'Description', text: packaging.description },
    { id: 'packaging:tags', label: 'Tags', text: packaging.tags },
    ...packaging.titles.map((option, index) => ({
      id: `packaging:title:${option.id}`,
      label: `Title ${index + 1}`,
      text: option.text,
    })),
    ...packaging.thumbnailTexts.map((option, index) => ({
      id: `packaging:thumbnailText:${option.id}`,
      label: `Thumbnail text ${index + 1}`,
      text: option.text,
    })),
  ]
}

/* ------------------------------------------------------------------------- *
 * Arabic hygiene — the character-level facts, over Arabic-dominant paragraphs.
 * ------------------------------------------------------------------------- */

/** The plain family names a finding uses. The codepoint ranges live in `numerals.ts`. */
const NUMERAL_FAMILY_LABELS: Record<NumeralSystem, string> = {
  latn: 'Western 0–9',
  arab: 'Arabic-Indic ٠–٩',
  arabext: 'Extended Arabic-Indic ۰–۹',
}

/**
 * The Arabic character checks — six read-only classes over the section's own text, never
 * a fix (ADR 0004), gated exactly the way `findBidiHazards` gates itself: per PARAGRAPH,
 * on whether that paragraph's own text is Arabic-dominant (`PREDOMINANTLY_ARABIC_SHARE`,
 * the same share the manuscript-level `documentIsPredominantlyArabic` judges by). No
 * project type carries this and no pack declares it: the real condition is has-Arabic-
 * content, which is the universal gate CLAUDE.md's feature-availability rule asks for.
 *
 * WHY THESE SIX AND NOT MORE. Each one is a fact about the CHARACTERS, decidable without
 * a dictionary: four independent Arabic normalizers implement the same short list, and
 * two published Arabic style authorities rule on the same items
 * (`research/arabic-editorial-style-and-language-technology.md`,
 * `research/arabic-script-standards-and-typography.md`). The two punctuation classes have
 * a third, first-party authority: Netflix's Arabic Timed Text Style Guide states "no space
 * before commas, interrogation marks or exclamation marks", and the standards pass records
 * that a check reading "an ASCII `,`, `;` or `?` inside Arabic prose is probably wrong" is
 * well founded (`research/arabic-read-aloud-and-handoff.md`). The
 * word-level rules Microsoft Word ships as its three Arabic Proofing checkboxes — is this
 * alef missing a hamza, is this haa really a taa marbuta, is this alef maqsura really a
 * yaa — are deliberately absent: they need a lexicon, and there is none here to consult.
 *
 * NOISE. The same split `findBidiHazards` uses: a specific pasted-in character class gets
 * one finding per RUN (presentation forms), and everything that a writer does habitually
 * gets ONE finding per paragraph, so a paragraph typed with Latin commas throughout says
 * so once. Nothing here is ever corrected — the four tools this list comes from normalise
 * FOR MACHINES and destroy the distinction on purpose; a writer's tatweel may be their own
 * (W3C ALReq §7.3 records elongation as notation for a drawn-out sound), so it is shown,
 * not removed.
 */
export function findArabicHygiene(
  sectionId: string,
  sectionTitle: string,
  text: string,
): CheckFinding[] {
  if (!text.trim()) return []
  const out: CheckFinding[] = []
  /**
   * One finding. `replacement` is what the span BECOMES, and is given only where the
   * answer is a fact about the characters (ADR 0176) — every caller below that omits it
   * is a class whose correction would be a judgement, and each says so at its own site.
   * An unchanged replacement is dropped rather than offered, so a "fix" can never be a
   * button that does nothing.
   */
  const say = (message: string, start: number, end: number, replacement?: string) => {
    const was = text.slice(start, end)
    const fix =
      replacement === undefined || replacement === was
        ? undefined
        : { was, replacement, preview: replacement }
    out.push(
      makeFinding(
        'arabic',
        'Arabic',
        sectionId,
        sectionTitle,
        message,
        contextSnippet(text, start, end),
        { start, end },
        fix,
      ),
    )
  }

  /**
   * The correction for the three classes an ADR 0174 operation already transforms, taken
   * FROM that operation rather than written a second time here. `arabicOperationEdits` is
   * the one implementation of each rule; running it over just this span is what makes the
   * per-place fix and the whole-script sweep incapable of disagreeing.
   */
  const byOperation = (op: ArabicOperationId, slice: string) =>
    applyTextEdits(slice, arabicOperationEdits(op, slice))

  let paraStart = 0
  const parts = text.split(PARAGRAPH_SPLIT)
  for (let i = 0; i < parts.length; i += 2) {
    const para = parts[i] ?? ''
    const at = paraStart
    paraStart += para.length + (parts[i + 1]?.length ?? 0)
    if (!para.trim() || arabicScriptShare(para) <= PREDOMINANTLY_ARABIC_SHARE) continue

    // (i) Shaped presentation forms — one per run, because a run is one paste.
    for (const span of findPresentationForms(para)) {
      say(
        `Shaped presentation-form characters (U+FE70–U+FEFC) stand in for ordinary Arabic letters in "${sectionTitle}".`,
        at + span.start,
        at + span.end,
        byOperation('unshape-letters', para.slice(span.start, span.end)),
      )
    }

    // (ii) Tatweel — one per paragraph; a decorated word carries several of them.
    const tatweel = findTatweelRuns(para)[0]
    if (tatweel) {
      say(
        `A tatweel (ـ U+0640) stretches a word in "${sectionTitle}".`,
        at + tatweel.start,
        at + tatweel.end,
        byOperation('remove-tatweel', para.slice(tatweel.start, tatweel.end)),
      )
    }

    // (iii) Latin punctuation Arabic writes its own way — one per paragraph per character.
    const seenPunctuation = new Set<string>()
    for (const hit of findLatinPunctuation(para)) {
      if (seenPunctuation.has(hit.latin)) continue
      seenPunctuation.add(hit.latin)
      say(
        `A Latin "${hit.latin}" sits in an Arabic sentence in "${sectionTitle}"; Arabic writes ${hit.arabic} (${hit.name}).`,
        at + hit.start,
        at + hit.end,
        byOperation('arabic-punctuation', para.slice(hit.start, hit.end)),
      )
    }

    // (iv) A space before a closing mark — one per paragraph.
    const spaced = findSpaceBeforePunctuation(para)[0]
    if (spaced) {
      // The span is the whitespace AND the mark, so the correction is the mark standing
      // alone. Not an ADR 0174 operation — none of the six deletes a space — and the one
      // place this rule is written, beside the detector that found it. If the mark is
      // also a Latin twin, the punctuation class above raises its own finding for that:
      // one finding, one fix, never two changes behind one press.
      say(
        `A space sits before a closing mark in "${sectionTitle}".`,
        at + spaced.start,
        at + spaced.end,
        para.slice(spaced.end - 1, spaced.end),
      )
    }

    // (v) A conjunction waw left standing alone — one per paragraph.
    const waw = findDetachedWaw(para)[0]
    if (waw) {
      // The span is the waw and the whitespace that detached it; joining it back to the
      // word it introduces is simply dropping that whitespace.
      say(
        `A conjunction و stands apart from its word in "${sectionTitle}".`,
        at + waw.start,
        at + waw.end,
        para.slice(waw.start, waw.start + 1),
      )
    }

    // (vi) Two digit families in one paragraph — one finding, naming both.
    const families = numeralFamiliesIn(para)
    if (families.length > 1) {
      const first = para.search(/[0-9\u0660-\u0669\u06F0-\u06F9]/)
      // NO FIX, deliberately, and the only class here without one: which family should
      // win is the writer's decision, not a fact about the characters. Both conversions
      // exist as commands (ADR 0174) precisely because a person has to choose.
      say(
        `Two digit families appear in the same paragraph in "${sectionTitle}": ${families
          .map((family) => NUMERAL_FAMILY_LABELS[family])
          .join(' and ')}.`,
        at + Math.max(0, first),
        at + Math.max(1, first + 1),
      )
    }
  }

  return out
}

/** The SAME Arabic checks, run over Packaging's own writer-typed text — see `findPackagingBidiHazards`. */
export function findPackagingArabicHygiene(packaging: Packaging): CheckFinding[] {
  return packagingTextFields(packaging).flatMap((field) =>
    findArabicHygiene(field.id, field.label, field.text),
  )
}

/* ------------------------------------------------------------------------- *
 * The copy checks — the job's own terms, read out of the brief (ADR 0191).
 * ------------------------------------------------------------------------- */

/**
 * The terms in one brief field, one per line.
 *
 * A must-say list is written the way every list a person keeps is written: one item to a
 * line, sometimes with a dash or a bullet in front of it because that is what people do
 * in a text box. So a line IS an item, a blank line is nothing, and a leading bullet or
 * number is stripped rather than searched for in the copy — a writer who types "- Prices
 * include VAT" means the sentence, not the hyphen.
 *
 * Nothing else is parsed. There is no syntax here to learn and none to get wrong: no
 * marker that turns a line into a must-NOT-say (the brief has a second field for that,
 * `mustNotSayFieldId`), no quoting, no wildcards. An item is matched as the words it is,
 * through the same matcher every other check uses.
 */
export function briefTerms(text: string): string[] {
  const out: string[] = []
  for (const raw of text.split(/\r?\n/)) {
    // A leading list marker a person types by hand: -, –, —, *, •, or "1." / "1)".
    const line = raw.trim().replace(/^(?:[-–—*•·]|\d+[.)])\s+/, '').trim()
    if (line === '') continue
    // A line with no word character in either script cannot be matched (`phraseRegex`
    // would compile to a zero-width pattern), so it is not a term. A row of dashes used
    // as a separator lands here. Both scripts, because `normalize` keeps both.
    const folded = normalize(line)
    if (!/[a-z0-9]/.test(folded) && !ARABIC_SCRIPT.test(folded)) continue
    if (!out.includes(line)) out.push(line)
  }
  return out
}

/**
 * SUPERLATIVES — the recurring claim words, and why the list is five words long.
 *
 * NO AUTHORITY ANYWHERE PUBLISHES A LIST. The discovery pass behind this check
 * (`research/superlative-and-unsupported-claims.md`) went looking for one across the FTC,
 * the US NAD, the UK ASA and CAP Code, the EU's UCPD, the UAE's National Media Council,
 * Saudi Arabia's CITC/GCAM/MCI and Egypt's consumer-protection law, and every one of them
 * states a PRINCIPLE instead: a superlative is actionable when a reader would take it as
 * an objective, measurable claim, and puffery when they would not — so the same word is
 * either, depending on what stands around it. The EU's Annex I is a real 31-item
 * blacklist and blacklists deceptive PRACTICES, never vocabulary.
 *
 * SO THE LIST IS NOT DERIVED FROM A RULE — it is the set of terms ONE regulator has
 * thought worth its own guidance page. The UK ASA/CAP publishes named interpretive pages
 * for "Best", "No. 1", "Leading", "Premier" and "Best-selling", which is the closest
 * thing to an enumeration that exists, and those five are exactly what is here. Nothing
 * was added to round the list out: "world-class", "revolutionary" and "unrivalled" are
 * the obvious next words and not one of them is published by anybody, which is where a
 * craft heuristic would quietly become an invention. The ASA's sixth page, "Parity and
 * top parity", names a SHAPE of claim ("as good as any other") rather than a word, so
 * there is nothing here to match on.
 *
 * WHAT THE EVIDENCE IS WORTH, stated rather than implied: this environment's network
 * policy blocks `asa.org.uk` outright, so the pages are known through search results and
 * were not read first-hand. The entry says so at its head. That is why the finding states
 * only what it can see — that the word is there — and never what a regulator would make
 * of it: a check that quoted guidance nobody in this repository has read would be
 * inventing the one thing it is for.
 */
const SUPERLATIVES = ['best', 'leading', 'premier'] as const

/** The same list's multi-word members. Hyphens normalise to spaces, so one spelling each. */
const SUPERLATIVE_PHRASES = ['best selling', 'no 1', 'number one'] as const

/**
 * EMPTY ON PURPOSE, and never to be filled by translating the list above.
 *
 * The same pass searched in Arabic and across the Gulf and Egyptian regulators for an
 * Arabic enumeration or an Arabic doctrine of puffery, and found neither: the region's
 * codes state the international principle in Arabic statute and stop. Translating "best"
 * into أفضل would be this file inventing an Arabic authority, which is exactly what
 * `ARABIC_CLICHES` and `ARABIC_FILTER_WORDS` above refuse for the same reason. The
 * Findings panel names this check in its standing line about what reads English only, so
 * an Arabic writer meets a stated silence rather than a clean pass (ADR 0163).
 */
const ARABIC_SUPERLATIVES: readonly string[] = []

/**
 * The superlatives, one finding per occurrence — the identical shape as Filler above,
 * and deliberately so: a plainly-labelled "this word is here", never a verdict on the
 * claim (ADR 0004). Whether "the best coffee in town" is puffery or a claim needing
 * evidence is the writer's judgement and a regulator's, and the studio has no business
 * having an opinion about it.
 */
export function findSuperlatives(
  sectionId: string,
  sectionTitle: string,
  text: string,
): CheckFinding[] {
  if (!text.trim()) return []
  const norm = normalize(text)
  // "best" is inside "best-selling", so the longer match wins and the writer is told
  // about that place once.
  const spans = dropContainedSpans(
    phraseSpans(norm, [...SUPERLATIVES, ...SUPERLATIVE_PHRASES, ...ARABIC_SUPERLATIVES]).map(
      (span) => ({ span }),
    ),
  )
    .map(({ span }) => span)
    .filter((span) => {
    // "leading" is a verb far more often than it is a claim — "leading to", "leading the
    // reader". One light rule, the same kind and the same honesty as Filler's rule for a
    // sentence-initial "That": it takes the commonest verb reading out and nothing more,
    // so this check still over-reports and still under-reports, and says so.
    const word = norm.slice(span.start, span.end)
    return !(word === 'leading' && /^\s+to(?![a-z0-9])/.test(norm.slice(span.end)))
  })
  return spans.map((span) =>
    makeFinding(
      'superlative',
      'Superlatives',
      sectionId,
      sectionTitle,
      `The superlative "${text.slice(span.start, span.end)}" appears in "${sectionTitle}".`,
      contextSnippet(text, span.start, span.end),
    ),
  )
}

/**
 * The spans one term found, folded the way every other check folds its words.
 *
 * A brief's terms are the WRITER's text — "Prices include VAT", not a lowercase constant
 * — and `phraseSpans` matches against `normalize`'s output, so the term has to make the
 * same journey the copy did or a capital letter alone would hide it. Length-preserving,
 * so the spans still point into the raw text.
 */
function termSpans(normalizedText: string, term: string): Span[] {
  const folded = normalize(term).trim()
  return folded === '' ? [] : phraseSpans(normalizedText, [folded])
}

/**
 * Drop a span that sits INSIDE another, keeping the longer.
 *
 * Two terms can find the same words — "best" inside "best-selling", "a cure" inside the
 * writer's own "cure". Reporting both is telling the writer twice about one place, and
 * the longer match is the one that says more, so it is the one that stays. Ties (two
 * terms matching the identical span) keep the first, which is the order the list was
 * written in.
 */
function dropContainedSpans<T extends { span: Span }>(hits: readonly T[]): T[] {
  return hits.filter((hit, i) =>
    !hits.some(
      (other, j) =>
        j !== i &&
        other.span.start <= hit.span.start &&
        other.span.end >= hit.span.end &&
        // A strictly bigger span wins; an identical one wins only if it came first.
        (other.span.end - other.span.start > hit.span.end - hit.span.start || j < i),
    ),
  )
}

/**
 * MUST SAY — a term the brief says the copy has to carry, and this document does not.
 *
 * A DOCUMENT-level observation, and the only one in this engine that is: absence has no
 * place in the text to point at, so it points at the brief instead. The finding's
 * `sectionId` is the pseudo-section `brief:must-say`, the same device the Packaging
 * checks already use to say where a finding is when it is not in a section
 * (`packagingTextFields`), and the studio takes the writer to the Brief when the row is
 * clicked — to the line that asks for it, which is the one place the answer is.
 *
 * Titles count as the document saying it: a legal line that runs as a heading runs.
 *
 * Per DOCUMENT, not per campaign, because that is the pain — "a must-say phrase missing
 * from ONE asset" (`reference/copywriting-studio/01-pains-and-answers.md` §10). Eight
 * assets missing the same line is eight findings, one in each, and each is true.
 */
export function findMustSay(doc: StudioDocument, terms: readonly string[]): CheckFinding[] {
  if (terms.length === 0) return []
  const whole = normalize(doc.sections.map((section) => `${section.title}\n${section.body}`).join('\n\n'))
  return terms
    .filter((term) => termSpans(whole, term).length === 0)
    .map((term) =>
      makeFinding(
        'must-say',
        'Must say',
        'brief:must-say',
        'Brief',
        `The must-say line "${term}" does not appear in this document.`,
        term,
      ),
    )
}

/**
 * MUST NOT SAY — a term the brief rules out, standing in the copy.
 *
 * The mirror of the check above and the ordinary shape of every other check in this file:
 * one finding per occurrence, in the section it is in, with the words around it. Presence
 * has a place, so it says the place.
 */
export function findMustNotSay(
  sectionId: string,
  sectionTitle: string,
  text: string,
  terms: readonly string[],
): CheckFinding[] {
  if (terms.length === 0 || !text.trim()) return []
  const norm = normalize(text)
  // Gathered with the term that found each one, then sorted by PLACE — the reading order
  // every other check in this file reports in. Sorting per term would list the second
  // term's first hit after the first term's last, which is the order the brief happens to
  // be written in and not the order the writer reads their own words in.
  const hits = dropContainedSpans(
    terms.flatMap((term) => termSpans(norm, term).map((span) => ({ term, span }))),
  )
  hits.sort((a, b) => a.span.start - b.span.start)
  return hits.map(({ term, span }) =>
    makeFinding(
      'must-not-say',
      'Must not say',
      sectionId,
      sectionTitle,
      `The must-not-say term "${term}" appears in "${sectionTitle}".`,
      contextSnippet(text, span.start, span.end),
    ),
  )
}

/** Crutch words — just / really / very / actually / basically / literally / "kind of" / a removable "that". */
export function findFiller(sectionId: string, sectionTitle: string, text: string): CheckFinding[] {
  if (!text.trim()) return []
  const norm = normalize(text)
  const spans = phraseSpans(norm, [...FILLER_WORDS, ...FILLER_PHRASES])
  // "that" gets a light extra rule: skip a sentence-initial "That" (usually a
  // demonstrative subject, not the removable relative pronoun we mean). This is
  // a naive heuristic and may over- or under-report — honest, not exact.
  for (const s of phraseSpans(norm, ['that'])) {
    if (!isSentenceInitial(text, s.start)) spans.push(s)
  }
  spans.sort((a, b) => a.start - b.start)
  const findings = spans.map((s) => {
    const word = text.slice(s.start, s.end).toLowerCase()
    return makeFinding(
      'filler',
      'Filler word',
      sectionId,
      sectionTitle,
      `The filler word "${word}" appears in "${sectionTitle}".`,
      contextSnippet(text, s.start, s.end),
      { start: s.start, end: s.end },
    )
  })
  // The Arabic half is a separate pass because it is a different KIND of thing and has
  // to say so: these are pleonasms (حشو), not crutch words, and calling one a "filler
  // word" would misname it. Same check, same posture, its own sentence.
  for (const s of phraseSpans(norm, ARABIC_FILLER_PHRASES)) {
    findings.push(
      makeFinding(
        'filler',
        'Filler word',
        sectionId,
        sectionTitle,
        `The phrase "${text.slice(s.start, s.end)}" repeats itself in "${sectionTitle}" — Arabic style guides list it as حشو.`,
        contextSnippet(text, s.start, s.end),
        { start: s.start, end: s.end },
      ),
    )
  }
  return findings
}

/** A distinctive word (4+ letters, not a stopword) used again within a short window. */
export function findEchoes(sectionId: string, sectionTitle: string, text: string): CheckFinding[] {
  if (!text.trim()) return []
  const norm = normalize(text)
  const tokens: { word: string; start: number }[] = []
  // `\S+` and not `[a-z0-9]+`: `normalize` emits `[a-z0-9]`, Arabic word characters and
  // spaces and nothing else, so this is byte-identical on English and is the only shape
  // that sees an Arabic word at all.
  for (const m of norm.matchAll(/\S+/g)) {
    tokens.push({ word: m[0], start: m.index })
  }
  const out: CheckFinding[] = []
  const lastAt = new Map<string, number>()
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i]
    if (!tok) continue
    const w = tok.word
    // The 4-letter floor is an English rule and is NOT ported: Arabic content words are
    // routinely three letters (بيت، علم، كتب) while function words carrying clitics run to
    // five or six (بأنكما), so length is not a proxy for distinctiveness. ARABIC_STOPWORDS
    // does the whole job the floor and the list share in English.
    const arabic = ARABIC_SCRIPT.test(w)
    const key = arabic ? arabicTokenKey(w) : w
    if (arabic) {
      if (key.length < 2 || ARABIC_STOPWORDS.has(key)) continue
    } else if (w.length < 4 || STOPWORDS.has(w)) {
      continue
    }
    const prev = lastAt.get(key)
    if (prev !== undefined && i - prev <= ECHO_WINDOW) {
      out.push(
        makeFinding(
          'echo',
          'Echo',
          sectionId,
          sectionTitle,
          `The word "${w}" repeats close together in "${sectionTitle}".`,
          contextSnippet(text, tok.start, tok.start + w.length),
          { start: tok.start, end: tok.start + w.length },
        ),
      )
    }
    lastAt.set(key, i)
  }
  return out
}

/** The piece opens with throat-clearing (a filler word, "So,", "In this video", …). */
export function findWeakOpening(
  sectionId: string,
  sectionTitle: string,
  text: string,
): CheckFinding[] {
  if (!text.trim()) return []
  const norm = normalize(text)
  // Longest opener first, so "today i want to" wins over "today"/"so".
  const openers = [...OPENERS].sort((a, b) => b.length - a.length)
  for (const opener of openers) {
    const parts = opener.split(/\s+/).map(escapeRegExp).join('\\s+')
    const m = new RegExp(`^(\\s*)(${parts})(?![a-z0-9])`).exec(norm)
    if (m) {
      const start = (m[1] ?? '').length
      const end = start + (m[2] ?? '').length
      const opening = text.slice(start, end)
      return [
        makeFinding(
          'weak-opening',
          'Weak opening',
          sectionId,
          sectionTitle,
          `"${sectionTitle}" opens with "${opening}", which reads as throat-clearing.`,
          contextSnippet(text, start, end),
          { start, end },
        ),
      ]
    }
  }
  // The Arabic openings each carry the rule their own authority states, because
  // "throat-clearing" is an English judgement and these are not the same fault.
  for (const entry of ARABIC_OPENERS) {
    const word = [...entry.opener].map(escapeRegExp).join(ARABIC_SKIPPABLE_SOURCE)
    const m = new RegExp(`^(\\s*)(${word})(?!${ARABIC_BOUNDARY_SOURCE})`, 'u').exec(norm)
    if (m) {
      const start = (m[1] ?? '').length
      const end = start + (m[2] ?? '').length
      return [
        makeFinding(
          'weak-opening',
          'Weak opening',
          sectionId,
          sectionTitle,
          `"${sectionTitle}" opens with "${text.slice(start, end)}" — ${entry.why}.`,
          contextSnippet(text, start, end),
          { start, end },
        ),
      ]
    }
  }
  return []
}

/**
 * The figure with its digits and separators folded to one Western spelling, so the three
 * helpers below can compare `٣٫٥٪` and `3.5%` as the same kind of thing. The writer's own
 * characters are untouched — only these comparisons see the folded form, and every
 * message still quotes the raw figure.
 */
const foldFigure = (raw: string) => foldDigitsToWestern(raw)

function numberUnit(raw: string): 'percent' | 'currency' | 'plain' {
  const folded = foldFigure(raw)
  if (/%|percent/i.test(folded)) return 'percent'
  if (/\$/.test(folded)) return 'currency'
  return 'plain'
}

/** A formatting-agnostic key so "$3.2M" and "$3.5M" compare as different, "$3.2M" and "3.2 m" as same-ish. */
function numberKey(raw: string): string {
  return foldFigure(raw).toLowerCase().replace(/[\s,$%]/g, '').replace('percent', '')
}

/** Suspiciously round: a single leading digit followed by two or more zeros (100, 500, 1,000, 100%). */
function isRoundFigure(raw: string): boolean {
  const digits = foldFigure(raw).replace(/[^\d.]/g, '')
  const intPart = digits.split('.')[0] ?? ''
  return /^[1-9]0{2,}$/.test(intPart)
}

/**
 * Surface every numeric claim so the writer can eyeball it. Also flag two nearby
 * figures of the same kind that DIFFER (a possible inconsistency), and note a
 * suspiciously round figure. This never says a number is wrong — only "look".
 */
export function findNumbers(sectionId: string, sectionTitle: string, text: string): CheckFinding[] {
  if (!text.trim()) return []
  const matches: { raw: string; start: number; end: number }[] = []
  for (const m of text.matchAll(new RegExp(NUMBER_SRC, 'gi'))) {
    if (m[0].length === 0) continue
    matches.push({ raw: m[0].trim(), start: m.index, end: m.index + m[0].length })
  }

  const out: CheckFinding[] = []
  // 1) List every figure — round ones get a gentler nudge.
  for (const n of matches) {
    const message = isRoundFigure(n.raw)
      ? `The round figure "${n.raw}" appears in "${sectionTitle}" — worth confirming it's exact.`
      : `The figure "${n.raw}" appears in "${sectionTitle}" — double-check it against your source.`
    out.push(
      makeFinding('number', 'Number', sectionId, sectionTitle, message, contextSnippet(text, n.start, n.end), {
        start: n.start,
        end: n.end,
      }),
    )
  }
  // 2) Two nearby same-kind figures that differ — a consistency check, not a verdict.
  for (let i = 1; i < matches.length; i++) {
    const prev = matches[i - 1]
    const cur = matches[i]
    if (!prev || !cur) continue
    if (cur.start - prev.end > NUMBER_NEARBY_CHARS) continue
    if (numberUnit(prev.raw) !== numberUnit(cur.raw)) continue
    if (numberKey(prev.raw) === numberKey(cur.raw)) continue
    out.push(
      makeFinding(
        'number',
        'Number',
        sectionId,
        sectionTitle,
        `Two nearby figures in "${sectionTitle}" differ: "${prev.raw}" and "${cur.raw}" — make sure they're consistent.`,
        contextSnippet(text, prev.start, cur.end),
        { start: prev.start, end: cur.end },
      ),
    )
  }
  return out
}

/** Worn-out clichés from a short list. */
export function findCliches(sectionId: string, sectionTitle: string, text: string): CheckFinding[] {
  if (!text.trim()) return []
  const norm = normalize(text)
  // ARABIC_CLICHES is empty on purpose and spread here anyway, so the wiring exists and
  // the day a sourced Arabic list lands it is one line of data, not a code change.
  return phraseSpans(norm, [...CLICHES, ...ARABIC_CLICHES]).map((s) => {
    const phrase = text.slice(s.start, s.end)
    return makeFinding(
      'cliche',
      'Cliché',
      sectionId,
      sectionTitle,
      `The cliché "${phrase}" appears in "${sectionTitle}".`,
      contextSnippet(text, s.start, s.end),
      { start: s.start, end: s.end },
    )
  })
}

/** Perception filters — saw / felt / noticed / realized / seemed / watched / heard / thought / wondered. */
export function findFilterWords(
  sectionId: string,
  sectionTitle: string,
  text: string,
): CheckFinding[] {
  if (!text.trim()) return []
  const norm = normalize(text)
  // ARABIC_FILTER_WORDS is empty on purpose — see its declaration for why it should
  // most likely stay that way.
  return phraseSpans(norm, [...FILTER_WORDS, ...ARABIC_FILTER_WORDS]).map((s) => {
    const word = text.slice(s.start, s.end).toLowerCase()
    return makeFinding(
      'filter-word',
      'Filter word',
      sectionId,
      sectionTitle,
      `The filter word "${word}" distances the reader in "${sectionTitle}".`,
      contextSnippet(text, s.start, s.end),
      { start: s.start, end: s.end },
    )
  })
}

/* ------------------------------------------------------------------------- *
 * Coverage — a WHOLE-DOCUMENT structural check (unlike the per-section ones above,
 * it must see every section at once to know the piece's typical length). It surfaces
 * two plain gaps that quietly lose a reader: a heading with no body yet, and a
 * section far shorter than the rest (a stub). Never a score or a grade — just a
 * labeled "look here" (ADR 0004).
 * ------------------------------------------------------------------------- */

/** A plain word count: runs of non-whitespace. Deterministic, no I/O. */
function wordCount(text: string): number {
  const m = text.match(/\S+/g)
  return m ? m.length : 0
}

/**
 * Flag structural gaps, section by section in document order:
 *  1) an EMPTY section — a heading with no body yet, and
 *  2) a STUB — a non-empty section far shorter than the piece's average length,
 *     judged only once the piece has enough real sections for an average to mean
 *     anything (COVERAGE_MIN_BODIES), so an early draft isn't nagged.
 * Empty sections are never also reported as stubs (they're excluded from the
 * average and handled by rule 1). Every finding is a neutral, labeled observation
 * — no score, grade, or verdict (ADR 0004).
 */
export function findCoverage(doc: StudioDocument): CheckFinding[] {
  const out: CheckFinding[] = []
  const counts = doc.sections.map((s) => wordCount(s.body))
  const bodyCounts = counts.filter((n) => n > 0)
  const average =
    bodyCounts.length > 0 ? bodyCounts.reduce((a, b) => a + b, 0) / bodyCounts.length : 0
  const stubThreshold = average * STUB_FRACTION
  const canJudgeStubs = bodyCounts.length >= COVERAGE_MIN_BODIES

  doc.sections.forEach((section, i) => {
    const { id, title, body } = section
    const words = counts[i] ?? 0
    if (words === 0) {
      out.push(
        makeFinding(
          'coverage',
          'Coverage',
          id,
          title,
          `The section "${title}" has a heading but no body yet.`,
          title.trim() || '(untitled section)',
        ),
      )
      return
    }
    if (canJudgeStubs && words < stubThreshold) {
      out.push(
        makeFinding(
          'coverage',
          'Coverage',
          id,
          title,
          `The section "${title}" is very short compared with the rest of the piece.`,
          contextSnippet(body, 0, 0),
        ),
      )
    }
  })
  return out
}

/* ------------------------------------------------------------------------- *
 * Constraints — the rules the WRITER declared, and where the writing crosses them.
 * ------------------------------------------------------------------------- */

/**
 * The one check in this file that runs on nothing until the writer asks for it
 * (`craftInstruments.ts` §4, ADR 0187). Every other check here reads the text against
 * something the studio believes; this one reads it against something the WRITER
 * declared, so a document with no constraints declared produces no findings at all —
 * which is the pull-only posture made structural rather than promised.
 *
 * It never blocks a keystroke. A constraint is DECLARED and the crossing is STATED, in
 * the same flat, jumpable list every other observation lives in (ADR 0013); the seventh
 * word of a six-word line still types, because that word is what working under a
 * constraint is for. The reasoning is written out in `craftInstruments.ts` §4.
 *
 * BOTH LANGUAGES: the three shipped constraints count words (`\S+` runs, the same
 * count `wordCount` above uses), split sentences with the bilingual `splitSentences`,
 * and match the writer's own avoid-list through `phraseSpans` over `normalize` — which
 * reads Arabic through its marks and its attached prefixes. None of them needs a
 * dictionary, which is why none of them is silent in Arabic.
 */
export function findConstraintBreaks(
  sectionId: string,
  sectionTitle: string,
  text: string,
  constraints: readonly ActiveConstraint[],
): CheckFinding[] {
  if (constraints.length === 0 || !text.trim()) return []
  const out: CheckFinding[] = []
  const say = (message: string, snippet: string) =>
    out.push(makeFinding('constraint', 'Constraints', sectionId, sectionTitle, message, snippet))

  for (const constraint of constraints) {
    if (constraint.id === 'sentence-cap') {
      const cap = constraint.number ?? 0
      if (cap <= 0) continue
      for (const sentence of splitSentences(text)) {
        const words = wordCount(sentence)
        if (words <= cap) continue
        say(
          `A sentence runs to ${words} words, past the ${cap} you set.`,
          takeSnippet(sentence),
        )
      }
      continue
    }

    if (constraint.id === 'every-sentence-a-question') {
      for (const sentence of splitSentences(text)) {
        if (/[?؟]$/.test(sentence)) continue
        say('A sentence does not ask anything.', takeSnippet(sentence))
      }
      continue
    }

    if (constraint.id === 'avoid') {
      const words = (constraint.words ?? []).filter((w) => w.trim() !== '')
      if (words.length === 0) continue
      const norm = normalize(text)
      for (const span of phraseSpans(norm, withArabicArticle(words))) {
        say(
          `"${text.slice(span.start, span.end)}" is on the list you are avoiding.`,
          contextSnippet(text, span.start, span.end),
        )
      }
      continue
    }

    /*
     * THE WORDING RULES (ADR 0227) — the same match as `avoid` above, carrying the two
     * things a rule has that a list does not: the word to say instead, and the reason.
     *
     * EVERY NOUN IN THE SENTENCE IS THE WRITER'S. The frame is four words long and the
     * rest is quoted from the rule they wrote, which is the posture `JobWords` takes for
     * the pack's words (`jobFindings.ts`): a studio that paraphrased the reason would be
     * writing the brand's line for it. The reason is printed exactly as typed, with no
     * punctuation added.
     *
     * EXACT MATCH, NO JUDGEMENT. It reports that the word is there. Whether the claim
     * beside it is proven, and whether this is the one line the rule should bend for, is
     * the writer's (ADR 0004) — the same posture `findSuperlatives` takes above.
     */
    if (constraint.id === 'say-instead') {
      const norm = normalize(text)
      for (const rule of constraint.rules ?? []) {
        const words = rule.avoid.filter((w) => w.trim() !== '')
        if (words.length === 0) continue
        for (const span of phraseSpans(norm, withArabicArticle(words))) {
          const parts = [`"${text.slice(span.start, span.end)}" is here.`]
          if (rule.instead) parts.push(`You say "${rule.instead}".`)
          if (rule.reason) parts.push(rule.reason)
          say(parts.join(' '), contextSnippet(text, span.start, span.end))
        }
      }
    }
  }
  return out
}

/**
 * An avoid-list, plus the definite-article forms of its Arabic words.
 *
 * The shared matcher already reads an Arabic word through its marks and through the
 * و/ف and ب/ك/ل/س proclitics (`arabicText.ts` §8), but NOT through the definite article
 * — and it should not learn to, because the lists it was built for are function words
 * that never take one. A writer's own avoid-list is the opposite case: ban رحلة and you
 * mean الرحلة too, which is the commonest form the word appears in. So the article is
 * added HERE, to the writer's words only, and the proclitics then compose on top of it
 * (وبالرحلة matches as و+ب then الرحلة).
 *
 * STATED LIMIT: ل + ال contracts to لل in writing, which no composition of the two
 * patterns produces, so للرحلة is added as its own form. Nothing else is inflected —
 * this is not a morphological analyser and does not pretend to be one; a writer who
 * wants a plural banned adds the plural.
 */
function withArabicArticle(words: readonly string[]): string[] {
  const out: string[] = []
  for (const word of words) {
    const trimmed = word.trim()
    out.push(trimmed)
    if (!ARABIC_SCRIPT.test(trimmed) || trimmed.startsWith('ال')) continue
    out.push(`ال${trimmed}`, `لل${trimmed}`)
  }
  return out
}

/** A sentence, shortened for a finding row the same way `contextSnippet` shortens a span. */
function takeSnippet(sentence: string): string {
  const one = sentence.replace(/\s+/g, ' ').trim()
  return one.length <= 72 ? one : `${one.slice(0, 71)}…`
}

/* ------------------------------------------------------------------------- *
 * The whole engine.
 * ------------------------------------------------------------------------- */

/**
 * Run the checks this document's Format DECLARES over every section, in document order.
 * Within a section they run in a fixed order (filler, echo, weak-opening, number, cliché,
 * filter-word, must-not-say, superlative, coverage, bidi, arabic) so the output is deterministic and
 * stable, whichever subset is declared.
 *
 * Which subset that is comes from `Format.checkIds` (ADR 0191) and from nowhere else: the
 * engine no longer decides what a kind of writing gets checked for. See `DECLARABLE_CHECKS`
 * above for the two halves of the set and why the Arabic pair is not in it.
 *
 * Coverage is whole-document (it needs the piece's average length), so it is
 * computed once up front and its findings are folded back into each section's
 * block by id — keeping every finding grouped with its section and section 1's
 * findings before section 2's.
 */
/* ------------------------------------------------------------------------- *
 * The language pair — what one language's version carries and the other lacks.
 * ------------------------------------------------------------------------- */

/**
 * A link, conservatively: an `http`/`https` URL or a bare `www.` host, run to the first
 * space or to a bracket or quote that could not be part of an address. Arabic's own
 * comma, semicolon and full stop are terminators here for the same reason the Latin ones
 * are — a link written inside an Arabic sentence ends where that sentence's punctuation
 * begins, and `LINK_TRAILING` below trims what a writer typed right after it.
 *
 * This is the studio's ONE link matcher. Nothing else in core had one (materials store a
 * source as free text and never parse it), so there is no second implementation to drift
 * from — the rule `arabicText.ts` §8's constants exist to keep.
 */
const LINK_SRC = '(?:https?://|www\\.)[^\\s<>"“”«»\'()\\[\\]{}،؛؟۔]+'

/** Punctuation a writer types after a link, never part of the address itself. */
const LINK_TRAILING = /[.,;:!?،؛؟۔]+$/u

/** Every link in the text, in order, as written. */
export function findLinks(text: string): { raw: string; start: number; end: number }[] {
  const out: { raw: string; start: number; end: number }[] = []
  for (const match of text.matchAll(new RegExp(LINK_SRC, 'gu'))) {
    const raw = match[0].replace(LINK_TRAILING, '')
    if (!raw) continue
    out.push({ raw, start: match.index, end: match.index + raw.length })
  }
  return out
}

/**
 * A link compared the way two writers would call it the same address: case folded (a
 * host is case-insensitive) and without a trailing slash. Nothing deeper — no scheme
 * folding, no query sorting, no `www.` stripping: those are guesses about intent, and a
 * writer who typed two different addresses meant two different addresses.
 */
function linkKey(raw: string): string {
  return raw.toLowerCase().replace(/\/+$/, '')
}

/** Every figure in the text, in order, as written. Shares `NUMBER_SRC` with `findNumbers`. */
function figuresIn(text: string): string[] {
  const out: string[] = []
  for (const match of text.matchAll(new RegExp(NUMBER_SRC, 'gi'))) {
    const raw = match[0].trim()
    if (raw) out.push(raw)
  }
  return out
}

/**
 * The first item of `items` whose key is absent from `otherKeys`, and every distinct one
 * after it — one report per distinct thing, quoting the writer's own characters.
 */
function missingItems(
  items: readonly string[],
  otherKeys: ReadonlySet<string>,
  key: (raw: string) => string,
): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of items) {
    const k = key(raw)
    if (otherKeys.has(k) || seen.has(k)) continue
    seen.add(k)
    out.push(raw)
  }
  return out
}

/**
 * THE PAIR CHECK (ADR 0203) — the three mechanical facts that hold across a section and
 * one language's version of it, whatever else the two versions say.
 *
 * WHY THESE THREE, AND NOT A COMPARISON OF MEANING. A translation in this studio is a
 * SECOND WRITE, not a rendering: the Charter's seventh law says Arabic and English are
 * equals, neither the original and neither the translation, and the trade agrees that
 * marketing copy is transcreated rather than translated
 * (`research/copywriting-deliverables-and-tools.md`). Anything that compares the two texts
 * for SAMENESS is therefore wrong here by construction — which is exactly why this reads
 * only what cannot legitimately differ: a figure is the same figure in both languages, an
 * address is the same address, and a phrase the writer marked "keep as-is" is marked
 * because it must survive verbatim (LEX-037, ADR 0072).
 *
 * WHAT IS GROUNDED, AND HOW WELL — the three are not equally well evidenced, and the
 * difference is written down rather than levelled
 * (`research/source-target-pair-checks.md`, checked 2026-09-05):
 *
 *  · FIGURES. First-party: memoQ's QA module runs "number consistency (numbers present in
 *    the source must appear in the target)" among "over a hundred different types of
 *    checks" (`research/copywriting-studio-features.md`, memoq.com/docs, 2026-09-03).
 *    Xbench's "Numeric Mismatch" is the same check under another name (search-summary).
 *  · LINKS. Named by real tools but NOT read first-party: Okapi CheckMate is summarized as
 *    running "comparison of patterns between the source and target (e.g., if there's a URL
 *    in the source, there should be one in the target)", and Xbench as a combined "URL
 *    mismatch / email mismatch". Both domains were unreachable, so both are search
 *    summaries. Weblate's own `URLCheck` (read first-party, `markup.py:607`) is a
 *    DIFFERENT, narrower thing — it asks whether the whole target string is itself a valid
 *    URL — and is not this check.
 *  · KEEP-AS-IS. The best evidenced of the three, and first-party: Weblate's
 *    `GlossaryCheck` (`weblate/checks/glossary.py:24-90`, read from source 2026-09-05)
 *    searches the live target text for a `read-only`-flagged term's exact source text and
 *    flags the unit when it is absent. So a real, shipped tool VERIFIES that a marked span
 *    survived, rather than only declaring it the way HTML's and XLIFF's `translate="no"`
 *    do — which is what `research/translator-notes-and-non-translatables.md` had left open.
 *
 * DIGIT FAMILIES ARE THIS STUDIO'S OWN CALL. A figure written ٣٠٪ and one written 30% are
 * the same figure, so both sides fold through `numberKey` before they are compared — the
 * same fold `findNumbers` already uses, never a second matcher. No precedent settles this:
 * the 2026-09-05 pass could find no first-party statement, from any tool, on Western vs
 * Arabic-Indic vs Extended digits in a source/target number check, and Weblate — the one
 * engine that could be read directly — carries no number comparison at all. Decided from
 * the Charter's seventh law instead: a check that reported every Arabic-Indic figure as
 * missing would make the Arabic wrong for being Arabic.
 *
 * TWO DIRECTIONS, and that part IS grounded. Weblate's `PlaceholderCheck`
 * (`placeholders.py:52-211`, read first-party) computes `missing = expected - found` AND
 * `extra` — both ways over the same pair. memoQ's own number check reads source → target
 * only, because in a translation workflow the source is authority; here neither side is,
 * so a figure or a link that appears in one language and in no version of the other is
 * reported from whichever end it is missing. The keep-as-is check runs ONE way only,
 * because the mark itself is one-way: it is made on the script's own words and says what
 * must survive INTO the other language.
 *
 * IT NEVER NAGS AN UNTRANSLATED SECTION. A section this language has no text for produces
 * nothing at all: "not written yet" is a different fact, and `translationCoverage`
 * (LANG-009) already answers it plainly in the Translations view.
 */
export function findTranslationPairs(doc: StudioDocument): CheckFinding[] {
  const translations = translationsOf(doc)
  if (translations.length === 0) return []
  const deliverables = deliverablesOf(doc)
  const out: CheckFinding[] = []

  for (const section of doc.sections) {
    const source = section.body
    const title = section.title
    const label = title.trim() || 'this section'
    // The phrases the writer marked "keep as-is" on THIS section's words. A detached
    // mark is skipped: its passage was rewritten, so what it covered is no longer known
    // (ADR 0019, the same filter the hand-off page applies).
    const keepAsIs = doNotTranslateForSection(deliverables, section.id)
      .filter((mark) => mark.anchor.state === 'attached')
      .map((mark) => mark.anchor.quote.trim())
      .filter((quote) => quote !== '')

    for (const translation of translations) {
      const target = translation.sections[section.id] ?? ''
      if (!target.trim()) continue
      const language = translation.language.trim() || 'the other language'
      const say = (message: string, snippet: string) =>
        out.push(makeFinding('translation', 'Both languages', section.id, title, message, snippet))

      const sourceFigures = figuresIn(source)
      const targetFigures = figuresIn(target)
      const sourceFigureKeys = new Set(sourceFigures.map(numberKey))
      const targetFigureKeys = new Set(targetFigures.map(numberKey))
      for (const raw of missingItems(sourceFigures, targetFigureKeys, numberKey)) {
        say(`The figure "${raw}" is in the script of "${label}" but not in its ${language}.`, raw)
      }
      for (const raw of missingItems(targetFigures, sourceFigureKeys, numberKey)) {
        say(`The figure "${raw}" is in the ${language} of "${label}" but not in the script.`, raw)
      }

      const sourceLinks = findLinks(source).map((hit) => hit.raw)
      const targetLinks = findLinks(target).map((hit) => hit.raw)
      const sourceLinkKeys = new Set(sourceLinks.map(linkKey))
      const targetLinkKeys = new Set(targetLinks.map(linkKey))
      for (const raw of missingItems(sourceLinks, targetLinkKeys, linkKey)) {
        say(`The link ${raw} is in the script of "${label}" but not in its ${language}.`, raw)
      }
      for (const raw of missingItems(targetLinks, sourceLinkKeys, linkKey)) {
        say(`The link ${raw} is in the ${language} of "${label}" but not in the script.`, raw)
      }

      // Keep-as-is is compared VERBATIM, with no folding at all. The mark's whole meaning
      // is "these exact characters" — a brand, a legal name, a quotation — so a match that
      // ignored case or marks would report a phrase as kept that was not.
      const seenKept = new Set<string>()
      for (const quote of keepAsIs) {
        if (seenKept.has(quote) || target.includes(quote)) continue
        seenKept.add(quote)
        say(`"${quote}" is marked keep-as-is and does not appear in the ${language} of "${label}".`, quote)
      }
    }
  }

  return out
}

/**
 * The ة/ه and ى/ي spelling observation. The judgement is `arabicSpelling.ts`'s — that
 * file carries the measurements and every refusal — and this is where it becomes a
 * finding, so the id and the label stay in one place with the other seven checks. It
 * runs only when the studio has loaded the stem list.
 */
export function findArabicSpelling(
  sectionId: string,
  sectionTitle: string,
  text: string,
  lexicon: ArabicStemLexicon,
): CheckFinding[] {
  return findArabicSpellingHits(text, lexicon).map((hit) =>
    makeFinding(
      'arabic',
      'Arabic',
      sectionId,
      sectionTitle,
      `"${hit.written}" is not in the Arabic dictionary and "${hit.suggestion}" is — the difference is the last letter.`,
      contextSnippet(text, hit.start, hit.end),
      { start: hit.start, end: hit.end },
      // The one class here whose correction comes from a WORD LIST rather than from the
      // characters, and it qualifies for the same reason ADR 0173 let it ship at all:
      // `arabicSpellingSuggestion` returns a word only when the fold has exactly one
      // known form and only the last letter differs, refusing everything else. So the
      // suggestion the writer is offered is the one the check already staked its
      // sentence on — never a second, looser guess made for the button's sake.
      { was: text.slice(hit.start, hit.end), replacement: hit.suggestion, preview: hit.suggestion },
      hit.written,
    ),
  )
}

/**
 * What `runChecks` needs that the document does not carry. The Arabic stem list is the
 * one member because it is 48 kB the studio loads on demand — core never owns the data
 * (the same contract `CaptionRules` states in `captions.ts`), and with no list the
 * spelling check simply does not run rather than running badly.
 */
export interface CheckInputs {
  readonly arabicStems?: ArabicStemLexicon
  /**
   * The words this project spells its own way (ADR 0186) — the people, places, coined
   * terms and product names a writer has told the studio are theirs.
   *
   * Passed as plain words rather than as the records they come from, because a check has
   * no business knowing what a `LexiconEntry` is: it needs to know which words are the
   * writer's, and this file already owns both foldings a word has to survive to be
   * recognised (`normalize` for the Latin script, `arabicTokenKey` for the Arabic).
   */
  readonly ownWords?: readonly string[]
  /**
   * The document's own Format, which is what says WHICH checks run over it
   * (`Format.checkIds`, ADR 0191). Core cannot resolve it — Formats are pack data — so
   * the caller that already has it hands it over, the same way every other core function
   * that needs a Format takes one (`deliverablesFor`, `sourceRoleLabelFor`).
   *
   * Omitted or null means nothing narrows the run: every check in `DECLARABLE_CHECKS`
   * runs. That is the honest reading for a library call that named no Format, and it is
   * what a core unit test means when it asks this engine what it can see. The studio
   * always names one, and `formatChecks.test.ts` pins that every shipped Format declares
   * its list — so the app never lands here.
   */
  readonly format?: Format | null
  /**
   * The terms the job's brief says the copy must carry, one per entry (ADR 0191) — read
   * out of whichever brief field that project type's profile declares as its must-say
   * field, by the caller, through `briefTerms`.
   *
   * Plain words rather than the brief they came from, for the reason `Format` above is a
   * Format and not a project type: a check has no business knowing what a `Brief` or a
   * `BriefProfile` is. It needs the words.
   */
  readonly mustSay?: readonly string[]
  /** The terms the brief rules out. The mirror of `mustSay` above, same shape, same source. */
  readonly mustNotSay?: readonly string[]
  /**
   * The constraints the whole JOB declares (ADR 0227) — the wording rules the writer has
   * written on the project, or the ones its project type seeds.
   *
   * They arrive as records rather than being read off the document, because the project
   * is not here: core is handed the job's facts by the caller that holds them, the same
   * way it is handed the brief's words above. They are `ActiveConstraint`s, which is
   * core's own type, so nothing about a project leaks in with them.
   */
  readonly jobConstraints?: readonly ActiveConstraint[]
}

export function runChecks(doc: StudioDocument, inputs: CheckInputs = {}): CheckFinding[] {
  // What this Format declares (ADR 0191), or — with no Format named — everything the
  // engine has. The two universal checks are not in this set and are not consulted
  // against it: they gate themselves on the text.
  const declared = new Set<CheckId>(inputs.format ? inputs.format.checkIds ?? [] : DECLARABLE_CHECKS)
  const runs = (check: CheckId): boolean => declared.has(check)
  const mustNotSay = runs('must-not-say') ? (inputs.mustNotSay ?? []) : []

  const findings: CheckFinding[] = []
  // The must-say lines come FIRST, ahead of the walk, because they are the one thing here
  // that is not in a place: they are about the document as a whole, and slotting them
  // among the sections would be putting them somewhere they are not.
  if (runs('must-say')) findings.push(...findMustSay(doc, inputs.mustSay ?? []))
  const coverage = runs('coverage') ? findCoverage(doc) : []
  // The writer's own words, folded once for the whole run rather than per section: the
  // spelling check wants them as the Arabic tokens it reads (diacritics and tatweel off),
  // and nothing else here asks about them at all — see `findEchoes` for why repetition is
  // still reported on a name the writer has declared.
  const ownArabic = (inputs.ownWords ?? [])
    .filter((word) => ARABIC_SCRIPT.test(word))
    .map((word) => arabicTokenKey(word))
  const arabicStems =
    inputs.arabicStems && ownArabic.length > 0
      ? lexiconWithOwnWords(inputs.arabicStems, ownArabic)
      : inputs.arabicStems
  // Read once for the whole document: the writer's constraints are the document's, not
  // a section's, and they produce nothing at all until the writer has declared one. The
  // job's own are appended rather than merged (ADR 0227): they are a different scope, no
  // id belongs to both, and a document that carries none still runs under the job's.
  const constraints = runs('constraint')
    ? [...constraintsOf(doc), ...(inputs.jobConstraints ?? [])]
    : []
  // The language pair (ADR 0203): nothing at all until the document carries a language
  // with words in it, which is the real condition rather than a project type — so it is
  // in `UNIVERSAL_CHECKS` and asks `runs` nothing.
  const pairs = findTranslationPairs(doc)
  for (const section of doc.sections) {
    const { id, title, body } = section
    findings.push(
      ...(runs('filler') ? findFiller(id, title, body) : []),
      ...(runs('echo') ? findEchoes(id, title, body) : []),
      ...(runs('weak-opening') ? findWeakOpening(id, title, body) : []),
      ...(runs('number') ? findNumbers(id, title, body) : []),
      ...(runs('cliche') ? findCliches(id, title, body) : []),
      ...(runs('filter-word') ? findFilterWords(id, title, body) : []),
      ...findMustNotSay(id, title, body, mustNotSay),
      ...(runs('superlative') ? findSuperlatives(id, title, body) : []),
      ...coverage.filter((f) => f.sectionId === id),
      ...findBidiHazards(id, title, body),
      ...findArabicHygiene(id, title, body),
      ...(arabicStems ? findArabicSpelling(id, title, body, arabicStems) : []),
      ...findConstraintBreaks(id, title, body, constraints),
      // The pair, read once for the whole document and filtered onto its section — the
      // shape `findCoverage` above uses, and for the same reason: the fact is about the
      // document (its languages), not about a section read alone.
      ...pairs.filter((finding) => finding.sectionId === id),
    )
  }
  return findings
}

/* ------------------------------------------------------------------------- *
 * Applying a finding's fix (ADR 0176)
 * ------------------------------------------------------------------------- */

/**
 * WHERE A FINDING LIVES, AND HOW ITS FIX IS WRITTEN.
 *
 * A finding names its place with a `sectionId`, and that id is two different things: a
 * real `Section`, or one of the PSEUDO-SECTIONS the Packaging checks mint
 * (`packagingTextFields` above) so a finding in a title or a description can still say
 * where it is. Both are writer-typed text this engine judges, so both have to be
 * fixable — leaving Packaging out is the exact gap ROOM-007 found the first time these
 * checks were pointed at it.
 *
 * That resolution belongs HERE, beside the function that mints the ids, and nowhere
 * else. A caller that had to parse `packaging:title:<id>` for itself would be a second
 * place the id format is known, and the next field added to Packaging would silently
 * become unfixable in one of them.
 *
 * Returns the document unchanged when there is nothing to do: no fix on the finding, no
 * place named, a span outside the text it points at, or text that has moved on since the
 * checks ran. That last one is the real hazard and the reason `fix.was` exists —
 * findings are a snapshot, the writer keeps typing, and an offset that meant one thing
 * when the check ran can mean another by the time the button is pressed. So the span's
 * CURRENT text is compared against what the check saw, and a fix over changed words is
 * refused rather than applied to the wrong ones.
 */
export function applyFindingFix(doc: StudioDocument, finding: CheckFinding): StudioDocument {
  const { at, fix, sectionId } = finding
  if (!at || !fix) return doc
  if (at.end < at.start) return doc

  const text = findingPlaceText(doc, sectionId)
  if (text === null) return doc
  if (at.end > text.length) return doc
  if (text.slice(at.start, at.end) !== fix.was) return doc
  const rewritten = text.slice(0, at.start) + fix.replacement + text.slice(at.end)

  if (!sectionId.startsWith(PACKAGING_ID_PREFIX)) {
    // Through `updateSection`, never around it: it is the one funnel that re-anchors
    // comments, source links, screen notes, shot rows, do-not-translate marks and
    // pronunciation terms and remaps formatting, breath marks and paragraph directions
    // (ADR 0139, ADR 0175). A fix is a small contiguous edit, which is exactly the shape
    // it was built for.
    return updateSection(doc, sectionId, { body: rewritten })
  }

  const packaging = packagingOf(doc)
  const next = writePackagingField(packaging, sectionId, rewritten)
  return next === packaging ? doc : { ...doc, packaging: next }
}

/**
 * THE TEXT A FINDING'S `sectionId` NAMES — a real section's body, or the Packaging
 * pseudo-field's own text, or `null` when the id names neither (the section was cut, a
 * candidate was removed).
 *
 * Split out of `applyFindingFix` above so the one place that knows how to turn a
 * finding's id back into writer-typed text stays one place. `findingDismissals.ts` needs
 * exactly the same resolution to read the words a writer judged, and a second copy of
 * this branch is how the next field added to Packaging becomes invisible to one of them.
 */
export function findingPlaceText(doc: StudioDocument, sectionId: string): string | null {
  if (!sectionId.startsWith(PACKAGING_ID_PREFIX)) {
    return doc.sections.find((candidate) => candidate.id === sectionId)?.body ?? null
  }
  const field = packagingTextFields(packagingOf(doc)).find((candidate) => candidate.id === sectionId)
  return field ? field.text : null
}

/** The prefix every Packaging pseudo-section id carries — see `packagingTextFields`. */
const PACKAGING_ID_PREFIX = 'packaging:'

/**
 * Write one Packaging field back, by the same id `packagingTextFields` minted. The two
 * plain fields go through `setPackagingText` and the two candidate lists through
 * `updatePackagingOption`; an id naming neither is refused rather than guessed at.
 */
function writePackagingField(packaging: Packaging, id: string, text: string): Packaging {
  if (id === 'packaging:description') return setPackagingText(packaging, 'description', text)
  if (id === 'packaging:tags') return setPackagingText(packaging, 'tags', text)
  const title = id.startsWith('packaging:title:') ? id.slice('packaging:title:'.length) : null
  if (title !== null) return updatePackagingOption(packaging, 'title', title, text)
  const thumbnail = id.startsWith('packaging:thumbnailText:')
    ? id.slice('packaging:thumbnailText:'.length)
    : null
  if (thumbnail !== null) return updatePackagingOption(packaging, 'thumbnailText', thumbnail, text)
  return packaging
}
