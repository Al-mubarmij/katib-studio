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
import { PREDOMINANTLY_ARABIC_SHARE, type StudioDocument } from './document'
import { type Packaging } from './packaging'
import { arabicScriptShare, BIDI_CONTROL } from './searchNormalization'

/** The closed set of checks this engine runs. Adding a check adds a member here. */
export type CheckId =
  | 'filler'
  | 'echo'
  | 'weak-opening'
  | 'number'
  | 'cliche'
  | 'filter-word'
  | 'coverage'
  | 'bidi'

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
const NUMBER_SRC =
  '\\$?\\d[\\d,]*(?:\\.\\d+)?(?:\\s?(?:%|percent|k|m|bn|b|million|billion|thousand)(?![a-z]))?'

/* ------------------------------------------------------------------------- *
 * Small shared helpers.
 * ------------------------------------------------------------------------- */

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * A length-preserving, lowercased copy of the text where every non-alphanumeric
 * character becomes a space. Because it is the SAME length as the original,
 * match indices found here map straight back onto the original for snippets, and
 * hyphens/apostrophes/punctuation collapse to word boundaries for phrase search.
 */
function normalize(text: string): string {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const lower = text.charAt(i).toLowerCase()
    out += lower.length === 1 && /[a-z0-9]/.test(lower) ? lower : ' '
  }
  return out
}

/** A word-bounded RegExp for a single word or a multi-word phrase, run over normalise() output. */
function phraseRegex(phrase: string): RegExp {
  const parts = phrase.trim().split(/\s+/).map(escapeRegExp).join('\\s+')
  return new RegExp(`(?<![a-z0-9])${parts}(?![a-z0-9])`, 'g')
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
): CheckFinding {
  return { check, label, message, sectionId, sectionTitle, snippet }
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
  const out: CheckFinding[] = []
  out.push(...findBidiHazards('packaging:description', 'Description', packaging.description))
  out.push(...findBidiHazards('packaging:tags', 'Tags', packaging.tags))
  packaging.titles.forEach((option, index) => {
    out.push(...findBidiHazards(`packaging:title:${option.id}`, `Title ${index + 1}`, option.text))
  })
  packaging.thumbnailTexts.forEach((option, index) => {
    out.push(
      ...findBidiHazards(`packaging:thumbnailText:${option.id}`, `Thumbnail text ${index + 1}`, option.text),
    )
  })
  return out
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
  return spans.map((s) => {
    const word = text.slice(s.start, s.end).toLowerCase()
    return makeFinding(
      'filler',
      'Filler word',
      sectionId,
      sectionTitle,
      `The filler word "${word}" appears in "${sectionTitle}".`,
      contextSnippet(text, s.start, s.end),
    )
  })
}

/** A distinctive word (4+ letters, not a stopword) used again within a short window. */
export function findEchoes(sectionId: string, sectionTitle: string, text: string): CheckFinding[] {
  if (!text.trim()) return []
  const norm = normalize(text)
  const tokens: { word: string; start: number }[] = []
  for (const m of norm.matchAll(/[a-z0-9]+/g)) {
    tokens.push({ word: m[0], start: m.index })
  }
  const out: CheckFinding[] = []
  const lastAt = new Map<string, number>()
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i]
    if (!tok) continue
    const w = tok.word
    if (w.length < 4 || STOPWORDS.has(w)) continue
    const prev = lastAt.get(w)
    if (prev !== undefined && i - prev <= ECHO_WINDOW) {
      out.push(
        makeFinding(
          'echo',
          'Echo',
          sectionId,
          sectionTitle,
          `The word "${w}" repeats close together in "${sectionTitle}".`,
          contextSnippet(text, tok.start, tok.start + w.length),
        ),
      )
    }
    lastAt.set(w, i)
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
        ),
      ]
    }
  }
  return []
}

function numberUnit(raw: string): 'percent' | 'currency' | 'plain' {
  if (/%|percent/i.test(raw)) return 'percent'
  if (/\$/.test(raw)) return 'currency'
  return 'plain'
}

/** A formatting-agnostic key so "$3.2M" and "$3.5M" compare as different, "$3.2M" and "3.2 m" as same-ish. */
function numberKey(raw: string): string {
  return raw.toLowerCase().replace(/[\s,$%]/g, '').replace('percent', '')
}

/** Suspiciously round: a single leading digit followed by two or more zeros (100, 500, 1,000, 100%). */
function isRoundFigure(raw: string): boolean {
  const digits = raw.replace(/[^\d.]/g, '')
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
      makeFinding('number', 'Number', sectionId, sectionTitle, message, contextSnippet(text, n.start, n.end)),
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
      ),
    )
  }
  return out
}

/** Worn-out clichés from a short list. */
export function findCliches(sectionId: string, sectionTitle: string, text: string): CheckFinding[] {
  if (!text.trim()) return []
  const norm = normalize(text)
  return phraseSpans(norm, CLICHES).map((s) => {
    const phrase = text.slice(s.start, s.end)
    return makeFinding(
      'cliche',
      'Cliché',
      sectionId,
      sectionTitle,
      `The cliché "${phrase}" appears in "${sectionTitle}".`,
      contextSnippet(text, s.start, s.end),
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
  return phraseSpans(norm, FILTER_WORDS).map((s) => {
    const word = text.slice(s.start, s.end).toLowerCase()
    return makeFinding(
      'filter-word',
      'Filter word',
      sectionId,
      sectionTitle,
      `The filter word "${word}" distances the reader in "${sectionTitle}".`,
      contextSnippet(text, s.start, s.end),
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
 * The whole engine.
 * ------------------------------------------------------------------------- */

/**
 * Run every check over every section, in document order. Within a section the
 * checks run in a fixed order (filler, echo, weak-opening, number, cliché,
 * filter-word, coverage, bidi) so the output is deterministic and stable.
 *
 * Coverage is whole-document (it needs the piece's average length), so it is
 * computed once up front and its findings are folded back into each section's
 * block by id — keeping every finding grouped with its section and section 1's
 * findings before section 2's.
 */
export function runChecks(doc: StudioDocument): CheckFinding[] {
  const findings: CheckFinding[] = []
  const coverage = findCoverage(doc)
  for (const section of doc.sections) {
    const { id, title, body } = section
    findings.push(
      ...findFiller(id, title, body),
      ...findEchoes(id, title, body),
      ...findWeakOpening(id, title, body),
      ...findNumbers(id, title, body),
      ...findCliches(id, title, body),
      ...findFilterWords(id, title, body),
      ...coverage.filter((f) => f.sectionId === id),
      ...findBidiHazards(id, title, body),
    )
  }
  return findings
}
