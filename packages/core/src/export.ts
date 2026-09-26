/**
 * Katib core — document export as pure serializers.
 *
 * No I/O here: turning the serialized string into a browser download (or a
 * saved file) is wired in the UI layer later. These functions only turn a
 * StudioDocument into a string, and a filename/mime pair to go with it —
 * deterministically, with no side effects.
 *
 * Each serializer is keyed by the Format model's `shipPresets` ids (DATA, in
 * `@katib/packs`), so the Export menu can be format-aware: it reads a format's
 * `shipPresets`, resolves them to the serializers below, and offers only those
 * (plus the universals every document can always produce). See
 * `exportMenuEntries`.
 */
import {
  breathMarksForSection,
  documentIsPredominantlyArabic,
  formatHeldSeconds,
  heldBeatsForSection,
  materialSourceTexts,
  PREDOMINANTLY_ARABIC_SHARE,
  type HeldBeat,
  type MaterialItem,
  type Section,
  type StudioDocument,
} from './document'
import { type BreathMark } from './breathMarks'
import { handoffNoteOf } from './handoffNotes'
import { materialUsageForDocument } from './lineage'
import { deliverablesOf, type PronunciationTerm } from './documentDeliverables'
import {
  paragraphDirectionAt,
  paragraphDirectionsOf,
  type ParagraphDirection,
  type ParagraphDirectionSpan,
} from './paragraphDirection'
import { arabicLetterCounts } from './searchNormalization'
import { splitSentences } from './sentences'
import { markClassName, markSemanticTag, marksOf, textRuns, type TextMark, type TextRun } from './textMarks'
import { translationNoteFor, translationsOf, type Translation } from './translations'
import { type Format } from './types'

/**
 * The id of an export preset that actually produces a file. These match the
 * `export.*` ids a Format lists in `shipPresets`, plus the universals every
 * document can always produce (`export.markdown`, `export.script-sources`).
 *
 * Note `export.captions-srt` is deliberately NOT here: captions need a timing
 * layer the studio does not have yet, so there is no serializer to fake it.
 */
export type ExportPresetId =
  | 'export.plaintext'
  | 'export.markdown'
  | 'export.autocue'
  | 'export.email-html'
  | 'export.script-sources'
  | 'export.pdf'
  | 'export.docx'

/**
 * HOW A PRESET REACHES THE WRITER'S DISK (ADR 0143). Every preset before PDF/Word
 * produced a STRING here and the UI wrapped it in a Blob; those two do not, and
 * pretending otherwise would have meant either a fake `serialize` or a silent
 * type lie. So the route is DECLARED, and the one call site switches on it:
 *
 *  · `'text'`  — a pure string serializer in this file. `exportDocument()` runs it.
 *  · `'print'` — the studio writes NO bytes at all. The page renders the manuscript
 *    print-ready and calls `window.print()`; the browser's own print driver makes the
 *    PDF ("Save as PDF" is an OS/browser capability, not a page one). Chosen over every
 *    client-side PDF library for a measured reason: each one found weighs a serious
 *    fraction of this studio's whole entry budget (ADR 0129), and a stylesheet weighs
 *    nothing. `research/script-export-pdf-word.md` §b.
 *  · `'docx'`  — real OOXML bytes, built by the `docx` package behind a dynamic
 *    `import()` in the app layer (ADR 0130's lazy seam), so a writer who never asks
 *    for Word never downloads the library. Core stays dependency-free: it contributes
 *    the SHAPE (`manuscriptBlocks`), never the encoder.
 */
export type ExportRoute = 'text' | 'print' | 'docx'

/**
 * The presets that really do turn a document into a string. Narrower than
 * `ExportPresetId` on purpose: `exportDocument()` takes this type, so a call that
 * forgets PDF/Word cannot compile rather than throwing at a writer.
 */
export type TextExportPresetId = Exclude<ExportPresetId, 'export.pdf' | 'export.docx'>

export interface ExportedFile {
  filename: string
  mime: string
  content: string
}

/* ---- Manuscript serializers (materials excluded) ------------------------- */

/**
 * Plain-text rendering: the document title, then each section as its title
 * (if any) on its own line followed by its body, sections separated by a
 * blank line. A section with no title and no body is skipped entirely; a
 * section with only one of the two renders just that part.
 */
export function toPlainText(doc: StudioDocument): string {
  const blocks = [
    doc.title,
    ...doc.sections.map((section) => plainTextSectionBlock(doc, section)).filter(isNonEmpty),
  ]
  return `${blocks.join('\n\n')}\n`
}

function heldBeatCue(beat: HeldBeat): string {
  const intention = beat.intention?.trim()
  return `[HELD IN THIS SECTION — ${formatHeldSeconds(beat.durationSeconds)}${intention ? ` — ${intention}` : ''}]`
}

function sectionHeldBeatCues(doc: StudioDocument, section: Section): string[] {
  return heldBeatsForSection(doc, section.id).map(heldBeatCue)
}

function plainTextSectionBlock(doc: StudioDocument, section: Section): string | null {
  const title = section.title.trim()
  const body = section.body.trim()
  const cues = sectionHeldBeatCues(doc, section)
  const parts = [title, body, ...cues].filter(Boolean)
  return parts.length > 0 ? parts.join('\n') : null
}

/**
 * Markdown rendering: `# Title`, then each section as `## Section title`
 * followed by its body, blank-line separated. Same empty-section skipping
 * rule as `toPlainText`. Nothing exotic is escaped — the body is passed
 * through as-is.
 *
 * BOTH LANGUAGES LEAVE THE STUDIO (ADR 0203). Where a section has been written in
 * another language, that language's own text follows it under a `###` heading naming the
 * language, with its transcreation note beneath. Until this, a translation reached an
 * outside reader ONLY as a caption file — a video artifact — so a campaign, whose whole
 * hand off is this one markdown file per document (`packs/publishRecipes.ts`,
 * `CAMPAIGN_PUBLISH_RECIPE`'s `copy` item), handed over the English alone and left the
 * Arabic inside the app. The Charter's seventh law says neither language is the original
 * and neither is the translation; a packet that carries only one of them says otherwise.
 *
 * A document with no translated text is byte-identical to before: the whole block is
 * gated on there being words, so this changes nothing for a script nobody has translated.
 *
 * `options.sectionNote` is the ONE thing this serializer prints that is not the
 * manuscript: the note the writer wrote for the next person, under the section it
 * belongs to (ADR 0195). It is passed in — never read off the document unasked — so
 * File ▸ Export ▸ Markdown and every video packet produce exactly the bytes they always
 * have, and only a hand-off whose recipe DECLARES the note carries it.
 *
 * `options.sectionTitle` is passed in for the same reason and reads the same way: a
 * hand-off in a language other than English hands in a resolver, and a heading whose
 * words are still the studio's own seeded label comes back in that language
 * (`publishChrome.ts`'s `deliverySectionTitle`, ADR 0219). Absent — File ▸ Export and
 * every English packet — is the section's own title, exactly as before. The resolver is
 * a function rather than a Format and a language because core's Formats know nothing
 * about who is reading them, which is the same seam `DeliverableExportLabels` uses.
 */
