import { describe, expect, it } from 'vitest'
import { prepareBackCatalogueBatch, prepareBackCatalogueFile } from './backCatalogueImport'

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
