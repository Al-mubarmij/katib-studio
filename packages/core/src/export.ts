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
  formatHeldSeconds,
  heldBeatsForSection,
  type HeldBeat,
  type MaterialItem,
  type Section,
  type StudioDocument,
} from './document'
import { splitSentences } from './sentences'
import { markClassName, marksOf, textRuns, type TextMark, type TextRun } from './textMarks'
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
 */
export function toMarkdown(doc: StudioDocument): string {
  const blocks = [
    `# ${doc.title}`,
    ...doc.sections.map((section) => markdownSectionBlock(doc, section)).filter(isNonEmpty),
  ]
  return `${blocks.join('\n\n')}\n`
}

function markdownSectionBlock(doc: StudioDocument, section: Section): string | null {
  const title = section.title.trim()
  const body = section.body.trim()
  const cues = sectionHeldBeatCues(doc, section)
  const content = [body, ...cues].filter(Boolean).join('\n\n')
  if (!title && !content) return null
  if (!title) return content
  if (!content) return `## ${title}`
  return `## ${title}\n\n${content}`
}

/* ---- Autocue / teleprompter (export.autocue) ----------------------------- */

/**
 * ONE prompter line — a complete thought, already cut into runs so a renderer that can
 * show the writer's formatting does, and one that cannot ignores it (ADR 0035 §6).
 */
