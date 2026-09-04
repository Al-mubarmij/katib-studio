import { describe, it, expect, beforeEach } from 'vitest'
import { type StudioDocument } from '@katib/core'
import { writeBackup, readBackup, clearBackup } from './crashBackup'

function makeDoc(overrides: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'A Sample',
    formatId: 'short-story',
    status: 'draft',
    sections: [{ id: 's1', title: 'Opening', body: 'one two three' }],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.clear()
})

describe('crashBackup', () => {
  it('roundtrips a backup through write then read', () => {
    const doc = makeDoc({
      materials: [{ id: 'm', title: 'Source', sources: [], body: 'one source' }],
      comments: [{ id: 'comment', body: 'Keep', state: 'open', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', anchor: { id: 'range', sectionId: 's1', start: 0, end: 3, quote: 'one', prefix: '', suffix: ' two three', state: 'attached' } }],
      passageLinks: [{
        id: 'passage', createdAt: '2026-01-01T00:00:00.000Z',
        material: { id: 'pm', materialId: 'm', start: 0, end: 3, quote: 'one', prefix: '', suffix: ' source', state: 'attached' },
        manuscript: { id: 'ps', sectionId: 's1', start: 0, end: 3, quote: 'one', prefix: '', suffix: ' two three', state: 'attached' },
      }],
    })
    const backedUpAt = '2026-02-01T12:00:00.000Z'
    writeBackup(doc, backedUpAt)
    expect(readBackup(doc.id)).toEqual({ doc, backedUpAt })
  })

  // ADR 0170: a backup written before the sources list must hand the editor a document
  // of the CURRENT shape, or recovering from a crash would put the old one back.
  it('reads a pre-0166 backup forward, folding the old source line into the list', () => {
    const legacy = {
      doc: {
        ...makeDoc(),
        materials: [{ id: 'm', title: 'Source', source: 'IAEA, 1992', body: 'one source' }],
      },
      backedUpAt: '2026-02-01T12:00:00.000Z',
    }
    localStorage.setItem('katib.backup.doc-1', JSON.stringify(legacy))
    const material = readBackup('doc-1')!.doc.materials![0]!
    expect(material.sources.map((source) => source.text)).toEqual(['IAEA, 1992'])
    expect('source' in material).toBe(false)
  })

  it('returns null when no backup exists for the id', () => {
    expect(readBackup('never-written')).toBeNull()
  })

  it('keeps backups separate per document id', () => {
    writeBackup(makeDoc({ id: 'a', title: 'Alpha' }), '2026-02-01T00:00:00.000Z')
    writeBackup(makeDoc({ id: 'b', title: 'Beta' }), '2026-02-02T00:00:00.000Z')
    expect(readBackup('a')?.doc.title).toBe('Alpha')
    expect(readBackup('b')?.doc.title).toBe('Beta')
  })

  it('clears a backup so a later read returns null', () => {
    const doc = makeDoc()
    writeBackup(doc, '2026-02-01T00:00:00.000Z')
    clearBackup(doc.id)
    expect(readBackup(doc.id)).toBeNull()
  })
})