export function toMarkdown(
  doc: StudioDocument,
  options?: { sectionNote?: { label: string }; sectionTitle?: (section: Section) => string },
): string {
  const translations = translationsOf(doc)
  const blocks = [
    `# ${doc.title}`,
    ...doc.sections
      .map((section) => markdownSectionBlock(doc, section, translations, options?.sectionNote, options?.sectionTitle))
      .filter(isNonEmpty),
  ]
  return `${blocks.join('\n\n')}\n`
}

/**
 * One language's version of one section, as markdown. `###` and not `##`: the section's
 * own heading is `##`, and the studio's own markdown reader splits sections on exactly
 * two hashes (`backCatalogueImport.ts`), so a third keeps the pair inside its section
 * rather than turning a language into a section of its own.
 */
function markdownTranslationBlock(section: Section, translation: Translation): string | null {
  const text = (translation.sections[section.id] ?? '').trim()
  if (!text) return null
  const language = translation.language.trim() || 'Another language'
  const note = translationNoteFor(translation, section.id).trim()
  // The note goes out with the words it is about — it exists so the person reading the
  // copy can read WHY this language's version says something different (ADR 0203).
  return [`### ${language}`, text, note ? `**Note on this language:** ${note}` : ''].filter(Boolean).join('\n\n')
}

function markdownSectionBlock(
  doc: StudioDocument,
  section: Section,
  translations: readonly Translation[],
  sectionNote?: { label: string },
  sectionTitle?: (section: Section) => string,
): string | null {
  const title = (sectionTitle ? sectionTitle(section) : section.title).trim()
  const body = section.body.trim()
  const cues = sectionHeldBeatCues(doc, section)
  const pairs = translations
    .map((translation) => markdownTranslationBlock(section, translation))
    .filter(isNonEmpty)
  const note = handoffNoteOf(section).trim()
  // Named, on its own line, after the copy it belongs to — the deck's notes column read
  // down a page rather than across a table, which is the shape Markdown has. It stays
  // ABOVE the other languages: it annotates this section's own copy, and each language
  // carries its own note inside its block (ADR 0203).
  const noteBlock = sectionNote && note ? `${sectionNote.label}: ${note}` : ''
  const content = [body, ...cues, noteBlock, ...pairs].filter(Boolean).join('\n\n')
  if (!title && !content) return null
  if (!title) return content
  if (!content) return `## ${title}`
  return `## ${title}\n\n${content}`
}

/* ---- Autocue / teleprompter (export.autocue) ----------------------------- */

/**
 * ONE inline pronunciation guide for a prompter line (ADR 0073, placement fixed by ADR
 * 0161) — the pronouncer shown where the presenter reads it, the broadcast/VO
 * at-first-mention convention (`research/pronunciation-guides.md` §A2: the respelling
 * stands in parentheses directly after the word it belongs to, "IZATOOTE
 * (ee-za-TOO-tee)"). It is CHROME beside the words, never spoken words: it is not in
 * `AutocueLine.text`, so the `.txt` export and the word count never pick it up (the same
 * posture the prompter takes toward every delivery mark).
 */
export interface AutocueGuide {
  /** The pronunciation term's id, so the reading surface can open it. */
  id: string
  /** The written word as it appears in the script, for context. */
  term: string
  /** The respelling to show — the pronouncer (caps mark stress; the writer's own). */
  respelling: string
  /** Optional variety/dialect label for this reading. */
  variant?: string
  /**
   * The GAP inside this line's own `text` where the pronouncer stands — right after the
   * anchored word's last character — in the same offset convention `AutocueBreath.at`
   * and every other position in this file use. `0` is before the first character;
   * `text.length` is after the last. It is a position in the line, not in the line's
   * word count: the guide's own characters are never part of `text`.
   */
  at: number
}

/**
 * ONE breath mark standing on a prompter line (ADR 0091 piece 2's teleprompter display) —
 * the point-shaped sibling of `AutocueGuide`, reached through the exact same seam
 * (`AutocueLine` → `TeleprompterLens.tsx`). No term or respelling to carry, since a
 * breath is not anchored to a word — just the mark's own id (so two marks on one line
 * stay distinct) and `at`, the GAP inside this line's own `text` where it falls, in the
 * same offset convention every other position in this file uses.
 */
export interface AutocueBreath {
  /** The breath mark's own id. */
  id: string
  /** A gap inside this line's `text` — `0` is before the first character. */
  at: number
}

/**
 * ONE prompter line — a complete thought, already cut into runs so a renderer that can
 * show the writer's formatting does, and one that cannot ignores it (ADR 0035 §6).
 */
export interface AutocueLine {
  /** The line as plain text. What the `.txt` file writes, verbatim. */
  text: string
  /** The same line as marked runs. The `.txt` writer never looks at these. */
  runs: readonly TextRun[]
  /**
   * The direction the writer set on the PARAGRAPH this line was cut from (ADR 0175), or
   * absent for auto. A prompter line is a sentence, not a paragraph, so the boundary
   * would otherwise be gone by the time anything renders it — and a presenter reading an
   * Arabic line that opens with a Latin brand name would get it laid out the wrong way
   * on the one surface where there is no time to notice. Carried the same way `guides`
   * and `breaths` are: chrome beside the words, never part of `text`, so the `.txt` file
   * is byte-identical either way.
   */
  dir?: ParagraphDirection
  /**
   * The pronunciation guides whose first mention falls on this line (ADR 0073), in the
   * order they stand on it, each carrying the gap it stands in (ADR 0161). Present only
   * when the line has one; chrome beside the words, never part of `text`. A renderer that
   * shows them does; the `.txt` file ignores them.
   */
  guides?: readonly AutocueGuide[]
  /**
   * The breath marks that fall on this line (ADR 0091 piece 2), in order. Present only
   * when the line has one; furniture beside the words, never part of `text`, so the
   * `.txt`/`.md` exports and the word count never see it — the same posture `guides`
   * already takes.
   */
  breaths?: readonly AutocueBreath[]
}

/** One section's worth of prompter copy. */
export interface AutocueBlock {
  sectionId: string
  /** The bracketed cue header — the section's title, falling back to its role. */
  header: string
  lines: readonly AutocueLine[]
  /** The held-beat pause cues, printed as their own lines (ADR 0017). Never formatted. */
  cues: readonly string[]
}

/**
 * The prompter copy, as structure. `toAutocue()` below is this flattened, and the
 * teleprompter lens (ADR 0036 §1) renders the very same value — so the file the
 * presenter is emailed and the view the writer judges it in cannot disagree, because
 * there is one text-generation path rather than two.
 *
 * Materials are not part of the spoken script and are excluded, like every manuscript
 * export. So is every DELIVERY MARK: those live in the deliverables record, never in the
 * prose, which is R3's unanimous convention and the reason this function does not have
 * to filter anything out to honour it.
 */
