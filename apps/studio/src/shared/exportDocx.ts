import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  TextRun,
  type IParagraphOptions,
  type IRunOptions,
} from 'docx'
import {
  MARK_HIGHLIGHT_HEX,
  MARK_TEXT_COLOR_HEX,
  manuscriptBlocks,
  type ManuscriptBlock,
  type ManuscriptBlockKind,
  type StudioDocument,
  type TextMark,
  type TextRun as MarkedRun,
} from '@katib/core'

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
}

/** One run of the writer's text, wearing whatever marks it carries (ADR 0035 §6). */
function runOptions(run: MarkedRun, rtl: boolean): IRunOptions {
  const options: {
    -readonly [K in keyof IRunOptions]: IRunOptions[K]
  } = { text: run.text }
  // `rightToLeft` belongs on the RUN (`w:rtl`); `bidirectional` belongs on the
  // paragraph (`w:bidi`). Word writes both for Arabic text and so do we.
  if (rtl) options.rightToLeft = true
  for (const mark of run.marks) applyMark(options, mark)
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
    // six tints would have to be snapped to something they are not. Solid shading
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
  const options: {
    -readonly [K in keyof IParagraphOptions]: IParagraphOptions[K]
  } = {
    children: block.runs.map((run) => new TextRun(runOptions(run, block.rtl))),
  }
  const heading = BLOCK_HEADING[block.kind]
  if (heading) options.heading = heading
  if (block.rtl) {
    options.bidirectional = true
    // Paired with `bidirectional` on purpose — see the header note on `docx#3419`.
    options.alignment = AlignmentType.RIGHT
  }
  return new Paragraph(options)
}

/** The whole script as a `docx` document. Exported so the test can pack it itself. */
export function scriptDocument(doc: StudioDocument): Document {
  return new Document({
    title: doc.title,
    sections: [{ children: manuscriptBlocks(doc).map(blockParagraph) }],
  })
}

/**
 * The `.docx` file's real bytes.
 *
 * `toBase64String` rather than `toBlob`: it is the one packer that behaves identically
 * in a browser and in the test runner, so the bytes the test unzips are the bytes a
 * writer receives — not a near-enough substitute.
 */
export async function scriptDocxBytes(doc: StudioDocument): Promise<Uint8Array> {
  return base64Bytes(await Packer.toBase64String(scriptDocument(doc)))
}

function base64Bytes(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
  return bytes
}
