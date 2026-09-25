import {
  EARLIER_MARK_HIGHLIGHT_HEX,
  MARK_HIGHLIGHT_HEX,
  MARK_HIGHLIGHT_INK_HEX,
  MARK_TEXT_COLOR_HEX,
  prepareBackCatalogueWordFile,
  type BackCataloguePreparation,
  type ImportedBlock,
  type PrepareBackCatalogueOptions,
  type TextMark,
  type TextRun,
} from '@katib/core'

/**
 * THE WORD READER — the other half of the round trip (ADR 0174).
 *
 * `File > Import older writing` has taken `.txt` and Markdown since the back catalogue
 * landed; ADR 0143 shipped `File > Export > Microsoft Word (.docx)` and named its own
 * missing half in its Honest limits: "DOCX IMPORT is a separate, later row". This is
 * that row. It is the exact mirror of `exportDocx.ts` and sits beside it on purpose.
 *
 * Precedent: Google Docs' own pageless mode, whose Help Centre states first-party that a
 * pageless document structurally cannot have headers or footers and that footnotes
 * "all appear together at the end of your document" — the answer a continuous canvas
 * owes a page-bound file is structural reinterpretation, not pixel fidelity and not
 * silent loss. Mapping headings by STYLE rather than by look is mammoth.js' documented
 * design, and taking a tracked change as accepted is Pandoc's documented default. All
 * three, with their sources and dates, in
 * `../../../../docs/studio/research/docx-import-what-comes-across.md`.
 *
 * IT NEEDS NO LIBRARY. A `.docx` is a ZIP of XML, and both halves are already in every
 * browser this studio supports: `DecompressionStream('deflate-raw')` inflates the
 * entries and `DOMParser` reads `word/document.xml` — the same reasoning ADR 0143 used
 * to send PDF through the browser's own print driver rather than buy a 100 kB encoder
 * for it. The forty lines of ZIP below are the same forty lines
 * `packages/core/src/zip.ts` writes archives with and `exportDocx.test.ts` already
 * reads them with.
 *
 * IT IS STILL LAZY, AND MEASURED. Small is not free: the entry budget is the studio's
 * tightest and it is spent (ADR 0129). So this module is reached only through
 * `import()` and wears its own on-demand budget row, exactly as the encoder and the
 * Arabic stem list do — and `importWordFile` below is the whole act, reading AND
 * preparing, so that the preparation core does for a Word file lands in this chunk
 * rather than in the entry every writer loads.
 *
 * WHAT IT DOES NOT DO. It reads `word/document.xml` and `word/styles.xml` and nothing
 * else in the package. Anything living in another part — an image, a footnote, a
 * comment, a header — is named in `left` and left where it is, because this studio's
 * document model has nowhere to put it and a silent loss is the one outcome a writer
 * cannot recover from.
 */

/**
 * EVERYTHING BELOW MATCHES BY `localName`, NEVER BY NAMESPACE — because there are two
 * WordprocessingML namespaces in the wild and a reader pinned to one silently reads
 * nothing from the other. OOXML shipped as ISO/IEC 29500 **Strict** and
 * **Transitional**, with different namespace URIs; Word writes Transitional by default
 * and Strict on request (`research/docx-import-what-comes-across.md`). A prefix is not
 * dependable either: `w:` is a convention, not a rule.
 */
function attr(element: Element | undefined, name: string): string | null {
  if (!element) return null
  for (const attribute of Array.from(element.attributes)) {
    if (attribute.localName === name) return attribute.value
  }
  return null
}

/** Every descendant with this local name, in document order, whatever its namespace. */
function descendants(root: Element | Document, name: string): Element[] {
  return Array.from(root.getElementsByTagName('*')).filter((element) => element.localName === name)
}

export interface WordFileReading {
  /** The file's paragraphs, in order, as the import route's own blocks. */
  blocks: ImportedBlock[]
  /**
   * What did not come across, in the writer's words and in the file's own order of
   * discovery — each phrase said once however many times it occurred.
   */
  left: string[]
}

