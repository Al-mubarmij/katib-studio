import { describe, expect, it } from 'vitest'
import { marksOf, prepareBackCatalogueWordFile, zipArchive } from '@katib/core'
import { NotAWordFileError, readWordFile } from './importDocx'

/**
 * THE WORD READER, ON FILES THIS STUDIO DID NOT WRITE (ADR 0174).
 *
 * `docxRoundTrip.test.ts` proves the pair against our own encoder's real, deflated
 * bytes. This file is the other half of the honest claim: a `.docx` a writer actually
 * has came out of Word, Google Docs, Pages or LibreOffice, and carries things the
 * round trip never will — a table, a numbered list, a footnote, a tracked change, a
 * hyperlink, a heading style with a localised id, the Strict namespace.
 *
 * The packages below are built with core's own `zipArchive`, which writes STORED
 * entries. That is deliberate on two counts: the fixtures are readable XML rather than
 * opaque blobs, and it proves the reader handles an uncompressed entry as well as the
 * deflated one the round trip exercises. Both are valid ZIP; PKWARE's own APPNOTE
 * lists method 0 first (`packages/core/src/zip.ts`).
 */

const NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
/** The OTHER WordprocessingML namespace — ISO/IEC 29500 Strict, which Word can write. */
const STRICT_NS = 'http://purl.oclc.org/ooxml/wordprocessingml/main'

function wordFile(bodyXml: string, extra: { styles?: string; footnotes?: string; ns?: string; parts?: Record<string, string> } = {}) {
  const parts: Record<string, string> = {
    'word/document.xml': `<?xml version="1.0"?><w:document xmlns:w="${extra.ns ?? NS}"><w:body>${bodyXml}</w:body></w:document>`,
    ...(extra.styles ? { 'word/styles.xml': `<?xml version="1.0"?><w:styles xmlns:w="${extra.ns ?? NS}">${extra.styles}</w:styles>` } : {}),
    ...(extra.footnotes ? { 'word/footnotes.xml': `<?xml version="1.0"?><w:footnotes xmlns:w="${extra.ns ?? NS}">${extra.footnotes}</w:footnotes>` } : {}),
    ...(extra.parts ?? {}),
  }
  return zipArchive(Object.entries(parts).map(([path, content]) => ({ path, content })), '2026-09-04T00:00:00.000Z')
}

/** A paragraph with one plain run. */
const p = (text: string, style?: string) =>
  `<w:p>${style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''}<w:r><w:t xml:space="preserve">${text}</w:t></w:r></w:p>`

const STANDARD_STYLES =
  '<w:style w:styleId="Title"><w:name w:val="Title"/></w:style>' +
  '<w:style w:styleId="Heading1"><w:name w:val="heading 1"/></w:style>'

async function blocksOf(bytes: Uint8Array) {
  const reading = await readWordFile(bytes)
  return reading.blocks.map((block) => [block.kind, block.runs.map((run) => run.text).join('')])
}

