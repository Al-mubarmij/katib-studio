/**
 * Katib core — the FILES the Deliverables node hands over (ADR 0025).
 *
 * Every one of these is a pure serializer: a document and its record in, an
 * `ExportedFile` out. No download, no clock, no DOM — the same shape as `export.ts`,
 * which these deliberately sit beside rather than inside, because those are the
 * MANUSCRIPT exports (what the writer wrote) and these are the HANDOFF exports (what
 * somebody else needs to do their job). Keeping the promises distinct is a standing
 * rule, and `exportMenuEntries` is untouched by this file.
 *
 * Two things are carried through from the research and are not incidental:
 *
 *  · every CSV goes through `csv.ts`, so it is RFC-4180 quoted, formula-injection
 *    guarded, and BOM-led — which is what makes a shot list with Arabic in it open in
 *    a spreadsheet as Arabic rather than as symbols;
 *  · the caption file has NO timecodes and says so in its own body, because a
 *    timecode here would be a fabrication (see `captions.ts`).
 *
 * Filenames are ASCII-slugged from the document title by the same `slugify` the
 * manuscript exports use, so an Arabic title yields a safe filename rather than one
 * the operating system or a ZIP reader will argue about.
 */
import { captionsFromSections, derivedCaptions, captionTranscript, type CaptionCue, type CaptionRules } from './captions'
import { isolateAuto } from './bidiIsolate'
import { translationSectionBodies, type Translation } from './translations'
import { handoffNoteOf } from './handoffNotes'
import { translatorNoteFor, translatorNotesOf } from './translatorNotes'
import { CSV_MIME, toCsv } from './csv'
import {
  DEFAULT_PUBLISH_CHROME,
  DEFAULT_PUBLISH_LANGUAGE,
  formatChromeTemplate,
  localizeDigits,
  type PublishChrome,
  type PublishLanguage,
} from './publishChrome'
import {
  PREDOMINANTLY_ARABIC_SHARE,
  materialAttribution,
  sectionFrontTimeSeconds,
  sectionPlayableRuntimeMinutes,
  type MaterialItem,
  type StudioDocument,
} from './document'
import { arabicLetterCounts } from './searchNormalization'
import { formatSeconds, spanEndSeconds, type TimeSpanSeconds } from './runtime'
import { type HandoffSpans } from './derivedSpans'
import { formatFrontTime } from './packaging'
import { paceBasis, spokenWpm } from './targets'
import { type PaceDefaults } from './pace'
import { hasKeyedStrings, isSpokenSurface, type Format } from './types'
import {
  deliverablesOf,
  doNotTranslateForSection,
  screenNoteSource,
  screenNotesOfKind,
  shortRows,
  shotListRows,
  type Deliverables,
} from './documentDeliverables'
import { escapeHtml, runsToHtml, slugify, type ExportedFile } from './export'
import { marksOf, textRuns } from './textMarks'
import {
  bodyParagraphRanges,
  paragraphDirectionAt,
  paragraphDirectionsOf,
} from './paragraphDirection'

/** The pack-supplied words these files need. Passed in so core imports no pack. */
export interface DeliverableExportLabels {
  shotColumns: {
    ordinal: string
    section: string
    passage: string
    /** When this shot's covered passage estimates to START, on the video's own clock. */
    start: string
    /** When it estimates to END. Both are derived — see `shotTable`'s `coverage` param. */
    end: string
    visual: string
    footageType: string
    source: string
    notes: string
    delivery: string
  }
  /** Turn a footage-type id into the writer-facing label. */
  footageTypeLabel: (id: string) => string
  /** Turn a delivery-mark id into the writer-facing label (`FR-U264`, ADR 0036). */
  deliveryMarkLabel: (id: string) => string
  /** True when this production declares no delivery vocabulary: the column disappears. */
  hasDeliveryMarks: boolean
  /**
   * How long an on-screen graphic is held by default, in seconds — pack DATA
   * (`DeliverablesProfile.defaultGraphicHoldSeconds`, ADR 0078/ADR 0002), passed in like
   * every other pack fact these files need because core imports no pack. It is what makes
   * a lower third's and a quote card's END an AUTHORED out rather than a guess. Absent
   * falls back to core's own last-resort constant, exactly as the same read in the preview
   * lens always has, so a pure caller with no profile in scope still gets a real window.
   */
  defaultGraphicHoldSeconds?: number
  /** Turn a screen-note kind into its label and its two slot names. */
  screenNoteLabels: (kind: 'lower-third' | 'quote-card') => {
    label: string
    primaryLabel: string
    secondaryLabel: string
    scriptCue: string
  }
  captions: CaptionRules & { untimedNote: string; handoffNote: string }
  /** The shorts list's column headers, in order (ADR 0030). */
  shortColumns: {
    ordinal: string
    section: string
    title: string
    hook: string
    coverLine: string
    caption: string
    duration: string
    /** When this short is estimated to appear on the video's own running clock
     *  (ADR 0051's deferred column, ADR 0093). */
    position: string
    /** When it is estimated to be over — `position` plus the section's own runtime. */
    end: string
    script: string
  }
}

/**
 * The quote characters a writer might already have typed around their own words —
 * straight and curly, both directions. Used only to decide whether a quote card needs
 * to ADD marks, never to alter what the writer wrote.
 */
const QUOTE_MARK_CHARS = new Set(['"', "'", '“', '”', '‘', '’'])

/**
 * True when the trimmed text already starts AND ends with a quotation mark the writer
 * typed themselves — the guard `quoteCardsText` needs before wrapping in its own curly
 * quotes, so a card whose text was already quoted does not come out doubled
 * (`“"already quoted"”`, C-083.7).
 */
function isAlreadyQuoted(text: string): boolean {
  const trimmed = text.trim()
  return trimmed.length > 1 && QUOTE_MARK_CHARS.has(trimmed[0] ?? '') && QUOTE_MARK_CHARS.has(trimmed[trimmed.length - 1] ?? '')
}

/**
 * Wrap free writer text in `isolateAuto` (P10 item 3, ADR 0094) so a mixed
 * Arabic+English run cannot reorder wrongly when this plain-text/CSV file is opened in
 * some other app — the export-side equivalent of the editor's own `<Bidi>` isolation,
 * since a file has no DOM to isolate in. Only wraps when there is a run to isolate:
 * isolating an EMPTY string would inject two invisible control characters where a
 * caller elsewhere checks for a truly empty value (`screenNoteSource`'s `linked`
 * truthiness test is exactly that check), silently turning "no source" into "a source
 * of two invisible characters."
 */
function isolateIfPresent(text: string): string {
  return text ? isolateAuto(text) : text
}

/**
 * The materials lookup a quote card's derived source needs — `materialAttribution`
 * (`document.ts`) with this file's own bidi isolation passed in. Before ADR 0170 the
 * same six lines were written out here and in three app-layer files; the rule for what
 * a material's one-line attribution READS now lives once, and this call site only says
 * how it is wrapped for a right-to-left neighbour.
 */
function sourceLookup(materials: readonly MaterialItem[]): (materialId: string) => string {
  const byId = new Map(materials.map((material) => [material.id, material]))
  return (materialId) => {
    const material = byId.get(materialId)
    return material ? materialAttribution(material, isolateIfPresent) : ''
  }
}

/* ---- the one place a span becomes two cells -------------------------------- */

/**
 * The Start and End cells for one record, as the hand-off files print them.
 *
 * ONE helper, because the whole point of ADR 0172 is that the shot list, the on-screen
 * text, the quote cards and the marked Shorts state the same clock the same way. Both
 * stamps carry `formatFrontTime`'s leading `~`: an estimate over an estimated pace, never
 * a measured runtime (ADR 0004 / ADR 0051), the honesty label every other front-time stamp
 * in this file already wears. The end is `spanEndSeconds` — `start + duration`, DERIVED and
 * never stored, which is OTIO's own `end_time_exclusive`
 * (`research/editorial-time-models-and-markers.md`).
 *
 * A record with NO span has no known position: its anchor no longer matches the writing,
 * or it points at a section that is gone. Both cells then say `detached` — the same word
 * the anchor column beside them already prints — rather than being left blank, because an
 * empty cell in a timed table reads as "the time is zero" or as a bug, and the file should
 * say what it does not know (`research/empty-states-and-honest-absence.md`).
 */
