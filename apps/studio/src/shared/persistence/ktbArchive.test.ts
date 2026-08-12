import { describe, expect, it } from 'vitest'
import {
  parseKtb,
  type DocumentRepository,
  type DocumentSummary,
  type DocumentVersion,
  type StudioDocument,
} from '@katib/core'
import {
  exportLibraryToKtb,
  importKtbIntoLibrary,
  remapImportedDocument,
  suggestedKtbFileName,
} from './ktbArchive'

/** A tiny in-memory repository so the archive logic is tested without any browser storage. */
function memoryRepo(seed: StudioDocument[] = []): DocumentRepository {
  const store = new Map<string, StudioDocument>(seed.map((d) => [d.id, d]))
  const summarise = (d: StudioDocument): DocumentSummary => ({
    id: d.id,
    title: d.title,
    formatId: d.formatId,
    status: d.status,
    updatedAt: d.updatedAt,
    wordCount: 0,
  })
  return {
    list: () =>
      Promise.resolve(
        [...store.values()]
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
          .map(summarise),
      ),
    get: (id) => Promise.resolve(store.get(id)),
    save: (doc) => {
      store.set(doc.id, doc)
      return Promise.resolve()
    },
    delete: (id) => {
      store.delete(id)
      return Promise.resolve()
    },
  }
}