/** A Word file that could not be read at all. The panel turns this into one sentence. */
export class NotAWordFileError extends Error {}

/* ---- the container -------------------------------------------------------- */

interface ZipEntry {
  method: number
  start: number
  compressedLength: number
}

/**
 * The entries of a ZIP, by path, read from its central directory — the index a ZIP
 * keeps at its end precisely so a reader does not have to scan the whole file.
 */
function zipIndex(bytes: Uint8Array): Map<string, ZipEntry> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let eocd = bytes.length - 22
  while (eocd >= 0 && view.getUint32(eocd, true) !== 0x06054b50) eocd -= 1
  if (eocd < 0) throw new NotAWordFileError('no end-of-central-directory record')

  const count = view.getUint16(eocd + 10, true)
  let at = view.getUint32(eocd + 16, true)
  // ZIP64's placeholders, refused by name rather than followed into a wild offset. A
  // `.docx` at any size a writer produces is not ZIP64; one that is deserves a sentence.
  if (count === 0xffff || at === 0xffffffff) throw new NotAWordFileError('ZIP64 archives are not read')
  if (at + 46 > bytes.length) throw new NotAWordFileError('central directory is past the end of the file')
  const index = new Map<string, ZipEntry>()
  for (let entry = 0; entry < count; entry += 1) {
    if (view.getUint32(at, true) !== 0x02014b50) throw new NotAWordFileError('bad central directory entry')
    const method = view.getUint16(at + 10, true)
    const compressedLength = view.getUint32(at + 20, true)
    const nameLength = view.getUint16(at + 28, true)
    const extraLength = view.getUint16(at + 30, true)
    const commentLength = view.getUint16(at + 32, true)
    const localAt = view.getUint32(at + 42, true)
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength))
    // The local header repeats the name and carries its own extra field, which is
    // routinely a different length from the central one — so the data offset is
    // computed from the LOCAL header, never from the central entry's sizes.
    const localNameLength = view.getUint16(localAt + 26, true)
    const localExtraLength = view.getUint16(localAt + 28, true)
    index.set(name, { method, compressedLength, start: localAt + 30 + localNameLength + localExtraLength })
    at += 46 + nameLength + extraLength + commentLength
  }
  return index
}

/** One entry's bytes, inflated if it was deflated. */
async function zipEntryText(bytes: Uint8Array, index: Map<string, ZipEntry>, path: string): Promise<string | null> {
  const entry = index.get(path)
  if (!entry) return null
  const raw = bytes.subarray(entry.start, entry.start + entry.compressedLength)
  if (entry.method === 0) return new TextDecoder().decode(raw)
  if (entry.method !== 8) throw new NotAWordFileError(`compression method ${entry.method} is not supported`)
  // Plain web streams, deliberately — no `Blob`, no `Response`. `DecompressionStream`
  // is the whole dependency, and it is in every browser this studio supports and in
  // the test runner, so the bytes a test reads are the bytes a writer's browser reads.
  const source = new ReadableStream<BufferSource>({
    start(controller) {
      // A fresh copy, not the view: the stream wants a buffer it owns, and this is the
      // one place the entry's bytes are handled at all.
      controller.enqueue(new Uint8Array(raw))
      controller.close()
    },
  })
  const reader = source.pipeThrough<Uint8Array>(new DecompressionStream('deflate-raw')).getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    total += value.length
  }
  const out = new Uint8Array(total)
  let at = 0
  for (const chunk of chunks) {
    out.set(chunk, at)
    at += chunk.length
  }
  return new TextDecoder().decode(out)
}

/* ---- the styles ----------------------------------------------------------- */

/**
 * Style id → the style's own NAME, lower-cased.
 *
 * Reading `styles.xml` rather than matching the id `Heading1` directly is what makes
 * this work on a Word file written in another language: OOXML keeps the built-in
 * English name (`heading 1`, `Title`) in `w:name` whatever the localised id happens to
 * be, and a document written in a localised Word carries exactly that.
 */