export function autocueBlocks(doc: StudioDocument): AutocueBlock[] {
  const terms = deliverablesOf(doc).terms ?? []
  const blocks: AutocueBlock[] = []
  for (const section of doc.sections) {
    const header = section.title.trim() || section.role?.trim() || ''
    // The pronunciation guides that belong to THIS section (ADR 0073): anchored to it,
    // still attached, and with a respelling to show — an empty respelling has no pronouncer
    // to draw, so it stays a standing-list row until the writer fills it.
    const guides = terms.filter(
      (term) =>
        term.anchor?.sectionId === section.id &&
        term.anchor.state === 'attached' &&
        term.respelling.trim().length > 0,
    )
    // The section's own breath marks (ADR 0091 piece 2) — teleprompter display only;
    // the delivery-mark exclusion note above is about the shot list's delivery marks
    // (camera/angle), a different family, so it does not apply here.
    const breaths = breathMarksForSection(doc, section.id)
    const lines = autocueLines(
      section.body,
      marksOf(section),
      guides,
      breaths,
      paragraphDirectionsOf(section),
    )
    const cues = sectionHeldBeatCues(doc, section)
    if (!header && lines.length === 0 && cues.length === 0) continue
    blocks.push({ sectionId: section.id, header, lines, cues })
  }
  return blocks
}

/**
 * Teleprompter/autocue plain text. Per teleprompter script guidance the reader scans one
 * complete thought at a time, so each section's body is split into sentences, one per
 * line, under a short bracketed cue header (the section's title, falling back to its
 * role). Sections are separated by a blank line.
 *
 * Plain `text/plain` — a teleprompter reads unadorned text, so the writer's formatting
 * marks are dropped here, silently and on purpose (ADR 0035 §6).
 */
export function toAutocue(doc: StudioDocument): string {
  const blocks = autocueBlocks(doc).map(autocueBlockText).filter(isNonEmpty)
  if (blocks.length === 0) return ''
  return `${blocks.join('\n\n')}\n`
}

function autocueBlockText(block: AutocueBlock): string | null {
  const lines = [...block.lines.map((line) => line.text), ...block.cues]
  if (!block.header && lines.length === 0) return null
  return (block.header ? [`[${block.header}]`, ...lines] : lines).join('\n')
}

/**
 * One thought per line. Internal whitespace and newlines are collapsed to single spaces
 * FIRST — on a teleprompter the line is the unit of reading, so a break the writer
 * happened to type inside a sentence must not become a second cue line — and then the
 * shared splitter cuts it into sentences.
 *
 * That collapse is also what makes ⇧⏎'s SOFT LINE BREAK safe here (ADR 0036 §4): a lone
 * `\n` inside a paragraph becomes a space, so a soft break cannot fabricate a sentence
 * boundary in the presenter's copy. The caption chunker deliberately does the opposite,
 * because it does not collapse first and `splitSentences` honours a break the writer
 * typed; both behaviours are covered by tests.
 *
 * That splitter used to be a private copy here, and a naive one: it broke on every `.`
 * regardless of what followed, so a sponsor read mentioning `curiomaps.com/roads` reached
 * the presenter as two lines with the domain torn in half (walkthrough, 2026-08-16). This
 * is the highest-stakes text the studio writes — somebody reads it out loud on camera —
 * so it uses the one implementation, in `sentences.ts`.
 */
function autocueLines(
  text: string,
  marks: readonly TextMark[],
  guides: readonly PronunciationTerm[] = [],
  breaths: readonly BreathMark[] = [],
  directions: readonly ParagraphDirectionSpan[] = [],
): AutocueLine[] {
  const { text: collapsed, map } = collapseWhitespace(text)
  if (!collapsed) return []
  const lines: AutocueLine[] = []
  let cursor = 0
  for (const sentence of splitSentences(collapsed)) {
    const at = collapsed.indexOf(sentence, cursor)
    if (at < 0) {
      // Defensive: a splitter that returned something not present verbatim would have
      // rewritten the writer's characters, which it does not. Ship the plain line.
      lines.push({ text: sentence, runs: [{ text: sentence, marks: [] }] })
      continue
    }
    cursor = at + sentence.length
    const lineMap = map.slice(at, cursor)
    const line = withGuides({ text: sentence, runs: runsThroughMap(sentence, lineMap, marks) }, lineMap, guides)
    // The same map trick again, for the third range-bearing type: the line's first
    // character came from this original offset, so the paragraph containing THAT is the
    // paragraph this line belongs to.
    const from = lineMap[0]
    const dir = from === undefined ? null : paragraphDirectionAt(directions, from)
    const withDir = dir ? { ...line, dir } : line
    lines.push(withBreaths(withDir, lineMap, breaths))
  }
  return lines
}

/**
 * Attach to a prompter line every pronunciation guide whose anchored word starts inside
 * it (ADR 0073). The SAME collapsed-index map that lets a `TextMark` survive the whitespace
 * collapse (`collapseWhitespace`) does the work again for a `RangeAnchor`: a line's map
 * covers the ORIGINAL offsets `[first, last]` its characters came from, and a guide belongs
 * to the line whose original span holds its anchor's start. No second range engine — the
 * one trick, run for a second range-bearing type.
 *
 * Each guide also carries the LOCAL position it stands at (ADR 0161): the gap right after
 * its anchored word's last character, resolved by `localOffset` — the same resolver the
 * breath marks below use, so the two point-shaped records cannot drift apart. An anchor
 * whose end runs past this line (a word split across a sentence boundary the writer
 * created after anchoring) resolves to the line's own end rather than vanishing.
 */
function withGuides(
  line: AutocueLine,
  lineMap: readonly number[],
  guides: readonly PronunciationTerm[],
): AutocueLine {
  if (guides.length === 0 || lineMap.length === 0) return line
  const first = lineMap[0] ?? 0
  const last = lineMap[lineMap.length - 1] ?? first
  const here: AutocueGuide[] = []
  for (const term of guides) {
    const start = term.anchor?.start
    if (start === undefined || start < first || start > last) continue
    const guide: AutocueGuide = {
      id: term.id,
      term: term.term,
      respelling: term.respelling,
      at: localOffset(lineMap, term.anchor?.end ?? start),
    }
    if (term.variant) guide.variant = term.variant
    here.push(guide)
  }
  return here.length > 0 ? { ...line, guides: here.sort((a, b) => a.at - b.at) } : line
}

/**
 * The ONE resolver from an ORIGINAL body offset to a position inside a collapsed prompter
 * line: the first collapsed index whose original offset is at or past `position` — i.e.
 * the gap right before the character that offset belongs to — or the end of the line when
 * none is. A position that lands inside a run of collapsed whitespace at anything other
 * than the run's own first character has no exact collapsed position to snap to; it
 * resolves to the nearest gap on this line rather than guessing further, the same
 * grapheme-level approximation `remapBreathMarks` already accepts elsewhere.
 */