function spanCells(
  span: TimeSpanSeconds | undefined,
  language: PublishLanguage,
  chrome: PublishChrome,
): [start: string, end: string] {
  if (!span) return [chrome.detached, chrome.detached]
  return [
    localizeDigits(formatFrontTime(span.start), language),
    localizeDigits(formatFrontTime(spanEndSeconds(span)), language),
  ]
}

/**
 * The same two stamps as one inline `in → out` phrase, for the hand-off page's cue lines
 * and quote blocks, where there is no table column to put them in. Empty when the page was
 * built with no clock at all, so a caller with no Format in scope states nothing rather
 * than stating "detached" about every record on the page.
 */
function windowStamp(
  span: TimeSpanSeconds | undefined,
  spans: HandoffSpans | undefined,
  language: PublishLanguage,
  chrome: PublishChrome,
): string {
  if (!spans) return ''
  const [start, end] = spanCells(span, language, chrome)
  return ` <span class="at" dir="ltr">${escapeHtml(start)} → ${escapeHtml(end)}</span>`
}

/* ---- the shot list --------------------------------------------------------- */

/**
 * The shot list's rows as CSV values, header first. Shared by the CSV and HTML views.
 *
 * `spans` carries each shot row's own DERIVED `{start, duration}` span (`handoffSpans`,
 * `derivedSpans.ts`, ADR 0078), keyed by the row's own id. It is passed IN rather than
 * recomputed here because the caller already resolved the Format and the writer's pace,
 * and one deriver serves every timed file (ADR 0051 — one formula, one place). Until
 * ADR 0172 that deriver lived above core and the packet could not reach it, so the packet
 * always passed nothing and always shipped blank cells; now the pipeline supplies it.
 */
function shotTable(
  doc: StudioDocument,
  deliverables: Deliverables,
  labels: DeliverableExportLabels,
  spans?: HandoffSpans,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): string[][] {
  const columns = labels.shotColumns
  // Delivery sits FIRST among the shot columns, before what is seen over it: it is how
  // the part is performed, and a presenter or an editor reads that before the B-roll. It
  // is per-ROW (`FR-U264`, ADR 0058) — the AV audio-column / rundown-item shape, each
  // marked passage stating its own mode; the column disappears entirely when the
  // production declares no vocabulary.
  const delivery = labels.hasDeliveryMarks
  // No clock, no columns (ADR 0172). A Format whose words are never spoken has no running
  // time to place a shot on, and a caller with no clock in scope would otherwise print two
  // permanently empty cells — the exact shape the packet shipped for two weeks, and the
  // one a reader cannot tell from a bug. The same "the column disappears" posture
  // `hasDeliveryMarks` above already takes.
  const timed = spans !== undefined
  const rows: string[][] = [
    [
      columns.ordinal,
      columns.section,
      columns.passage,
      // Start/End sit right beside the passage they time — the fact the reader wants
      // next after WHAT the shot is, before HOW it is delivered (ADR 0089).
      ...(timed ? [columns.start, columns.end] : []),
      ...(delivery ? [columns.delivery] : []),
      columns.visual,
      columns.footageType,
      columns.source,
      columns.notes,
    ],
  ]
  for (const entry of shotListRows(doc, deliverables)) {
    const mark = entry.row.delivery ?? ''
    rows.push([
      localizeDigits(String(entry.ordinal), language),
      entry.sectionTitle,
      entry.passage,
      ...(timed ? spanCells(spans.shots.get(entry.id), language, chrome) : []),
      ...(delivery ? [mark ? labels.deliveryMarkLabel(mark) : ''] : []),
      entry.row.visual,
      entry.row.footageType ? labels.footageTypeLabel(entry.row.footageType) : '',
      entry.row.source,
      entry.row.notes,
    ])
  }
  return rows
}

export function shotListCsv(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  spans?: HandoffSpans,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  return {
    filename: `${slugify(doc.title)}-shot-list.csv`,
    mime: CSV_MIME,
    content: toCsv(shotTable(doc, deliverablesOf(doc), labels, spans, language, chrome)),
  }
}

/* ---- the readable page every list also ships as ----------------------------
 * Each list deliverable goes out twice: as a CSV a spreadsheet opens, and as a page
 * anybody can double-click. The page shell below is written once and shared, so the
 * four list pages cannot drift apart — and so the bidi rules live in ONE place.
 */

/** The shared page CSS. Inline, because these files travel on their own. */
/* ---- the language of a run, not only its direction (WCAG 2.2 SC 3.1.2) -------- */

/**
 * `dir="auto"` and, when the run's own script disagrees with the page's language,
 * `lang` as well.
 *
 * THE DEFECT THIS CLOSES: every packet page sets `lang` ONCE, on `<html>`, from the
 * delivery language, and never again. `dir="auto"` on the cells and quotes below
 * fixes DIRECTION, which is what a reader SEES — but a screen reader picks its
 * pronunciation rules from `lang`, so an Arabic quote inside an English packet is
 * read out with English phonetics and is unintelligible. That is WCAG 2.2 SC 3.1.2
 * (Language of Parts), an A-level criterion, failed on every bilingual hand-off the
 * studio has ever produced.
 *
 * WHY THIS AND NOT LANGUAGE DETECTION: nothing in a `.ktb` records a language —
 * `document.ts` says so in as many words ("No language is stored anywhere") and that
 * is deliberate. What the studio already computes, honestly and everywhere, is
 * SCRIPT: `arabicLetterCounts` is the same mechanical codepoint fact the pace basis,
 * the checks and the search normalisation all read, and `PREDOMINANTLY_ARABIC_SHARE`
 * is the one threshold that says how much of it counts. So this reuses both rather
 * than adding a second notion of "what language is this".
 *
 * THE ASYMMETRY IS DELIBERATE, and it is where the honesty sits. Arabic script
 * settles the language inside this studio, whose content languages are Arabic and
 * English (Charter principle 7; `packages/ui`'s own `ContentDirection` already types
 * a content run's language as exactly `'ar' | 'en'`). Latin script settles nothing on
 * its own — it writes English, French, transliterations, product names — so a Latin
 * run is called English ONLY when the page itself is Arabic, where the studio's other
 * content language is the only thing it can be. On a page in any other language a
 * Latin run is left unmarked and inherits the page, which is right.
 *
 * STATED LIMITS. The mark is per ELEMENT, from the majority of its letters: a cell
 * genuinely mixing the two scripts is called by its majority, and marking each run
 * INSIDE a cell would need tokenisation this file does not have. And a Latin proper
 * name inside an Arabic page is marked `lang="en"` where WCAG would have exempted it
 * (SC 3.1.2 excuses proper names and technical terms) — that is over-marking, which
 * the criterion permits, and it still beats an Arabic reader sounding out Latin
 * letters.
 */
export function autoDirAttrs(text: string, language: PublishLanguage): string {
  const code = runLanguageCode(text, language.code)
  return code ? ` dir="auto" lang="${code}"` : ' dir="auto"'
}

/** The run's own language when it differs from the page's, else null. See above. */
function runLanguageCode(text: string, pageCode: string): 'ar' | 'en' | null {
  const { letters, arabicLetters } = arabicLetterCounts(text)
  if (letters === 0) return null
  if (arabicLetters / letters > PREDOMINANTLY_ARABIC_SHARE) return pageCode === 'ar' ? null : 'ar'
  return pageCode === 'ar' ? 'en' : null
}

