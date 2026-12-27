import {
  AlignmentType,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  LineRuleType,
  Packer,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type IParagraphOptions,
  type IRunOptions,
} from 'docx'
import {
  MARK_HIGHLIGHT_HEX,
  MARK_HIGHLIGHT_INK_HEX,
  MARK_TEXT_COLOR_HEX,
  firstStrongDirection,
  manuscriptBlocks,
  type ManuscriptBlock,
  type ManuscriptBlockKind,
  type ManuscriptNoteOptions,
  type StudioDocument,
  type TextMark,
  type TextRun as MarkedRun,
} from '@katib/core'
import { regionalArabic } from '@katib/packs'

/**
 * THE WORD SERIALIZER — `File > Export > Microsoft Word (.docx)` (ADR 0143).
 *
 * THIS MODULE IS NEVER IN THE ENTRY BUNDLE, and that is the point. It is reached only
 * through a dynamic `import()` in the export command's own handler, which is ADR 0130's
 * already-shipped code-split seam pointed at a LIBRARY instead of a screen. The `docx`
 * package is the dominant, actively-maintained way to write real OOXML from the
 * browser (`research/script-export-pdf-word.md` §c) and it is not small; a writer who
 * never asks for Word never downloads a byte of it, and the size gate proves it
 * (ADR 0129 — `docxExport` has its own budget row).
 *
 * WHAT IT WRITES: the manuscript form — the single-column read-through
 * `manuscriptBlocks` models, which is this studio's own default script shape. The
 * trade's OTHER real shape, the two-column AV script (video/visual beside
 * audio/narration, one row per synchronized moment), is a deliberate later variant and
 * not a thing this file half-does (ADR 0143, `research/shot-lists-av-scripts-and-paper-edits.md`).
 *
 * ARABIC — the part that needed checking rather than assuming. `docx`'s own documented
 * mechanism for a right-to-left paragraph is `bidirectional: true`, which writes the
 * same `w:bidi` property Word itself writes. On its own it is NOT enough: a live,
 * dated bug on the package (`dolanmiu/docx#3419`, "RTL text alignment not applied
 * correctly in generated documents") reports that `bidirectional` switches direction
 * but leaves the text LEFT-aligned. So every RTL paragraph here also carries an
 * explicit `alignment: RIGHT`, and every run inside it carries `rightToLeft` — the
 * run-level `w:rtl` Word writes for right-to-left words. `exportDocx.test.ts` unzips a
 * real export and asserts `w:bidi` and `w:jc w:val="right"` are both present, so if
 * upstream fixes #3419 and the pairing stops being needed, that is a decision to make
 * on purpose rather than something that quietly rots.
 */

/** The heading each block kind takes. `undefined` is a normal body paragraph. */
const BLOCK_HEADING: Record<ManuscriptBlockKind, IParagraphOptions['heading']> = {
  title: HeadingLevel.TITLE,
  'section-title': HeadingLevel.HEADING_1,
  paragraph: undefined,
  cue: undefined,
  note: undefined,
}

/**
 * THE TYPOGRAPHY (ADR 0143 addendum; `research/docx-export-typography-standards.md`).
 *
 * Until 2026-08-28 this file passed NO `styles` option at all, so the generated
 * `styles.xml` carried an empty `docDefaults`, no `Normal` style, and not one
 * `w:rFonts` anywhere — every visual property was silently supplied by whatever copy
 * of Word (or Docs, or LibreOffice) opened the file. The values below are Word's own
 * current standard, transcribed, never invented:
 *
 * - **Aptos / Aptos Display** — Microsoft 365's own default body/heading pairing
 *   (the Calibri generation's successor; body stays 11pt across both generations).
 * - **Sakkal Majalla** in the complex-script slot (`w:cs`) — Microsoft's own words:
 *   "an appropriate typeface for body text in long documents". Arabic characters
 *   select the `cs` face automatically; `w:szCs` sizes them deliberately. Same
 *   numeric size as the Latin body: the corpus records the Arabic-reads-smaller
 *   nuance as face-dependent and modest, and prescribes no bump — a dial to turn
 *   with a native-speaker look, not a number to make up.
 * - **1.08 line spacing (`w:line="259"`), 8pt after (`w:after="160"`)** — modern
 *   Word's default paragraph rhythm, the single feature most responsible for a Word
 *   document not reading as jammed-together.
 * - **Title 28pt, Heading 1 16pt in `2E74B5` with 12pt before** — Word's own
 *   built-in heading values, which the `docx` package already emitted in part; the
 *   overrides restate them because passing a `run` replaces the library's whole
 *   default run, and add the faces that were missing entirely.
 * - Page geometry (A4, 1in margins) stays the library's default ON PURPOSE — A4 is
 *   the regionally-correct default for most of this studio's own audience including
 *   the Arab world (corpus §4) — now pinned by test rather than unexamined.
 */