function localOffset(lineMap: readonly number[], position: number): number {
  for (let i = 0; i < lineMap.length; i += 1) {
    if ((lineMap[i] ?? 0) >= position) return i
  }
  return lineMap.length
}

/**
 * Attach to a prompter line every breath mark whose point falls inside it (ADR 0091
 * piece 2's teleprompter display) — the point-shaped sibling of `withGuides`, reading
 * the SAME collapsed-index map. A breath marks a GAP in the original body, not a
 * character, so it belongs to this line when its offset sits anywhere from the line's
 * own leading gap (`first`) through its trailing one (`last + 1`, the gap right after
 * the line's last character — a mark placed at the very end of a sentence, e.g. after
 * its closing punctuation). Two neighbouring lines can never both claim the same mark:
 * `splitSentences` only breaks on whitespace, so there is always at least one collapsed
 * character between one line's `last` and the next line's `first`, keeping their
 * `[first, last + 1]` windows apart.
 *
 * The mark's LOCAL position inside `line.text` comes from `localOffset` above — the one
 * resolver the pronunciation guides read too, so a breath and a pronouncer on the same
 * line are placed by the same arithmetic.
 */
function withBreaths(
  line: AutocueLine,
  lineMap: readonly number[],
  breaths: readonly BreathMark[],
): AutocueLine {
  if (breaths.length === 0 || lineMap.length === 0) return line
  const first = lineMap[0] ?? 0
  const last = lineMap[lineMap.length - 1] ?? first
  const here: AutocueBreath[] = []
  for (const mark of breaths) {
    if (mark.position < first || mark.position > last + 1) continue
    here.push({ id: mark.id, at: localOffset(lineMap, mark.position) })
  }
  return here.length > 0 ? { ...line, breaths: here.sort((a, b) => a.at - b.at) } : line
}

/**
 * `\s+ → ' '`, then trim — byte for byte what this function did before it kept a map —
 * while remembering, for every character of the result, which character of the ORIGINAL
 * it came from. That map is the whole trick that lets formatting survive the collapse:
 * a mark is recorded against the writer's own string, and the prompter line is a
 * different string.
 */
export function collapseWhitespace(text: string): { text: string; map: number[] } {
  let out = ''
  const map: number[] = []
  let i = 0
  while (i < text.length) {
    const ch = text[i] ?? ''
    if (/\s/.test(ch)) {
      const from = i
      while (i < text.length && /\s/.test(text[i] ?? '')) i += 1
      // A leading run is dropped by the trim; anything else becomes one space.
      if (out.length > 0 && i < text.length) {
        out += ' '
        map.push(from)
      }
      continue
    }
    out += ch
    map.push(i)
    i += 1
  }
  return { text: out, map }
}

/** Cut a collapsed line into runs by looking each character back up in the original. */
function runsThroughMap(
  line: string,
  map: readonly number[],
  marks: readonly TextMark[],
): TextRun[] {
  if (marks.length === 0) return line.length > 0 ? [{ text: line, marks: [] }] : []
  const runs: TextRun[] = []
  let current: { key: string; marks: TextMark[]; text: string } | null = null
  for (let i = 0; i < line.length; i += 1) {
    const at = map[i]
    const here = at === undefined ? [] : marks.filter((mark) => mark.start <= at && mark.end > at)
    const key = here.map((mark) => markClassName(mark)).join(' ')
    if (current && current.key === key) current.text += line[i] ?? ''
    else {
      if (current) runs.push({ text: current.text, marks: current.marks })
      current = { key, marks: here, text: line[i] ?? '' }
    }
  }
  if (current) runs.push({ text: current.text, marks: current.marks })
  return runs
}

/* ---- Direction, decided once per block (ADR 0175) ------------------------- */

/**
 * Whether ONE block reads right-to-left: the writer's own paragraph override where
 * they set one (ADR 0175) wins outright; otherwise it is the share reading of the
 * block's OWN text (`arabicLetterCounts`, `PREDOMINANTLY_ARABIC_SHARE`), falling back
 * to the document's own direction (`documentIsPredominantlyArabic`) for a block with
 * no letters at all — a lone number, a timecode.
 *
 * The ONE detector `manuscriptBlocks` (the print sheet and the `.docx`) and
 * `toEmailHtml` both read, so a script's own direction cannot read one way on paper
 * and another way in an inbox.
 */
function blockDirection(
  documentRtl: boolean,
  text: string,
  override?: ParagraphDirection | null,
): ParagraphDirection {
  if (override === 'rtl' || override === 'ltr') return override
  const { letters, arabicLetters } = arabicLetterCounts(text)
  const rtl = letters === 0 ? documentRtl : arabicLetters / letters > PREDOMINANTLY_ARABIC_SHARE
  return rtl ? 'rtl' : 'ltr'
}

/* ---- Email HTML (export.email-html) -------------------------------------- */

// Inline styles only — email clients strip <style> blocks and external CSS, so
// every visual choice rides on a `style=""` attribute. Kept intentionally plain.
const EMAIL_BODY_STYLE = 'margin:0; padding:0; background-color:#ffffff;'
const EMAIL_CONTAINER_STYLE =
  "max-width:600px; margin:0 auto; padding:24px; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#333333;"
const EMAIL_H1_STYLE = 'margin:0 0 16px; font-size:28px; line-height:1.25; font-weight:700; color:#111111;'
const EMAIL_H2_STYLE = 'margin:28px 0 12px; font-size:20px; line-height:1.3; font-weight:600; color:#111111;'
const EMAIL_P_STYLE = 'margin:0 0 16px; font-size:16px; line-height:1.6; color:#333333;'

/**
 * Email-friendly HTML (the Newsletter ship preset). A complete, self-contained
 * document whose every element carries INLINE styles (see the note above): the
 * document title as an `<h1>`, each section title as an `<h2>`, and each body
 * paragraph as a `<p>`. Text is HTML-escaped; blank lines split a body into
 * paragraphs and single line breaks become `<br>`. Materials are excluded.
 *
 * Direction rides the same way `manuscriptPrintHtml` states it (see that function's
 * own note): `<html>` carries the document's own `lang`/`dir`
 * (`documentIsPredominantlyArabic`), and every `<h1>`, `<h2>` and `<p>` carries its
 * own explicit `dir` (`blockDirection`, above) — so an Arabic newsletter opens
 * right-to-left in an inbox instead of defaulting to English/LTR, and a Latin quote
 * or brand name inside it stays LTR rather than flipping with the rest of the page.
 */
