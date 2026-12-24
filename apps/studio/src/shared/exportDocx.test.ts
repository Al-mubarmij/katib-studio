import { inflateRawSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { inItsVariety, type ManuscriptNoteOptions, type Section, type StudioDocument } from '@katib/core'
import { scriptDocxBytes, tableDocxBytes } from './exportDocx'

/**
 * THE WORD EXPORT, CHECKED AGAINST THE BYTES A WRITER ACTUALLY RECEIVES (ADR 0143).
 *
 * These tests unzip a REAL `.docx` produced by the shipped code path and read
 * `word/document.xml` — the part Word itself reads — rather than asserting on the
 * `docx` package's own JavaScript objects. That distinction is the whole point for the
 * Arabic cases: the package's documented `bidirectional: true` is NOT on its own enough
 * (`dolanmiu/docx#3419`, open at the time of writing, reports it leaves the text
 * left-aligned), so the only assertion worth making is that `w:bidi` and
 * `w:jc w:val="right"` both landed in the file. An object-model assertion would have
 * passed against exactly the broken output the bug describes.
 *
 * The unzipper below is twenty lines of the ZIP central directory plus `node:zlib`,
 * for the same reason `packages/core/src/zip.ts` writes archives by hand: it is small,
 * it has no dependency, and a test that reads the real container proves more than one
 * that trusts a library to have written what it said it would.
 */

const NOW = '2026-08-12T00:00:00.000Z'

function makeDoc(title: string, sections: Section[]): StudioDocument {
  return {
    id: 'doc-1',
    title,
    formatId: 'format.long-video',
    status: 'draft',
    createdAt: NOW,
    updatedAt: NOW,
    sections,
  }
}

/** `word/document.xml`, as text, out of a real `.docx`. */
async function documentXml(doc: StudioDocument, options?: ManuscriptNoteOptions): Promise<string> {
  const entry = unzipEntry(await scriptDocxBytes(doc, options), 'word/document.xml')
  return new TextDecoder().decode(entry)
}

/** `word/styles.xml`, as text — where a document's typography actually lives. */
async function stylesXml(doc: StudioDocument): Promise<string> {
  const entry = unzipEntry(await scriptDocxBytes(doc), 'word/styles.xml')
  return new TextDecoder().decode(entry)
}

/** One `<w:style …>` block by its `w:styleId`, so assertions cannot match a neighbour. */
function styleBlock(xml: string, styleId: string): string {
  const match = xml.match(new RegExp(`<w:style [^>]*w:styleId="${styleId}".*?</w:style>`, 's'))
  if (!match) throw new Error(`style ${styleId} is not in styles.xml`)
  return match[0]
}

/** The `<w:docDefaults>` block — the root every undefined property falls back to. */
function docDefaults(xml: string): string {
  const match = xml.match(/<w:docDefaults>.*?<\/w:docDefaults>/s)
  if (!match) throw new Error('docDefaults is not in styles.xml')
  return match[0]
}

function unzipEntry(zip: Uint8Array, path: string): Uint8Array {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength)
  // The end-of-central-directory record, found by scanning back for its signature.
  let eocd = zip.length - 22
  while (eocd >= 0 && view.getUint32(eocd, true) !== 0x06054b50) eocd -= 1
  if (eocd < 0) throw new Error('not a zip file')

  const count = view.getUint16(eocd + 10, true)
  let cursor = view.getUint32(eocd + 16, true)
  for (let index = 0; index < count; index += 1) {
    const method = view.getUint16(cursor + 10, true)
    const compressed = view.getUint32(cursor + 20, true)
    const nameLength = view.getUint16(cursor + 28, true)
    const extraLength = view.getUint16(cursor + 30, true)
    const commentLength = view.getUint16(cursor + 32, true)
    const localOffset = view.getUint32(cursor + 42, true)
    const name = new TextDecoder().decode(zip.subarray(cursor + 46, cursor + 46 + nameLength))
    if (name === path) {
      const localName = view.getUint16(localOffset + 26, true)
      const localExtra = view.getUint16(localOffset + 28, true)
      const start = localOffset + 30 + localName + localExtra
      const bytes = zip.subarray(start, start + compressed)
      return method === 0 ? bytes : new Uint8Array(inflateRawSync(bytes))
    }
    cursor += 46 + nameLength + extraLength + commentLength
  }
  throw new Error(`${path} is not in the archive`)
}