const PAGE_STYLE = [
  'body{font:16px/1.5 system-ui,sans-serif;margin:2rem;color:#1a1a1a;background:#fff}',
  'h1{font-size:1.5rem;margin:0 0 .25rem}',
  'p.note{color:#555;margin:0 0 1.25rem}',
  'table{border-collapse:collapse;width:100%}',
  'th,td{border:1px solid #d0d0d0;padding:.5rem .6rem;text-align:start;vertical-align:top}',
  'th{background:#f4f4f4}',
  'td.num{text-align:start;white-space:nowrap;color:#555}',
  // The same reason as `pre.script` in the handoff page: a cell holding a long run with
  // no break opportunity in it must wrap rather than push the table off the page.
  'td{overflow-wrap:break-word}',
].join('')

export interface TablePageOptions {
  documentTitle: string
  /** What this page is, in the recipient's language. Shown under the heading. */
  pageTitle: string
  note: string
  header: readonly string[]
  rows: readonly (readonly string[])[]
  /**
   * Columns that hold a number, an ordinal or a timecode. `dir="auto"` decides a
   * cell's direction from its FIRST strong character, so a cell starting with a digit
   * in an otherwise Arabic table is typed LTR anyway — saying so explicitly is what
   * W3C recommends over leaving a known-direction value to the heuristic.
   */
  ltrColumns?: readonly number[]
  /** The packet's own delivery language (ADR 0101). Absent means English, unchanged. */
  language?: PublishLanguage
}

/**
 * A self-contained HTML page holding one table. Pure — no styling decisions leak out.
 *
 * RTL (ADR 0101, assessment §3f): a live W3C issue (`w3c/html#820`) documents that
 * `dir="rtl"` on a `<table>` is honoured for column ORDER by Blink/WebKit but not by
 * Gecko/legacy Edge, which apply it only per cell. A packet page is opened by an
 * unknown recipient in an unknown renderer, so the header/row arrays are reversed HERE,
 * in code, for an RTL language — the correct visual order is baked into the bytes
 * rather than left to the browser to (maybe) flip. `ltrColumns` indices stay in the
 * CALLER's original, semantic order (e.g. "column 0 is always the ordinal") — this
 * function remaps them to their new display position.
 */
export function tablePage(options: TablePageOptions): string {
  const language = options.language ?? DEFAULT_PUBLISH_LANGUAGE
  const rtl = language.dir === 'rtl'
  const columnCount = options.header.length
  // Returns the SAME array reference when not RTL — no allocation, no behaviour change,
  // for the default (English) path.
  const reorder = <T,>(cells: readonly T[]): readonly T[] => (rtl ? [...cells].reverse() : cells)
  const ltr = new Set((options.ltrColumns ?? []).map((index) => (rtl ? columnCount - 1 - index : index)))
  const head = reorder(options.header)
    .map((cell) => `<th scope="col">${escapeHtml(cell)}</th>`)
    .join('')
  const body = options.rows
    .map(
      (row) =>
        `<tr>${reorder(row)
          .map((cell, index) =>
            ltr.has(index)
              ? `<td class="num" dir="ltr">${escapeHtml(cell)}</td>`
              : `<td${autoDirAttrs(cell, language)}>${escapeHtml(cell)}</td>`,
          )
          .join('')}</tr>`,
    )
    .join('\n')
  return [
    '<!doctype html>',
    `<html lang="${language.code}"${rtl ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(options.documentTitle)} — ${escapeHtml(options.pageTitle)}</title>`,
    `<style>${PAGE_STYLE}</style>`,
    '</head>',
    '<body>',
    `<h1${autoDirAttrs(options.documentTitle, language)}>${escapeHtml(options.documentTitle)}</h1>`,
    `<p class="note">${escapeHtml(options.note)}</p>`,
    `<table><thead><tr>${head}</tr></thead><tbody>`,
    body,
    '</tbody></table>',
    '</body>',
    '</html>',
    '',
  ].join('\n')
}

/**
 * The same table as a page somebody can just open and read. It is a self-contained
 * HTML file with `dir="auto"` on every cell, so an Arabic row reads right-to-left in
 * a left-to-right table without dragging the table around with it.
 */
export function shotListHtml(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  spans?: HandoffSpans,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  const [header = [], ...rows] = shotTable(doc, deliverablesOf(doc), labels, spans, language, chrome)
  return {
    filename: `${slugify(doc.title)}-shot-list.html`,
    mime: 'text/html',
    content: tablePage({
      documentTitle: doc.title,
      pageTitle: chrome.shotList.pageTitle,
      note: chrome.shotList.note,
      header,
      rows,
      // Ordinal (0), then Start/End (3, 4) when the table is timed — both `~mm:ss`
      // timecodes, typed LTR even in an Arabic table, the same reasoning the ordinal
      // already carries. Indices 3/4 hold whether or not Delivery is present, because
      // Delivery is only ever APPENDED after them (`shotTable`, above).
      ltrColumns: spans ? [0, 3, 4] : [0],
      language,
    }),
  }
}

/* ---- on-screen text -------------------------------------------------------- */

/**
 * On-screen text, one row per lower third.
 *
 * Start and End are the graphic's own display window (ADR 0172): the START is DERIVED —
 * where its anchored line falls on the video's clock — and the END is AUTHORED, the
 * writer's own hold or the pack's declared default, clamped to the section it sits in
 * (ADR 0078). It is never a words-based duration: how long a name card stays up is a
 * design choice, and the trade's own bounded CG window is 3–7 seconds
 * (`research/on-screen-text-and-quote-graphics.md`). They use the SAME two column words
 * the shot list uses, because they name the same one thing.
 */
function onScreenTextTable(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
  spans?: HandoffSpans,
): string[][] {
  const deliverables = deliverablesOf(doc)
  const words = labels.screenNoteLabels('lower-third')
  // "Anchored line" — not "Script line" — because this column holds the ANCHORED
  // passage this one note is pinned to, not a claim about the script as a whole
  // (C-081 sub-defect 2: the old header read as if it meant the latter).
  const timed = spans !== undefined
  const rows: string[][] = [
    [
      chrome.hash,
      chrome.onScreenText.anchoredLineHeader,
      // Start/End sit right beside the line they time, before the words that go on
      // screen — the same order the shot list already puts them in (ADR 0089). Present
      // only when a clock was supplied, for the reason `shotTable` states.
      ...(timed ? [labels.shotColumns.start, labels.shotColumns.end] : []),
      words.primaryLabel,
      words.secondaryLabel,
      chrome.anchorHeader,
    ],
  ]
  screenNotesOfKind(deliverables, 'lower-third').forEach((note, index) => {
    rows.push([
      localizeDigits(String(index + 1), language),
      note.anchor.quote,
      ...(timed ? spanCells(spans.lowerThirds.get(note.id), language, chrome) : []),
      note.primary,
      note.secondary,
      // An anchor that no longer matches the writing says so, rather than shipping a
      // row that silently points at the wrong line (ADR 0019).
      note.anchor.state === 'attached' ? chrome.attached : chrome.detached,
    ])
  })
  return rows
}

export function onScreenTextCsv(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
  spans?: HandoffSpans,
): ExportedFile {
  return {
    filename: `${slugify(doc.title)}-on-screen-text.csv`,
    mime: CSV_MIME,
    content: toCsv(onScreenTextTable(doc, labels, language, chrome, spans)),
  }
}

export function onScreenTextHtml(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
  spans?: HandoffSpans,
): ExportedFile {
  const [header = [], ...rows] = onScreenTextTable(doc, labels, language, chrome, spans)
  return {
    filename: `${slugify(doc.title)}-on-screen-text.html`,
    mime: 'text/html',
    content: tablePage({
      documentTitle: doc.title,
      pageTitle: chrome.onScreenText.pageTitle,
      note: chrome.onScreenText.note,
      header,
      rows,
      // Ordinal (0), then Start/End (2, 3) when the table is timed — both `~mm:ss`
      // timecodes, typed LTR even in an Arabic table, the same reasoning the shot list's
      // own stamps carry.
      ltrColumns: spans ? [0, 2, 3] : [0],
      language,
    }),
  }
}

/* ---- quote cards ----------------------------------------------------------- */

