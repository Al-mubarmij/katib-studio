/**
 * Katib core — the Arabic character facts, and the deterministic detectors built on them.
 *
 * WHAT THIS IS FOR. The studio already had exactly one piece of Arabic machinery, and it
 * was built for MATCHING: `searchNormalization.ts` folds alef variants, Arabic marks,
 * digit families and bidi controls so Find and the concordance behave (ADR 0042 §2,
 * `FR-U170`). Nothing here helped a person WRITE Arabic. This module is the other half:
 * the small set of facts about Arabic characters that can be stated without a dictionary,
 * a model, or a judgement — and therefore without breaking ADR 0004.
 *
 * THE LINE THIS MODULE HOLDS, and it is the whole design. Arabic writing help splits
 * cleanly in two, and the research says so from four independent directions
 * (`research/arabic-editorial-style-and-language-technology.md`,
 * `research/arabic-script-standards-and-typography.md`):
 *
 *  · CHARACTER-LEVEL facts — a tatweel in the middle of a word, a shaped presentation
 *    form pasted out of a PDF, a Latin comma inside an Arabic sentence, two digit
 *    families in one paragraph, a space before a question mark, a conjunction waw left
 *    detached from its word. Four independent normalizers (CAMeL Tools' `camel_arclean`,
 *    QCRI's Arabic Normalizer, `arabic-normalizer`, Tashaphyne) implement the same short
 *    list, and two published Arabic style authorities (Saudi Aramco's دليل التحرير العربي,
 *    Unbabel's Arabic guidelines) independently rule on the same items. Deterministic.
 *    No model. This module does these.
 *
 *  · WORD-LEVEL judgements — is this bare alef missing its hamza (أ/إ/ا), is this final
 *    haa really a taa marbuta (ه/ة), is this alef maqsura really a yaa (ى/ي). These are
 *    Microsoft Word's three Arabic Proofing checkboxes and the first two of Ghalatawi's
 *    error categories: the same short list, arrived at independently. They are also
 *    LEXICAL — you cannot tell which is right without knowing the word — so this module
 *    does NOT do them, and inventing a rule for them would be inventing linguistics
 *    (the same line `captions.ts` refuses to cross for part-of-speech line breaking).
 *
 * WHAT IT NEVER DOES. It never rewrites the writer's text. Every detector returns SPANS
 * into the string it was given, so a caller can say "look here" and nothing more — the
 * posture `findBidiHazards` already takes, and the reason a caller must REPORT rather
 * than normalise: the four tools above fold these characters away on purpose, because
 * they normalise FOR MACHINES. A writer's own tatweel may be deliberate (W3C ALReq §7.3
 * records elongation as a notation for "voiced emphasis or drawn out sounds"), so it is
 * flagged, never stripped.
 *
 * The ONE transform here, `stripArabicDiacritics`, is DISPLAY-ONLY — the same contract
 * `numerals.ts`'s `toNumerals` states in as many words: it is what a reader sees, never
 * what is stored (ADR 0008).
 *
 * PURE: no clock, no DOM, no I/O — the same contract as `document.ts` and `checks.ts`.
 * All offsets are UTF-16 indices into the string passed in, matching String.slice and
 * every other offset in the studio.
 */
import { ARABIC_SCRIPT } from './searchNormalization'

/** A half-open UTF-16 range into the string a detector was given. */
export interface ArabicTextSpan {
  /** Inclusive UTF-16 offset. */
  start: number
  /** Exclusive UTF-16 offset. */
  end: number
}

/* ------------------------------------------------------------------------- *
 * 1. Tatweel (kashida) — U+0640
 * ------------------------------------------------------------------------- */

/**
 * ARABIC TATWEEL, U+0640. Microsoft's own definition is the clearest one and it is why
 * this is checkable at all: elongation "doesn't affect the sound or the meaning of the
 * word, just the appearance" (Microsoft Globalization, Text justification).
 *
 * W3C's Arabic & Persian Layout Requirements splits the two words the trade uses
 * interchangeably, and the split is what makes this a text fact rather than a rendering
 * one: KASHIDA is a renderer stretching a join, with no predefined width and no
 * character behind it; TATWEEL is a real character sitting in the string. So a tatweel
 * in stored prose is something a person or a paste put there.
 */
