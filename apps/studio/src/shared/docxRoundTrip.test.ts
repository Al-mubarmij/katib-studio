import { describe, expect, it } from 'vitest'
import {
  marksOf,
  prepareBackCatalogueWordFile,
  type Section,
  type StudioDocument,
  type TextMark,
} from '@katib/core'
import { scriptDocxBytes } from './exportDocx'
import { readWordFile } from './importDocx'

/**
 * THE ROUND TRIP, PROVEN ON REAL BYTES (ADR 0174).
 *
 * ADR 0143 shipped the Word EXPORT and named its own missing half. This test is what
 * makes the pair a round trip rather than two features that happen to share a file
 * extension: it packs a real `.docx` with the shipped encoder, reads it back with the
 * shipped reader, and asserts the document that comes out is the document that went in
 * — title, section titles, body paragraphs, and every one of the six marks, in Arabic
 * as well as English.
 *
 * Nothing is stubbed. The bytes here are a genuine OOXML package: a ZIP whose entries
 * the reader inflates with `DecompressionStream` and whose `word/document.xml` it
 * parses with `DOMParser`, exactly as a browser does.
 *
 * WHAT THE CONTRACT COVERS, said plainly, because a round trip that quietly means
 * "most of it" is worth nothing: the MANUSCRIPT. That is what the export writes
 * (`manuscriptBlocks`) and therefore all an import could return. Materials, comments,
 * promises, breath marks and held beats never enter the `.docx` in the first place, so
 * they cannot come back out of one — a `.ktb` project file is the thing that carries a
 * whole document, and always was (ADR 0012).
 */

const NOW = '2026-09-04T00:00:00.000Z'

function ids() {
  let index = 0
  return () => `id-${index++}`
}

function docOf(title: string, sections: Section[]): StudioDocument {
  return { id: 'doc-1', title, formatId: 'format.long-video', status: 'draft', createdAt: NOW, updatedAt: NOW, sections }
}

/** Out through the encoder, back in through the reader — the whole trip, once. */
async function roundTrip(doc: StudioDocument) {
  const reading = await readWordFile(await scriptDocxBytes(doc))
  const prepared = prepareBackCatalogueWordFile({ filename: 'trip.docx', blocks: reading.blocks }, {
    formatId: doc.formatId,
    projectId: 'project-a',
    importedAt: NOW,
    newId: ids(),
  })
  if (prepared.kind !== 'prepared') throw new Error(`the trip rejected the file: ${prepared.reason}`)
  return { document: prepared.document, left: reading.left }
}

/** The two facts that survive a trip, beside every mark. Ids and dates are new. */
function shape(doc: StudioDocument) {
  return {
    title: doc.title,
    sections: doc.sections.map((section) => ({ title: section.title, body: section.body, marks: marksOf(section) })),
  }
}

const mark = (kind: TextMark['kind'], start: number, end: number, value?: string): TextMark =>
  value === undefined ? { kind, start, end } : { kind, start, end, value }

describe('the Word round trip', () => {
  it('returns an English manuscript unchanged', async () => {
    const doc = docOf('The Long Way Round', [
      { id: 's1', title: 'Opening', body: 'A first paragraph.\n\nA second one, after a blank line.' },
      { id: 's2', title: 'The middle', body: 'One line only.' },
    ])
    const { document } = await roundTrip(doc)
    expect(shape(document)).toEqual(shape(doc))
  })

  it('returns every one of the six marks, on the same words', async () => {
    // `bold italic under struck highlit coloured` — one mark each, in body order, so a
    // mark that came back on the wrong span fails loudly rather than nearly passing.
    const body = 'bold italic under struck highlit coloured'
    const doc = docOf('Marked up', [{
      id: 's1',
      title: 'Every mark',
      body,
      marks: [
        mark('bold', 0, 4),
        mark('italic', 5, 11),
        mark('underline', 12, 17),
        mark('strikethrough', 18, 24),
        mark('highlight', 25, 32, 'teal'),
        mark('color', 33, 41, 'purple'),
      ],
    }])
    const { document } = await roundTrip(doc)
    expect(shape(document)).toEqual(shape(doc))
  })

  it('returns an Arabic manuscript with its diacritics intact', async () => {
    // Direction is NOT stored and NOT asserted here, because this studio reads it from
    // the words themselves (ADR 0143 §4). What must survive is every codepoint: the
    // harakat are separate characters, and a reader that normalised them away would
    // hand the writer a different word.
    const doc = docOf('الكاتب', [{
      id: 's1',
      title: 'الافتتاحية',
      body: 'إِنْسَانٌ يَكْتُبُ فِي الصَّبَاحِ.\n\nفقرة ثانية بلا تشكيل.',
      marks: [mark('bold', 0, 8)],
    }])
    const { document } = await roundTrip(doc)
    expect(shape(document)).toEqual(shape(doc))
    expect(document.sections[0]?.body).toContain('ِ') // kasra, still there
  })

  it('returns a mixed-direction line with the Latin words in place', async () => {
    const doc = docOf('Mixed', [{
      id: 's1',
      title: 'سطر مختلط',
      body: 'كتبنا هذا في Katib Studio يوم 2026-09-04.',
      marks: [mark('italic', 13, 26)],
    }])
    const { document } = await roundTrip(doc)
    expect(shape(document)).toEqual(shape(doc))
  })

  it('carries a single line break inside a paragraph, which Word itself would not', async () => {
    // Pinned because it is an ASYMMETRY, not a success: the encoder writes a lone
    // newline into `w:t` rather than as `w:br`, so it survives THIS trip and Word
    // renders it as a space. An export defect, recorded in the open questions rather
    // than fixed inside an import unit — and pinned here so a later fix is a decision.
    const doc = docOf('Soft', [{ id: 's1', title: 'One', body: 'first line\nsecond line' }])
    const { document } = await roundTrip(doc)
    expect(document.sections[0]?.body).toBe('first line\nsecond line')
  })

  it('leaves nothing behind on a file this studio wrote itself', async () => {
    // The strongest statement the pair can make: our own export uses no OOXML feature
    // the reader has no home for, so the note the panel would show is empty.
    const { left } = await roundTrip(docOf('Clean', [{ id: 's1', title: 'One', body: 'Words.' }]))
    expect(left).toEqual([])
  })
})