describe('the Word export writes a real .docx', () => {
  it('is a ZIP holding the parts Word reads', async () => {
    const bytes = await scriptDocxBytes(makeDoc('Beirut', [{ id: 's1', title: 'Hook', body: 'Words.' }]))
    // "PK" — the local file header every ZIP (and therefore every .docx)
    // opens with. If this ever changes, the file will not open at all.
    expect([...bytes.subarray(0, 4)]).toEqual([0x50, 0x4b, 0x03, 0x04])
    expect(() => unzipEntry(bytes, '[Content_Types].xml')).not.toThrow()
    expect(() => unzipEntry(bytes, 'word/document.xml')).not.toThrow()
  })

  it('carries the manuscript in reading order — title, section heading, paragraphs', async () => {
    const xml = await documentXml(
      makeDoc('Beirut', [
        { id: 's1', title: 'Hook', body: 'Open strong.\n\nThen keep going.' },
        { id: 's2', title: 'CTA', body: 'Subscribe now.' },
      ]),
    )
    const order = ['Beirut', 'Hook', 'Open strong.', 'Then keep going.', 'CTA', 'Subscribe now.']
    let at = -1
    for (const words of order) {
      const found = xml.indexOf(words)
      expect(found, `${words} is missing from the .docx`).toBeGreaterThan(at)
      at = found
    }
  })

  it('makes the document title a Title and a section title a Heading 1, so Word’s own outline works', async () => {
    const xml = await documentXml(makeDoc('Beirut', [{ id: 's1', title: 'Hook', body: 'Words.' }]))
    expect(xml).toContain('w:pStyle w:val="Title"')
    expect(xml).toContain('w:pStyle w:val="Heading1"')
  })
})

describe('the Word export carries the writer’s own formatting (ADR 0035 §6)', () => {
  it('writes bold, italic, underline and strikethrough as Word’s own run properties', async () => {
    const xml = await documentXml(
      makeDoc('', [
        {
          id: 's1',
          title: '',
          body: 'bold ital undr strk',
          marks: [
            { kind: 'bold', start: 0, end: 4 },
            { kind: 'italic', start: 5, end: 9 },
            { kind: 'underline', start: 10, end: 14 },
            { kind: 'strikethrough', start: 15, end: 19 },
          ],
        },
      ]),
    )
    expect(xml).toContain('<w:b/>')
    expect(xml).toContain('<w:i/>')
    expect(xml).toContain('<w:u')
    expect(xml).toContain('<w:strike/>')
  })

  it('writes a highlight as shading in the studio’s own fill, not a nearest Word colour', async () => {
    const xml = await documentXml(
      makeDoc('', [
        {
          id: 's1',
          title: '',
          body: 'A teal word.',
          marks: [{ kind: 'highlight', start: 2, end: 6, value: 'teal' }],
        },
      ]),
    )
    // 008198 is the studio's own teal fill (Apple systemTeal, Increased contrast (light))
    // — Word's fixed highlight palette has no teal at all, which is why this is shading
    // with a real hex. Matched case-insensitively because the `docx` package lower-cases
    // a shading fill on its way out (it leaves a run colour's case alone); OOXML hex is
    // case-insensitive, so both are correct.
    expect(xml).toMatch(/w:fill="008198"/i)
    expect(xml).toContain('w:val="clear"')
    // The words on the fill take its own ink (ADR 0087, 2026-09-25 addendum).
    expect(xml).toContain('w:color w:val="FFFFFF"')
  })

  it('draws a Text colour word inside a highlight in the highlight’s ink, as the canvas does', async () => {
    const xml = await documentXml(
      makeDoc('', [
        {
          id: 's1',
          title: '',
          body: 'A red word.',
          marks: [
            { kind: 'highlight', start: 2, end: 5, value: 'green' },
            { kind: 'color', start: 2, end: 5, value: 'red' },
          ],
        },
      ]),
    )
    expect(xml).toContain('w:color w:val="FFFFFF"')
    expect(xml).not.toContain('w:color w:val="A6342A"')
  })

  it('writes a text colour as the same hex the canvas and the email export use', async () => {
    const xml = await documentXml(
      makeDoc('', [
        {
          id: 's1',
          title: '',
          body: 'A red word.',
          marks: [{ kind: 'color', start: 2, end: 5, value: 'red' }],
        },
      ]),
    )
    expect(xml).toContain('w:color w:val="A6342A"')
  })
})