function styleNames(xml: string | null): Map<string, string> {
  const names = new Map<string, string>()
  if (!xml) return names
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  for (const style of descendants(doc, 'style')) {
    const id = attr(style, 'styleId')
    const name = attr(child(style, 'name'), 'val')
    if (id && name) names.set(id, name.toLowerCase())
  }
  return names
}

/** The block kind a paragraph style means. `null` is an ordinary body paragraph. */
function kindForStyle(styleId: string | null, names: Map<string, string>): ImportedBlock['kind'] | null {
  if (!styleId) return null
  const name = names.get(styleId) ?? styleId.toLowerCase()
  if (name === 'title') return 'title'
  // Heading 1 through 9 all become sections: this studio's Binder is one flat list of
  // sections (ADR 0013), so a deeper heading is a section, never a lost line.
  if (/^heading ?[1-9]$/u.test(name)) return 'section-title'
  return null
}

/* ---- the runs ------------------------------------------------------------- */

/** True when two hex colours are the same, whatever their case or leading `#`. */
function hexEquals(a: string | null, b: string): boolean {
  if (!a) return false
  return a.replace(/^#/u, '').toLowerCase() === b.replace(/^#/u, '').toLowerCase()
}

/** A hex fill or colour matched back to the studio's own swatch id, or null. */
function swatchFor(palette: Record<string, string>, value: string | null): string | null {
  if (!value) return null
  const hex = value.replace(/^#/u, '').toLowerCase()
  for (const [id, colour] of Object.entries(palette)) {
    if (colour.replace(/^#/u, '').toLowerCase() === hex) return id
  }
  return null
}

/**
 * Word's own named highlight palette, mapped ONLY where the name is literally the same
 * word as one of this studio's six swatches. Word's `cyan` is not this studio's `teal`
 * and its `magenta` is not `purple`; snapping them would be inventing a value the
 * writer never chose, so those are reported as left behind instead (ADR 0004).
 */
const WORD_HIGHLIGHT_SWATCH: Record<string, string> = {
  red: 'red', yellow: 'yellow', green: 'green', blue: 'blue',
}

/** True unless the property is explicitly switched off — OOXML's own toggle rule. */
function isOn(element: Element | undefined): boolean {
  if (!element) return false
  const value = attr(element, 'val')
  return value === null || !['false', '0', 'off'].includes(value)
}

function child(parent: Element, name: string): Element | undefined {
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === 1 && (node as Element).localName === name) return node as Element
  }
  return undefined
}

function marksOfRun(properties: Element | undefined, left: Set<string>): TextMark[] {
  if (!properties) return []
  const marks: TextMark[] = []
  const add = (kind: TextMark['kind'], value?: string) => {
    const mark: TextMark = { kind, start: 0, end: 0 }
    if (value !== undefined) mark.value = value
    marks.push(mark)
  }
  if (isOn(child(properties, 'b')) || isOn(child(properties, 'bCs'))) add('bold')
  if (isOn(child(properties, 'i')) || isOn(child(properties, 'iCs'))) add('italic')
  const underline = child(properties, 'u')
  if (underline && attr(underline, 'val') !== 'none') add('underline')
  if (isOn(child(properties, 'strike')) || isOn(child(properties, 'dstrike'))) add('strikethrough')

  const shading = child(properties, 'shd')
  const fill = attr(shading, 'fill')
  let highlighted = false
  if (fill && fill !== 'auto' && !/^f{6}$/iu.test(fill)) {
    // A file exported before 2026-09-25 carries the earlier pale fills; it reads back to
    // the same swatch.
    const swatch = swatchFor(MARK_HIGHLIGHT_HEX, fill) ?? swatchFor(EARLIER_MARK_HIGHLIGHT_HEX, fill)
    if (swatch) {
      add('highlight', swatch)
      highlighted = true
    } else left.add('a highlight colour this studio does not have')
  }
  const highlight = attr(child(properties, 'highlight'), 'val')
  if (highlight && highlight !== 'none') {
    const swatch = WORD_HIGHLIGHT_SWATCH[highlight]
    if (swatch) add('highlight', swatch)
    else left.add('a highlight colour this studio does not have')
  }
  const colour = attr(child(properties, 'color'), 'val')
  // White on one of the studio's own fills is the highlight's text ink, which
  // `exportDocx.ts` writes on every highlighted run; it is not a text colour.
  const highlightInk = highlighted && hexEquals(colour, MARK_HIGHLIGHT_INK_HEX)
  if (colour && colour !== 'auto' && !/^0{6}$/u.test(colour) && !highlightInk) {
    const swatch = swatchFor(MARK_TEXT_COLOR_HEX, colour)
    if (swatch) add('color', swatch)
    else left.add('a text colour this studio does not have')
  }
  return marks
}

/** One `w:r`'s own words: text, tabs, and the line breaks Word writes as elements. */
function runText(run: Element): string {
  let text = ''
  for (const node of Array.from(run.childNodes)) {
    if (node.nodeType !== 1) continue
    const element = node as Element
    if (element.localName === 't') text += element.textContent ?? ''
    else if (element.localName === 'tab') text += '\t'
    else if (element.localName === 'br' || element.localName === 'cr') text += '\n'
    else if (element.localName === 'noBreakHyphen') text += '-'
  }
  return text
}

/** Every `w:r` inside a paragraph, in order, unwrapping the containers Word nests. */
function collectRuns(parent: Element, runs: TextRun[], left: Set<string>): void {
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType !== 1) continue
    const element = node as Element
    switch (element.localName) {
      case 'r': {
        const text = runText(element)
        if (text) runs.push({ text, marks: marksOfRun(child(element, 'rPr'), left) })
        if (child(element, 'drawing') || child(element, 'pict') || child(element, 'object')) left.add('pictures')
        if (child(element, 'footnoteReference') || child(element, 'endnoteReference')) left.add('footnotes')
        if (child(element, 'commentReference')) left.add('comments')
        break
      }
      // The writer's words survive the wrapper; the wrapper's own meaning does not.
      case 'hyperlink':
        left.add('links (the words stay, the address does not)')
        collectRuns(element, runs, left)
        break
      case 'ins':
        // ACCEPT, which is Pandoc's own default (`--track-changes=accept`) and what
        // Word shows a reader who has not turned markup on. The opposite policy —
        // reading the text under an unaccepted revision as if it were not there —
        // silently truncates prose, a documented real defect in other readers
        // (`research/docx-import-what-comes-across.md`).
        left.add('tracked changes (brought in as accepted)')
        collectRuns(element, runs, left)
        break
      case 'smartTag':
      case 'sdt':
      case 'sdtContent':
        collectRuns(element, runs, left)
        break
      case 'del':
        left.add('tracked changes (brought in as accepted)')
        break
      case 'fldSimple':
        left.add('fields (page numbers, cross-references)')
        collectRuns(element, runs, left)
        break
      default:
        break
    }
  }
}