export const TATWEEL = 'ـ'

const TATWEEL_RUN = /ـ+/g

/**
 * Every run of tatweel, as one span per run rather than one per character — a word
 * elongated with four of them is one thing a writer did, not four.
 */
export function findTatweelRuns(text: string): ArabicTextSpan[] {
  const spans: ArabicTextSpan[] = []
  for (const match of text.matchAll(TATWEEL_RUN)) {
    spans.push({ start: match.index, end: match.index + match[0].length })
  }
  return spans
}

/* ------------------------------------------------------------------------- *
 * 2. Arabic Presentation Forms-B — U+FE70..U+FEFC
 * ------------------------------------------------------------------------- */

/**
 * The shaped letter forms: initial, medial, final and isolated variants of the Arabic
 * letters, plus the lam-alef ligatures. The Unicode Standard is explicit that Arabic is
 * encoded ONE LETTER, ONE CODEPOINT and that the shaping is the renderer's job — these
 * blocks exist for round-tripping legacy data and are deprecated for storage. Text
 * carrying them almost always came out of a PDF or an old system, and it does not
 * search, count, or wrap like the same words written normally.
 *
 * Deliberately NARROW. Only Presentation Forms-B's assigned range (U+FE70..U+FEFC) is
 * matched, so:
 *  · U+FEFF (BOM / ZERO WIDTH NO-BREAK SPACE) sits in the block but is not a shaped
 *    letter and is not flagged here;
 *  · Presentation Forms-A (U+FB50..U+FDFF) is left alone, because it also holds symbols
 *    a writer may legitimately type — ﷽ (U+FDFD) and ﷲ (U+FDF2) among them — and a
 *    check that flags those is a check a writer learns to ignore.
 */
const PRESENTATION_FORM_RUN = /[ﹰ-ﻼ]+/g

/** Every run of shaped presentation-form characters, one span per run. */
export function findPresentationForms(text: string): ArabicTextSpan[] {
  const spans: ArabicTextSpan[] = []
  for (const match of text.matchAll(PRESENTATION_FORM_RUN)) {
    spans.push({ start: match.index, end: match.index + match[0].length })
  }
  return spans
}

/* ------------------------------------------------------------------------- *
 * 3. Punctuation Arabic writes its own way
 * ------------------------------------------------------------------------- */

/**
 * The three marks where Arabic has its OWN codepoint and the Latin one is a different
 * character. The asymmetry matters and is the reason this is a table of three rather
 * than a sweep of all punctuation: Arabic borrows the full stop, the colon and the
 * exclamation mark unchanged, so flagging those would be flagging correct writing.
 *
 * `name` is written out because a finding has to say WHICH character, the same way the
 * bidi check names a control by its Unicode name rather than saying "a bidi character".
 */
export const ARABIC_PUNCTUATION_SWAPS: readonly {
  /** The Latin character found in Arabic text. */
  latin: string
  /** The Arabic character that does the same job. */
  arabic: string
  /** The Arabic character's Unicode name, for the finding's own sentence. */
  name: string
}[] = [
  { latin: ',', arabic: '،', name: 'ARABIC COMMA' },
  { latin: ';', arabic: '؛', name: 'ARABIC SEMICOLON' },
  { latin: '?', arabic: '؟', name: 'ARABIC QUESTION MARK' },
]

export interface ArabicPunctuationHit extends ArabicTextSpan {
  latin: string
  arabic: string
  name: string
}

const LATIN_PUNCTUATION = /[,;?]/g

/**
 * Latin `,` `;` `?` inside the text. The caller decides whether the text is Arabic enough
 * for this to mean anything — this function only reports what is there, in reading order.
 */
export function findLatinPunctuation(text: string): ArabicPunctuationHit[] {
  const hits: ArabicPunctuationHit[] = []
  for (const match of text.matchAll(LATIN_PUNCTUATION)) {
    const swap = ARABIC_PUNCTUATION_SWAPS.find((row) => row.latin === match[0])
    if (!swap) continue
    hits.push({ start: match.index, end: match.index + 1, ...swap })
  }
  return hits
}

