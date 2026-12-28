/**
 * Katib core: WHAT THE EXPORT MENU KNOWS OF EACH PRESET: its file's name, type, label and route, keyed by
 * the `shipPresets` ids of the Format's own record, so the menu is the Format's (`exportMenuEntries`).
 *
 * The studio's start reads this to draw its File menu, so it holds nothing else. The words of a file are
 * made in `export.ts` and `textExports.ts`, which are fetched with what makes one (ADR 0129, addenda of
 * 2026-10-16 and 2026-12-28).
 */
import type { StudioDocument } from './document'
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
 *  · `'text'`  — a pure string serializer in `textExports.ts`. `exportDocument()` runs it.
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

/* ---- The preset registry ------------------------------------------------- */

/**
 * One preset's facts. Its string serializer, for `route: 'text'`, is keyed by the same id
 * in `textExports.ts` (`TEXT_SERIALIZERS`), whose type makes a text preset without one a
 * compile error.
 */
interface ExportPresetInfo {
  extension: string
  mime: string
  /** Plain user-facing menu label (never an internal id). */
  label: string
  /** Which of the three delivery mechanisms this preset uses. See `ExportRoute`. */
  route: ExportRoute
}

const EXPORT_PRESETS: Record<ExportPresetId, ExportPresetInfo> = {
  'export.plaintext': {
    extension: 'txt',
    mime: 'text/plain',
    label: 'Plain text (.txt)',
    route: 'text',
  },
  'export.markdown': {
    extension: 'md',
    mime: 'text/markdown',
    label: 'Markdown (.md)',
    route: 'text',
  },
  'export.autocue': {
    extension: 'txt',
    mime: 'text/plain',
    label: 'Teleprompter script (.txt)',
    route: 'text',
  },
  'export.email-html': {
    extension: 'html',
    mime: 'text/html',
    label: 'Email HTML (.html)',
    route: 'text',
  },
  'export.script-sources': {
    extension: 'md',
    mime: 'text/markdown',
    label: 'Script + sources (.md)',
    route: 'text',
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
