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
import { derivedCaptions, captionTranscript, type CaptionRules } from './captions'
import { CSV_MIME, toCsv } from './csv'
import { type MaterialItem, type StudioDocument } from './document'
import {
  deliverablesOf,
  screenNoteSource,
  screenNotesOfKind,
  shortRows,
  shotListRows,
  type Deliverables,
} from './documentDeliverables'
import { escapeHtml, slugify, type ExportedFile } from './export'

/** The pack-supplied words these files need. Passed in so core imports no pack. */
export interface DeliverableExportLabels {
  shotColumns: {
    ordinal: string
    section: string
    visual: string
    footageType: string
    source: string
    notes: string
  }
  /** Turn a footage-type id into the writer-facing label. */
  footageTypeLabel: (id: string) => string
  /** Turn a screen-note kind into its label and its two slot names. */
  screenNoteLabels: (kind: 'lower-third' | 'quote-card') => {
    label: string
    primaryLabel: string
    secondaryLabel: string
    scriptCue: string
  }
  captions: CaptionRules & { untimedNote: string; handoffNote: string }
}

/** The materials lookup a quote card's derived source needs. */
function sourceLookup(materials: readonly MaterialItem[]): (materialId: string) => string {
  const byId = new Map(materials.map((material) => [material.id, material]))
  return (materialId) => {
    const material = byId.get(materialId)
    if (!material) return ''
    const title = material.title.trim()
    const source = material.source.trim()
    if (title && source) return `${title} — ${source}`
    return title || source
  }
}

/* ---- the shot list --------------------------------------------------------- */

/** The shot list's rows as CSV values, header first. Shared by the CSV and HTML views. */
function shotTable(
  doc: StudioDocument,
  deliverables: Deliverables,
  labels: DeliverableExportLabels,
): string[][] {
  const columns = labels.shotColumns
  const rows: string[][] = [
    [columns.ordinal, columns.section, columns.visual, columns.footageType, columns.source, columns.notes],
  ]
  for (const entry of shotListRows(doc, deliverables)) {
    rows.push([
      String(entry.ordinal),
      entry.sectionTitle,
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
): ExportedFile {
  return {
    filename: `${slugify(doc.title)}-shot-list.csv`,
    mime: CSV_MIME,
    content: toCsv(shotTable(doc, deliverablesOf(doc), labels)),
  }
}

/**
 * The same table as a page somebody can just open and read. It is a self-contained
 * HTML file with `dir="auto"` on every cell, so an Arabic row reads right-to-left in
 * a left-to-right table without dragging the table around with it.
 */
export function shotListHtml(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
): ExportedFile {
  const [header = [], ...body] = shotTable(doc, deliverablesOf(doc), labels)
  const head = header.map((cell) => `<th scope="col">${escapeHtml(cell)}</th>`).join('')
  const rows = body
    .map((row) => `<tr>${row.map((cell) => `<td dir="auto">${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('\n')
  const content = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    `<title>${escapeHtml(doc.title)} — shot list</title>`,
    '<style>',
    'body{font:16px/1.5 system-ui,sans-serif;margin:2rem;color:#1a1a1a}',
    'table{border-collapse:collapse;width:100%}',
    'th,td{border:1px solid #d0d0d0;padding:.5rem .6rem;text-align:start;vertical-align:top}',
    'th{background:#f4f4f4}',
    '</style>',
    '</head>',
    '<body>',
    `<h1 dir="auto">${escapeHtml(doc.title)}</h1>`,
    '<p>Shot list — one row per section.</p>',
    `<table><thead><tr>${head}</tr></thead><tbody>`,
    rows,
    '</tbody></table>',
    '</body>',
    '</html>',
    '',
  ].join('\n')
  return { filename: `${slugify(doc.title)}-shot-list.html`, mime: 'text/html', content }
}

/* ---- on-screen text -------------------------------------------------------- */

export function onScreenTextCsv(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
): ExportedFile {
  const deliverables = deliverablesOf(doc)
  const words = labels.screenNoteLabels('lower-third')
  const rows: string[][] = [['#', 'Script line', words.primaryLabel, words.secondaryLabel, 'Anchor']]
  screenNotesOfKind(deliverables, 'lower-third').forEach((note, index) => {
    rows.push([
      String(index + 1),
      note.anchor.quote,
      note.primary,
      note.secondary,
      // An anchor that no longer matches the writing says so, rather than shipping a
      // row that silently points at the wrong line (ADR 0019).
      note.anchor.state === 'attached' ? 'attached' : 'detached',
    ])
  })
  return {
    filename: `${slugify(doc.title)}-on-screen-text.csv`,
    mime: CSV_MIME,
    content: toCsv(rows),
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
): ExportedFile {
  const deliverables = deliverablesOf(doc)
  const words = labels.screenNoteLabels('quote-card')
  const lookup = sourceLookup(doc.materials ?? [])
  const blocks = screenNotesOfKind(deliverables, 'quote-card').map((note, index) => {
    const source = screenNoteSource(note, doc.passageLinks ?? [], lookup)
    const lines = [`${index + 1}. “${note.anchor.quote}”`]
    if (note.primary.trim()) lines.push(`   ${words.primaryLabel}: ${note.primary.trim()}`)
    if (source.text) lines.push(`   ${words.secondaryLabel}: ${source.text}`)
    if (note.anchor.state !== 'attached') {
      lines.push('   (This quote no longer matches the script — check it before use.)')
    }
    return lines.join('\n')
  })
  const content = blocks.length > 0 ? `${doc.title}\n\n${blocks.join('\n\n')}\n` : ''
  return { filename: `${slugify(doc.title)}-quote-cards.txt`, mime: 'text/plain', content }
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
 */
export function captionsText(
  doc: StudioDocument,
  labels: DeliverableExportLabels,
): ExportedFile {
  const cues = derivedCaptions(doc, labels.captions)
  const transcript = captionTranscript(cues)
  const header = [
    `${doc.title} — UNTIMED CAPTION DRAFT`,
    labels.captions.untimedNote,
    labels.captions.handoffNote,
    'Delete these first lines before uploading.',
  ].join('\n')
  const content = transcript ? `${header}\n\n${transcript}` : ''
  return {
    filename: `${slugify(doc.title)}-captions-untimed.txt`,
    mime: 'text/plain',
    content,
  }
}

/* ---- pronunciation ---------------------------------------------------------- */

export function pronunciationCsv(doc: StudioDocument): ExportedFile {
  const deliverables = deliverablesOf(doc)
  const rows: string[][] = [['Term', 'Say it like', 'IPA']]
  for (const term of deliverables.terms ?? []) {
    rows.push([term.term, term.respelling, term.ipa ?? ''])
  }
  return {
    filename: `${slugify(doc.title)}-pronunciation.csv`,
    mime: CSV_MIME,
    content: toCsv(rows),
  }
}

/* ---- shorts ------------------------------------------------------------------ */

export function shortsCsv(doc: StudioDocument): ExportedFile {
  const deliverables = deliverablesOf(doc)
  const rows: string[][] = [['#', 'Section', 'Hook', 'Caption', 'Script']]
  for (const short of shortRows(doc, deliverables)) {
    rows.push([
      String(short.ordinal),
      short.sectionTitle,
      short.plan.hook,
      short.plan.caption,
      short.text,
    ])
  }
  return { filename: `${slugify(doc.title)}-shorts.csv`, mime: CSV_MIME, content: toCsv(rows) }
}