describe('the Word export defines its typography instead of leaving it to the reader (ADR 0143 addendum)', () => {
  const DOC = makeDoc('Beirut', [{ id: 's1', title: 'Hook', body: 'Open strong.\n\nThen keep going.' }])

  it('sets Word’s own body defaults for both scripts — Aptos and Sakkal Majalla at 11pt', async () => {
    // Before this, docDefaults was completely empty (<w:rPrDefault/><w:pPrDefault/>):
    // no font, no size, nothing — so every reader supplied its own idea of "Normal",
    // which is exactly the non-deterministic look the owner rejected
    // (research/docx-export-typography-standards.md §6).
    const defaults = docDefaults(await stylesXml(DOC))
    expect(defaults).toContain('w:ascii="Aptos"')
    expect(defaults).toContain('w:hAnsi="Aptos"')
    // The complex-script slot — the face Arabic characters actually render in.
    // Sakkal Majalla is Microsoft's own named body face for long Arabic documents.
    expect(defaults).toContain('w:cs="Sakkal Majalla"')
    // 22 half-points = 11pt, the one body-size figure every source agrees on —
    // and w:szCs so the Arabic size is deliberate, not a reader fallback.
    expect(defaults).toContain('<w:sz w:val="22"/>')
    expect(defaults).toContain('<w:szCs w:val="22"/>')
  })

  it('sets Word’s own paragraph rhythm — 1.08 line spacing, 8pt after', async () => {
    // 259 twips/240 = 1.08 (Word's "Multiple 1.08"), 160 twips = 8pt after —
    // the single feature most responsible for a modern Word document's look:
    // paragraphs are not jammed together (research entry §1).
    const defaults = docDefaults(await stylesXml(DOC))
    expect(defaults).toContain('w:line="259"')
    expect(defaults).toContain('w:lineRule="auto"')
    expect(defaults).toContain('w:after="160"')
  })

  it('defines a real Normal style and body paragraphs wear it by name', async () => {
    // A Word file with no Normal style at all is what the research found shipping;
    // naming the style on every body paragraph makes the resolution explicit in
    // every reader, not dependent on which style a reader treats as its default.
    const normal = styleBlock(await stylesXml(DOC), 'Normal')
    expect(normal).toContain('w:ascii="Aptos"')
    expect(normal).toContain('w:cs="Sakkal Majalla"')
    expect(await documentXml(DOC)).toContain('<w:pStyle w:val="Normal"/>')
  })

  it('gives Title and Heading 1 the display face at Word’s own sizes', async () => {
    const xml = await stylesXml(DOC)
    const title = styleBlock(xml, 'Title')
    // 56 half-points = 28pt Title, 32 = 16pt Heading 1 — Word's own built-in values,
    // which the docx package already carried; the faces were missing entirely.
    expect(title).toContain('w:ascii="Aptos Display"')
    expect(title).toContain('w:cs="Sakkal Majalla"')
    expect(title).toContain('<w:sz w:val="56"/>')
    expect(title).toContain('<w:szCs w:val="56"/>')
    const heading = styleBlock(xml, 'Heading1')
    expect(heading).toContain('w:ascii="Aptos Display"')
    expect(heading).toContain('w:cs="Sakkal Majalla"')
    expect(heading).toContain('<w:sz w:val="32"/>')
    expect(heading).toContain('<w:szCs w:val="32"/>')
    // Word's own heading-accent blue, kept — a real generation's value, not invented.
    expect(heading).toContain('2E74B5')
    // Headings carry space above them (research entry §1) — Word's built-in 12pt.
    expect(heading).toContain('w:before="240"')
  })

  it('keeps the page geometry deliberate — A4, one-inch margins', async () => {
    // Both were the library's silent defaults until this pass examined them: A4 is
    // the regionally-correct default for most of this studio's own audience
    // including the Arab world (research entry §4), and 1in margins are Word's own
    // "Normal" preset. Pinned so a library upgrade cannot move them silently.
    const xml = await documentXml(DOC)
    expect(xml).toMatch(/<w:pgSz [^>]*w:w="11906"/)
    expect(xml).toMatch(/<w:pgSz [^>]*w:h="16838"/)
    expect(xml).toMatch(/<w:pgMar [^>]*w:top="1440"/)
    expect(xml).toMatch(/<w:pgMar [^>]*w:left="1440"/)
  })
})

