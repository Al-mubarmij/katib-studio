import { describe, expect, it } from 'vitest'
import { prepareBackCatalogueBatch, prepareBackCatalogueFile } from './backCatalogueImport'
import {
  prepareBackCatalogueWordFile,
  sectionsFromBlocks,
  type ImportedBlock,
} from './backCatalogueWordImport'
import { marksOf } from './textMarks'

function ids() {
  let index = 0
  return () => `id-${index++}`
}

const choices = (newId = ids()) => ({
  formatId: 'format.newsletter',
  projectId: 'project-a',
  importedAt: '2026-08-13T00:00:00.000Z',
  newId,
})

describe('back-catalogue preparation', () => {
  it('keeps TXT text exactly and derives only a filename title', () => {
    const result = prepareBackCatalogueFile({ filename: 'old_draft.txt', text: 'إِنْسَان\n# literal' }, choices())
    expect(result.kind).toBe('prepared')
    if (result.kind !== 'prepared') return
    expect(result.document.title).toBe('old_draft')
    expect(result.document.sections).toMatchObject([{ title: 'old_draft', body: 'إِنْسَان\n# literal' }])
    expect(result.document.projectId).toBe('project-a')
    expect(result.document.importRecord).toEqual({
      kind: 'back-catalogue', sourceTrail: 'unknown', originalFilename: 'old_draft.txt', sourceFormat: 'txt', importedAt: '2026-08-13T00:00:00.000Z',
    })
  })

  it('uses the first H1 and H2 sections while leaving unsupported Markdown literal', () => {
    const result = prepareBackCatalogueFile({ filename: 'ignored.md', text: '# Title\nIntro *literal*\n## One\nFirst\n### Not split\n## Two\nSecond' }, choices())
    expect(result.kind).toBe('prepared')
    if (result.kind !== 'prepared') return
    expect(result.document.title).toBe('Title')
    expect(result.document.sections.map((section) => [section.title, section.body])).toEqual([
      ['Title', 'Intro *literal*'], ['One', 'First\n### Not split'], ['Two', 'Second'],
    ])
  })

  it('makes one Markdown section when there is no H1 or H2', () => {
    const result = prepareBackCatalogueFile({ filename: 'plain.markdown', text: 'Arabic: إنسان\n- literal list' }, choices())
    expect(result.kind).toBe('prepared')
    if (result.kind !== 'prepared') return
    expect(result.document.title).toBe('plain')
    expect(result.document.sections).toMatchObject([{ title: 'plain', body: 'Arabic: إنسان\n- literal list' }])
  })

  it.each([
    // A `.docx` IS importable now, but not through the text branch: it arrives as
    // blocks from the Word reader, so this route still refuses it (ADR 0174).
    ['unsupported-file', { filename: 'archive.docx', text: 'x' }],
    ['empty-file', { filename: 'empty.txt', text: ' \n\t ' }],
  ] as const)('rejects %s factually', (reason, file) => {
    expect(prepareBackCatalogueFile(file, choices())).toMatchObject({ kind: 'rejected', reason })
  })

  it('prepares every file in order and isolates a bad one', () => {
    const prepared = prepareBackCatalogueBatch([
      { filename: 'one.txt', text: 'one' }, { filename: 'bad.pdf', text: 'no' }, { filename: 'two.md', text: 'two' },
    ], choices())
    expect(prepared.map((item) => [item.filename, item.kind])).toEqual([
      ['one.txt', 'prepared'], ['bad.pdf', 'rejected'], ['two.md', 'prepared'],
    ])
  })
})

/* ---- The Word branch (ADR 0174) ------------------------------------------- */

const run = (text: string, ...marks: string[]): { text: string; marks: { kind: string; start: number; end: number }[] } => ({
  text,
  marks: marks.map((kind) => ({ kind, start: 0, end: text.length })),
})
const block = (kind: ImportedBlock['kind'], ...runs: ReturnType<typeof run>[]): ImportedBlock =>
  ({ kind, runs: runs as unknown as ImportedBlock['runs'] })