/* ---- the document --------------------------------------------------------- */

function paragraphBlock(paragraph: Element, names: Map<string, string>, left: Set<string>): ImportedBlock {
  const properties = child(paragraph, 'pPr')
  const styleId = properties ? attr(child(properties, 'pStyle'), 'val') : null
  if (properties && child(properties, 'numPr')) left.add('list numbers and bullets')
  const runs: TextRun[] = []
  collectRuns(paragraph, runs, left)
  return { kind: kindForStyle(styleId, names) ?? 'paragraph', runs }
}

/** Walk the body in order, descending into tables so no sentence is lost with one. */
function collectBlocks(parent: Element, names: Map<string, string>, blocks: ImportedBlock[], left: Set<string>): void {
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType !== 1) continue
    const element = node as Element
    if (element.localName === 'p') blocks.push(paragraphBlock(element, names, left))
    else if (element.localName === 'tbl') {
      // A table's WORDS are the writer's and come across as paragraphs; its grid is not
      // something this studio's model has, so the rows and columns are what is lost.
      left.add('table layout (the words in the cells came across)')
      collectBlocks(element, names, blocks, left)
    } else if (element.localName === 'tr' || element.localName === 'tc' || element.localName === 'sdt' || element.localName === 'sdtContent') {
      collectBlocks(element, names, blocks, left)
    }
  }
}