/**
 * A space sitting BEFORE a mark that closes a clause. Netflix's Arabic Timed Text Style
 * Guide states the rule flatly — "There should be no space before commas, interrogation
 * marks or exclamation marks" — and it holds for Arabic prose generally, not only for a
 * subtitle. Both the Arabic marks and their Latin twins are matched, because a writer
 * who typed the wrong character usually spaced it the same way.
 *
 * The span covers the whitespace and the mark together, so the snippet shows the gap.
 */
const SPACE_BEFORE_MARK = /[ \t ]+[،؛؟!,;?]/g

export function findSpaceBeforePunctuation(text: string): ArabicTextSpan[] {
  const spans: ArabicTextSpan[] = []
  for (const match of text.matchAll(SPACE_BEFORE_MARK)) {
    spans.push({ start: match.index, end: match.index + match[0].length })
  }
  return spans
}

/* ------------------------------------------------------------------------- *
 * 4. The detached conjunction waw
 * ------------------------------------------------------------------------- */

/**
 * A lone و with a space after it. The conjunction waw is a PREFIX — it is written joined
 * to the word it introduces (`والكتاب`, never `و الكتاب`) — and typing it as its own word
 * is a common slip, made easy by the fact that waw does not join to the letter after it,
 * so the detached form looks almost right.
 *
 * QCRI's Arabic Normalizer names this as its first rule ("conjunction concatenation"),
 * which is what makes it a citable convention rather than a preference. It is the one
 * detector here that touches a WORD rather than a character, and it is included only
 * because the shape is unambiguous: a waw standing alone as a token is never anything
 * else in running prose.
 *
 * Matched with the surrounding boundaries so a waw inside a word can never be caught;
 * the span covers the waw and the space that detached it.
 */
const DETACHED_WAW = /(^|[\s،؛؟.:!?"'«»()\[\]])(و[ \t ]+)/gu

export function findDetachedWaw(text: string): ArabicTextSpan[] {
  const spans: ArabicTextSpan[] = []
  for (const match of text.matchAll(DETACHED_WAW)) {
    const lead = match[1] ?? ''
    const start = match.index + lead.length
    spans.push({ start, end: start + (match[2] ?? '').length })
  }
  return spans
}

/* ------------------------------------------------------------------------- *
 * 5. Diacritics (tashkīl) — the one DISPLAY transform
 * ------------------------------------------------------------------------- */

/**
 * An Arabic-script NONSPACING mark: fatha, damma, kasra, the three tanwīn, sukūn,
 * shadda, the dagger alef, and the Quranic annotation marks. Tested as the intersection
 * of two Unicode properties rather than a hand-written codepoint list, which is the same
 * rule `normalizeSearchText` already folds by — one detector, not two.
 */
const ARABIC_NONSPACING_MARK = /\p{Mn}/u

/** Is this single character an Arabic-script diacritic? */
export function isArabicDiacritic(character: string): boolean {
  return ARABIC_NONSPACING_MARK.test(character) && ARABIC_SCRIPT.test(character)
}

/**
 * The text with its Arabic diacritics removed — DISPLAY ONLY, exactly as `toNumerals`
 * is display only (ADR 0008: the studio holds the writer's words as they typed them).
 * Nothing here is ever written back to a `Section.body`, a translation, or a file.
 *
 * WHY A STUDIO WOULD SHOW THIS. Vocalised Arabic is dense, and the marks compete with
 * the letters at reading distance. Word ships the same switch as `ShowDiacritics`;
 * Mishkal ships it as "Strip Tashkeel"; Tanzil publishes a "Simple Clean" text
 * "without any diacritics or symbols" precisely so it can be used for another job. The
 * writer's stored text is untouched in every one of those cases, and in this one.
 *
 * NFC first, for a reason worth stating: a hamza-carrying alef may arrive DECOMPOSED
 * (ا + U+0654), where the hamza is itself a nonspacing mark. Composing first turns that
 * back into the single letter أ, so the letter survives and only true vowel marks go.
 *
 * The honest limit: a few Arabic marks are load-bearing in ordinary words — the dagger
 * alef in هٰذا and الرحمٰن among them — so hiding the marks hides those too. That is
 * what hiding diacritics means, it is reversible, and the stored text never changed.
 */
export function stripArabicDiacritics(text: string): string {
  let out = ''
  for (const character of text.normalize('NFC')) {
    if (isArabicDiacritic(character)) continue
    out += character
  }
  return out
}