describe('a Word file becomes this studio’s own sections', () => {
  it('reads the Title as the document’s title and each Heading as a section', () => {
    const content = sectionsFromBlocks([
      block('title', run('The Piece')),
      block('section-title', run('Opening')),
      block('paragraph', run('First line.')),
      block('paragraph', run('Second line.')),
      block('section-title', run('Middle')),
      block('paragraph', run('Third line.')),
    ], 'from-the-filename', ids())
    expect(content.title).toBe('The Piece')
    expect(content.sections.map((section) => [section.title, section.body])).toEqual([
      ['Opening', 'First line.\n\nSecond line.'],
      ['Middle', 'Third line.'],
    ])
  })

  it('opens a section for paragraphs that arrive before the first heading', () => {
    // The same "prelude" rule the Markdown branch above already uses, so a Word file
    // and a Markdown file with no headings land identically.
    const content = sectionsFromBlocks([
      block('title', run('Named')),
      block('paragraph', run('Straight in.')),
      block('section-title', run('Later')),
      block('paragraph', run('After.')),
    ], 'fallback', ids())
    expect(content.sections.map((section) => [section.title, section.body])).toEqual([
      ['Named', 'Straight in.'], ['Later', 'After.'],
    ])
  })

  it('falls back to the filename when the file names no title', () => {
    const content = sectionsFromBlocks([block('paragraph', run('Words.'))], 'client brief', ids())
    expect(content.title).toBe('client brief')
    expect(content.sections).toMatchObject([{ title: 'client brief', body: 'Words.' }])
  })

  it('carries every mark across as offsets over the finished body', () => {
    const content = sectionsFromBlocks([
      block('section-title', run('One')),
      block('paragraph', run('plain '), run('bold', 'bold'), run(' tail')),
      block('paragraph', run('second ', 'italic'), run('half')),
    ], 'f', ids())
    const section = content.sections[0]!
    expect(section.body).toBe('plain bold tail\n\nsecond half')
    expect(marksOf(section)).toEqual([
      { kind: 'bold', start: 6, end: 10 },
      { kind: 'italic', start: 17, end: 24 },
    ])
  })

  it('merges the neighbouring runs Word splits a sentence into', () => {
    // Word routinely cuts one bold sentence into many runs (a spell-check boundary, a
    // language switch, an edit). Stored as one span, it reads as what it is.
    const content = sectionsFromBlocks([
      block('paragraph', run('one ', 'bold'), run('two ', 'bold'), run('three', 'bold')),
    ], 'f', ids())
    expect(marksOf(content.sections[0]!)).toEqual([{ kind: 'bold', start: 0, end: 13 }])
  })

  it('records the Word file the same way it records a text one', () => {
    const result = prepareBackCatalogueWordFile(
      { filename: 'draft.docx', blocks: [block('title', run('T')), block('paragraph', run('Body.'))] },
      choices(),
    )
    expect(result.kind).toBe('prepared')
    if (result.kind !== 'prepared') return
    expect(result.document.importRecord).toEqual({
      kind: 'back-catalogue', sourceTrail: 'unknown', originalFilename: 'draft.docx', sourceFormat: 'docx', importedAt: '2026-08-13T00:00:00.000Z',
    })
  })

  it.each([
    ['unsupported-file', { filename: 'draft.txt', blocks: [block('paragraph', run('x'))] }],
    ['empty-file', { filename: 'blank.docx', blocks: [block('paragraph', run('  '))] }],
    ['empty-file', { filename: 'nothing.docx', blocks: [] }],
  ] as const)('rejects %s factually', (reason, file) => {
    expect(prepareBackCatalogueWordFile(file, choices())).toMatchObject({ kind: 'rejected', reason })
  })
})