export function toEmailHtml(doc: StudioDocument): string {
  const documentRtl = documentIsPredominantlyArabic(doc)
  const parts: string[] = [
    `<h1 style="${EMAIL_H1_STYLE}" dir="${blockDirection(documentRtl, doc.title.trim())}">${escapeHtml(doc.title)}</h1>`,
  ]
  for (const section of doc.sections) {
    const title = section.title.trim()
    const paragraphs = bodyParagraphRuns(section.body, marksOf(section))
    if (!title && paragraphs.length === 0) continue
    if (title) {
      parts.push(
        `<h2 style="${EMAIL_H2_STYLE}" dir="${blockDirection(documentRtl, title)}">${escapeHtml(title)}</h2>`,
      )
    }
    const directions = paragraphDirectionsOf(section)
    for (const p of paragraphs) {
      const dir = blockDirection(documentRtl, p.text, paragraphDirectionAt(directions, p.start))
      // Email clients strip <style> blocks, so a mark that needs a colour carries it
      // inline like every other visual choice in this file. Bold, italic and underline
      // need nothing: <strong>, <em> and <u> style themselves everywhere.
      parts.push(
        `<p style="${EMAIL_P_STYLE}" dir="${dir}">${runsToHtml(p.runs, inlineMarkStyle).replace(/\n/g, '<br>\n')}</p>`,
      )
    }
    for (const cue of sectionHeldBeatCues(doc, section)) {
      parts.push(
        `<p style="${EMAIL_P_STYLE}" dir="${blockDirection(documentRtl, cue)}"><strong>${escapeHtml(cue)}</strong></p>`,
      )
    }
  }
  const htmlDir = documentRtl ? 'rtl' : 'ltr'
  return [
    '<!DOCTYPE html>',
    `<html lang="${documentRtl ? 'ar' : 'en'}" dir="${htmlDir}">`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `<title>${escapeHtml(doc.title)}</title>`,
    '</head>',
    `<body style="${EMAIL_BODY_STYLE}">`,
    `<div style="${EMAIL_CONTAINER_STYLE}">`,
    parts.join('\n'),
    '</div>',
    '</body>',
    '</html>',
    '',
  ].join('\n')
}

/**
 * The inline colours the two valued marks need OUTSIDE the app — in an email, on a
 * printed page, inside a `.docx`. Deliberately literal rather than a token: a
 * `var(--w-mark-green)` reaches an inbox, a printer and Word as nothing at all. These
 * are the studio's own dedicated highlight/text-colour palette (ADR 0087), and the names
 * are the colours the tokens really are.
 *
 * The highlight fills are Paper's own (`warraq.css`), Apple's system colours at
 * Increased contrast (light), with white words on them (`MARK_HIGHLIGHT_INK_HEX`). A
 * handed-off page is white, and the pale tints it used to carry stood 1.17–1.64:1 off it,
 * under WCAG 1.4.11's 3:1; these stand 4.54–5.21:1, and white on them reads the same
 * (contrast audit 2026-09-25, §3.2 and Appendix A2; ADR 0087, 2026-09-25 addendum).
 *
 * Exported since ADR 0143 so the print sheet and the Word serializer read the SAME two
 * maps the email export always has — one palette, three destinations, never a second
 * copy that can drift from what "Yellow" means on the canvas.
 */
export const MARK_HIGHLIGHT_HEX: Record<string, string> = {
  red: '#E9152D', // Apple systemRed, Increased contrast (light)
  yellow: '#A16A00', // Apple systemYellow, Increased contrast (light)
  green: '#008932', // Apple systemGreen, Increased contrast (light)
  blue: '#1E6EF4', // Apple systemBlue, Increased contrast (light)
  teal: '#008198', // Apple systemTeal, Increased contrast (light)
  purple: '#B02FC2', // Apple systemPurple, Increased contrast (light)
}
/**
 * The highlight fills this map held before 2026-09-25: pale tints under the body ink. Kept
 * so a Word file exported before then still reads its highlights back to the same swatch
 * (`importDocx.ts`); nothing draws them any more.
 */
export const EARLIER_MARK_HIGHLIGHT_HEX: Record<string, string> = {
  red: '#e4c2bf',
  yellow: '#f9efb3',
  green: '#d5e2d9',
  blue: '#d5deef',
  teal: '#cfe0e1',
  purple: '#dedaee',
}
/**
 * The words on a highlight, and a Text colour word inside one: Paper's `--w-ink-on-mark`.
 * White reads 4.54–5.21:1 on every fill above; a word in its own swatch colour on a fill
 * would not (1.04–2.67:1, contrast audit 2026-09-25, §3.1).
 */
export const MARK_HIGHLIGHT_INK_HEX = '#FFFFFF'
/** The text-colour half of the same palette. See `MARK_HIGHLIGHT_HEX` above. */
export const MARK_TEXT_COLOR_HEX: Record<string, string> = {
  red: '#A6342A',
  yellow: '#6D6100',
  teal: '#0E5F63',
  blue: '#2E5AA8',
  green: '#2E6B3F',
  purple: '#6B5CA8',
}

/**
 * The two valued marks as an inline `style=""` string. The email export has always used
 * it; since ADR 0143 the PRINT sheet uses the very same function, so a highlight prints
 * in the colour it was written in and the two surfaces cannot disagree.
 *
 * `marks` is every mark on the same run. A Text colour word inside a highlight takes the
 * highlight's text ink, as it does on the canvas (`marks.css`); an inline colour on the
 * inner span would otherwise win over the highlight's own.
 */
export function inlineMarkStyle(mark: TextMark, marks: readonly TextMark[] = []): string {
  if (mark.kind === 'highlight') {
    return `background-color:${MARK_HIGHLIGHT_HEX[mark.value ?? ''] ?? MARK_HIGHLIGHT_HEX.yellow};color:${MARK_HIGHLIGHT_INK_HEX};`
  }
  if (mark.kind === 'color') {
    if (marks.some((other) => other.kind === 'highlight')) return `color:${MARK_HIGHLIGHT_INK_HEX};`
    return `color:${MARK_TEXT_COLOR_HEX[mark.value ?? ''] ?? MARK_TEXT_COLOR_HEX.red};`
  }
  return ''
}

/**
 * Exported so every page the studio writes escapes exactly as the email export does.
 *
 * These five characters are OWASP's Rule #1 set for HTML element content, and they
 * are also sufficient for an attribute value on ONE condition the cheat sheet is
 * explicit about: the attribute must always be quoted. Every attribute written by
 * this codebase is. (The cheat sheet's aggressive `&#xHH;` encoding of everything
 * non-alphanumeric exists for UNQUOTED attributes, where a space or a backtick ends
 * the value; that is not a shape produced here.)
 */
/**
 * One piece of text, wrapped in whatever the writer's formatting marks say (ADR 0035
 * §6). `<strong>`, `<em>` and `<u>` are the semantic elements for the three that have
 * one; highlight and colour become a `<span>` with the same class name the studio's own
 * stylesheets use, so a handed-off page and the canvas agree on what "Yellow" means.
 *
 * Text is escaped exactly as everything else in these files is. Marks are the ONLY
 * markup a body ever gains, and only in the HTML outputs — never in a `.txt`, a `.md`,
 * a caption or a CSV cell.
 */