const BODY_FONTS = { ascii: 'Aptos', hAnsi: 'Aptos', cs: 'Sakkal Majalla' }
const DISPLAY_FONTS = { ascii: 'Aptos Display', hAnsi: 'Aptos Display', cs: 'Sakkal Majalla' }
/** Sizes are half-points: 22 = 11pt body, 56 = 28pt Title, 32 = 16pt Heading 1. */
const BODY_SIZE = 22
const TITLE_SIZE = 56
const HEADING_SIZE = 32
/** Twips: 259/240 = Word's "Multiple 1.08"; 160 = 8pt after; 240 = 12pt before. */
const BODY_SPACING = { line: 259, lineRule: LineRuleType.AUTO, after: 160 }
const HEADING_SPACING = { before: 240, after: 0 }

const BODY_RUN = { font: BODY_FONTS, size: BODY_SIZE, sizeComplexScript: BODY_SIZE }

const DOCUMENT_STYLES = {
  default: {
    document: { run: BODY_RUN, paragraph: { spacing: BODY_SPACING } },
    title: {
      run: { font: DISPLAY_FONTS, size: TITLE_SIZE, sizeComplexScript: TITLE_SIZE },
    },
    heading1: {
      // 2E74B5 is Word's own heading accent — the value the library already wrote.
      run: {
        font: DISPLAY_FONTS,
        size: HEADING_SIZE,
        sizeComplexScript: HEADING_SIZE,
        color: '2E74B5',
      },
      paragraph: { spacing: HEADING_SPACING },
    },
  },
  paragraphStyles: [
    // A real Normal style, which the library alone never writes: body paragraphs
    // name it (`w:pStyle`), so no reader falls back to its own idea of a default.
    {
      id: 'Normal',
      name: 'Normal',
      quickFormat: true,
      run: BODY_RUN,
      paragraph: { spacing: BODY_SPACING },
    },
  ],
}

/** One run of the writer's text, wearing whatever marks it carries (ADR 0035 §6). */
function runOptions(run: MarkedRun, rtl: boolean, lang?: string): IRunOptions {
  const options: {
    -readonly [K in keyof IRunOptions]: IRunOptions[K]
  } = { text: run.text }
  // `rightToLeft` belongs on the RUN (`w:rtl`); `bidirectional` belongs on the
  // paragraph (`w:bidi`). Word writes both for Arabic text and so do we.
  if (rtl) options.rightToLeft = true
  // A dialect the writer said is Word's proofing language there (`w:lang w:bidi`), by the country
  // Word knows it as (ADR 0257 VD-18).
  const [region] = lang ? regionalArabic(lang) : []
  if (region) options.language = { bidirectional: region }
  for (const mark of run.marks) applyMark(options, mark)
  // A highlight is a solid fill, and the words on it take the ink made for it, a Text
  // colour word included: the canvas draws it so (`marks.css`) and so do the email and
  // print exports (`inlineMarkStyle`). Word has one colour per run, so a writer's own
  // text colour inside a highlight is not carried into the file.
  if (run.marks.some((mark) => mark.kind === 'highlight')) options.color = hex(MARK_HIGHLIGHT_INK_HEX)
  return options
}