/**
 * A `.docx` file's bytes, read into the blocks the import route builds a document from.
 *
 * Throws `NotAWordFileError` for anything that is not a readable Word package — a
 * renamed `.doc`, a corrupt download, an empty file. The caller turns that into the
 * panel's one plain sentence rather than a crash (ADR 0128).
 */
export async function readWordFile(bytes: Uint8Array): Promise<WordFileReading> {
  if (bytes.length < 22) throw new NotAWordFileError('file is too small to be a .docx')
  const index = zipIndex(bytes)
  const xml = await zipEntryText(bytes, index, 'word/document.xml')
  if (xml === null) throw new NotAWordFileError('no word/document.xml in the package')
  const names = styleNames(await zipEntryText(bytes, index, 'word/styles.xml'))

  const parsed = new DOMParser().parseFromString(xml, 'application/xml')
  if (parsed.getElementsByTagName('parsererror').length > 0) throw new NotAWordFileError('word/document.xml is not valid XML')
  const body = descendants(parsed, 'body')[0]
  if (!body) throw new NotAWordFileError('word/document.xml has no body')

  const blocks: ImportedBlock[] = []
  const left = new Set<string>()
  collectBlocks(body, names, blocks, left)

  // THE NOTES, DEMOTED RATHER THAN DROPPED. A footnote is a page-bound thing and this
  // studio's canvas is one continuous page (ADR 0014), so there is no page to hang it
  // at the bottom of. Google Docs' own pageless mode answers this exactly: it keeps the
  // note and moves it to a single list at the END of the document, and says so in its
  // Help Centre (`research/docx-import-what-comes-across.md`). That is what happens
  // here — the marker in the sentence is what is lost, never the writer's sentence.
  const notes: ImportedBlock[] = []
  for (const part of ['word/footnotes.xml', 'word/endnotes.xml']) {
    const xml = await zipEntryText(bytes, index, part)
    if (!xml) continue
    const parsedNotes = new DOMParser().parseFromString(xml, 'application/xml')
    for (const note of [...descendants(parsedNotes, 'footnote'), ...descendants(parsedNotes, 'endnote')]) {
      // Word keeps two machine-written notes in every file — the separator rules drawn
      // above a footnote block. They are not the writer's words.
      const type = attr(note, 'type')
      if (type === 'separator' || type === 'continuationSeparator') continue
      for (const paragraph of descendants(note, 'p')) {
        const block = paragraphBlock(paragraph, names, left)
        if (block.runs.some((run) => run.text.trim())) notes.push({ kind: 'paragraph', runs: block.runs })
      }
    }
  }
  if (notes.length > 0) {
    left.add('footnote markers (the notes themselves came across, at the end)')
    blocks.push({ kind: 'section-title', runs: [{ text: 'Footnotes', marks: [] }] }, ...notes)
  }

  for (const path of index.keys()) {
    if (/^word\/(?:header|footer)\d*\.xml$/u.test(path)) {
      // Structurally impossible on a continuous canvas rather than merely unbuilt —
      // there are no pages for a running head to run across (same Help Centre note).
      left.add('headers and footers')
      break
    }
  }
  return { blocks, left: [...left] }
}

/**
 * THE WHOLE ACT: read the file, then turn its blocks into a document.
 *
 * The second half is `prepareBackCatalogueWordFile` in core, and it lives behind this
 * function rather than beside the caller for a measured reason: called from the
 * provider it is entry code, and with it come `sectionsFromBlocks` and the two mark
 * helpers only a Word file uses. Reached from here they are chunk code, loaded by the
 * writer who actually opens a Word file and by nobody else.
 */
export async function importWordFile(
  file: File,
  options: PrepareBackCatalogueOptions,
): Promise<{ prepared: BackCataloguePreparation; left: readonly string[] }> {
  const reading = await readWordFile(new Uint8Array(await file.arrayBuffer()))
  return {
    prepared: prepareBackCatalogueWordFile({ filename: file.name, blocks: reading.blocks }, options),
    left: reading.left,
  }
}