/**
 * The quote cards as a plain text list — quote, speaker, source, one block each.
 *
 * Text rather than CSV because a quote card is read, not sorted: the whole value of
 * the list is seeing the quoted words as words. The source is the one the script
 * already records for that passage unless the writer wrote their own over it, and
 * either way it is attribution, never a claim that anything was checked.
 */
export function quoteCardsText(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
  spans?: HandoffSpans,
): ExportedFile {
  const deliverables = deliverablesOf(doc)
  const words = labels.screenNoteLabels('quote-card')
  const lookup = sourceLookup(doc.materials ?? [])
  const blocks = screenNotesOfKind(deliverables, 'quote-card').map((note, index) => {
    const source = screenNoteSource(note, doc.passageLinks ?? [], lookup)
    // The card's own words — the outside voice the writer authored (de-personalization #5).
    // Wrapped in curly quotes UNLESS the writer's own text already carries its own quote
    // marks, front and back — otherwise a quote typed with its own quotation marks came
    // out doubled (`“"like this"”`, C-083.7). The run itself is isolated (P10 item 3,
    // ADR 0094) so a mixed Arabic+English quote cannot reorder wrongly in a plain-text
    // file; the visible quote marks stay OUTSIDE the isolate, since they are English-
    // context punctuation, not part of the writer's own run.
    const quoteText = note.quoteText ?? ''
    const quoted = isAlreadyQuoted(quoteText)
      ? isolateIfPresent(quoteText.trim())
      : `“${isolateIfPresent(quoteText)}”`
    const lines = [`${localizeDigits(String(index + 1), language)}. ${quoted}`]
    // The card's own display window, in the same labelled-line shape the speaker and the
    // source below already use, and under the same two words the tables use (ADR 0172).
    // Only when a clock was supplied, for the reason `shotTable` states.
    if (spans) {
      const [start, end] = spanCells(spans.quoteCards.get(note.id), language, chrome)
      lines.push(`   ${labels.shotColumns.start}: ${start}`)
      lines.push(`   ${labels.shotColumns.end}: ${end}`)
    }
    if (note.primary.trim()) lines.push(`   ${words.primaryLabel}: ${isolateAuto(note.primary.trim())}`)
    if (source.text) lines.push(`   ${words.secondaryLabel}: ${isolateAuto(source.text)}`)
    if (note.anchor.state !== 'attached') {
      // The DETACHMENT is a fact about the anchor — the POSITION this card was pinned to,
      // not its words — so it is worded about the line the card marked, not about the quote.
      lines.push(`   (${chrome.quoteCards.detachedCardNote})`)
    }
    return lines.join('\n')
  })
  const content = blocks.length > 0 ? `${doc.title}\n\n${blocks.join('\n\n')}\n` : ''
  return { filename: `${slugify(doc.title)}-quote-cards.txt`, mime: 'text/plain', content }
}

/**
 * The quote cards as a page — the same four facts as the text list, laid out as a
 * table so a card can be read across rather than down.
 *
 * The quote keeps its own direction (`dir="auto"`) independently of the speaker and
 * the source beside it, which is the whole reason an Arabic quote in an English
 * table does not drag the row around with it.
 */
export function quoteCardsHtml(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
  spans?: HandoffSpans,
): ExportedFile {
  const deliverables = deliverablesOf(doc)
  const words = labels.screenNoteLabels('quote-card')
  const lookup = sourceLookup(doc.materials ?? [])
  const timed = spans !== undefined
  const rows = screenNotesOfKind(deliverables, 'quote-card').map((note, index) => {
    return [
      localizeDigits(String(index + 1), language),
      note.quoteText ?? '',
      ...(timed ? spanCells(spans.quoteCards.get(note.id), language, chrome) : []),
      note.primary,
      screenNoteSource(note, doc.passageLinks ?? [], lookup).text,
      note.anchor.state === 'attached' ? chrome.attached : chrome.detached,
    ]
  })
  return {
    filename: `${slugify(doc.title)}-quote-cards.html`,
    mime: 'text/html',
    content: tablePage({
      documentTitle: doc.title,
      pageTitle: chrome.quoteCards.pageTitle,
      note: chrome.quoteCards.note,
      header: [
        chrome.hash,
        chrome.quoteCards.cardTextHeader,
        ...(timed ? [labels.shotColumns.start, labels.shotColumns.end] : []),
        words.primaryLabel,
        words.secondaryLabel,
        chrome.anchorHeader,
      ],
      rows,
      ltrColumns: timed ? [0, 2, 3] : [0],
      language,
    }),
  }
}

/* ---- captions --------------------------------------------------------------- */

/**
 * The untimed caption draft.
 *
 * The file itself SAYS it is untimed, in a short header before the captions, because
 * a bare block of text handed to an editor is exactly the thing that gets mistaken
 * for a finished subtitle file. The header is separated from the first caption by a
 * blank line like any other block, so a service that reads blank lines as caption
 * boundaries simply treats it as the first caption and the writer removes it — rather
 * than the header silently corrupting the timing of a real caption.
 *
 * The header's OWN two sentences (`labels.captions.untimedNote`/`.handoffNote`) stay
 * English even for a translation's own caption file (`labels` is supplied once,
 * English-only, by `exportLabelsFor`) — that pack data is a separate, larger follow-up
 * (ADR 0101 §1a), not part of this pass. What IS localized here (ADR 0101) is the
 * chrome AROUND them: the title suffix and the "delete before uploading" line, from
 * `chrome` — the packet's own delivery language's chrome, a different axis from
 * `translationLanguage` below (which names the TRANSLATION this file's captions are
 * chunked from, e.g. "French"). No `dir`/`lang` attribute or digit family to localize
 * here — this is a PLAIN TEXT file, so `chrome` alone (no separate `PublishLanguage`
 * parameter) is enough. `[INSTRUCTIONS]` stays UNCHANGED in every delivery language on
 * purpose (C-083.11): it is a bracketed marker, the same convention a bracketed cue
 * like `[MUSIC]` already is in captioning, deliberately legible before a word of the
 * surrounding prose is — translating it would defeat that.
 */
function captionFile(
  doc: StudioDocument,
  cues: readonly CaptionCue[],
  labels: DeliverableExportLabels,
  translationLanguage: string | null,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  const draft = captionTranscript(cues)
  const suffix = translationLanguage ? ` (${translationLanguage})` : ''
  const header = [
    // The title is the writer's own free text and can be mixed Arabic+English; isolated
    // (P10 item 3, ADR 0094) so it cannot reorder the fixed chrome words around it.
    `${isolateIfPresent(doc.title)}${suffix}${chrome.captionDraft.titleSuffix}`,
    '[INSTRUCTIONS]',
    labels.captions.untimedNote,
    labels.captions.handoffNote,
    chrome.captionDraft.deleteBeforeUploading,
  ].join('\n')
  const content = draft ? `${header}\n\n${draft}` : ''
  const langSlug = translationLanguage ? `-${slugify(translationLanguage)}` : ''
  return {
    filename: `${slugify(doc.title)}-captions${langSlug}-untimed.txt`,
    mime: 'text/plain',
    content,
  }
}

export function captionsText(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  return captionFile(doc, derivedCaptions(doc, labels.captions), labels, null, chrome)
}

/**
 * One translation's caption draft — the same chunker over that language's per-section
 * text, so the two files split identically and only the words differ (de-personalization
 * #6). Named by the writer's own language name, in the filename and the header.
 */
export function translationCaptionsText(
  doc: StudioDocument,
  translation: Translation,
  labels: DeliverableExportLabels,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  const cues = captionsFromSections(translationCaptionSectionBodies(doc, translation), labels.captions)
  const translationLanguage = translation.language.trim() || 'translation'
  return captionFile(doc, cues, labels, translationLanguage, chrome)
}