function applyMark(options: { -readonly [K in keyof IRunOptions]: IRunOptions[K] }, mark: TextMark): void {
  if (mark.kind === 'bold') options.bold = true
  else if (mark.kind === 'italic') options.italics = true
  else if (mark.kind === 'underline') options.underline = {}
  else if (mark.kind === 'strikethrough') options.strike = true
  else if (mark.kind === 'highlight') {
    // `shading`, not `highlight`: Word's own `highlight` field takes a fixed
    // sixteen-colour palette that has no teal and no purple, so two of the studio's
    // six fills would have to be snapped to something they are not. Solid shading
    // takes the exact hex the canvas and the email export already use.
    // `w:shd w:val="clear" w:color="auto" w:fill="…"` — the exact shape Word itself
    // writes for a shaded run: no pattern, one background colour.
    options.shading = {
      type: ShadingType.CLEAR,
      color: 'auto',
      fill: hex(MARK_HIGHLIGHT_HEX[mark.value ?? ''] ?? MARK_HIGHLIGHT_HEX.yellow),
    }
  } else if (mark.kind === 'color') {
    options.color = hex(MARK_TEXT_COLOR_HEX[mark.value ?? ''] ?? MARK_TEXT_COLOR_HEX.red)
  }
  // `emphasis` deliberately falls through unstyled, as it does in every other export:
  // it means vocal stress, and Word has no such thing to write.
}