describe('the Word export reads right-to-left in Arabic (docx issue 3419)', () => {
  const AR_TITLE = 'لماذا انفجرت بيروت'
  const AR_BODY = 'هذه هي القصة الكاملة لما حدث في ذلك اليوم.'

  it('sets w:bidi AND an explicit right alignment on the same paragraph', async () => {
    const xml = await documentXml(makeDoc(AR_TITLE, [{ id: 's1', title: 'المقدمة', body: AR_BODY }]))
    expect(xml).toContain('<w:bidi/>')
    // The pairing IS the fix for the open upstream bug: `bidirectional` alone switches
    // direction and leaves the text left-aligned. If this line ever starts failing,
    // check #3419 before deleting it — a fixed upstream would be a reason to simplify
    // on purpose, not a reason to drop the assertion.
    expect(xml).toContain('<w:jc w:val="right"/>')
    // Every RTL paragraph must carry both; a document with one bidi paragraph and no
    // right alignment is exactly the broken shape the bug describes.
    expect((xml.match(/<w:bidi\/>/g) ?? []).length).toBe(
      (xml.match(/<w:jc w:val="right"\/>/g) ?? []).length,
    )
  })

  it('marks the runs themselves right-to-left, the way Word writes Arabic words', async () => {
    const xml = await documentXml(makeDoc(AR_TITLE, [{ id: 's1', title: '', body: AR_BODY }]))
    expect(xml).toContain('<w:rtl/>')
  })

  it('names the Arabic a passage is in as Word knows it, and none where nobody said (ADR 0257 VD-18)', async () => {
    const body = `${AR_BODY}\n\n${AR_BODY}`
    const told = makeDoc(AR_TITLE, [{ id: 's1', title: '', body, paragraphDirections: [{ start: 0, end: AR_BODY.length, lang: 'arz' }] }])
    const [egyptian, unsaid] = (await documentXml(told)).split('<w:p>').filter((part) => part.includes(AR_BODY.slice(0, 5)))
    expect(egyptian).toContain('<w:lang w:bidi="ar-EG"/>')
    expect(unsaid).not.toContain('w:lang')
    const whole = await documentXml(inItsVariety(told, 'afb'))
    expect([...whole.matchAll(/w:lang w:bidi="([^"]+)"/g)].map(([, tag]) => tag)).toEqual(['ar-EG', 'ar-KW'])
    // Do not check, the standard by name and a script nobody said it of write the file they always wrote.
    const plain = makeDoc(AR_TITLE, [{ id: 's1', title: '', body }])
    const quiet = makeDoc(AR_TITLE, [{ id: 's1', title: '', body, paragraphDirections: [{ start: 0, end: AR_BODY.length, unchecked: true, lang: 'ar' }] }])
    for (const same of [quiet, inItsVariety(plain, 'ar'), inItsVariety(plain, undefined)]) {
      expect(await documentXml(same)).toBe(await documentXml(plain))
    }
  })

  it('leaves an English script alone — no bidi, no forced alignment', async () => {
    const xml = await documentXml(makeDoc('Beirut', [{ id: 's1', title: 'Hook', body: 'Words.' }]))
    expect(xml).not.toContain('<w:bidi/>')
    expect(xml).not.toContain('<w:jc w:val="right"/>')
    expect(xml).not.toContain('<w:rtl/>')
  })

  it('an English paragraph inside an Arabic script stays left-to-right in the file too', async () => {
    const xml = await documentXml(
      makeDoc(AR_TITLE, [
        { id: 's1', title: 'المقدمة', body: `${AR_BODY}\n\nA quote in English, kept as written.` },
      ]),
    )
    // Three RTL blocks (title, section title, Arabic paragraph) and one LTR one.
    expect((xml.match(/<w:bidi\/>/g) ?? []).length).toBe(3)
    expect(xml).toContain('A quote in English, kept as written.')
  })
})

describe('the note the writer left for the next person, in the Word file (ADR 0209)', () => {
  const NOTED: Section[] = [
    { id: 's1', title: 'Hook', body: 'Open strong.', handoffNote: 'Runs above the fold.' },
  ]
  const NOTES = { sectionNote: { label: 'Notes' } }

  it('writes the same file it always wrote when the recipe declares no note', async () => {
    // BYTE FOR BYTE, on the part Word actually reads: a video project carries no note
    // declaration, so a document that happens to hold notes exports exactly what a
    // document without them does. This is the whole promise of passing the note IN
    // rather than reading it off the document (ADR 0209).
    const without = await documentXml(makeDoc('Beirut', [{ id: 's1', title: 'Hook', body: 'Open strong.' }]))
    expect(await documentXml(makeDoc('Beirut', NOTED))).toBe(without)
  })

  it('writes it as its own paragraph, its label bold, when the recipe declares one', async () => {
    const xml = await documentXml(makeDoc('Beirut', NOTED), NOTES)
    expect(xml).toContain('Runs above the fold.')
    expect(xml).toContain('Notes: ')
    // `w:b` is the bold the label's own mark asks for — the same run property Word
    // writes, and the same distinction the hand-off page draws with `<strong>`.
    expect(xml).toContain('<w:b/>')
  })

  it('sets an Arabic note right-to-left even inside an English script', async () => {
    const AR_NOTE = 'يظهر هذا فوق الطية.'
    const xml = await documentXml(
      makeDoc('Beirut', [{ id: 's1', title: 'Hook', body: 'Open strong.', handoffNote: AR_NOTE }]),
      NOTES,
    )
    // One right-to-left paragraph — the note — and nothing else in this English
    // document moved. The `w:bidi`/`w:jc` pairing is docx#3419's fix, as above.
    expect((xml.match(/<w:bidi\/>/g) ?? []).length).toBe(1)
    expect((xml.match(/<w:jc w:val="right"\/>/g) ?? []).length).toBe(1)
    expect(xml).toContain(AR_NOTE)
  })
})

describe('a table as a Word file, its page on its side (ADR 0257 VD-14)', () => {
  const rows = [['#', 'Original', 'Arabic'], ['1', 'Open strong.', 'ابدأ بقوة.'], ['2', 'Then keep going.', '']]
  const xmlIn = async (dir: 'ltr' | 'rtl') =>
    new TextDecoder().decode(unzipEntry(await tableDocxBytes({ title: 'Beirut', name: 'Dubbing script', above: ['Every time is an estimate.'], rows, widths: [600], dir }), 'word/document.xml'))
  const textOf = (xml: string) => [...xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map(([, text]) => text)

  it('has its rows under heads that come again on every page', async () => {
    const xml = await xmlIn('ltr')
    expect(xml.match(/<w:tr>/g)).toHaveLength(3)
    expect(xml.match(/<w:tblHeader\/>/g)).toHaveLength(1)
    expect(xml).toMatch(/<w:pgSz [^>]*w:w="16838"[^>]*w:h="11906"[^>]*w:orient="landscape"/)
    const text = textOf(xml)
    expect(text.slice(0, text.indexOf('#')).filter(Boolean)).toEqual(['Beirut', 'Dubbing script', 'Every time is an estimate.'])
    expect(text.slice(text.indexOf('#'))).toEqual(rows.flat())
    expect(xml).not.toContain('<w:bidiVisual')
  })

  it('has its columns from the right in Arabic, and each line from its own side in both', async () => {
    const [english, arabic] = [await xmlIn('ltr'), await xmlIn('rtl')]
    expect(arabic).toContain('<w:bidiVisual/>')
    const paragraph = (xml: string, words: string) => xml.split('<w:p>').find((one) => one.includes(`>${words}<`))!
    for (const xml of [english, arabic]) {
      expect(paragraph(xml, 'ابدأ بقوة.')).toContain('<w:bidi/>')
      expect(paragraph(xml, 'ابدأ بقوة.')).toContain('<w:rtl/>')
      expect(paragraph(xml, 'Open strong.')).not.toContain('<w:bidi/>')
    }
  })
})