/**
 * A translation's caption section bodies, with do-not-translate phrases kept VERBATIM
 * (LEX-037, ADR 0072). A do-not-translate phrase — a brand, a legal name, a quotation —
 * reads the same in every language, so it must appear in a language's captions even
 * before that section has been translated. So: a section that HAS translated text uses it
 * unchanged (the translator kept the phrase themselves — the studio never machine-weaves
 * words into the writer's own sentence, ADR 0004); a section with NO translated text yet
 * but attached do-not-translate marks contributes those phrases' SOURCE text verbatim,
 * rather than dropping out silently the way a plain untranslated section does. This is the
 * one place the studio owns the whole output, so it is the one place the verbatim span can
 * be emitted honestly — the honest limit is stated in the ADR.
 */
function translationCaptionSectionBodies(
  doc: StudioDocument,
  translation: Translation,
): { id: string; body: string }[] {
  const deliverables = deliverablesOf(doc)
  return translationSectionBodies(doc.sections, translation).map((section) => {
    if (section.body.trim()) return section
    const kept = doNotTranslateForSection(deliverables, section.id)
      .filter((mark) => mark.anchor.state === 'attached')
      .map((mark) => mark.anchor.quote.trim())
      .filter((phrase) => phrase.length > 0)
    return kept.length > 0 ? { id: section.id, body: kept.join('\n\n') } : section
  })
}

/* ---- pronunciation ---------------------------------------------------------- */

function pronunciationTable(
  doc: StudioDocument,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): string[][] {
  const deliverables = deliverablesOf(doc)
  // "Variant" (ADR 0073) is the reading's variety/dialect label — appended like
  // "Transliteration" was (LEX-016), so the existing columns keep their place. The
  // caps-for-stress convention needs no column: it rides inside the respelling itself.
  const rows: string[][] = [
    [
      chrome.pronunciation.termHeader,
      chrome.pronunciation.sayItLikeHeader,
      chrome.pronunciation.transliterationHeader,
      chrome.pronunciation.ipaHeader,
      chrome.pronunciation.variantHeader,
    ],
  ]
  for (const term of deliverables.terms ?? []) {
    rows.push([term.term, term.respelling, term.transliteration ?? '', term.ipa ?? '', term.variant ?? ''])
  }
  return rows
}

export function pronunciationCsv(
  doc: StudioDocument,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  return {
    filename: `${slugify(doc.title)}-pronunciation.csv`,
    mime: CSV_MIME,
    content: toCsv(pronunciationTable(doc, chrome)),
  }
}

export function pronunciationHtml(
  doc: StudioDocument,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  const [header = [], ...rows] = pronunciationTable(doc, chrome)
  return {
    filename: `${slugify(doc.title)}-pronunciation.html`,
    mime: 'text/html',
    content: tablePage({
      documentTitle: doc.title,
      pageTitle: chrome.pronunciation.pageTitle,
      note: chrome.pronunciation.note,
      header,
      rows,
      language,
    }),
  }
}

/* ---- shorts ------------------------------------------------------------------ */

/**
 * How long one marked short is estimated to run, as `m:ss`.
 *
 * The SAME speaking clock the whole script is measured with, scoped to the one section
 * (ADR 0030), counted at the writer's own pace where they set one and otherwise at the
 * Format's labelled pace (ADR 0015/0026). `m:ss` rather than minutes because a short is
 * a sub-minute object and "0 min" says nothing about a 41-word hook.
 */
export function shortDuration(
  doc: StudioDocument,
  sectionId: string,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): string {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  if (!section) return formatSeconds(0)
  const minutes = sectionPlayableRuntimeMinutes(doc, section, spokenWpm(doc, format, pace), format)
  return formatSeconds(minutes * 60)
}

/**
 * WHERE one marked short is estimated to appear on the video's own running clock, as
 * an honest estimate stamp (ADR 0051's front-time arithmetic, ADR 0093).
 *
 * The SAME `sectionFrontTimeSeconds` the Inspector's own "Appears at" row already shows
 * the moment a writer marks a section as a Short (`InspectorTab.tsx`'s `ReelRow`), so
 * the exported column and the screen the writer marked it on can never disagree — one
 * formula, one place (ADR 0004/ADR 0051). `formatFrontTime`'s leading `~` is the same
 * honest-estimate label every other proxy-stacked-on-a-proxy figure in this file
 * already carries: a position adds up the estimated lengths of every section before
 * it, so it is rougher the further down the script it sits.
 */
export function shortPosition(
  doc: StudioDocument,
  sectionId: string,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): string {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  if (!section) return formatFrontTime(0)
  const seconds = sectionFrontTimeSeconds(doc, section, spokenWpm(doc, format, pace), format)
  return formatFrontTime(seconds)
}

/**
 * When one marked short is estimated to be OVER, on the video's own running clock — its
 * `shortPosition` plus its own `shortDuration` (ADR 0172).
 *
 * The DERIVED out an interval standardly carries: a Short is one whole section, so its end
 * is its start plus that section's own playable runtime, never an authored guess. It is the
 * same two shipped functions read together rather than a third clock, which is why it
 * cannot disagree with the position and duration printed beside it, or with
 * `handoffSpans().sections` — that map is built from these same two derivations
 * (`derivedSpans.ts`). Carries `formatFrontTime`'s `~`, because a sum of estimates is an
 * estimate (ADR 0004 / ADR 0051).
 */
export function shortEnd(
  doc: StudioDocument,
  sectionId: string,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
): string {
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  if (!section) return formatFrontTime(0)
  const wpm = spokenWpm(doc, format ?? null, pace)
  const start = sectionFrontTimeSeconds(doc, section, wpm, format)
  const played = sectionPlayableRuntimeMinutes(doc, section, wpm, format) * 60
  return formatFrontTime(start + played)
}

function shortsTable(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
): string[][] {
  const deliverables = deliverablesOf(doc)
  const columns = labels.shortColumns
  const rows: string[][] = [
    [
      columns.ordinal,
      columns.section,
      columns.title,
      columns.hook,
      columns.coverLine,
      columns.caption,
      columns.duration,
      // Sits right beside the duration it keeps company with — both are derived clock
      // facts about the short, the same grouping the Inspector's own card states them
      // in (Runtime, then "Appears at"), one row after the other.
      columns.position,
      // And its out, straight after its in, so an editor cutting this Short off the
      // master reads both ends of it rather than adding the duration by hand (ADR 0172).
      columns.end,
      columns.script,
    ],
  ]
  for (const short of shortRows(doc, deliverables)) {
    rows.push([
      localizeDigits(String(short.ordinal), language),
      short.sectionTitle,
      short.plan.title,
      short.plan.hook,
      short.plan.coverLine,
      short.plan.caption,
      localizeDigits(shortDuration(doc, short.sectionId, format, pace), language),
      localizeDigits(shortPosition(doc, short.sectionId, format, pace), language),
      localizeDigits(shortEnd(doc, short.sectionId, format, pace), language),
      short.text,
    ])
  }
  return rows
}

export function shortsCsv(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
): ExportedFile {
  return {
    filename: `${slugify(doc.title)}-shorts.csv`,
    mime: CSV_MIME,
    content: toCsv(shortsTable(doc, labels, format, pace, language)),
  }
}

/* ---- the editor handoff, as a page --------------------------------------------
 *
 * The Deliverables node already SHOWS this (ADR 0025's read-only handoff view), and
 * an editor cannot open a view. This is the same page as a file: the script and
 * everything hanging off each section, in script order, on one page that opens with
 * a double click and needs nothing installed.
 *
 * It invents nothing the view does not already show, and it stays read-only in the
 * strongest possible sense — a static file has no controls to leave out.
 */

