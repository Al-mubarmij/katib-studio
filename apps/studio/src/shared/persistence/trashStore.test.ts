import { beforeEach, describe, expect, it, vi } from 'vitest'
import { documentWordCount, emptyTakes, type DocumentRepository, type DocumentSummary, type StudioDocument } from '@katib/core'
import { listTrash, moveToTrash, recoverTrash, restoreFromTrash, eraseTrashPermanently, trashSummaries } from './trashStore'
import { createLocalStorageRepository } from './localStorageRepo'
import { createMemoryStorage } from './studioStorage'
import { replaceVersionsVerified, listVersions } from './versionsStore'
import { replaceCutsVerified, listCuts } from './cutsStore'
import { writeTakesVerified, readTakes } from './takesStore'
import { readSavedLines, writeSavedLines } from './savedLinesStore'

function repository(seed: StudioDocument[] = []): DocumentRepository {
  const records = new Map(seed.map((document) => [document.id, document]))
  const summary = (document: StudioDocument): DocumentSummary => ({
    id: document.id, title: document.title, formatId: document.formatId,
    status: document.status, updatedAt: document.updatedAt, wordCount: 0,
    projectId: document.projectId,
  })
  return {
    list: () => Promise.resolve([...records.values()].map(summary)),
    get: (id) => Promise.resolve(records.get(id)),
    save: (document) => { records.set(document.id, document); return Promise.resolve() },
    delete: (id) => { records.delete(id); return Promise.resolve() },
  }
}

const document: StudioDocument = {
  id: 'doc', title: 'مسودة Mixed', formatId: 'format.long-video', status: 'draft',
  sections: [{ id: 'section', title: 'بداية', body: 'English وعربي' }],
  materials: [{ id: 'material', title: 'Source', sources: [], body: 'English source' }],
  passageLinks: [{
    id: 'passage', createdAt: '2026-08-13T00:00:00.000Z',
    material: { id: 'pm', materialId: 'material', start: 0, end: 7, quote: 'English', prefix: '', suffix: ' source', state: 'attached' },
    manuscript: { id: 'ps', sectionId: 'section', start: 0, end: 7, quote: 'English', prefix: '', suffix: ' وعربي', state: 'attached' },
  }],
  comments: [{ id: 'comment', body: 'راجع', state: 'open', createdAt: '2026-08-13T00:00:00.000Z', updatedAt: '2026-08-13T00:00:00.000Z', anchor: { id: 'range', sectionId: 'section', start: 0, end: 7, quote: 'English', prefix: '', suffix: ' وعربي', state: 'attached' } }],
  projectId: 'project', createdAt: '2026-08-13T00:00:00.000Z', updatedAt: '2026-08-13T00:00:00.000Z',
}

beforeEach(() => localStorage.clear())

describe('one word count', () => {
  // Trash used to count section titles too, and the Library only bodies, so one document
  // read as two different lengths. The fixture's section title is the word that differed.
  it('gives Trash and the Library the same count for the same document, through either storage', async () => {
    const words = documentWordCount(document)
    expect(words).toBe(2)

    const library = createLocalStorageRepository()
    await library.save(document)
    expect((await library.list())[0]?.wordCount).toBe(words)
    await moveToTrash(document, library, '2026-08-13T01:00:00.000Z')
    expect(trashSummaries()[0]?.wordCount).toBe(words)

    const memory = createMemoryStorage()
    await memory.documents.save(document)
    expect((await memory.documents.list())[0]?.wordCount).toBe(words)
    await memory.trash.moveToTrash(document, memory.documents, '2026-08-13T01:00:00.000Z')
    expect(memory.trash.trashSummaries()[0]?.wordCount).toBe(words)
  })
})

describe('durable Trash', () => {
  it('moves the complete document-owned record, survives reload, and restores it', async () => {
    const repo = repository([document])
    const version = { id: 'version', docId: document.id, label: 'Saved', createdAt: document.updatedAt, wordCount: 2, note: '', snapshot: document }
    const cut = { id: 'cut', docId: document.id, section: { id: 'cut-section', title: 'Cut', body: 'kept' }, title: 'Cut', preview: 'kept', cutAt: document.updatedAt }
    const takes = { anchors: [{ id: 'anchor', sectionId: 'section', text: 'English وعربي', currentId: null }], takes: [{ id: 'take', anchorId: 'anchor', text: 'بديل', preview: 'بديل', name: '', note: '', createdAt: document.updatedAt, state: 'kept' as const }] }
    replaceVersionsVerified(document.id, [version])
    replaceCutsVerified(document.id, [cut])
    writeTakesVerified(document.id, takes)

    await moveToTrash(document, repo, '2026-08-13T01:00:00.000Z')
    expect(await repo.get(document.id)).toBeUndefined()
    expect(listTrash()[0]?.document).toEqual(document)
    expect(listVersions(document.id)).toEqual([])
    expect(listCuts(document.id)).toEqual([])
    expect(readTakes(document.id)).toEqual(emptyTakes())

    await recoverTrash(repo)
    expect(listTrash()).toHaveLength(1)
    await restoreFromTrash(document.id, repo)
    expect(await repo.get(document.id)).toEqual(document)
    expect(listVersions(document.id)).toEqual([version])
    expect(listCuts(document.id)).toEqual([cut])
    expect(readTakes(document.id)).toEqual(takes)
    expect(listTrash()).toEqual([])
  })

  it('permanent erase exists in Trash and leaves independent Saved Lines explicit', async () => {
    const repo = repository([document])
    writeSavedLines([{ id: 'line', text: 'copy', docId: document.id, docTitle: document.title, sectionId: 'section', sectionTitle: 'بداية', savedAt: document.updatedAt }])
    await moveToTrash(document, repo, document.updatedAt)
    eraseTrashPermanently(document.id)
    expect(listTrash()).toEqual([])
    expect(readSavedLines()).toHaveLength(1)
  })

  it('keeps the Trash record when permanent erase cannot be written', async () => {
    const repo = repository([document])
    await moveToTrash(document, repo, document.updatedAt)
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    expect(() => eraseTrashPermanently(document.id)).toThrow('blocked')
    write.mockRestore()
    expect(listTrash()).toHaveLength(1)
  })
})