/** OOXML colours are bare six-digit hex — no leading `#`. */
function hex(value: string | undefined): string {
  return (value ?? '').replace(/^#/, '')
}

/** ONE manuscript block as a `docx` paragraph. Exported for the test to read. */
export function blockParagraph(block: ManuscriptBlock): Paragraph {
  const runs = block.runs.map((run) => new TextRun(runOptions(run, block.rtl, block.lang)))
  const options: {
    -readonly [K in keyof IParagraphOptions]: IParagraphOptions[K]
  } = {
    children: block.href ? [new ExternalHyperlink({ link: block.href, children: runs })] : runs,
  }
  const heading = BLOCK_HEADING[block.kind]
  if (heading) options.heading = heading
  else options.style = 'Normal'
  if (block.rtl) {
    options.bidirectional = true
    // Paired with `bidirectional` on purpose — see the header note on `docx#3419`.
    options.alignment = AlignmentType.RIGHT
  }
  return new Paragraph(options)
}

/**
 * The whole script as a `docx` document. Exported so the test can pack it itself.
 *
 * `options` carries the ONE thing this file writes that is not the manuscript: the note
 * the writer left for the next person, when the project's hand-off recipe declares one
 * (ADR 0209). Omitted — which is every production kind that declares no note — the
 * paragraphs are byte for byte the ones this encoder has always written.
 */
export function scriptDocument(doc: StudioDocument, options?: ManuscriptNoteOptions): Document {
  return new Document({
    title: doc.title,
    styles: DOCUMENT_STYLES,
    sections: [{ children: manuscriptBlocks(doc, options).map(blockParagraph) }],
  })
}

/**
 * The `.docx` file's real bytes.
 *
 * `toBase64String` rather than `toBlob`: it is the one packer that behaves identically
 * in a browser and in the test runner, so the bytes the test unzips are the bytes a
 * writer receives — not a near-enough substitute.
 */
export async function scriptDocxBytes(
  doc: StudioDocument,
  options?: ManuscriptNoteOptions,
): Promise<Uint8Array> {
  return base64Bytes(await Packer.toBase64String(scriptDocument(doc, options)))
}

/** Blocks that are not a script's as a Word file, in the script's own styles: a prep sheet's
 *  (ADR 0257 VD-20). */
export async function blocksDocxBytes(title: string, blocks: readonly ManuscriptBlock[]): Promise<Uint8Array> {
  return base64Bytes(await Packer.toBase64String(new Document({ title, styles: DOCUMENT_STYLES, sections: [{ children: blocks.map(blockParagraph) }] })))
}

/* ---- a table, for the dubbing script (ADR 0257 VD-14) --------------------------------- */

/** Words as they stand in a cell or over the table, each line from its own side, and a number from the
 *  table's. A right-to-left paragraph with no alignment of its own starts at the right. */
const lines = (text: string, dir: 'ltr' | 'rtl', bold = false, look: IParagraphOptions = { style: 'Normal', spacing: { after: 0 } }): Paragraph[] =>
  text.split(/\n+/).map((line) => {
    const rtl = (firstStrongDirection(line) ?? dir) === 'rtl'
    return new Paragraph({ ...look, bidirectional: rtl, children: [new TextRun({ text: line, bold, rightToLeft: rtl })] })
  })

/** The writer's own words in a cell (ADR 0258): their marks, the way each paragraph runs, and a line break
 *  wherever they broke the line, which whoever lays the words out keeps. */
const blockLines = (blocks: readonly ManuscriptBlock[], size?: number): Paragraph[] =>
  blocks.map(({ runs, rtl, lang }) => {
    const children = runs.flatMap((run) => run.text.split('\n').map((text, at) => new TextRun({ ...runOptions({ ...run, text }, rtl, lang), ...(size && { size, sizeComplexScript: size }), ...(at > 0 && { break: 1 }) })))
    return new Paragraph({ style: 'Normal', spacing: { after: 0 }, bidirectional: rtl, children })
  })

/** An A4 page on its side, less Word's one-inch margins, in twentieths of a point. */
const ROOM = 16838 - 2 * 1440

export interface WordTable<Cell = string> {
  /** The document's own title, over the table's name and what is said of it. */
  title: string
  name?: string
  above: readonly string[]
  /** The heads first. A cell is its words, or the writer's own with their marks. */
  rows: readonly (readonly Cell[])[]
  /** The first columns' widths; the rest share what is left of the page. */
  widths: readonly number[]
  /** The size of the words in a column, by its place, in half points, where it is not the page's own. */
  sizes?: readonly (number | undefined)[]
  dir: 'ltr' | 'rtl'
}

/** A table as a Word file, its page on its side: the heads on every page, and the columns from the
 *  right where the file is in Arabic. */
export const tableDocxBytes = (table: WordTable<string | readonly ManuscriptBlock[]>): Promise<Uint8Array> => tablesDocxBytes(table.title, [table])

/** Several, each on a page of its own under its own title. */
export async function tablesDocxBytes(title: string, tables: readonly WordTable<string | readonly ManuscriptBlock[]>[]): Promise<Uint8Array> {
  const file = new Document({
    title,
    styles: DOCUMENT_STYLES,
    sections: tables.map((table) => ({ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE } } }, children: tableOnAPage(table) })),
  })
  return base64Bytes(await Packer.toBase64String(file))
}

function tableOnAPage({ title, name, above, rows, widths, sizes, dir }: WordTable<string | readonly ManuscriptBlock[]>) {
  const count = rows[0]!.length
  const shared = Math.floor((ROOM - widths.reduce((sum, one) => sum + one, 0)) / (count - widths.length))
  const columnWidths = Array.from({ length: count }, (_, index) => widths[index] ?? shared)
  const table = new Table({
    columnWidths,
    width: { size: ROOM, type: WidthType.DXA },
    ...(dir === 'rtl' ? { visuallyRightToLeft: true } : {}),
    rows: rows.map(
      (cells, at) =>
        new TableRow({
          tableHeader: at === 0,
          cantSplit: true,
          children: cells.map((cell, index) => new TableCell({ width: { size: columnWidths[index]!, type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 90, right: 90 }, children: typeof cell === 'string' ? lines(cell, dir, at === 0) : cell.length > 0 ? blockLines(cell, sizes?.[index]) : lines('', dir) })),
        }),
    ),
  })
  return [...lines(title, dir, false, { heading: HeadingLevel.TITLE }), ...(name === undefined ? [] : lines(name, dir, true)), ...above.flatMap((line) => lines(line, dir)), ...lines('', dir), table]
}

function base64Bytes(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return bytes
}