function handoffSectionHtml(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  index: number,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
  spans?: HandoffSpans,
  sectionNote?: { label: string },
): string {
  const section = doc.sections[index]
  if (!section) return ''
  const deliverables = deliverablesOf(doc)
  const shots = shotListRows(doc, deliverables).filter((row) => row.sectionId === section.id)
  const lowerThirds = screenNotesOfKind(deliverables, 'lower-third').filter(
    (note) => note.anchor.sectionId === section.id,
  )
  const lowerWords = labels.screenNoteLabels('lower-third')
  const lookup = sourceLookup(doc.materials ?? [])
  const quoteCards = screenNotesOfKind(deliverables, 'quote-card').filter(
    (note) => note.anchor.sectionId === section.id,
  )

  const parts: string[] = [
    // The class is "handoff-section", not "beat" — this wraps one SCRIPT SECTION of
    // the hand-off page, and "beat" is already reserved for the Held Beat (ADR 0017,
    // vocabulary.test.ts) and for Craft's own 15-beat sheet; a third, purely-technical
    // sense hiding in an export class name is exactly the collision that guard exists
    // to catch.
    `<section class="handoff-section">`,
    `<h2${autoDirAttrs(section.title || chrome.editorHandoff.untitledSection, language)}><span class="num" dir="ltr">${localizeDigits(String(index + 1), language)}.</span> ${escapeHtml(section.title || chrome.editorHandoff.untitledSection)}</h2>`,
  ]
  if (section.body.trim()) {
    // The writer's own formatting travels to the page they hand over (ADR 0035 §6). The
    // <pre> keeps every space, every soft line break and every blank line exactly as
    // typed; the runs add <strong>/<em>/<u>/<span> over it and nothing else.
    //
    // ONE <pre> FOR THE SECTION, UNLESS THE WRITER SET A PARAGRAPH'S DIRECTION (ADR 0175).
    // `dir="auto"` on the whole section reads its FIRST strong character and lays every
    // paragraph out that way, so a direction set on the third paragraph would arrive at
    // the recipient as nothing at all. A section carrying at least one override therefore
    // emits one <pre> per paragraph, each with its own direction — set where the writer
    // set one, `dir="auto"` where they did not, which is the same inference each of those
    // paragraphs would have had on its own. A section with no override is byte-identical
    // to what this function produced before the field existed.
    const directions = paragraphDirectionsOf(section)
    if (directions.length === 0) {
      parts.push(
        `<pre class="script"${autoDirAttrs(section.body, language)}>${runsToHtml(textRuns(section.body, marksOf(section)))}</pre>`,
      )
    } else {
      const marks = marksOf(section)
      for (const range of bodyParagraphRanges(section.body)) {
        const text = section.body.slice(range.start, range.end)
        if (!text.trim()) continue
        const set = paragraphDirectionAt(directions, range.start)
        const attrs = set ? ` dir="${set}"` : autoDirAttrs(text, language)
        const local = marks
          .filter((mark) => mark.end > range.start && mark.start < range.end)
          .map((mark) => ({
            ...mark,
            start: Math.max(0, mark.start - range.start),
            end: Math.min(text.length, mark.end - range.start),
          }))
        parts.push(`<pre class="script"${attrs}>${runsToHtml(textRuns(text, local))}</pre>`)
      }
    }
  }
  // THE NOTE THAT GOES OUT WITH THIS SECTION (ADR 0195) — the copy deck's own notes
  // column, printed beside the copy the same way the deck prints it on paper
  // (`research/copywriting-deliverables-and-tools.md` §1: the notes travel INSIDE the
  // deck; there is no separate designer-notes document). Shown only when the caller's
  // recipe declares the note at all, so a production kind that has none prints nothing
  // and its page is byte-identical to what it always shipped. Reuses the `.note`
  // paragraph the translator's note below already uses, `<strong>`-labelled so it cannot
  // be read as the writer's own prose.
  const handoffNote = handoffNoteOf(section)
  if (sectionNote && handoffNote.trim()) {
    parts.push(
      `<p class="note"><strong>${escapeHtml(sectionNote.label)}</strong> <bdi${autoDirAttrs(handoffNote, language)}>${escapeHtml(handoffNote)}</bdi></p>`,
    )
  }
  // The translator's note (LEX-036): guidance about this section's SOURCE — how a name
  // is said, a joke that will not survive translation — so it travels with the section
  // regardless of which language a recipient is working in. Reuses the same `.note`
  // paragraph style the untimed-captions note above already uses; `<strong>` names it
  // so it cannot be mistaken for the writer's own prose.
  const translatorNote = translatorNoteFor(translatorNotesOf(doc), section.id)
  if (translatorNote.trim()) {
    parts.push(
      `<p class="note"><strong>${escapeHtml(chrome.editorHandoff.translatorNoteLabel)}</strong> <bdi${autoDirAttrs(translatorNote, language)}>${escapeHtml(translatorNote)}</bdi></p>`,
    )
  }
  // Do-not-translate passages (LEX-037, ADR 0072): each phrase the writer marked "keep
  // as-is" is named for the translator with a plain "[kept as-is]" annotation — a labelled
  // value, never a lock icon or a colour verdict (ADR 0004), so a recipient keeps the brand,
  // the legal name or the quotation verbatim. Reuses the `.note` paragraph the translator's
  // note above uses. A detached mark is dropped — its position is no longer known.
  const keptAsIs = doNotTranslateForSection(deliverables, section.id).filter(
    (mark) => mark.anchor.state === 'attached',
  )
  if (keptAsIs.length > 0) {
    const phrases = keptAsIs
      .map(
        (mark) =>
          `<bdi${autoDirAttrs(mark.anchor.quote, language)}>“${escapeHtml(mark.anchor.quote.trim())}”</bdi> ${escapeHtml(chrome.editorHandoff.keptAsIsSuffix)}`,
      )
      .join('; ')
    parts.push(`<p class="note"><strong>${escapeHtml(chrome.editorHandoff.doNotTranslateLabel)}</strong> ${phrases}</p>`)
  }
  // One facts table per marked passage — a section can carry several shot rows now,
  // and each states its OWN delivery (`FR-U264`, ADR 0058), never one for the section.
  for (const shot of shots) {
    if (!(shot.row.visual.trim() || shot.row.footageType || shot.row.source.trim() || shot.row.notes.trim() || shot.row.delivery)) {
      continue
    }
    const rows: string[] = []
    const add = (name: string, value: string): void => {
      if (value.trim()) rows.push(`<tr><th scope="row">${escapeHtml(name)}</th><td${autoDirAttrs(value, language)}>${escapeHtml(value)}</td></tr>`)
    }
    add(
      labels.shotColumns.passage,
      shot.detached ? `${shot.passage} (${chrome.detachedCheckLine})` : shot.passage,
    )
    // Start/End right after the passage — the CSV's order, and the same spans the CSV
    // prints (ADR 0172). Pushed directly rather than through `add`, which drops an empty
    // value: given a clock, a shot with no known position must SAY so, not go quiet. Given
    // no clock at all, the two rows are absent entirely, exactly as the CSV's two columns
    // are.
    if (spans) {
      const [shotStart, shotEnd] = spanCells(spans.shots.get(shot.id), language, chrome)
      rows.push(
        `<tr><th scope="row">${escapeHtml(labels.shotColumns.start)}</th><td dir="ltr">${escapeHtml(shotStart)}</td></tr>`,
        `<tr><th scope="row">${escapeHtml(labels.shotColumns.end)}</th><td dir="ltr">${escapeHtml(shotEnd)}</td></tr>`,
      )
    }
    // Delivery right after the passage, before what is seen over it — the CSV's order.
    add(
      labels.shotColumns.delivery,
      labels.hasDeliveryMarks && shot.row.delivery ? labels.deliveryMarkLabel(shot.row.delivery) : '',
    )
    add(labels.shotColumns.visual, shot.row.visual)
    add(labels.shotColumns.footageType, shot.row.footageType ? labels.footageTypeLabel(shot.row.footageType) : '')
    add(labels.shotColumns.source, shot.row.source)
    add(labels.shotColumns.notes, shot.row.notes)
    if (rows.length > 0) parts.push(`<table class="facts">${rows.join('')}</table>`)
  }
  for (const note of lowerThirds) {
    // A note with no Name and no Role yet is not a fact to hand over — printing it
    // anyway reads as "LOWER THIRD —  — ", an empty cue with nothing to act on (C-081
    // sub-defect 1). The same gate the shot-facts table above already uses.
    if (!(note.primary.trim() || note.secondary.trim())) continue
    // The cue carries its own window (ADR 0172) — a chyron operator reads when it comes
    // up and when it goes down, and that is the one fact this line was missing.
    parts.push(
      `<p class="cue"><strong>${escapeHtml(lowerWords.scriptCue)}</strong> <bdi${autoDirAttrs(note.primary, language)}>${escapeHtml(note.primary)}</bdi> — <bdi${autoDirAttrs(note.secondary, language)}>${escapeHtml(note.secondary)}</bdi>${windowStamp(spans?.lowerThirds.get(note.id), spans, language, chrome)}${
        note.anchor.state === 'attached' ? '' : ` <em>(${escapeHtml(chrome.detachedCheckLine)})</em>`
      }</p>`,
    )
  }
  for (const note of quoteCards) {
    const source = screenNoteSource(note, doc.passageLinks ?? [], lookup)
    // The words the card carries — the outside voice the writer authored — with the
    // speaker and source beneath (de-personalization #5).
    parts.push(
      `<blockquote${autoDirAttrs(note.quoteText ?? '', language)}>${escapeHtml(note.quoteText ?? '')}<footer><bdi${autoDirAttrs(note.primary, language)}>${escapeHtml(note.primary)}</bdi>${
        source.text ? ` — <bdi${autoDirAttrs(source.text, language)}>${escapeHtml(source.text)}</bdi>` : ''
      }${windowStamp(spans?.quoteCards.get(note.id), spans, language, chrome)}</footer></blockquote>`,
    )
  }
  parts.push('</section>')
  return parts.join('\n')
}