export function runsToHtml(
  runs: readonly TextRun[],
  markStyle?: (mark: TextMark, marks: readonly TextMark[]) => string,
): string {
  return runs
    .map((run) => {
      let html = escapeHtml(run.text)
      // Innermost first, so the declaration order of the kinds reads outermost-last and
      // two runs with the same marks always produce the same bytes.
      for (const mark of [...run.marks].reverse()) {
        const style = markStyle?.(mark, run.marks)
        const attr = style ? ` style="${style}"` : ''
        const tag = markSemanticTag(mark.kind)
        html = tag ? `<${tag}${attr}>${html}</${tag}>` : `<span class="${markClassName(mark)}"${attr}>${html}</span>`
      }
      return html
    })
    .join('')
}

/** A body's paragraphs as marked runs, keeping each paragraph's own single line breaks. */
export function bodyParagraphRuns(
  body: string,
  marks: readonly TextMark[],
): { text: string; runs: TextRun[]; start: number }[] {
  const out: { text: string; runs: TextRun[]; start: number }[] = []
  let at = 0
  for (const raw of body.split(/(\n\s*\n)/)) {
    const start = at
    at += raw.length
    if (/^\n\s*\n$/.test(raw)) continue
    const trimmedStart = start + (raw.length - raw.trimStart().length)
    const text = raw.trim()
    if (!text) continue
    const local = marks
      .map((mark) => ({
        ...mark,
        start: mark.start - trimmedStart,
        end: mark.end - trimmedStart,
      }))
      .filter((mark) => mark.end > 0 && mark.start < text.length)
    out.push({ text, runs: textRuns(text, local), start: trimmedStart })
  }
  return out
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

/* ---- The manuscript as blocks (export.pdf + export.docx) ----------------- */

/**
 * What a manuscript block IS. Five kinds, which between them are the whole
 * single-column script shape `toPlainText` has always printed — the document's title,
 * each section's title, each body paragraph, and the held-beat cues (ADR 0017) that
 * belong to a section — plus the note the writer wrote for the next person, which is
 * printed only when the caller asks for it (`ManuscriptNoteOptions`, ADR 0209).
 */
export type ManuscriptBlockKind = 'title' | 'section-title' | 'paragraph' | 'cue' | 'note'

/** ONE block of the manuscript, ready for a page or a `.docx` paragraph. */
export interface ManuscriptBlock {
  kind: ManuscriptBlockKind
  /** The block's plain words — byte for byte what `toPlainText` prints for it. */
  text: string
  /** The same words cut into the writer's own formatting runs (ADR 0035 §6). */
  runs: readonly TextRun[]
  /**
   * True when this block's own words are predominantly Arabic script — so the page and
   * the `.docx` can each say `dir="rtl"` / `w:bidi` for THIS block rather than for the
   * document as a whole. A block with no letters at all (a lone number, a timecode)
   * inherits the document's own direction rather than guessing.
   */
  rtl: boolean
}

/**
 * The one thing a manuscript destination prints that is not the manuscript: the note the
 * writer wrote for the next person, under the section it belongs to (ADR 0209).
 *
 * It is PASSED IN, never read off the document unasked — the same posture `toMarkdown`
 * already takes for the deck (ADR 0195). The note exists FOR the hand-off, so its
 * existence and its word are declared by the hand-off recipe (`PublishRecipe.sectionNote`),
 * and a production kind whose recipe declares none exports exactly the bytes it always
 * did: File ▸ Export ▸ Word and PDF from a video project are byte for byte unchanged,
 * which `export.test.ts` and `exportCarriesTheNote.test.ts` both assert.
 */
export interface ManuscriptNoteOptions {
  /** The recipe's own word for the note, printed in front of it. Absent: no note prints. */
  sectionNote?: { label: string }
}

/**
 * The manuscript, as blocks — the ONE shape both new destinations render (ADR 0143).
 *
 * WHY IT IS A MODEL AND NOT TWO SERIALIZERS. PDF goes out through the browser's print
 * driver (a DOM subtree) and Word goes out through the `docx` package (a paragraph
 * array); they share no output format at all, but they share exactly one question —
 * "what are the blocks of this script, in order, with the writer's formatting and each
 * one's direction?" That question is answered once, here, in pure code core can test,
 * and neither destination gets to answer it differently.
 *
 * THE SHAPE IS THE MANUSCRIPT FORM, not the two-column AV script. The trade really does
 * ship both (video/visual beside audio/narration, one row per synchronized moment —
 * `research/shot-lists-av-scripts-and-paper-edits.md`), and this studio's own default
 * script shape is the plain read-through. The fork is decided here ON PURPOSE rather
 * than by whichever serializer happened to be extended first; the AV variant is a real,
 * named, later option (ADR 0143).
 *
 * Materials are excluded, exactly as every other manuscript export excludes them.
 */
export function manuscriptBlocks(doc: StudioDocument, options?: ManuscriptNoteOptions): ManuscriptBlock[] {
  // The fallback direction for a block that carries no letters of its own. One
  // detector, not two: this is the same Arabic-share reading `documentIsPredominantlyArabic`
  // and the Findings bidi check already use (`searchNormalization.ts`) — and the same
  // `blockDirection` the email export reads too (see its own note, above).
  const documentRtl = documentIsPredominantlyArabic(doc)
  const blocks: ManuscriptBlock[] = []
  const push = (
    kind: ManuscriptBlockKind,
    text: string,
    runs?: readonly TextRun[],
    // The writer's own direction for this block, where they set one (ADR 0175). Given,
    // it WINS over the share reading above: an override exists precisely because the
    // detector got this paragraph wrong.
    set?: ParagraphDirection | null,
  ) => {
    if (!text) return
    const rtl = blockDirection(documentRtl, text, set) === 'rtl'
    blocks.push({ kind, text, runs: runs ?? [{ text, marks: [] }], rtl })
  }

  // THE NOTE THAT GOES OUT WITH THIS SECTION (ADR 0209). Same place the deck puts it —
  // after the copy it belongs to, cues and all (`markdownSectionBlock`) — and the same
  // words, `Notes: …`, so the Word file and the PDF read exactly as the deck does. The
  // label wears a bold mark rather than a style of its own, which is how the hand-off
  // page already keeps the recipe's word from being read as the writer's prose
  // (`deliverableExports.ts`'s `<strong>`); both destinations render that mark already.
  const noteLabel = options?.sectionNote?.label
  const pushNote = (section: Section) => {
    if (!noteLabel) return
    const note = handoffNoteOf(section).trim()
    if (!note) return
    const label = `${noteLabel}: `
    blocks.push({
      kind: 'note',
      text: `${label}${note}`,
      runs: [
        { text: label, marks: [{ kind: 'bold', start: 0, end: label.length }] },
        { text: note, marks: [] },
      ],
      // The WRITER'S OWN WORDS decide this block's direction, not the English label in
      // front of them (chrome is English, FR-U216): an Arabic note prints right-to-left
      // in both files, and the label lands where a right-to-left paragraph starts.
      rtl: blockDirection(documentRtl, note) === 'rtl',
    })
  }

  push('title', doc.title.trim())
  for (const section of doc.sections) {
    push('section-title', section.title.trim())
    const directions = paragraphDirectionsOf(section)
    for (const paragraph of bodyParagraphRuns(section.body, marksOf(section))) {
      push(
        'paragraph',
        paragraph.text,
        paragraph.runs,
        paragraphDirectionAt(directions, paragraph.start),
      )
    }
    for (const cue of sectionHeldBeatCues(doc, section)) push('cue', cue)
    pushNote(section)
  }
  return blocks
}

/**
 * The class every print-sheet element is keyed off, and the element each block kind
 * becomes. Declared as data so the stylesheet (`shared/printSheet.css`) and this
 * serializer cannot drift apart, and so a test can read both and compare.
 */
export const PRINT_SHEET_CLASS = 'pr-sheet'
const PRINT_BLOCK_HTML: Record<ManuscriptBlockKind, { tag: string; className: string }> = {
  title: { tag: 'h1', className: 'pr-title' },
  'section-title': { tag: 'h2', className: 'pr-section' },
  paragraph: { tag: 'p', className: 'pr-line' },
  cue: { tag: 'p', className: 'pr-cue' },
  note: { tag: 'p', className: 'pr-note' },
}

/**
 * The manuscript as a print-ready HTML fragment — the body of the sheet the app hands
 * to `window.print()` for the PDF route (ADR 0143).
 *
 * It lives in core, beside the email export, for the same reason that one does: it is a
 * pure string function over the document, so it can be tested exhaustively without a
 * DOM, and there is exactly one place that decides what a printed script looks like.
 *
 * Every block carries an explicit `dir`. That is the whole RTL story for this route:
 * the browser's own bidi algorithm and the studio's already-verified logical CSS do the
 * rest, so an Arabic script prints right-to-left with no new mechanism
 * (`research/rtl-and-localization.md`, `research/rtl-chrome-hardening-and-logical-css.md`).
 * Direction is stated per block rather than left to `dir="auto"` because a paragraph
 * that opens on a digit or a Latin brand name would otherwise be typed LTR inside an
 * otherwise Arabic script — W3C's own recommendation where the direction is known.
 *
 * Text is escaped by `runsToHtml`/`escapeHtml`, exactly as in every other file this
 * studio hands somebody, so the caller may set it as `innerHTML` safely.
 */
export function manuscriptPrintHtml(doc: StudioDocument, options?: ManuscriptNoteOptions): string {
  return manuscriptBlocks(doc, options)
    .map((block) => {
      const { tag, className } = PRINT_BLOCK_HTML[block.kind]
      const dir = block.rtl ? 'rtl' : 'ltr'
      // A single line break inside a paragraph is the writer's own soft break (⇧⏎), and
      // it survives onto paper the same way it survives into the email export.
      const inner = runsToHtml(block.runs, inlineMarkStyle).replace(/\n/g, '<br>')
      return `<${tag} class="${className}" dir="${dir}">${inner}</${tag}>`
    })
    .join('\n')
}

/* ---- Script + sources (export.script-sources) ---------------------------- */

/**
 * The manuscript markdown PLUS a trailing `## Sources` list: the materials the writing
 * USES, each credited by its title and where it came from, and nothing of what it says
 * (ADR 0244 §7; `patterns/journeys/materials-at-the-hand-off.md`, Differences rows 2 and 3).
 *
 * The recipe's own note is the record ("Your notes on those sources are not in it.",
 * `publishRecipes.ts`), and it is what a bibliography is everywhere the hand-off journey
 * looked: Docs' "Insert bibliography" lists the sources, never their text, and Zotero's
 * updates "based on the citations in the document". So a material the writing does not
 * use is not listed, and a used one's body never is; the writer's own "Research" file
 * keeps the bodies. "Used" is the one derived fact the tree's note and Coverage read
 * (`materialUsageForDocument`, ADR 0026).
 *
 * Additive: the manuscript part is exactly `toMarkdown`, and when no material is used the
 * output equals `toMarkdown` (the plain `.md`/`.txt` exports leave materials out too).
 */
export function toScriptWithSources(doc: StudioDocument): string {
  const manuscript = toMarkdown(doc)
  const used = new Set(
    materialUsageForDocument(doc).materials.filter((entry) => entry.used).map((entry) => entry.materialId),
  )
  const sources = (doc.materials ?? [])
    .filter((material) => used.has(material.id))
    .map(sourceLine)
    .filter(isNonEmpty)
  if (sources.length === 0) return manuscript
  return `${manuscript}\n## Sources\n\n${sources.join('\n')}\n`
}

/**
 * One material as a `## Sources` line: `- **Title** — source; source`. EVERY source it
 * records is listed, not just the first (ADR 0170): a bibliography is the one place the
 * whole list belongs, and a piece that rests on four archives should credit four. They
 * are joined with `; `, the separator a citation list already uses between locators.
 */
function sourceLine(material: MaterialItem): string | null {
  const title = material.title.trim()
  const sources = materialSourceTexts(material).map((text) => text.replace(/\s+/g, ' '))
  const parts: string[] = []
  if (title) parts.push(`**${title}**`)
  if (sources.length > 0) parts.push(sources.join('; '))
  if (parts.length === 0) return null
  return `- ${parts.join(' — ')}`
}

function isNonEmpty(block: string | null): block is string {
  return block !== null
}

/* ---- The one entry point + preset registry ------------------------------- */

interface ExportPresetInfo {
  extension: string
  mime: string
  /** Plain user-facing menu label (never an internal id). */
  label: string
  /** Which of the three delivery mechanisms this preset uses. See `ExportRoute`. */
  route: ExportRoute
  /** The pure string serializer. Present for — and only for — `route: 'text'`. */
  serialize?: (doc: StudioDocument) => string
}

const EXPORT_PRESETS: Record<ExportPresetId, ExportPresetInfo> = {
  'export.plaintext': {
    extension: 'txt',
    mime: 'text/plain',
    label: 'Plain text (.txt)',
    route: 'text',
    serialize: toPlainText,
  },
  'export.markdown': {
    extension: 'md',
    mime: 'text/markdown',
    label: 'Markdown (.md)',
    route: 'text',
    serialize: toMarkdown,
  },
  'export.autocue': {
    extension: 'txt',
    mime: 'text/plain',
    label: 'Teleprompter script (.txt)',
    route: 'text',
    serialize: toAutocue,
  },
  'export.email-html': {
    extension: 'html',
    mime: 'text/html',
    label: 'Email HTML (.html)',
    route: 'text',
    serialize: toEmailHtml,
  },
  'export.script-sources': {
    extension: 'md',
    mime: 'text/markdown',
    label: 'Script + sources (.md)',
    route: 'text',
    serialize: toScriptWithSources,
  },
  // The label is Google Docs' own ("PDF Document (.pdf)") trimmed to this menu's
  // established `<destination> (.<ext>)` shape. `extension`/`mime` describe what the
  // WRITER ends up with, not bytes this studio writes: nothing here produces a PDF —
  // the print dialog does, and the filename stem is what the browser offers there.
  'export.pdf': {
    extension: 'pdf',
    mime: 'application/pdf',
    label: 'PDF (.pdf)',
    route: 'print',
  },
  // Google Docs and Scrivener both label this target "Microsoft Word (.docx)" — the
  // product name, not the file format's initials, because that is what a writer is
  // looking for in the list.
  'export.docx': {
    extension: 'docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    label: 'Microsoft Word (.docx)',
    route: 'docx',
  },
}

/**
 * Turn a filesystem-safe filename stem out of a document title: lowercase,
 * spaces collapsed to single hyphens, anything that isn't `[a-z0-9-]` is
 * stripped. Falls back to "untitled" when nothing safe survives (empty
 * title, or a title made entirely of unsafe/non-ASCII characters).
 */
export function slugify(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || 'untitled'
}

const ARABIC_SCRIPT = /\p{Script_Extensions=Arabic}/u
const LETTER_MARK_OR_DIGIT = /[\p{L}\p{M}\p{N}]/u

/**
 * The stem of a file's name, from a document title (ADR 0243 §5): `slugify`'s rule, with
 * the Arabic script's letters, marks and digits kept beside the Latin ones, so an Arabic
 * title downloads as `لماذا-انفجر-تشيرنوبل.md` rather than `untitled.md`. A download name
 * goes to the operating system, which takes UTF-8 (`publishArchiveFilename` keeps the
 * project's own words for the same reason), and `zip.ts` flags every entry name as UTF-8.
 * A title with no Arabic in it is named exactly as before. NFC, so one title always makes
 * the same bytes whatever keyboard typed it. "untitled" when nothing survives.
 *
 * `slugify` itself stays ASCII: it also makes the copy deck's string keys, a separate
 * question (ADR 0219).
 */
export function fileNameStem(title: string): string {
  const kept = [...title.normalize('NFC').trim().toLowerCase().replace(/\s+/g, '-')]
    .filter((char) => /[a-z0-9-]/.test(char) || (ARABIC_SCRIPT.test(char) && LETTER_MARK_OR_DIGIT.test(char)))
    .join('')
  return kept.replace(/-+/g, '-').replace(/^-|-$/g, '') || 'untitled'
}

/**
 * What the app layer needs to know about a preset without owning the registry:
 * which mechanism delivers it, what the file is called, and what to call the row.
 */
export interface ExportPresetFacts {
  extension: string
  mime: string
  label: string
  route: ExportRoute
}

/** The registry's own facts for one preset — a copy, so no caller can edit the table. */
export function exportPresetFacts(preset: ExportPresetId): ExportPresetFacts {
  const { extension, mime, label, route } = EXPORT_PRESETS[preset]
  return { extension, mime, label, route }
}

/**
 * Does this preset really produce a string? Reads the registry's own `route`, so the
 * table stays the single source of truth, and narrows the TYPE, so the one call site
 * can hand the result straight to `exportDocument` without a cast.
 */
export function isTextExportPreset(preset: ExportPresetId): preset is TextExportPresetId {
  return EXPORT_PRESETS[preset].route === 'text'
}

/**
 * The filename a preset produces. Split out of `exportDocument` because the two new
 * routes need the NAME without a string body: the print route hands it to the browser
 * as the suggested "Save as PDF" stem, and the Word route names a `Uint8Array`.
 *
 * `fileNameStem()`, so `.pdf` and `.docx` are named exactly as `.txt` and `.md`
 * already are — one naming rule for every single-file export. (ADR 0107's bilingual
 * Arabic naming governs entry names INSIDE a Hand-off ZIP, a different container with
 * a different problem; changing what a single-file download is called would be a sweep
 * across all seven presets, not something one new preset decides on its own.)
 */
export function exportFilename(doc: StudioDocument, preset: ExportPresetId): string {
  return `${fileNameStem(doc.title)}.${EXPORT_PRESETS[preset].extension}`
}

/**
 * Serialize `doc` with the given preset and package it with a ready-to-save
 * filename and mime type. Pure — no download is triggered here.
 *
 * Takes `TextExportPresetId`, not `ExportPresetId`: PDF and Word have no string form,
 * so a caller that hands one over fails to COMPILE instead of failing at a writer
 * (ADR 0143). The runtime guard below can therefore only fire on a cast.
 */
export function exportDocument(doc: StudioDocument, preset: TextExportPresetId): ExportedFile {
  const info = EXPORT_PRESETS[preset]
  if (!info.serialize) throw new Error(`${preset} does not produce text — check its route first.`)
  return {
    filename: `${fileNameStem(doc.title)}.${info.extension}`,
    mime: info.mime,
    content: info.serialize(doc),
  }
}

/* ---- Format-aware Export menu -------------------------------------------- */

/** A single row in the Export submenu, resolved from a Format's `shipPresets`. */
export interface ExportMenuEntry {
  /** Stable id for the menu row (a preset id, or `export.captions-srt` for the disabled row). */
  id: string
  /** Plain user-facing label. For the captions row it also carries the "why disabled" hint. */
  label: string
  /** The preset to run when clicked. Absent → the row is informational only (disabled). */
  preset?: ExportPresetId
  /** True when the row is shown but not runnable. */
  disabled?: boolean
}

/**
 * The presets every document can always produce, regardless of its Format —
 * appended after the format-specific ones so the menu always offers a plain
 * text, a markdown, and the citations-inclusive "Script + sources" export.
 */
const UNIVERSAL_PRESETS: ExportPresetId[] = ['export.plaintext', 'export.markdown', 'export.script-sources']

function isExportPreset(id: string): id is ExportPresetId {
  return Object.prototype.hasOwnProperty.call(EXPORT_PRESETS, id)
}

function presetEntry(id: ExportPresetId): ExportMenuEntry {
  return { id, label: EXPORT_PRESETS[id].label, preset: id }
}

/**
 * Resolve the Export submenu for a Format from its `shipPresets` (DATA): the
 * format-specific serializers first, in the order the format declares them,
 * then the universals (skipping any already shown). Two special cases:
 *
 *  - `export.captions-srt` becomes a DISABLED row with a plain hint — captions
 *    need a scene-timing layer the studio does not have yet, and we never fake
 *    timestamps.
 *  - universal ids (and any dangling/unknown id) in `shipPresets` are skipped
 *    here; the universals are appended once, at the end.
 */
export function exportMenuEntries(format?: Format | null): ExportMenuEntry[] {
  const universal = new Set<ExportPresetId>(UNIVERSAL_PRESETS)
  const added = new Set<ExportPresetId>()
  const entries: ExportMenuEntry[] = []
  for (const id of format?.shipPresets ?? []) {
    if (id === 'export.captions-srt') {
      entries.push({
        id,
        label: 'Captions (.srt) — needs scene timings (coming later)',
        disabled: true,
      })
    } else if (isExportPreset(id) && !universal.has(id) && !added.has(id)) {
      added.add(id)
      entries.push(presetEntry(id))
    }
    // universal ids + unknown/dangling ids: intentionally skipped here.
  }
  for (const id of UNIVERSAL_PRESETS) {
    if (added.has(id)) continue
    added.add(id)
    entries.push(presetEntry(id))
  }
  return entries
}