describe('reading a Word file', () => {
  it('takes the Title and the Headings from what the styles are NAMED, not from their ids', async () => {
    // A Word written in another language uses localised style ids and keeps the
    // built-in English NAME in `w:name`. Matching the id alone loses every heading in
    // such a file (`research/docx-import-what-comes-across.md`).
    const bytes = wordFile(
      p('Der Titel', 'berschrift-Titel') + p('Erste', 'berschrift1') + p('Ein Absatz.'),
      {
        styles:
          '<w:style w:styleId="berschrift-Titel"><w:name w:val="Title"/></w:style>' +
          '<w:style w:styleId="berschrift1"><w:name w:val="heading 1"/></w:style>',
      },
    )
    expect(await blocksOf(bytes)).toEqual([
      ['title', 'Der Titel'], ['section-title', 'Erste'], ['paragraph', 'Ein Absatz.'],
    ])
  })

  it('makes a section of every heading level, because the Binder is one flat list', async () => {
    const styles = STANDARD_STYLES + '<w:style w:styleId="Heading3"><w:name w:val="heading 3"/></w:style>'
    const bytes = wordFile(p('One', 'Heading1') + p('Deep', 'Heading3') + p('Body.'), { styles })
    expect(await blocksOf(bytes)).toEqual([
      ['section-title', 'One'], ['section-title', 'Deep'], ['paragraph', 'Body.'],
    ])
  })

  it('reads the Strict namespace as well as the Transitional one', async () => {
    const bytes = wordFile(p('Titled', 'Title') + p('Words.'), { styles: STANDARD_STYLES, ns: STRICT_NS })
    expect(await blocksOf(bytes)).toEqual([['title', 'Titled'], ['paragraph', 'Words.']])
  })

  it('reads the marks Word writes, including the complex-script pair Arabic uses', async () => {
    // `w:bCs` / `w:iCs` are a SEPARATE property set OOXML keeps for complex-script runs.
    // A reader that only looks at `w:b` reads Arabic bold as plain text.
    const bytes = wordFile(
      '<w:p>' +
      '<w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">bold </w:t></w:r>' +
      '<w:r><w:rPr><w:bCs/></w:rPr><w:t xml:space="preserve">عريض </w:t></w:r>' +
      '<w:r><w:rPr><w:i/><w:u w:val="single"/></w:rPr><w:t xml:space="preserve">both </w:t></w:r>' +
      '<w:r><w:rPr><w:strike/></w:rPr><w:t xml:space="preserve">gone </w:t></w:r>' +
      '<w:r><w:rPr><w:shd w:val="clear" w:fill="cfe0e1"/></w:rPr><w:t xml:space="preserve">lit </w:t></w:r>' +
      '<w:r><w:rPr><w:color w:val="6B5CA8"/></w:rPr><w:t>hued</w:t></w:r>' +
      '</w:p>',
    )
    const prepared = prepareBackCatalogueWordFile({ filename: 'marks.docx', blocks: (await readWordFile(bytes)).blocks }, {
      formatId: 'format.long-video', projectId: 'p', importedAt: '2026-09-04T00:00:00.000Z', newId: (() => { let i = 0; return () => `id-${i++}` })(),
    })
    if (prepared.kind !== 'prepared') throw new Error(prepared.reason)
    const section = prepared.document.sections[0]!
    expect(section.body).toBe('bold عريض both gone lit hued')
    // Each span covers its run, trailing space and all — a run IS the unit Word marks.
    expect(marksOf(section)).toEqual([
      { kind: 'bold', start: 0, end: 10 },
      { kind: 'italic', start: 10, end: 15 },
      { kind: 'underline', start: 10, end: 15 },
      { kind: 'strikethrough', start: 15, end: 20 },
      { kind: 'highlight', start: 20, end: 24, value: 'teal' },
      { kind: 'color', start: 24, end: 28, value: 'purple' },
    ])
  })

  it('refuses to invent a swatch for a colour this studio does not have', async () => {
    // Word's `cyan` is not this studio's `teal`. Snapping it would put a value on the
    // page the writer never chose (ADR 0004), so it is reported instead.
    const bytes = wordFile('<w:p><w:r><w:rPr><w:highlight w:val="cyan"/></w:rPr><w:t>lit</w:t></w:r></w:p>')
    const reading = await readWordFile(bytes)
    expect(reading.blocks[0]?.runs[0]?.marks).toEqual([])
    expect(reading.left).toContain('a highlight colour this studio does not have')
  })

  it('reads the studio’s own fill back with its white words as a highlight, not a text colour', async () => {
    // What `exportDocx.ts` writes since 2026-09-25: the teal fill and the fill's own ink.
    const bytes = wordFile(
      '<w:p><w:r><w:rPr><w:color w:val="FFFFFF"/><w:shd w:val="clear" w:color="auto" w:fill="008198"/></w:rPr><w:t>lit</w:t></w:r></w:p>',
    )
    const reading = await readWordFile(bytes)
    expect(reading.blocks[0]?.runs[0]?.marks).toEqual([{ kind: 'highlight', start: 0, end: 0, value: 'teal' }])
    expect(reading.left).not.toContain('a text colour this studio does not have')
  })

  it('maps the highlight names that are literally the same word', async () => {
    const bytes = wordFile('<w:p><w:r><w:rPr><w:highlight w:val="yellow"/></w:rPr><w:t>lit</w:t></w:r></w:p>')
    expect((await readWordFile(bytes)).blocks[0]?.runs[0]?.marks).toEqual([{ kind: 'highlight', start: 0, end: 0, value: 'yellow' }])
  })

  it('keeps the words in a table and says the grid is what was lost', async () => {
    const bytes = wordFile(`<w:tbl><w:tr><w:tc>${p('Left cell')}</w:tc><w:tc>${p('Right cell')}</w:tc></w:tr></w:tbl>`)
    const reading = await readWordFile(bytes)
    expect(reading.blocks.map((block) => block.runs[0]?.text)).toEqual(['Left cell', 'Right cell'])
    expect(reading.left).toContain('table layout (the words in the cells came across)')
  })

  it('takes a tracked change as accepted and says so', async () => {
    // Pandoc's own default (`--track-changes=accept`) and what Word shows a reader who
    // has not turned markup on. The opposite reading silently truncates prose.
    const bytes = wordFile(
      '<w:p><w:r><w:t xml:space="preserve">kept </w:t></w:r>' +
      '<w:ins><w:r><w:t xml:space="preserve">added </w:t></w:r></w:ins>' +
      '<w:del><w:r><w:delText>removed </w:delText></w:r></w:del>' +
      '<w:r><w:t>end</w:t></w:r></w:p>',
    )
    const reading = await readWordFile(bytes)
    expect(reading.blocks[0]?.runs.map((run) => run.text).join('')).toBe('kept added end')
    expect(reading.left).toContain('tracked changes (brought in as accepted)')
  })

  it('keeps a hyperlink’s words and says the address did not come', async () => {
    const bytes = wordFile(`<w:p><w:r><w:t xml:space="preserve">see </w:t></w:r><w:hyperlink xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId4">${'<w:r><w:t>the source</w:t></w:r>'}</w:hyperlink></w:p>`)
    const reading = await readWordFile(bytes)
    expect(reading.blocks[0]?.runs.map((run) => run.text).join('')).toBe('see the source')
    expect(reading.left).toContain('links (the words stay, the address does not)')
  })

  it('moves footnotes to the end rather than losing them, and skips Word’s own separators', async () => {
    const bytes = wordFile(p('Body with a note.'), {
      footnotes:
        `<w:footnote w:id="0" w:type="separator">${p('')}</w:footnote>` +
        `<w:footnote w:id="2">${p('The note itself.')}</w:footnote>`,
    })
    const reading = await readWordFile(bytes)
    expect(reading.blocks.map((block) => [block.kind, block.runs.map((run) => run.text).join('')])).toEqual([
      ['paragraph', 'Body with a note.'],
      ['section-title', 'Footnotes'],
      ['paragraph', 'The note itself.'],
    ])
    expect(reading.left).toContain('footnote markers (the notes themselves came across, at the end)')
  })

  it('names a numbered list, a picture and a running head as what did not come across', async () => {
    const bytes = wordFile(
      '<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>First item</w:t></w:r></w:p>' +
      '<w:p><w:r><w:drawing/><w:t>caption</w:t></w:r></w:p>',
      { parts: { 'word/header1.xml': '<x/>' } },
    )
    const reading = await readWordFile(bytes)
    expect(reading.left).toEqual(expect.arrayContaining(['list numbers and bullets', 'pictures', 'headers and footers']))
    // The item's own words are never the thing that is lost.
    expect(reading.blocks[0]?.runs[0]?.text).toBe('First item')
  })

  it('reads a tab and a line break as the characters they are', async () => {
    const bytes = wordFile('<w:p><w:r><w:t>a</w:t><w:tab/><w:t>b</w:t><w:br/><w:t>c</w:t></w:r></w:p>')
    expect((await readWordFile(bytes)).blocks[0]?.runs[0]?.text).toBe('a\tb\nc')
  })

  it.each([
    ['a file that is not a zip at all', new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])],
    ['a file too small to hold a zip', new Uint8Array([1, 2, 3])],
  ])('refuses %s', async (_name, bytes) => {
    await expect(readWordFile(bytes)).rejects.toBeInstanceOf(NotAWordFileError)
  })

  it('refuses a ZIP64 archive by name rather than following a placeholder offset', async () => {
    const bytes = wordFile(p('Words.'))
    // The end-of-central-directory record's entry count, set to ZIP64's placeholder.
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    let eocd = bytes.length - 22
    while (view.getUint32(eocd, true) !== 0x06054b50) eocd -= 1
    view.setUint16(eocd + 10, 0xffff, true)
    await expect(readWordFile(bytes)).rejects.toBeInstanceOf(NotAWordFileError)
  })

  it('refuses a zip that is not a Word package', async () => {
    const bytes = zipArchive([{ path: 'notes.txt', content: 'hello' }], '2026-09-04T00:00:00.000Z')
    await expect(readWordFile(bytes)).rejects.toBeInstanceOf(NotAWordFileError)
  })
})