/**
 * The whole handoff page: the script, section by section, with what hangs off each.
 *
 * `format` decides ONE thing here: whether the Captions block belongs on the page at all
 * (ADR 0156). Every other block on this page appears only because the writer entered its
 * data — a shot row, a lower third, a quote card, a term, a marked Short — so a Format
 * with no shoot simply has none of them. The caption draft is the exception: it is
 * DERIVED from the prose, so it appeared for every document, and a Newsletter, Thread or
 * Article handed off from a video job shipped a caption draft of words nobody will ever
 * speak. Absent Format reads as not spoken (`isSpokenSurface`), the same "when in doubt,
 * no" posture the packet's own gates take.
 */
export function editorHandoffHtml(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  format: Format | null | undefined = null,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
  spans?: HandoffSpans,
  sectionNote?: { label: string },
): ExportedFile {
  const deliverables = deliverablesOf(doc)
  const sectionsHtml = doc.sections
    .map((_, index) => handoffSectionHtml(doc, labels, index, language, chrome, spans, sectionNote))
    .join('\n')
  const terms = (deliverables.terms ?? []).filter((term) => term.term.trim() || term.respelling.trim())
  const shorts = shortRows(doc, deliverables)
  // Derived from the prose, so — unlike every other block on this page — it would
  // otherwise appear for a Format that produces no spoken words at all (ADR 0156).
  const captions = isSpokenSurface(format) ? captionTranscript(derivedCaptions(doc, labels.captions)) : ''

  const extras: string[] = []
  if (terms.length > 0) {
    extras.push(
      `<h2>${escapeHtml(chrome.editorHandoff.pronunciationHeading)}</h2>`,
      `<table class="facts">${terms
        .map(
          (term) => {
            const respelling = [term.respelling, term.ipa ?? ''].filter((part) => part.trim()).join('  ·  ')
            return `<tr><th scope="row"${autoDirAttrs(term.term, language)}>${escapeHtml(term.term)}</th><td${autoDirAttrs(respelling, language)}>${escapeHtml(respelling)}</td></tr>`
          },
        )
        .join('')}</table>`,
    )
  }
  if (shorts.length > 0) {
    extras.push(
      `<h2>${escapeHtml(chrome.editorHandoff.shortsHeading)}</h2>`,
      // All four of the writer's own fields, in the order the export lists them, and the
      // section's own in and out when a clock was supplied (ADR 0172). No DURATION here
      // still: this page is handed no Format, so it has no pace of its own to count at
      // (ADR 0030) — the span it prints is the one the caller derived, never one invented
      // here, and a page built without a clock prints no stamp at all rather than a zero.
      `<table class="facts">${shorts
        .map((short) => {
          const span = spans?.sections.get(short.sectionId)
          const stamp = span
            ? ` <span class="at" dir="ltr">${escapeHtml(
                `${localizeDigits(formatFrontTime(span.start), language)} → ${localizeDigits(formatFrontTime(spanEndSeconds(span)), language)}`,
              )}</span>`
            : ''
          const fields = [short.plan.title, short.plan.hook, short.plan.coverLine, short.plan.caption]
            .filter((part) => part.trim())
            .join('  ·  ')
          return `<tr><th scope="row"${autoDirAttrs(short.sectionTitle, language)}>${escapeHtml(short.sectionTitle)}</th><td${autoDirAttrs(fields, language)}>${escapeHtml(fields)}${stamp}</td></tr>`
        })
        .join('')}</table>`,
    )
  }
  if (captions) {
    extras.push(
      `<h2>${escapeHtml(chrome.editorHandoff.captionsHeading)}</h2>`,
      `<p class="note">${escapeHtml(labels.captions.untimedNote)}</p>`,
      `<pre class="script"${autoDirAttrs(captions, language)}>${escapeHtml(captions)}</pre>`,
    )
  }

  const content = [
    '<!doctype html>',
    `<html lang="${language.code}"${language.dir === 'rtl' ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(doc.title)}${chrome.editorHandoff.titleSuffix}</title>`,
    `<style>${PAGE_STYLE}`,
    'section.handoff-section{border-top:1px solid #e2e2e2;padding-top:1rem;margin-top:1.5rem}',
    'h2{font-size:1.15rem;margin:0 0 .5rem}',
    // #555 on the page's #fff background is 7.46:1 — clears WCAG AA's 4.5:1, and it is
    // the same muted value `p.note`/`td.num` in the shared PAGE_STYLE already use. The
    // old #888 measured 3.54:1 and failed axe on every sample document (launcher
    // 2026-08-31 §3.5).
    'span.num{color:#555;margin-inline-end:.35rem}',
    // Each line of a script decides its own direction, so an Arabic line inside an
    // English script does not drag the block around with it.
    //
    // `overflow-wrap:break-word` is load-bearing, not decoration. Real writing arrives
    // carrying NO-BREAK SPACES (U+00A0) — a pasted script can be almost entirely
    // no-break spaces — and a browser will not break a line at one. Without this, such
    // a paragraph is one unbreakable run hundreds of characters long, it overflows the
    // block, and the editor reading this page simply LOSES the text off the edge.
    // Breaking mid-word is ugly; losing the words is worse, and ordinary text with
    // ordinary spaces never reaches this rule at all. (Found in a walkthrough: 8 of 9
    // blocks were clipped.)
    'pre.script{white-space:pre-wrap;font:inherit;margin:0 0 1rem;unicode-bidi:plaintext;overflow-wrap:break-word}',
    // The writer's six formatting marks (ADR 0035 + addendum). <strong>/<em>/<u>/<s> style
    // themselves; only the two valued kinds need a rule, and they carry the same names the
    // studio uses so a reader comparing the page with the canvas sees the same colour.
    // The studio's own dedicated `--w-mark-*` palette (ADR 0087), at the tints the canvas
    // draws it in, written literally because a handed-off page has no design tokens
    // (`--w-mark-green` reaches a recipient's browser as nothing at all). Yellow and red
    // are new to Highlight here — both were added/completed by ADR 0087; every other row
    // is unchanged (additive only, same values as before).
    '.w-mark-highlight-red{background:#e4c2bf}',
    '.w-mark-highlight-yellow{background:#f9efb3}',
    '.w-mark-highlight-green{background:#d5e2d9}',
    '.w-mark-highlight-blue{background:#d5deef}',
    '.w-mark-highlight-teal{background:#cfe0e1}',
    '.w-mark-highlight-purple{background:#dedaee}',
    '.w-mark-color-red{color:#A6342A}',
    '.w-mark-color-yellow{color:#6D6100}',
    '.w-mark-color-teal{color:#0E5F63}',
    '.w-mark-color-blue{color:#2E5AA8}',
    '.w-mark-color-green{color:#2E6B3F}',
    '.w-mark-color-purple{color:#6B5CA8}',
    'table.facts{width:auto;margin:0 0 1rem}',
    'table.facts th{width:12rem;text-align:start}',
    'p.cue{margin:0 0 .5rem}',
    // The clock stamps beside a cue, a card and a Short. Muted like the other derived
    // values on this page (#555 measures 7.46:1 on #fff), and never wrapped, so a
    // `~1:23 → ~1:28` pair cannot break across two lines.
    'span.at{color:#555;white-space:nowrap}',
    'blockquote{margin:0 0 1rem;padding-inline-start:1rem;border-inline-start:3px solid #d0d0d0}',
    'blockquote footer{color:#555;font-size:.9rem;margin-top:.25rem}',
    '</style>',
    '</head>',
    '<body>',
    `<h1${autoDirAttrs(doc.title, language)}>${escapeHtml(doc.title)}</h1>`,
    `<p class="note">${escapeHtml(chrome.editorHandoff.readOnlyNotice)}</p>`,
    sectionsHtml,
    ...extras,
    '</body>',
    '</html>',
    '',
  ].join('\n')
  return { filename: `${slugify(doc.title)}-editor-handoff.html`, mime: 'text/html', content }
}