export interface AutocueLine {
  /** The line as plain text. What the `.txt` file writes, verbatim. */
  text: string
  /** The same line as marked runs. The `.txt` writer never looks at these. */
  runs: readonly TextRun[]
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
  const blocks: AutocueBlock[] = []
  for (const section of doc.sections) {
    const header = section.title.trim() || section.role?.trim() || ''
    const lines = autocueLines(section.body, marksOf(section))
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
function autocueLines(text: string, marks: readonly TextMark[]): AutocueLine[] {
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
    lines.push({ text: sentence, runs: runsThroughMap(sentence, map.slice(at, cursor), marks) })
  }
  return lines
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
 */
export function toEmailHtml(doc: StudioDocument): string {
  const parts: string[] = [`<h1 style="${EMAIL_H1_STYLE}">${escapeHtml(doc.title)}</h1>`]
  for (const section of doc.sections) {
    const title = section.title.trim()
    const paragraphs = bodyParagraphRuns(section.body, marksOf(section))
    if (!title && paragraphs.length === 0) continue
    if (title) parts.push(`<h2 style="${EMAIL_H2_STYLE}">${escapeHtml(title)}</h2>`)
    for (const p of paragraphs) {
      // Email clients strip <style> blocks, so a mark that needs a colour carries it
      // inline like every other visual choice in this file. Bold, italic and underline
      // need nothing: <strong>, <em> and <u> style themselves everywhere.
      parts.push(
        `<p style="${EMAIL_P_STYLE}">${runsToHtml(p.runs, emailMarkStyle).replace(/\n/g, '<br>\n')}</p>`,
      )
    }
    for (const cue of sectionHeldBeatCues(doc, section)) {
      parts.push(`<p style="${EMAIL_P_STYLE}"><strong>${escapeHtml(cue)}</strong></p>`)
    }
  }
  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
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
 * The inline colours the two valued marks need in an email. Deliberately literal rather
 * than a token: a `var(--w-chart-1)` reaches an inbox as nothing at all. These are the
 * studio's own categorical palette, at the tints the canvas draws it in — and the names
 * are the colours the tokens really are, which is the whole reason there is no "yellow"
 * (see `textMarks.ts`).
 */
const EMAIL_HIGHLIGHT: Record<string, string> = {
  green: '#d5e2d9',
  blue: '#d5deef',
  teal: '#cfe0e1',
  purple: '#dedaee',
}
const EMAIL_COLOR: Record<string, string> = {
  red: '#A6342A',
  teal: '#0E5F63',
  blue: '#2E5AA8',
  green: '#2E6B3F',
  purple: '#6B5CA8',
}

function emailMarkStyle(mark: TextMark): string {
  if (mark.kind === 'highlight') {
    return `background-color:${EMAIL_HIGHLIGHT[mark.value ?? ''] ?? EMAIL_HIGHLIGHT.green};`
  }
  if (mark.kind === 'color') return `color:${EMAIL_COLOR[mark.value ?? ''] ?? EMAIL_COLOR.red};`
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
export function runsToHtml(runs: readonly TextRun[], markStyle?: (mark: TextMark) => string): string {
  return runs
    .map((run) => {
      let html = escapeHtml(run.text)
      // Innermost first, so the declaration order of the kinds reads outermost-last and
      // two runs with the same marks always produce the same bytes.
      for (const mark of [...run.marks].reverse()) {
        const style = markStyle?.(mark)
        const attr = style ? ` style="${style}"` : ''
        if (mark.kind === 'bold') html = `<strong${attr}>${html}</strong>`
        else if (mark.kind === 'italic') html = `<em${attr}>${html}</em>`
        else if (mark.kind === 'underline') html = `<u${attr}>${html}</u>`
        else html = `<span class="${markClassName(mark)}"${attr}>${html}</span>`
      }
      return html
    })
    .join('')
}

/** A body's paragraphs as marked runs, keeping each paragraph's own single line breaks. */
export function bodyParagraphRuns(
  body: string,
  marks: readonly TextMark[],
): { text: string; runs: TextRun[] }[] {
  const out: { text: string; runs: TextRun[] }[] = []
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
    out.push({ text, runs: textRuns(text, local) })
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

/* ---- Script + sources (export.script-sources) ---------------------------- */

/**
 * The manuscript markdown PLUS a trailing `## Sources` list built from the
 * document's `materials[]` — so the citations the writer gathered ship with the
 * script instead of being dropped. Additive: the manuscript part is exactly
 * `toMarkdown`, and when there are no materials the output equals `toMarkdown`
 * (the plain `.md`/`.txt` exports still leave materials out). Each source line is
 * `- **Title** — source — body`, with any empty part omitted.
 */
export function toScriptWithSources(doc: StudioDocument): string {
  const manuscript = toMarkdown(doc)
  const sources = (doc.materials ?? []).map(sourceLine).filter(isNonEmpty)
  if (sources.length === 0) return manuscript
  return `${manuscript}\n## Sources\n\n${sources.join('\n')}\n`
}

function sourceLine(material: MaterialItem): string | null {
  const title = material.title.trim()
  const source = material.source.trim().replace(/\s+/g, ' ')
  const body = material.body.trim().replace(/\s+/g, ' ')
  const parts: string[] = []
  if (title) parts.push(`**${title}**`)
  if (source) parts.push(source)
  if (body) parts.push(body)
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
  serialize: (doc: StudioDocument) => string
}

const EXPORT_PRESETS: Record<ExportPresetId, ExportPresetInfo> = {
  'export.plaintext': {
    extension: 'txt',
    mime: 'text/plain',
    label: 'Plain text (.txt)',
    serialize: toPlainText,
  },
  'export.markdown': {
    extension: 'md',
    mime: 'text/markdown',
    label: 'Markdown (.md)',
    serialize: toMarkdown,
  },
  'export.autocue': {
    extension: 'txt',
    mime: 'text/plain',
    label: 'Teleprompter script (.txt)',
    serialize: toAutocue,
  },
  'export.email-html': {
    extension: 'html',
    mime: 'text/html',
    label: 'Email HTML (.html)',
    serialize: toEmailHtml,
  },
  'export.script-sources': {
    extension: 'md',
    mime: 'text/markdown',
    label: 'Script + sources (.md)',
    serialize: toScriptWithSources,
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

/**
 * Serialize `doc` with the given preset and package it with a ready-to-save
 * filename and mime type. Pure — no download is triggered here.
 */
export function exportDocument(doc: StudioDocument, preset: ExportPresetId): ExportedFile {
  const info = EXPORT_PRESETS[preset]
  return {
    filename: `${slugify(doc.title)}.${info.extension}`,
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