function makeDoc(overrides: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'doc-1',
    title: 'A Sample',
    formatId: 'short-story',
    status: 'draft',
    sections: [
      { id: 's1', title: 'Opening', body: 'one two three' },
      { id: 's2', title: 'Turn', body: 'four five' },
    ],
    materials: [{ id: 'm1', title: 'Source', source: 'url', body: 'note' }],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

function makeVersion(docId: string, id: string, parentId?: string): DocumentVersion {
  return {
    id,
    docId,
    label: id,
    createdAt: '2026-01-01T00:00:00.000Z',
    wordCount: 0,
    parentId,
    snapshot: makeDoc({ id: docId }),
  }
}

/** A deterministic id source so remap output is predictable in tests. */
function sequentialIds(prefix = 'new'): () => string {
  let n = 0
  return () => `${prefix}-${n++}`
}

describe('exportLibraryToKtb (bundle assembly)', () => {
  it('wraps every document, in order, into one default project with its versions', async () => {
    const a = makeDoc({ id: 'a', updatedAt: '2026-03-01T00:00:00.000Z' })
    const b = makeDoc({ id: 'b', updatedAt: '2026-01-01T00:00:00.000Z' })
    const repo = memoryRepo([a, b])
    const versionsByDoc: Record<string, DocumentVersion[]> = {
      a: [makeVersion('a', 'a-v1')],
      b: [],
    }

    const bundle = await exportLibraryToKtb(repo, {
      now: '2026-06-01T00:00:00.000Z',
      appVersion: '0.0.0',
      projectId: 'proj-1',
      projectTitle: 'My Library',
      listVersions: (id) => versionsByDoc[id] ?? [],
    })

    expect(bundle.ktbFormatVersion).toBe(1)
    expect(bundle.app).toBe('katib-studio')
    expect(bundle.appVersion).toBe('0.0.0')
    expect(bundle.materials).toEqual([])
    // list() is newest-updated first: a (Mar) before b (Jan).
    expect(bundle.documents.map((d) => d.id)).toEqual(['a', 'b'])
    expect(bundle.project.id).toBe('proj-1')
    expect(bundle.project.title).toBe('My Library')
    expect(bundle.project.documentIds).toEqual(['a', 'b'])
    // Only documents that actually have history get a versions entry.
    expect(bundle.versions).toEqual({ a: [makeVersion('a', 'a-v1')] })
  })

  it('produces a bundle that parses back cleanly (roundtrip through the pure format)', async () => {
    const repo = memoryRepo([makeDoc({ id: 'a' })])
    const bundle = await exportLibraryToKtb(repo, {
      now: '2026-06-01T00:00:00.000Z',
      appVersion: '0.0.0',
      listVersions: () => [],
    })
    // Serialize is deterministic; assembly must round-trip through parseKtb without loss.
    const reparsed = parseKtb(JSON.stringify(bundle))
    expect(reparsed.documents.map((d) => d.id)).toEqual(['a'])
  })
})

describe('remapImportedDocument (fresh-id remap — the non-destructive core)', () => {
  it('mints a brand-new document id and brand-new section ids, reusing none', () => {
    const doc = makeDoc({ id: 'a' })
    const { document } = remapImportedDocument(doc, [], sequentialIds())

    expect(document.id).not.toBe('a')
    expect(document.sections.map((s) => s.id)).not.toContain('s1')
    expect(document.sections.map((s) => s.id)).not.toContain('s2')
    // Content is preserved, only ids change.
    expect(document.sections.map((s) => s.body)).toEqual(['one two three', 'four five'])
    expect(document.title).toBe('A Sample')
  })

  it('re-homes versions under the new id, keeps the graph, and rewrites parent edges', () => {
    const doc = makeDoc({ id: 'a' })
    const versions = [
      makeVersion('a', 'v2', 'v1'), // child of v1
      makeVersion('a', 'v1'), // root
    ]
    const { document, versions: out } = remapImportedDocument(doc, versions, sequentialIds())

    // Every version now points at the new document id.
    expect(out.every((v) => v.docId === document.id)).toBe(true)
    // Version ids are fresh (none of the originals survive).
    expect(out.map((v) => v.id)).not.toContain('v1')
    expect(out.map((v) => v.id)).not.toContain('v2')
    // The parent edge is preserved: v2's remapped parentId is v1's remapped id.
    const child = out[0]
    const root = out[1]
    expect(child?.parentId).toBe(root?.id)
    expect(root?.parentId).toBeUndefined()
    // A section that persisted through history shares ONE consistent new id.
    expect(child?.snapshot.id).toBe(document.id)
  })
})

describe('importKtbIntoLibrary (additive, never destructive)', () => {
  it('adds imported documents without overwriting an existing one of the same original id', async () => {
    const existing = makeDoc({ id: 'a', title: 'Existing — keep me' })
    const repo = memoryRepo([existing])
    const bundle = {
      ktbFormatVersion: 1 as const,
      app: 'katib-studio' as const,
      appVersion: '0.0.0',
      project: {
        id: 'p',
        title: 'X',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        documentIds: ['a'],
        sharedMaterials: [],
      },
      // Same ORIGINAL id 'a' as the existing doc — must NOT clobber it.
      documents: [makeDoc({ id: 'a', title: 'Imported copy' })],
      materials: [],
      versions: {},
    }

    const appended: DocumentVersion[] = []
    const { imported } = await importKtbIntoLibrary(JSON.stringify(bundle), repo, {
      newId: sequentialIds(),
      appendVersion: (v) => appended.push(v),
    })

    expect(imported).toBe(1)
    const all = await repo.list()
    // Two documents now: the original untouched + the fresh import.
    expect(all).toHaveLength(2)
    expect(await repo.get('a')).toEqual(existing) // original byte-for-byte intact
    const importedDoc = all.find((s) => s.id !== 'a')
    expect(importedDoc?.title).toBe('Imported copy')
  })

  it('replays version history so it lands newest-first under the new id', async () => {
    const repo = memoryRepo()
    const bundle = {
      ktbFormatVersion: 1 as const,
      app: 'katib-studio' as const,
      appVersion: '0.0.0',
      project: {
        id: 'p',
        title: 'X',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        documentIds: ['a'],
        sharedMaterials: [],
      },
      documents: [makeDoc({ id: 'a' })],
      materials: [],
      // Stored newest-first: v3 (newest) → v1 (oldest).
      versions: { a: [makeVersion('a', 'v3'), makeVersion('a', 'v2'), makeVersion('a', 'v1')] },
    }

    // Emulate the real store: prepend, newest-first.
    const store: DocumentVersion[] = []
    await importKtbIntoLibrary(JSON.stringify(bundle), repo, {
      newId: sequentialIds(),
      appendVersion: (v) => store.unshift(v),
    })

    // Original labels, still newest-first after replay.
    expect(store.map((v) => v.label)).toEqual(['v3', 'v2', 'v1'])
    expect(store.every((v) => v.docId !== 'a')).toBe(true)
  })

  it('propagates KtbFormatError for a bad file (caller shows the message)', async () => {
    const repo = memoryRepo()
    await expect(importKtbIntoLibrary('not json at all', repo)).rejects.toThrow(
      /not valid JSON/i,
    )
  })
})

describe('suggestedKtbFileName', () => {
  it('builds a safe .ktb filename from the project title', () => {
    expect(suggestedKtbFileName('My Library')).toBe('My Library.ktb')
    expect(suggestedKtbFileName('  ')).toBe('katib-library.ktb')
    expect(suggestedKtbFileName('a/b:c*?')).toBe('abc.ktb')
  })
})