export function shortsHtml(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
  format: Format | null | undefined,
  pace: PaceDefaults | undefined = undefined,
  language: PublishLanguage = DEFAULT_PUBLISH_LANGUAGE,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  const [header = [], ...rows] = shortsTable(doc, labels, format, pace, language)
  return {
    filename: `${slugify(doc.title)}-shorts.html`,
    mime: 'text/html',
    content: tablePage({
      documentTitle: doc.title,
      pageTitle: chrome.shorts.pageTitle,
      // The basis clause is the SAME sentence every in-app surface states (ADR 0042
      // §1/§3) — it also carries the Arabic caution when this script gates it (§2), and
      // stays English regardless of the packet's own delivery language: it is SHARED
      // with the in-app status bar and Packaging view (assessment §1d), so localizing
      // it here alone would let the same measurement read two ways depending on where
      // it is read — a decision named as remaining in ADR 0101, not made silently here.
      note: formatChromeTemplate(chrome.shorts.noteTemplate, { basis: paceBasis(doc, format, pace).sentence }),
      header,
      rows,
      // The ordinal, the m:ss clock and both `~hh:mm:ss` stamps are all numbers and read
      // left-to-right even in an Arabic table.
      ltrColumns: [0, 6, 7, 8],
      language,
    }),
  }
}

/* ---- the developer's strings, as key and value (ADR 0212) ----------------------
 *
 * The one artifact the campaign's hand off named as missing and could not build.
 * `publishRecipes.ts`'s copy-deck header has said since ADR 0158 that the developer's
 * turnover pack waits on "two of those packs are made of artifacts that do not exist yet
 * (the notes, the keyed strings)". ADR 0195 built the notes. These two files are the
 * keyed strings.
 *
 * NOTHING HERE IS A SECOND STORE. A product-copy sheet's sections ARE the pairs: the
 * section title is the key, the section body is the string, the section role is the kind
 * of string it is (`Format.keyedStrings`, ADR 0212). So this is derived, not duplicated —
 * rule 2 of `documentDeliverables.ts` — and rewriting a string in the manuscript moves
 * the file. There is no grid holding a private copy of anything.
 *
 * BOTH FILES ARE EMPTY FOR EVERY OTHER DOCUMENT, and that is the whole gating mechanism:
 * `publishItemHasContent` (`publish.ts`) already refuses to offer an item that serializes
 * to nothing, so a Message, a Newsletter or a naming sheet never shows a strings row and
 * no new per-Format switch had to be built into the packet engine.
 *
 * NOTHING IS DROPPED AND NOTHING IS INVENTED. A string whose key the writer has not typed
 * yet is still written out, with an empty key — the studio will not manufacture
 * `section_4` and let it look like a decision somebody made (ADR 0004). Which is also why
 * the JSON is a LIST rather than the flat `{ key: value }` object an i18n resource file
 * is: a flat object cannot hold an unkeyed string at all, and it silently loses one of
 * two strings a writer has given the same key by mistake. A list keeps both, in the
 * writer's own order, where the developer can see the clash.
 */

/** One section of a keyed-strings Format, as the pair somebody else reads. */
interface KeyedStringRow {
  /** The section title: the writer's own key. Empty where they have not typed one yet. */
  key: string
  /** The Format slot's writer-facing label — "Button", "Error message". */
  kind: string
  /** The section body: the string itself. */
  string: string
}

/**
 * The rows, in the writer's own section order.
 *
 * A row exists where the STRING is written. A section holding only a key is a place the
 * writer has not written yet, not a string whose value is blank — and it is the ordinary
 * state of a brand-new sheet, whose sections are seeded with their slot labels as titles
 * (`document.ts`'s `newDocument`), so counting those would hand a developer seven empty
 * rows the moment anybody opened the Format.
 *
 * A string with no key IS a row, and deliberately: the writer has written real copy and
 * has not named it yet, and dropping it would hide the one thing the developer needs to
 * ask about. It goes out with an empty key rather than an invented one.
 */
function keyedStringRows(
  doc: StudioDocument,
  format: Format | null | undefined,
): KeyedStringRow[] {
  if (!hasKeyedStrings(format)) return []
  const rows: KeyedStringRow[] = []
  for (const section of doc.sections) {
    const key = section.title.trim()
    const value = section.body.trim()
    if (!value) continue
    const slot = format?.structureTemplate.find((entry) => entry.role === section.role)
    rows.push({ key, kind: slot?.label ?? '', string: value })
  }
  return rows
}

export function keyedStringsCsv(
  doc: StudioDocument,
  format: Format | null | undefined,
  chrome: PublishChrome = DEFAULT_PUBLISH_CHROME,
): ExportedFile {
  const rows = keyedStringRows(doc, format)
  const table =
    rows.length === 0
      ? []
      : [
          [chrome.keyedStrings.keyHeader, chrome.keyedStrings.kindHeader, chrome.keyedStrings.stringHeader],
          ...rows.map((row) => [row.key, row.kind, row.string]),
        ]
  return {
    filename: `${slugify(doc.title)}-strings.csv`,
    mime: CSV_MIME,
    // An empty table serializes to the empty string rather than to a lone header row, so
    // the packet engine's own empty-item rule does the gating (see this block's header).
    content: table.length === 0 ? '' : toCsv(table),
  }
}

/**
 * The same rows as JSON, for the person who reads them with a program rather than a
 * spreadsheet. Two spaces and a trailing newline: the shape `git diff` and every
 * formatter already agree on, so a re-delivered file's diff is the strings that changed.
 *
 * The field names are English and stay English in an Arabic delivery, exactly as
 * `index.sha256Header` and the shell commands in the packet's own footer do
 * (`packages/packs/src/publishChrome.ts`): a JSON key here is an identifier a program
 * reads, not prose a person reads, and translating one would break the file it is in.
 * The Arabic goes where a person reads it — the CSV's column headers.
 *
 * The KIND column's VALUES stay English in an Arabic delivery too, and that is stated
 * rather than hidden: they are the Format's own slot labels, and every role label in
 * this studio is English (FR-U216). Translating them needs a per-Format term catalog
 * nobody has written, and inventing Arabic UI terms here is exactly what
 * `publishChrome.ts`'s own header refuses to do. Recorded in ADR 0212.
 */
export function keyedStringsJson(
  doc: StudioDocument,
  format: Format | null | undefined,
): ExportedFile {
  const rows = keyedStringRows(doc, format)
  return {
    filename: `${slugify(doc.title)}-strings.json`,
    mime: 'application/json',
    content: rows.length === 0 ? '' : `${JSON.stringify(rows, null, 2)}\n`,
  }
}
