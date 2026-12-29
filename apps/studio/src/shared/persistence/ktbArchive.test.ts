import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import {
  withProjectBrief,
  withProjectLanguages,
  projectLanguagesOf,
  promotedShortSectionIds,
  derivedStampOf,
  projectBriefOf,
  createDocument,
  createProject,
  groupDocumentsByProject,
  otherLanguageOf,
  pageOrder,
  KtbFormatError,
  parseKtb,
  validateKtbAggregate,
  serializeKtb,
  withDefaultProject,
  type DocumentRepository,
  type DocumentSummary,
  type DocumentVersion,
  type DocTakes,
  type Format,
  type KtbCut,
  type Project,
  type ProjectRepository,
  type SavedLine,
  type StudioDocument,
  type Translation,
} from '@katib/core'
import { derivedSourceState } from '@katib/core/derivedSource'
import { WENT } from '@katib/core/goneOut'
import { untilsOf } from '@katib/core/lastDay'
import { appendCut, listCuts, makeCut } from './cutsStore'
import { createIndexedDbRepository } from './indexeddbRepo'
import {
  exportLibraryToKtb,
  exportProjectToKtb,
  importKtbIntoLibrary,
  recoverPendingKtbImport,
  remapImportedDocument,
  suggestedKtbFileName,
} from './ktbArchive'
import { readSavedLines, writeSavedLines } from './savedLinesStore'
import { readTakes, writeTakes } from './takesStore'
import { appendVersion, listVersions } from './versionsStore'
import { createBrowserStorage, createMemoryStorage } from './studioStorage'

/** T1-8 (ADR 0235 §4): `ktbArchive.ts` no longer defaults to the real store modules —
 *  every call below now hands it the door explicitly. A fresh `createBrowserStorage()`
 *  wraps the SAME real, localStorage-backed modules this file already imports by name
 *  above, so this changes nothing about what any of these calls reads or writes. */
const testStore = createBrowserStorage()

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
    projectId: d.projectId,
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
    materials: [{ id: 'm1', title: 'Source', sources: [{ id: 's1', text: 'url' }], body: 'note' }],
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
    note: '',
    parentId,
    snapshot: makeDoc({ id: docId }),
  }
}

const ARCHIVE_FORMAT: Format = {
  id: 'archive-test-format',
  family: 'test',
  label: 'Archive test',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [{ role: 'opening', label: 'Opening' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

function exactLink() {
  return {
    id: 'passage-link',
    createdAt: '2026-01-01T00:00:00.000Z',
    material: {
      id: 'material-anchor', materialId: 'm1', start: 0, end: 4,
      quote: 'note', prefix: '', suffix: '', state: 'attached' as const,
    },
    manuscript: {
      id: 'manuscript-anchor', sectionId: 's1', start: 0, end: 3,
      quote: 'one', prefix: '', suffix: ' two three', state: 'attached' as const,
    },
  }
}

describe('exact source links in portable archives', () => {
  it('exports stable coarse+exact identities through History and a Cut, then remaps them consistently on import', async () => {
    const saved = makeDoc({
      links: [{ id: 'coarse-link', materialId: 'm1', sectionId: 's1', createdAt: '2026-01-01T00:00:00.000Z' }],
      passageLinks: [exactLink()],
    })
    const current = makeDoc({ sections: [saved.sections[1]!], links: undefined, passageLinks: undefined })
    const version = { ...makeVersion(saved.id, 'v-exact'), snapshot: structuredClone(saved) }
    const cut: KtbCut = {
      id: 'cut-exact', docId: saved.id, section: structuredClone(saved.sections[0]!),
      title: 'Opening', preview: 'one two three', cutAt: '2026-01-01T00:00:00.000Z',
      links: structuredClone(saved.links), passageLinks: structuredClone(saved.passageLinks),
    }
    const project = createProject({ title: 'Series', now: '2026-01-01T00:00:00.000Z', id: 'series' })
    project.documentIds = [saved.id]
    const bundle = await exportProjectToKtb(memoryRepo([{ ...current, projectId: 'series' }]), { store: testStore,
      now: '2026-01-01T00:00:00.000Z', appVersion: 'test', project,
      listVersions: () => [version], listCuts: () => [cut],
    })
    const roundTrip = parseKtb(serializeKtb(bundle))
    expect(roundTrip.versions[saved.id]?.[0]?.snapshot.passageLinks?.[0]).toEqual(exactLink())
    expect(roundTrip.cuts?.[saved.id]?.[0]?.passageLinks?.[0]).toEqual(exactLink())
    expect(roundTrip.cuts?.[saved.id]?.[0]?.links?.[0]?.id).toBe('coarse-link')

    const imported: StudioDocument[] = []
    const importedCuts: KtbCut[] = []
    let n = 0
    const destination = memoryRepo()
    await importKtbIntoLibrary(serializeKtb(roundTrip), destination, { store: testStore,
      newId: () => `fresh-${++n}`,
      appendVersion: () => undefined,
      listAllVersions: () => [],
      appendCut: (record) => importedCuts.push(record),
      listCuts: () => [],
    })
    for (const summary of await destination.list()) {
      const document = await destination.get(summary.id)
      if (document) imported.push(document)
    }
    expect(importedCuts[0]?.passageLinks?.[0]?.id).not.toBe('passage-link')
    expect(importedCuts[0]?.passageLinks?.[0]?.material.id).not.toBe('material-anchor')
    expect(importedCuts[0]?.passageLinks?.[0]?.manuscript.sectionId).not.toBe('s1')
    expect(importedCuts[0]?.links?.[0]?.id).not.toBe('coarse-link')
  })

  it.each([
    ['live↔History material owner', 'live-history', 'material'],
    ['live↔History manuscript owner', 'live-history', 'manuscript'],
    ['History↔Cut material owner', 'history-cut', 'material'],
    ['History↔Cut manuscript owner', 'history-cut', 'manuscript'],
  ] as const)('rejects a stable exact-link identity whose %s changes', async (_label, boundary, endpoint) => {
    const owned = makeDoc({
      sections: [
        { id: 's1', title: 'Opening', body: 'one two three' },
        { id: 's2', title: 'Other owner', body: 'one two three' },
      ],
      materials: [
        { id: 'm1', title: 'Source', sources: [{ id: 's1', text: 'url' }], body: 'note' },
        { id: 'm2', title: 'Other source', sources: [{ id: 's1', text: 'url-2' }], body: 'note' },
      ],
    })
    const conflicting = structuredClone(exactLink())
    if (endpoint === 'material') conflicting.material.materialId = 'm2'
    else conflicting.manuscript.sectionId = 's2'
    const snapshot = { ...owned, passageLinks: [boundary === 'live-history' ? conflicting : exactLink()] }
    const current = boundary === 'live-history'
      ? { ...owned, passageLinks: [exactLink()] }
      : {
          ...owned,
          sections: [{ id: 'live', title: 'Live', body: 'current manuscript' }],
          passageLinks: undefined,
        }
    const project = createProject({ title: 'Series', now: '2026-01-01T00:00:00.000Z', id: 'series' })
    project.documentIds = [current.id]
    await expect(exportProjectToKtb(memoryRepo([{ ...current, projectId: 'series' }]), { store: testStore,
      now: '2026-01-01T00:00:00.000Z', appVersion: 'test', project,
      listVersions: () => [{ ...makeVersion(current.id, 'v-conflict'), snapshot }],
      listCuts: () => boundary === 'history-cut' ? [{
        id: 'cut-conflict', docId: current.id,
        section: endpoint === 'manuscript' ? owned.sections[1]! : owned.sections[0]!,
        title: 'Removed owner', preview: 'one', cutAt: '2026-01-01T00:00:00.000Z',
        passageLinks: [conflicting],
      }] : [],
    })).rejects.toBeInstanceOf(KtbFormatError)
  })
})

/** A deterministic id source so remap output is predictable in tests. */
function sequentialIds(prefix = 'new'): () => string {
  let n = 0
  return () => `${prefix}-${n++}`
}

/** The projects half of the in-memory library. */
function memoryProjects(seed: Project[] = []): ProjectRepository {
  const store = new Map<string, Project>(seed.map((p) => [p.id, p]))
  return {
    list: () => Promise.resolve([...store.values()]),
    save: (p) => {
      store.set(p.id, p)
      return Promise.resolve()
    },
    delete: (id) => {
      store.delete(id)
      return Promise.resolve()
    },
  }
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

    const bundle = await exportLibraryToKtb(repo, { store: testStore,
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
    const bundle = await exportLibraryToKtb(repo, { store: testStore,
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
  it('keeps what the writer ignored, about the copy’s own sections, and which fact it was of', () => {
    const doc = makeDoc({ id: 'a', dismissedFindings: [
      { grain: 'instance', check: 'fact', text: 'two', fact: 'price', sectionId: 's1', before: 'one ', after: ' three' },
      { grain: 'class', check: 'filler', text: 'five' },
    ] })
    const { document } = remapImportedDocument(doc, [], sequentialIds())
    expect(document.dismissedFindings).toEqual([
      { grain: 'instance', check: 'fact', text: 'two', fact: 'price', sectionId: document.sections[0]!.id, before: 'one ', after: ' three' },
      { grain: 'class', check: 'filler', text: 'five' },
    ])
  })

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

  it('carries Material↔Section links across, re-pointed at the new section ids', () => {
    const links = [
      { id: 'k1', materialId: 'm1', sectionId: 's2', createdAt: '2026-01-01T00:00:00.000Z' },
    ]
    const doc = makeDoc({ id: 'a', links })
    // The history holds the same links, so the shared maps can be checked: one link is
    // ONE link across the document and its snapshots, pointing at one section.
    const versions = [{ ...makeVersion('a', 'v1'), snapshot: makeDoc({ id: 'a', links }) }]
    const { document, versions: out } = remapImportedDocument(doc, versions, sequentialIds())

    const link = document.links?.[0]
    // The material end is untouched (materials keep their own ids through an import);
    // the section end points at the imported copy's own second section.
    expect(link?.materialId).toBe(document.materials?.[0]?.id)
    expect(link?.materialId).not.toBe('m1')
    expect(link?.sectionId).toBe(document.sections[1]?.id)
    expect(link?.sectionId).not.toBe('s2')
    expect(link?.id).not.toBe('k1')
    // The snapshot in history got the SAME re-keyed link, not a second one.
    expect(out[0]?.snapshot.links).toEqual(document.links)
    // A document with no links stays without the key — no residue is invented.
    const { document: bare } = remapImportedDocument(makeDoc({ id: 'b' }), [], sequentialIds())
    expect('links' in bare).toBe(false)
  })

  it('remints comment and anchor identities that exist only in a History snapshot', () => {
    const doc = makeDoc({ id: 'a' })
    const snapshot = makeDoc({
      id: 'a',
      comments: [{
        id: 'history-comment', body: 'Remember this', state: 'resolved',
        createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
        anchor: { id: 'history-anchor', sectionId: 's1', start: 0, end: 3, quote: 'one', prefix: '', suffix: ' two three', state: 'attached' },
      }],
    })
    const versions = [{ ...makeVersion('a', 'v1'), snapshot }]

    const remapped = remapImportedDocument(doc, versions, sequentialIds())
    const comment = remapped.versions[0]?.snapshot.comments?.[0]

    expect(remapped.document.comments).toBeUndefined()
    expect(comment?.id).not.toBe('history-comment')
    expect(comment?.anchor.id).not.toBe('history-anchor')
    expect(comment?.anchor.sectionId).toBe(remapped.document.sections[0]?.id)
    expect(snapshot.comments?.[0]?.id).toBe('history-comment')
  })

  it('re-keys translations, reviewed sources, and translator notes onto the new section ids', () => {
    const translations: Translation[] = [
      {
        id: 'tr-ar',
        language: 'العربية الفصحى',
        code: 'ar',
        register: 'ar',
        sections: { s1: 'واحد اثنان ثلاثة', s2: 'أربعة خمسة' },
        reviewedSource: { s1: 'one two three' },
      },
      { id: 'tr-en', language: 'English', code: 'en', sections: { s2: 'four five' } },
    ]
    const translatorNotes = { s1: 'keep the numbers as digits' }
    const doc = makeDoc({ id: 'a', translations, translatorNotes })
    const versions = [
      { ...makeVersion('a', 'v1'), snapshot: makeDoc({ id: 'a', translations: structuredClone(translations) }) },
    ]
    const { document, versions: out } = remapImportedDocument(doc, versions, sequentialIds())

    const [s1, s2] = document.sections.map((s) => s.id)
    const ar = document.translations?.[0]
    const en = document.translations?.[1]
    // Every language row keeps its words, keyed to the imported copy's OWN sections.
    expect(ar?.sections).toEqual({ [s1!]: 'واحد اثنان ثلاثة', [s2!]: 'أربعة خمسة' })
    expect(ar?.reviewedSource).toEqual({ [s1!]: 'one two three' })
    expect(en?.sections).toEqual({ [s2!]: 'four five' })
    expect(document.translatorNotes).toEqual({ [s1!]: 'keep the numbers as digits' })
    // Fresh row ids — and the SAME fresh id in the live document and its History.
    expect(ar?.id).not.toBe('tr-ar')
    expect(out[0]?.snapshot.translations?.[0]?.id).toBe(ar?.id)
    expect(out[0]?.snapshot.translations?.[0]?.sections).toEqual(ar?.sections)
    // Language metadata rides through untouched.
    expect(ar?.language).toBe('العربية الفصحى')
    expect(ar?.register).toBe('ar')
    // A document with neither key stays without them — no residue is invented.
    const { document: bare } = remapImportedDocument(makeDoc({ id: 'b' }), [], sequentialIds())
    expect('translations' in bare).toBe(false)
    expect('translatorNotes' in bare).toBe(false)
  })

  it('re-keys section-link KEYS onto the new section ids (ADR 0149 phase 2)', () => {
    // The KEY is one of this document's own sections; the source pointer names another
    // document (the script) and is re-keyed in the cross-document pass, not here.
    const sectionLinks = {
      s1: { sourceSectionId: 'script-hook', sourceTitle: 'Hook', sourceText: 'one two three', linkedAt: '2026-01-01T00:00:00.000Z' },
      s2: { sourceSectionId: 'script-turn', sourceTitle: 'Turn', sourceText: 'four five', linkedAt: '2026-01-01T00:00:00.000Z' },
    }
    const doc = makeDoc({ id: 'a', sectionLinks })
    const versions = [
      { ...makeVersion('a', 'v1'), snapshot: makeDoc({ id: 'a', sectionLinks: structuredClone(sectionLinks) }) },
    ]
    const { document, versions: out } = remapImportedDocument(doc, versions, sequentialIds())
    const [s1, s2] = document.sections.map((s) => s.id)
    // Keys ride the section map — the SAME fresh key in the live document and its History.
    expect(Object.keys(document.sectionLinks ?? {})).toEqual([s1, s2])
    expect(Object.keys(out[0]?.snapshot.sectionLinks ?? {})).toEqual([s1, s2])
    // The source pointer and the fingerprint are carried through untouched here.
    expect(document.sectionLinks?.[s1!]).toEqual(sectionLinks.s1)
    expect(document.sectionLinks?.[s2!]).toEqual(sectionLinks.s2)
    // A document with no links stays without the key — no residue is invented.
    const { document: bare } = remapImportedDocument(makeDoc({ id: 'b' }), [], sequentialIds())
    expect('sectionLinks' in bare).toBe(false)
  })

  it('lands translations aligned through a full serialize → import round trip', async () => {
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
      documents: [
        makeDoc({
          id: 'a',
          translations: [
            { id: 'tr-1', language: 'English', code: 'en', sections: { s1: 'section one', s2: 'section two' } },
          ],
          translatorNotes: { s2: 'names stay transliterated' },
        }),
      ],
      materials: [],
      versions: {},
    }

    await importKtbIntoLibrary(serializeKtb(bundle), repo, { store: testStore, newId: sequentialIds() })

    const summaries = await repo.list()
    const imported = await repo.get(summaries[0]!.id)
    const sectionIds = new Set(imported?.sections.map((s) => s.id))
    const translation = imported?.translations?.[0]
    expect(translation?.sections && Object.keys(translation.sections).every((k) => sectionIds.has(k))).toBe(true)
    expect(translation?.sections[imported!.sections[0]!.id]).toBe('section one')
    expect(imported?.translatorNotes?.[imported.sections[1]!.id]).toBe('names stay transliterated')
  })
})

describe('importKtbIntoLibrary (additive, never destructive)', () => {
  it('remints Held Beat identities consistently in live History and Cut records', async () => {
    const document = makeDoc({
      id: 'source-doc',
      heldBeats: [{
        id: 'live-beat', sectionId: 's1', durationSeconds: 4,
        intention: 'دعها تتنفس', createdAt: '2026-08-13T00:00:00.000Z',
      }],
      comments: [{
        id: 'live-comment', body: 'راجع', state: 'open',
        createdAt: '2026-08-13T00:00:00.000Z', updatedAt: '2026-08-13T00:00:00.000Z',
        anchor: { id: 'live-anchor', sectionId: 's1', start: 0, end: 3, quote: 'one', prefix: '', suffix: ' two three', state: 'attached' },
      }],
    })
    const version: DocumentVersion = {
      id: 'version-1', docId: document.id, label: 'Saved',
      createdAt: '2026-08-13T00:00:00.000Z', wordCount: 0, note: '',
      snapshot: structuredClone(document),
    }
    const cut: KtbCut = {
      id: 'cut-1', docId: document.id,
      section: { id: 'removed-section', title: 'Removed', body: 'cut text' },
      title: 'Removed', preview: '', cutAt: '2026-08-13T00:01:00.000Z',
      heldBeats: [{
        id: 'cut-beat', sectionId: 'removed-section', durationSeconds: 2,
        createdAt: '2026-08-13T00:00:00.000Z',
      }],
      comments: [{
        id: 'cut-comment', body: 'Keep this', state: 'resolved',
        createdAt: '2026-08-13T00:00:00.000Z', updatedAt: '2026-08-13T00:00:00.000Z',
        anchor: { id: 'cut-anchor', sectionId: 'removed-section', start: 0, end: 3, quote: 'cut', prefix: '', suffix: ' text', state: 'attached' },
      }],
    }
    const project = {
      ...createProject({ id: 'project-1', now: '2026-08-13T00:00:00.000Z' }),
      documentIds: [document.id],
    }
    const bundle = serializeKtb({
      ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0.0.0',
      project, documents: [document], materials: [],
      versions: { [document.id]: [version] }, cuts: { [document.id]: [cut] },
    })
    const repository = memoryRepo()
    const versions: DocumentVersion[] = []
    const cuts: KtbCut[] = []

    await importKtbIntoLibrary(bundle, repository, { store: testStore,
      newId: sequentialIds('fresh'),
      appendVersion: (item) => versions.push(item),
      appendCut: (item) => cuts.push(item),
    })

    const [summary] = await repository.list()
    const imported = summary ? await repository.get(summary.id) : undefined
    const liveBeat = imported?.heldBeats?.[0]
    expect(liveBeat?.id).not.toBe('live-beat')
    expect(liveBeat?.sectionId).toBe(imported?.sections[0]?.id)
    expect(versions[0]?.snapshot.heldBeats?.[0]?.id).toBe(liveBeat?.id)
    expect(versions[0]?.snapshot.heldBeats?.[0]?.sectionId).toBe(liveBeat?.sectionId)
    expect(cuts[0]?.heldBeats?.[0]?.id).not.toBe('cut-beat')
    expect(cuts[0]?.heldBeats?.[0]?.sectionId).toBe(cuts[0]?.section.id)
    expect(new Set([liveBeat?.id, cuts[0]?.heldBeats?.[0]?.id]).size).toBe(2)
    expect(document.heldBeats?.[0]?.id).toBe('live-beat')
    expect(version.snapshot.heldBeats?.[0]?.id).toBe('live-beat')
    expect(cut.heldBeats?.[0]?.id).toBe('cut-beat')
    expect(imported?.comments?.[0]?.id).not.toBe('live-comment')
    expect(imported?.comments?.[0]?.anchor.id).not.toBe('live-anchor')
    expect(imported?.comments?.[0]?.anchor.sectionId).toBe(imported?.sections[0]?.id)
    expect(versions[0]?.snapshot.comments).toEqual(imported?.comments)
    expect(cuts[0]?.comments?.[0]?.id).not.toBe('cut-comment')
    expect(cuts[0]?.comments?.[0]?.anchor.id).not.toBe('cut-anchor')
    expect(cuts[0]?.comments?.[0]?.anchor.sectionId).toBe(cuts[0]?.section.id)
  })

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
    const { imported } = await importKtbIntoLibrary(JSON.stringify(bundle), repo, { store: testStore,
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
    await importKtbIntoLibrary(JSON.stringify(bundle), repo, { store: testStore,
      newId: sequentialIds(),
      appendVersion: (v) => store.unshift(v),
    })

    // Original labels, still newest-first after replay.
    expect(store.map((v) => v.label)).toEqual(['v3', 'v2', 'v1'])
    expect(store.every((v) => v.docId !== 'a')).toBe(true)
  })

  it('propagates KtbFormatError for a bad file (caller shows the message)', async () => {
    const repo = memoryRepo()
    await expect(importKtbIntoLibrary('not json at all', repo, { store: testStore })).rejects.toThrow(
      /not valid JSON/i,
    )
  })
})

/* ---- a JOB of several documents through `.ktb` (N8, ADR 0037) --------------- */

describe('a multi-document project through a Project Copy', () => {
  it('carries the JOB’s brief on the project record, and re-points a promoted Short', async () => {
    const script = makeDoc({ id: 'script-doc', title: 'Script' })
    const short = {
      ...makeDoc({
        id: 'short-doc',
        title: 'الاختبار الذي فشل',
        sections: [
          { id: 'x1', title: 'Cold open', body: 'أطفأوه. عن عمد.' },
          { id: 'x2', title: 'Opening', body: 'one two three' },
        ],
        materials: [],
      }),
      formatId: 'format.short-video',
      ancestry: {
        kind: 'short' as const,
        sourceDocumentId: script.id,
        sourceTitle: 'Script',
        sourceSectionId: script.sections[0]!.id,
        promotedAt: '2026-08-18T00:00:00.000Z',
      },
    }
    const project = withProjectBrief(
      {
        ...createProject({ id: 'project-1', now: '2026-08-18T00:00:00.000Z' }),
        documentIds: [script.id, short.id],
      },
      { fields: { 'key-message': 'الطاقة النووية مملة' } },
    )
    const bundle = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project,
      documents: [
        { ...script, projectId: project.id },
        { ...short, projectId: project.id },
      ],
      materials: [],
      versions: {},
    })
    const repository = memoryRepo()
    const saved: Project[] = []
    await importKtbIntoLibrary(bundle, repository, { store: testStore,
      newId: sequentialIds('fresh'),
      projectRepository: {
        list: () => Promise.resolve([...saved]),
        save: (item) => {
          saved.push(item)
          return Promise.resolve()
        },
        delete: () => Promise.resolve(),
      },
    })

    // The job's brief travels on the PROJECT record (ADR 0037 §1).
    const importedProject = saved.find((item) => projectBriefOf(item) !== null)
    expect(projectBriefOf(importedProject!)?.fields['key-message']).toBe('الطاقة النووية مملة')

    // And the promoted Short still names the script it was cut from, and the SECTION —
    // both re-pointed at the imported copies' fresh ids, so the studio keeps saying
    // "already a document" beside that short rather than offering a second copy.
    const summaries = await repository.list()
    const imported = await Promise.all(summaries.map((summary) => repository.get(summary.id)))
    const importedScript = imported.find((doc) => doc?.title === 'Script')
    const importedShort = imported.find((doc) => doc?.ancestry?.kind === 'short')
    expect(importedShort?.ancestry).toMatchObject({
      kind: 'short',
      sourceDocumentId: importedScript!.id,
      sourceSectionId: importedScript!.sections[0]!.id,
    })
    expect(importedShort?.ancestry?.sourceDocumentId).not.toBe('script-doc')
    expect(
      [...promotedShortSectionIds(importedScript!.id, imported.filter((d) => d !== undefined))],
    ).toEqual([importedScript!.sections[0]!.id])
  })

  it('leaves a shared project\'s link to the server behind: the imported copy is a new project here (S-5)', async () => {
    const script = makeDoc({ id: 'script-doc', title: 'Script' })
    const project: Project = {
      ...createProject({ id: 'project-1', now: '2026-09-23T00:00:00.000Z' }),
      documentIds: [script.id],
      sharedId: 'server-project-id',
    }
    const bundle = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project,
      documents: [{ ...script, projectId: project.id }],
      materials: [],
      versions: {},
    })
    const saved: Project[] = []
    await importKtbIntoLibrary(bundle, memoryRepo(), { store: testStore,
      newId: sequentialIds('fresh'),
      projectRepository: {
        list: () => Promise.resolve([...saved]),
        save: (item) => {
          saved.push(item)
          return Promise.resolve()
        },
        delete: () => Promise.resolve(),
      },
    })
    expect(saved).not.toHaveLength(0)
    for (const item of saved) expect(item).not.toHaveProperty('sharedId')
  })

  it('carries the project\'s language into the imported copy (ADR 0243 §1)', async () => {
    const script = makeDoc({ id: 'script-doc', title: 'Script' })
    const project = withProjectLanguages(
      { ...createProject({ id: 'project-1', now: '2026-09-26T00:00:00.000Z' }), documentIds: [script.id] },
      ['arz'],
    )
    const bundle = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project,
      documents: [{ ...script, projectId: project.id }],
      materials: [],
      versions: {},
    })
    const saved: Project[] = []
    await importKtbIntoLibrary(bundle, memoryRepo(), { store: testStore,
      newId: sequentialIds('fresh'),
      projectRepository: {
        list: () => Promise.resolve([...saved]),
        save: (item) => {
          saved.push(item)
          return Promise.resolve()
        },
        delete: () => Promise.resolve(),
      },
    })
    const imported = saved.find((item) => item.documentIds.length > 0)
    expect(imported).toBeDefined()
    expect(imported!.id).not.toBe('project-1')
    expect(projectLanguagesOf(imported!)).toEqual(['arz'])
  })
})

/* ---- a DERIVED document through `.ktb` (N9, ADR 0038) ----------------------- */

describe('a derived document through a Project Copy', () => {
  it('re-points its lineage stamp at the imported script AND the imported save', async () => {
    const script = makeDoc({ id: 'script-doc', title: 'Script' })
    const history: DocumentVersion[] = [
      {
        id: 'ver-old',
        docId: script.id,
        label: 'Locked draft',
        createdAt: '2026-08-18T10:00:00.000Z',
        wordCount: 3,
        note: '',
        snapshot: script,
      },
    ]
    const letter = {
      ...makeDoc({
        id: 'letter-doc',
        title: 'رسالة',
        sections: [{ id: 'n1', title: 'Section', body: 'لم يكن المفاعل هو السبب.' }],
        materials: [],
      }),
      formatId: 'format.newsletter',
      ancestry: {
        kind: 'derived' as const,
        sourceDocumentId: script.id,
        sourceTitle: 'Script',
        sourceVersionId: 'ver-old',
        sourceVersionLabel: 'Locked draft',
        sourceVersionSavedAt: '2026-08-18T10:00:00.000Z',
        derivedAt: '2026-08-18T12:00:00.000Z',
      },
    }
    const project = {
      ...createProject({ id: 'project-1', now: '2026-08-18T00:00:00.000Z' }),
      documentIds: [script.id, letter.id],
    }
    const bundle = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project,
      documents: [
        { ...script, projectId: project.id },
        { ...letter, projectId: project.id },
      ],
      materials: [],
      versions: { [script.id]: history },
    })
    const repository = memoryRepo()
    const saved: Project[] = []
    await importKtbIntoLibrary(bundle, repository, { store: testStore,
      newId: sequentialIds('fresh'),
      projectRepository: {
        list: () => Promise.resolve([...saved]),
        save: (item) => {
          saved.push(item)
          return Promise.resolve()
        },
        delete: () => Promise.resolve(),
      },
    })

    const summaries = await repository.list()
    const imported = await Promise.all(summaries.map((summary) => repository.get(summary.id)))
    const importedScript = imported.find((doc) => doc?.title === 'Script')!
    const importedLetter = imported.find((doc) => doc?.ancestry?.kind === 'derived')!
    const stamp = derivedStampOf(importedLetter)!

    // The document end, re-pointed at the imported script rather than the file's old id.
    expect(stamp.sourceDocumentId).toBe(importedScript.id)
    expect(stamp.sourceDocumentId).not.toBe('script-doc')
    // The VERSION end too — versions are reminted on import, so an un-remapped stamp
    // would leave the stale guard's comparison pointing at a save nobody has.
    const importedHistory = listVersions(importedScript.id)
    expect(importedHistory).toHaveLength(1)
    expect(stamp.sourceVersionId).toBe(importedHistory[0]!.id)
    expect(stamp.sourceVersionId).not.toBe('ver-old')
    // The readable half is untouched — it is what keeps the sentence true either way.
    expect(stamp.sourceVersionSavedAt).toBe('2026-08-18T10:00:00.000Z')
    expect(stamp.sourceVersionLabel).toBe('Locked draft')

    // And the guard reads the imported pair exactly as it read the original.
    expect(derivedSourceState(stamp, { found: true, versions: importedHistory }).status).toBe(
      'unchanged',
    )
  })

  it('re-keys section links at BOTH ends through a full import — the key onto the copy, the source onto the imported script (ADR 0149 phase 2)', async () => {
    const script = makeDoc({ id: 'script-doc', title: 'Script' }) // sections s1 (Opening), s2 (Turn)
    const letter = {
      ...makeDoc({
        id: 'letter-doc',
        title: 'Letter',
        sections: [{ id: 'n1', title: 'Section', body: 'one two three' }],
        materials: [],
      }),
      formatId: 'format.newsletter',
      ancestry: {
        kind: 'derived' as const,
        sourceDocumentId: script.id,
        sourceTitle: 'Script',
        derivedAt: '2026-08-18T12:00:00.000Z',
      },
      sectionLinks: {
        n1: { sourceSectionId: 's1', sourceTitle: 'Opening', sourceText: 'one two three', linkedAt: '2026-08-18T12:00:00.000Z' },
      },
    }
    const project = {
      ...createProject({ id: 'project-links', now: '2026-08-18T00:00:00.000Z' }),
      documentIds: [script.id, letter.id],
    }
    const bundle = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project,
      documents: [
        { ...script, projectId: project.id },
        { ...letter, projectId: project.id },
      ],
      materials: [],
      versions: {},
    })
    const repository = memoryRepo()
    await importKtbIntoLibrary(bundle, repository, { store: testStore, newId: sequentialIds('links') })

    const summaries = await repository.list()
    const imported = await Promise.all(summaries.map((summary) => repository.get(summary.id)))
    const importedScript = imported.find((doc) => doc?.title === 'Script')!
    const importedLetter = imported.find((doc) => doc?.ancestry?.kind === 'derived')!
    const links = importedLetter.sectionLinks!
    const key = Object.keys(links)[0]!
    // The KEY names the imported letter's own section, not the file's old 'n1'.
    expect(key).toBe(importedLetter.sections[0]!.id)
    expect(key).not.toBe('n1')
    // The SOURCE pointer names the imported SCRIPT's own section, not the file's old 's1'.
    expect(links[key]!.sourceSectionId).toBe(importedScript.sections[0]!.id)
    expect(links[key]!.sourceSectionId).not.toBe('s1')
    // The fingerprint words ride through untouched — the whole point of keeping them.
    expect(links[key]!.sourceText).toBe('one two three')
  })

  it('points an episode at the idea it was started from, whose id is a new one here (ADR 0238)', async () => {
    const ideas = makeDoc({ id: 'ideas-doc', title: 'Ideas', materials: [] })
    const episode = { ...makeDoc({ id: 'episode-doc', title: 'The night shift', materials: [] }), fromIdea: ideas.sections[1]!.id }
    episode.sections = [{ id: 'topic', title: '', body: '' }]
    const project = { ...createProject({ id: 'project-show', now: '2026-08-18T00:00:00.000Z' }), documentIds: [episode.id, ideas.id] }
    const documents = [episode, ideas].map((doc) => ({ ...doc, projectId: project.id }))
    const bundle = serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0.0.0', project, documents, materials: [], versions: {} })
    const repository = memoryRepo()
    await importKtbIntoLibrary(bundle, repository, { store: testStore, newId: sequentialIds('ideas') })
    const imported = await Promise.all((await repository.list()).map(({ id }) => repository.get(id)))
    const idea = imported.find((doc) => doc?.title === 'Ideas')!.sections[1]!.id
    expect(idea).not.toBe(ideas.sections[1]!.id)
    expect(imported.find((doc) => doc?.title === 'The night shift')!.fromIdea).toBe(idea)
  })

  it('brings an episode’s guests and what is off their sheet, whose ids are new ones here, in its versions too (ADR 0238)', async () => {
    const guest = makeDoc({ id: 'guest-doc', title: 'Salma', materials: [] })
    const episode = { ...makeDoc({ id: 'episode-doc', title: 'The bakery', materials: [] }), guestIds: ['guest-doc', 'not-in-the-file'] }
    episode.sections = [{ id: 'topic', title: 'The oven', body: '', role: 'topic', offSheet: true }]
    const project = { ...createProject({ id: 'project-show', now: '2026-12-25T00:00:00.000Z' }), documentIds: [episode.id, guest.id] }
    const documents = [episode, guest].map((doc) => ({ ...doc, projectId: project.id }))
    const version = { ...makeVersion(episode.id, 'v1'), snapshot: documents[0]! }
    const bundle = serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0.0.0', project, documents, materials: [], versions: { [episode.id]: [version] } } as unknown as Parameters<typeof serializeKtb>[0])
    const repository = memoryRepo()
    await importKtbIntoLibrary(bundle, repository, { store: testStore, newId: sequentialIds('guests') })
    const imported = await Promise.all((await repository.list()).map(({ id }) => repository.get(id)))
    const [here, them] = [imported.find((doc) => doc?.title === 'The bakery')!, imported.find((doc) => doc?.title === 'Salma')!]
    expect(them.id).not.toBe('guest-doc')
    expect(here.guestIds).toEqual([them.id])
    expect(here.sections[0]!.offSheet).toBe(true)
    const [kept] = testStore.versions.listVersions(here.id)
    expect(kept!.snapshot.guestIds).toEqual([them.id])
  })

  it('brings whose account a post goes out on, whose page has a new id here, and nobody where the file has no such page (ADR 0258)', async () => {
    const dana = makeDoc({ id: 'dana-doc', title: 'Dana', materials: [] })
    const [hers, lost] = ['Hers', 'Lost'].map((title, at) => ({ ...makeDoc({ id: `post-${at}`, title, materials: [] }), creator: at === 0 ? 'dana-doc' : 'not-in-the-file' })) as [StudioDocument, StudioDocument]
    const project = { ...createProject({ id: 'project-cafe', now: '2026-12-28T00:00:00.000Z' }), documentIds: [hers.id, lost.id, dana.id] }
    const documents = [hers, lost, dana].map((doc) => ({ ...doc, projectId: project.id, sections: [{ id: `${doc.id}-part`, title: '', body: 'Words.' }] }))
    const version = { ...makeVersion(hers.id, 'v1'), snapshot: documents[0]! }
    const bundle = serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0.0.0', project, documents, materials: [], versions: { [hers.id]: [version] } } as unknown as Parameters<typeof serializeKtb>[0])
    const repository = memoryRepo()
    await importKtbIntoLibrary(bundle, repository, { store: testStore, newId: sequentialIds('creator') })
    const imported = await Promise.all((await repository.list()).map(({ id }) => repository.get(id)))
    const named = (title: string) => imported.find((doc) => doc?.title === title)!
    expect(named('Dana').id).not.toBe('dana-doc')
    expect(named('Hers').creator).toBe(named('Dana').id)
    expect(testStore.versions.listVersions(named('Hers').id)[0]!.snapshot.creator).toBe(named('Dana').id)
    expect('creator' in named('Lost')).toBe(false)
  })

  it('brings a set whose jokes have new ids here, and the callbacks between them, in its versions too (ADR 0262)', async () => {
    const jokes = { ...makeDoc({ id: 'jokes-doc', title: 'Jokes', materials: [] }), sections: [{ id: 'wifi', title: 'The wifi', body: 'It is me.' }, { id: 'again', title: 'The router again', body: 'Still me.', 'calls:wifi': true as const, 'calls:not-in-the-file': true as const }] }
    const set = { ...makeDoc({ id: 'set-doc', title: 'Thursday', materials: [] }), sections: [{ id: 'row-1', title: '', body: '', standsFor: 'wifi' }, { id: 'row-2', title: '', body: '', standsFor: 'again' }] }
    const project = { ...createProject({ id: 'project-act', now: '2026-12-28T00:00:00.000Z' }), documentIds: [set.id, jokes.id] }
    // The set is read before the jokes it names.
    const documents = [set, jokes].map((doc) => ({ ...doc, projectId: project.id }))
    const version = { ...makeVersion(set.id, 'v1'), snapshot: documents[0]! }
    const bundle = serializeKtb({ ktbFormatVersion: 3, app: 'katib-studio', appVersion: '0.0.0', project, documents, materials: [], versions: { [set.id]: [version] } } as unknown as Parameters<typeof serializeKtb>[0])
    const repository = memoryRepo()
    await importKtbIntoLibrary(bundle, repository, { store: testStore, newId: sequentialIds('act') })
    const imported = await Promise.all((await repository.list()).map(({ id }) => repository.get(id)))
    const named = (title: string) => imported.find((doc) => doc?.title === title)!
    const [wifi, again] = named('Jokes').sections
    expect(wifi!.id).not.toBe('wifi')
    expect(named('Thursday').sections.map(({ standsFor }) => standsFor)).toEqual([wifi!.id, again!.id])
    expect(testStore.versions.listVersions(named('Thursday').id)[0]!.snapshot.sections.map(({ standsFor }) => standsFor)).toEqual([wifi!.id, again!.id])
    expect(again).toHaveProperty([`calls:${wifi!.id}`], true)
    expect(again).not.toHaveProperty(['calls:wifi'])
  })

  it('brings a question with the page it holds up, which has a new id here, and not one the file has not (ADR 0259 point 7)', async () => {
    const strings = makeDoc({ id: 'strings-doc', title: 'Strings', materials: [] })
    const page = { ...makeDoc({ id: 'page-doc', title: 'Page, Arabic', materials: [] }), sections: [{ id: 'price', title: 'Price', body: '89 ريالًا' }] }
    const asked = (id: string, holds: string[]) => ({ id, anchor: { id: `${id}-a`, sectionId: 'price', start: 0, end: 2, quote: '89', prefix: '', suffix: ' ريالًا', state: 'attached' as const }, body: 'Is it 89?', state: 'open' as const, createdAt: page.createdAt, updatedAt: page.createdAt, for: { name: 'Tareq' }, by: '2026-03-08', holds })
    const project = { ...createProject({ id: 'project-rawa', now: '2026-12-28T00:00:00.000Z' }), documentIds: [page.id, strings.id] }
    const documents = [{ ...page, comments: [asked('one', ['strings-doc', 'not-in-the-file']), asked('two', ['not-in-the-file'])] }, strings].map((doc) => ({ ...doc, projectId: project.id }))
    const bundle = serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0.0.0', project, documents, materials: [], versions: {} } as unknown as Parameters<typeof serializeKtb>[0])
    const repository = memoryRepo()
    await importKtbIntoLibrary(bundle, repository, { store: testStore, newId: sequentialIds('asked') })
    const imported = await Promise.all((await repository.list()).map(({ id }) => repository.get(id)))
    const named = (title: string) => imported.find((doc) => doc?.title === title)!
    const [one, two] = named('Page, Arabic').comments!
    expect(one).toMatchObject({ for: { name: 'Tareq' }, by: '2026-03-08', holds: [named('Strings').id] })
    expect(two).not.toHaveProperty('holds')
  })

  it('brings a page in two languages, each with its own Sent, its folder, and the words that stand until a day (ADR 0259)', async () => {
    const quote = (words: string) => ({ start: 0, end: words.length, quote: words, prefix: '', suffix: '', state: 'attached' as const })
    const until = { words: 'Wednesday', now: 'Thursday', at: '2027-03-15T09:00:00.000Z' }
    const project = {
      ...createProject({ id: 'project-rawa', now: '2027-03-15T00:00:00.000Z' }),
      documentIds: ['three', 'en', 'ar'],
      metadata: { folders: { f1: 'Emails' }, folderOrder: { f1: 'a0' }, inFolder: { en: 'f1', ar: 'f1' }, otherLanguage: { en: { page: 'ar', in: 'en' }, ar: { page: 'en', in: 'ar' } } },
    }
    const sent = { formatId: 'format.newsletter', episodeStage: 'sent', materials: [] }
    const part = (id: string, body: string) => ({ id, title: 'Hook', body })
    const en = makeDoc({ ...sent, id: 'en', title: 'Thursday, the roast', day: '2027-03-07', usual: [{ id: 'u2', in: ['title'], ends: '2027-03-21', ...quote('Thursday'), ...until }] })
    en.sections = [{ ...part('en-1', 'Thursday'), 'until:u1': { id: 'u1', ...quote('Thursday') }, 'usual:u1': until, 'ends:u1': '2027-03-21' }]
    const ar = makeDoc({ ...sent, id: 'ar', title: 'الرسالة', day: '2027-03-08', sections: [part('ar-1', 'الخميس')] })
    const went = (doc: StudioDocument): DocumentVersion => ({ ...makeVersion(doc.id, `went-${doc.id}`), snapshot: doc })
    // The one in English was typed in and saved since, and no save of it is from before it went.
    const versions = { en: [{ ...makeVersion('en', 'later'), snapshot: { ...en, sections: [part('en-1', 'Later')] } }, went(en)], ar: [went(ar)] }
    const documents = [makeDoc({ id: 'three', title: 'Email 3', materials: [], sections: [part('three-1', 'Now')] }), en, ar].map((doc) => ({ ...doc, projectId: project.id }))
    const bundle = serializeKtb({ ktbFormatVersion: 6, app: 'katib-studio', appVersion: '0.0.0', project, documents, materials: [], versions } as unknown as Parameters<typeof serializeKtb>[0])
    const repository = memoryRepo()
    const written: Project[] = []
    const projectRepository: ProjectRepository = { list: () => Promise.resolve(written), save: (one) => Promise.resolve(void written.push(one)), delete: () => Promise.resolve() }
    await importKtbIntoLibrary(bundle, repository, { projectRepository, store: testStore, newId: sequentialIds('pair') })
    const imported = await Promise.all((await repository.list()).map(({ id }) => repository.get(id)))
    const named = (title: string) => imported.find((doc) => doc?.title === title)!
    const [three, one, other, now] = [named('Email 3'), named('Thursday, the roast'), named('الرسالة'), written.at(-1)!]
    expect(pageOrder(now)).toEqual([one.id, other.id, three.id])
    expect(otherLanguageOf(now, one.id)).toMatchObject({ id: other.id, in: 'en' })
    expect([one.day, other.day]).toEqual(['2027-03-07', '2027-03-08'])
    expect(untilsOf(one).map(({ words, ends, stands }) => [words, ends, stands])).toEqual([['Wednesday', '2027-03-21', 'Thursday'], ['Wednesday', '2027-03-21', 'Thursday']])
    // Each still knows the version it went as, among those saved since.
    expect(listVersions(one.id).map(({ id }) => id.startsWith(WENT))).toEqual([false, true])
    expect(listVersions(other.id)[0]!.snapshot.title).toBe('الرسالة')
    expect(listVersions(other.id)[0]!.id.startsWith(WENT)).toBe(true)
  })

  it('keeps the section link but leaves its source pointer verbatim when the script section is already gone', async () => {
    const script = makeDoc({ id: 'script-doc', title: 'Script' })
    const letter = {
      ...makeDoc({
        id: 'letter-doc',
        title: 'Letter',
        sections: [{ id: 'n1', title: 'Section', body: 'one two three' }],
        materials: [],
      }),
      formatId: 'format.newsletter',
      ancestry: {
        kind: 'derived' as const,
        sourceDocumentId: script.id,
        sourceTitle: 'Script',
        derivedAt: '2026-08-18T12:00:00.000Z',
      },
      // The source section was deleted from the script before export — a valid, designed
      // "script-section-removed" state. Its id is not one the imported script will hold.
      sectionLinks: {
        n1: { sourceSectionId: 'deleted-section', sourceTitle: 'Old hook', sourceText: 'the words then', linkedAt: '2026-08-18T12:00:00.000Z' },
      },
    }
    const project = {
      ...createProject({ id: 'project-gone', now: '2026-08-18T00:00:00.000Z' }),
      documentIds: [script.id, letter.id],
    }
    const bundle = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project,
      documents: [
        { ...script, projectId: project.id },
        { ...letter, projectId: project.id },
      ],
      materials: [],
      versions: {},
    })
    const repository = memoryRepo()
    await importKtbIntoLibrary(bundle, repository, { store: testStore, newId: sequentialIds('gone') })

    const summaries = await repository.list()
    const imported = await Promise.all(summaries.map((summary) => repository.get(summary.id)))
    const importedLetter = imported.find((doc) => doc?.ancestry?.kind === 'derived')!
    const links = importedLetter.sectionLinks!
    const key = Object.keys(links)[0]!
    // The link is kept (never dropped), the fingerprint intact — the card can still show
    // the words it was cut from. The source pointer is left verbatim rather than minting a
    // phantom id, so it reads honestly as "removed".
    expect(key).toBe(importedLetter.sections[0]!.id)
    expect(links[key]!.sourceSectionId).toBe('deleted-section')
    expect(links[key]!.sourceText).toBe('the words then')
  })

  it('keeps the stamp but drops the id when the file carried no history for the script', async () => {
    const script = makeDoc({ id: 'script-doc', title: 'Script' })
    const letter = {
      ...makeDoc({
        id: 'letter-doc',
        title: 'Letter',
        sections: [{ id: 'n1', title: 'Section', body: 'one two' }],
        materials: [],
      }),
      formatId: 'format.newsletter',
      ancestry: {
        kind: 'derived' as const,
        sourceDocumentId: script.id,
        sourceTitle: 'Script',
        sourceVersionId: 'ver-gone',
        sourceVersionLabel: 'v2',
        sourceVersionSavedAt: '2026-08-18T10:00:00.000Z',
        derivedAt: '2026-08-18T12:00:00.000Z',
      },
    }
    const project = {
      ...createProject({ id: 'project-2', now: '2026-08-18T00:00:00.000Z' }),
      documentIds: [script.id, letter.id],
    }
    const bundle = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project,
      documents: [
        { ...script, projectId: project.id },
        { ...letter, projectId: project.id },
      ],
      materials: [],
      versions: {},
    })
    const repository = memoryRepo()
    // A different prefix from the test above: the version store persists across the two,
    // and the importer refuses a fresh id that collides with anything already stored.
    await importKtbIntoLibrary(bundle, repository, { store: testStore, newId: sequentialIds('again') })
    const summaries = await repository.list()
    const imported = await Promise.all(summaries.map((summary) => repository.get(summary.id)))
    const stamp = derivedStampOf(imported.find((doc) => doc?.ancestry?.kind === 'derived')!)!
    // A dangling id would be a pointer at a save nobody has; the date is what the writer
    // reads, and it survives.
    expect(stamp.sourceVersionId).toBeUndefined()
    expect(stamp.sourceVersionSavedAt).toBe('2026-08-18T10:00:00.000Z')
  })
})

describe('import preflight', () => {
  const validIncoming = () => ({
    ktbFormatVersion: 1 as const,
    app: 'katib-studio' as const,
    appVersion: '0.0.0',
    project: createProject({ id: 'archive-project', now: '2026-08-13T00:00:00.000Z' }),
    documents: [makeDoc({ id: 'incoming' })],
    materials: [],
    versions: {},
  })

  it.each([
    ['cuts', { cuts: { incoming: [{ id: 'cut', docId: 'incoming', section: { id: 1 } }] } }],
    ['takes', { takes: { incoming: { anchors: 'not an array', takes: [] } } }],
    [
      'savedLines',
      {
        savedLines: [
          {
            id: 'line',
            text: 'Kept line',
            docId: 'incoming',
            docTitle: 'Incoming',
            sectionId: null,
            sectionTitle: '',
            savedAt: 1,
          },
        ],
      },
    ],
    [
      'versions',
      {
        versions: {
          incoming: [
            {
              id: 'bad-version',
              docId: 'incoming',
              label: 'Broken snapshot',
              createdAt: '2026-08-13T00:00:00.000Z',
              wordCount: 0,
              note: '',
              snapshot: { id: 'wrong-document' },
            },
          ],
        },
      },
    ],
  ])('rejects malformed %s before any destination store changes', async (_field, malformed) => {
    const existing = makeDoc({ id: 'existing', title: 'Keep me' })
    const documents = memoryRepo([existing])
    const projects = memoryProjects([createProject({ id: 'existing-project', now: '2026-08-13T00:00:00.000Z' })])
    const versions = [makeVersion('existing', 'existing-version')]
    const cuts: KtbCut[] = [
      {
        id: 'existing-cut',
        docId: 'existing',
        section: { id: 'existing-section', title: 'Kept cut', body: 'Still here' },
        title: 'Kept cut',
        preview: 'Still here',
        cutAt: '2026-08-13T00:00:00.000Z',
      },
    ]
    const takesByDocument = new Map<string, DocTakes>([['existing', { anchors: [], takes: [] }]])
    const savedLines: SavedLine[] = [
      {
        id: 'existing-line',
        text: 'Existing memory',
        docId: 'existing',
        docTitle: 'Keep me',
        sectionId: null,
        sectionTitle: '',
        savedAt: '2026-08-13T00:00:00.000Z',
      },
    ]

    await expect(
      importKtbIntoLibrary(JSON.stringify({ ...validIncoming(), ...malformed }), documents, { store: testStore,
        newId: sequentialIds('fresh'),
        appendVersion: (version) => versions.push(version),
        appendCut: (cut) => cuts.push(cut),
        writeTakes: (docId, takes) => takesByDocument.set(docId, takes),
        readSavedLines: () => savedLines,
        writeSavedLines: (lines) => savedLines.splice(0, savedLines.length, ...lines),
        projectRepository: projects,
      }),
    ).rejects.toThrow(KtbFormatError)

    expect(await documents.get('existing')).toEqual(existing)
    expect(await documents.list()).toHaveLength(1)
    expect(versions).toHaveLength(1)
    expect(cuts).toHaveLength(1)
    expect(takesByDocument).toEqual(new Map([['existing', { anchors: [], takes: [] }]]))
    expect(savedLines).toHaveLength(1)
    expect((await projects.list()).map((project) => project.id)).toEqual(['existing-project'])
  })

  it('fails before writes when a minted document id already exists at the destination', async () => {
    const existing = makeDoc({ id: 'already-here', title: 'Keep me' })
    const documents = memoryRepo([existing])
    const versions: DocumentVersion[] = []
    await expect(
      importKtbIntoLibrary(JSON.stringify(validIncoming()), documents, { store: testStore,
        newId: () => 'already-here',
        appendVersion: (version) => versions.push(version),
      }),
    ).rejects.toThrow(/fresh id collided/i)
    expect(await documents.get(existing.id)).toEqual(existing)
    expect(await documents.list()).toHaveLength(1)
    expect(versions).toEqual([])
  })

  it('fails before writes when a mint repeats inside the import plan', async () => {
    const documents = memoryRepo()
    await expect(
      importKtbIntoLibrary(JSON.stringify(validIncoming()), documents, { store: testStore,
        newId: () => 'repeated-id',
      }),
    ).rejects.toThrow(/fresh id collided/i)
    expect(await documents.list()).toEqual([])
  })

  it('rejects document-owned archive state whose source document is absent', async () => {
    const documents = memoryRepo()
    const bundle = {
      ...validIncoming(),
      takes: { missing: { anchors: [], takes: [] } },
    }
    await expect(importKtbIntoLibrary(JSON.stringify(bundle), documents, { store: testStore })).rejects.toThrow(KtbFormatError)
    expect(await documents.list()).toEqual([])
  })

  it('reserves existing Cut ids before planning imported Cuts', async () => {
    const existing = makeDoc({ id: 'existing-document' })
    const documents = memoryRepo([existing])
    const existingCut: KtbCut = {
      id: 'existing-cut-id',
      docId: existing.id,
      section: { id: 'existing-cut-section', title: 'Kept cut', body: 'Still here' },
      title: 'Kept cut',
      preview: 'Still here',
      cutAt: '2026-08-13T00:00:00.000Z',
    }
    const bundle = {
      ...validIncoming(),
      cuts: {
        incoming: [
          {
            id: 'incoming-cut',
            docId: 'incoming',
            section: { id: 'removed', title: 'Removed', body: 'Cut body' },
            title: 'Removed',
            preview: 'Cut body',
            cutAt: '2026-08-13T00:00:00.000Z',
          },
        ],
      },
    }
    const minted = ['new-document', 'new-section', 'existing-cut-id']
    await expect(
      importKtbIntoLibrary(JSON.stringify(bundle), documents, { store: testStore,
        newId: () => minted.shift() ?? 'unexpected-id',
        listCuts: (id) => (id === existing.id ? [existingCut] : []),
      }),
    ).rejects.toThrow(/fresh id collided/i)
    expect(await documents.get(existing.id)).toEqual(existing)
    expect(await documents.list()).toHaveLength(1)
  })

  it('reserves existing version ids before planning imported history', async () => {
    const existing = makeDoc({ id: 'existing-document' })
    const documents = memoryRepo([existing])
    const existingVersion = makeVersion(existing.id, 'existing-version-id')
    const bundle = {
      ...validIncoming(),
      versions: { incoming: [makeVersion('incoming', 'archive-version')] },
    }
    const minted = ['new-document', 'new-section-1', 'new-section-2', existingVersion.id]
    const importedVersions: DocumentVersion[] = []

    await expect(
      importKtbIntoLibrary(JSON.stringify(bundle), documents, { store: testStore,
        newId: () => minted.shift() ?? 'unexpected-id',
        listAllVersions: () => [existingVersion],
        appendVersion: (version) => importedVersions.push(version),
      }),
    ).rejects.toThrow(/fresh id collided/i)

    expect(await documents.get(existing.id)).toEqual(existing)
    expect(await documents.list()).toHaveLength(1)
    expect(importedVersions).toEqual([])
  })

  it('reserves comment and anchor identities found only in existing History snapshots', async () => {
    const existing = makeDoc({ id: 'existing-document' })
    const documents = memoryRepo([existing])
    const historicalSnapshot = makeDoc({
      id: existing.id,
      comments: [{
        id: 'history-only-comment', body: 'old note', state: 'open',
        createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
        anchor: { id: 'history-only-anchor', sectionId: 's1', start: 0, end: 3, quote: 'one', prefix: '', suffix: ' two three', state: 'attached' },
      }],
    })
    const existingVersion = { ...makeVersion(existing.id, 'existing-version'), snapshot: historicalSnapshot }
    const minted = ['new-document', 'new-section-1', 'new-section-2', 'history-only-comment']

    await expect(
      importKtbIntoLibrary(JSON.stringify(validIncoming()), documents, { store: testStore,
        newId: () => minted.shift() ?? 'unexpected-id',
        listAllVersions: () => [existingVersion],
      }),
    ).rejects.toThrow(/fresh id collided/i)
    expect(await documents.list()).toHaveLength(1)
  })

  it('rejects an unresolved Saved Line before it can attach to a destination document', async () => {
    const destination = makeDoc({ id: 'destination-only', title: 'Do not attach this line' })
    const documents = memoryRepo([destination])
    const bundle = {
      ...validIncoming(),
      savedLines: [
        {
          id: 'orphan-line',
          text: 'This must not attach to destination-only.',
          docId: destination.id,
          docTitle: destination.title,
          sectionId: destination.sections[0]?.id ?? null,
          sectionTitle: destination.sections[0]?.title ?? '',
          savedAt: '2026-08-13T00:00:00.000Z',
        },
      ],
    }
    await expect(importKtbIntoLibrary(JSON.stringify(bundle), documents, { store: testStore })).rejects.toThrow(KtbFormatError)
    expect(await documents.get(destination.id)).toEqual(destination)
  })
})

describe('state-integrity archive gate', () => {
  it('rolls back after every durable import write boundary and remains recovered after reload', async () => {
    const document = makeDoc({
      id: 'boundary-doc',
      projectId: 'boundary-project',
      sections: [{ id: 'boundary-section', title: 'بداية', body: 'English وعربي' }],
    })
    const bundle = serializeKtb({
      ktbFormatVersion: 1,
      app: 'katib-studio',
      appVersion: '0.0.0',
      project: {
        ...createProject({ id: 'boundary-project', now: '2026-08-13T00:00:00.000Z', title: 'مشروع Project' }),
        documentIds: [document.id],
      },
      documents: [document],
      materials: [],
      versions: { [document.id]: [makeVersion(document.id, 'boundary-version')] },
      cuts: {
        [document.id]: [{
          id: 'boundary-cut',
          docId: document.id,
          section: { id: 'cut-section', title: 'Cut', body: 'kept' },
          title: 'Cut',
          preview: 'kept',
          cutAt: '2026-08-13T00:00:00.000Z',
        }],
      },
      takes: {
        [document.id]: {
          anchors: [{ id: 'anchor', sectionId: 'boundary-section', text: 'English وعربي', currentId: null }],
          takes: [{ id: 'take', anchorId: 'anchor', text: 'بديل', preview: 'بديل', name: '', note: '', createdAt: '2026-08-13T00:00:00.000Z', state: 'kept' }],
        },
      },
      savedLines: [{
        id: 'line', text: 'سطر line', docId: document.id, docTitle: document.title,
        sectionId: 'boundary-section', sectionTitle: 'بداية', savedAt: '2026-08-13T00:00:00.000Z',
      }],
    })

    const observed: string[] = []
    localStorage.clear()
    await importKtbIntoLibrary(bundle, memoryRepo(), { store: testStore,
      newId: sequentialIds('observe'),
      projectRepository: memoryProjects(),
      afterWrite: (boundary) => { observed.push(boundary) },
    })
    expect(observed).toEqual([
      'journal',
      expect.stringMatching(/^document:/),
      expect.stringMatching(/^versions:/),
      'cuts',
      expect.stringMatching(/^takes:/),
      'savedLines',
      expect.stringMatching(/^project:/),
    ])

    for (const boundary of observed.map((item) => item.split(':')[0]!)) {
      localStorage.clear()
      const documents = memoryRepo()
      const projects = memoryProjects()
      await expect(importKtbIntoLibrary(bundle, documents, { store: testStore,
        newId: sequentialIds(`fail-${boundary}`),
        projectRepository: projects,
        afterWrite: (written) => { if (written.split(':')[0] === boundary) throw new Error('injected failure') },
      })).rejects.toThrow('injected failure')
      expect(await documents.list()).toEqual([])
      expect(await projects.list()).toEqual([])
      expect(await recoverPendingKtbImport(documents, testStore, projects)).toBe(false)
      expect(listVersions('missing')).toEqual([])
      expect(readSavedLines()).toEqual([])
    }
  })

  it('recovers a newly created rich document and every current writer-state category without overwriting', async () => {
    const created = createDocument(ARCHIVE_FORMAT, {
      id: 'doc-source',
      now: '2026-08-13T00:00:00.000Z',
      title: 'Newly created piece',
    })
    const opening = created.sections[0]
    if (!opening) throw new Error('the fixture format must create an opening')
    const document: StudioDocument = {
      ...created,
      sections: [
        {
          ...opening,
          body: 'The line that survives every recovery path.',
          threads: ['Main thread'],
          reel: true,
        },
      ],
      materials: [{ id: 'material-1', title: 'Source', sources: [{ id: 's1', text: 'archive://source' }], body: 'Evidence' }],
      links: [
        {
          id: 'link-1',
          materialId: 'material-1',
          sectionId: opening.id,
          createdAt: '2026-08-13T00:00:00.000Z',
        },
      ],
      promises: [
        {
          id: 'promise-1',
          setupSectionId: opening.id,
          payoffSectionId: opening.id,
          setupText: 'The line that survives every recovery path.',
          createdAt: '2026-08-13T00:00:00.000Z',
        },
      ],
    }
    const version = makeVersion(document.id, 'version-1')
    version.snapshot = document
    const cut: KtbCut = {
      id: 'cut-1',
      docId: document.id,
      section: { id: 'removed-section', title: 'Removed', body: 'Still recoverable.' },
      title: 'Removed',
      preview: 'Still recoverable.',
      cutAt: '2026-08-13T00:01:00.000Z',
    }
    const takes: DocTakes = {
      anchors: [
        {
          id: 'anchor-1',
          sectionId: opening.id,
          text: `${opening.title}\n\n${document.sections[0]?.body ?? ''}`.trim(),
          currentId: null,
        },
      ],
      takes: [
        {
          id: 'take-1',
          anchorId: 'anchor-1',
          text: 'An alternate that survives.',
          preview: 'An alternate that survives.',
          name: '',
          note: '',
          createdAt: '2026-08-13T00:02:00.000Z',
          state: 'kept',
        },
      ],
    }
    const savedLine: SavedLine = {
      id: 'saved-line-1',
      text: 'The line that survives every recovery path.',
      docId: document.id,
      docTitle: document.title,
      sectionId: opening.id,
      sectionTitle: opening.title,
      savedAt: '2026-08-13T00:03:00.000Z',
    }
    const source = memoryRepo([document])

    const bundle = await exportLibraryToKtb(source, { store: testStore,
      now: '2026-08-13T00:04:00.000Z',
      appVersion: '0.0.0',
      listVersions: (id) => (id === document.id ? [version] : []),
      listCuts: (id) => (id === document.id ? [cut] : []),
      readTakes: (id) => (id === document.id ? takes : { anchors: [], takes: [] }),
      readSavedLines: () => [savedLine],
    })
    expect(bundle.cuts).toEqual({ [document.id]: [cut] })
    expect(bundle.takes).toEqual({ [document.id]: takes })
    expect(bundle.savedLines).toEqual([savedLine])

    const existing = makeDoc({ id: document.id, title: 'Existing — keep me' })
    const destination = memoryRepo([existing])
    const restoredVersions: DocumentVersion[] = []
    const restoredCuts: KtbCut[] = []
    const restoredTakes = new Map<string, DocTakes>()
    const existingSavedLine: SavedLine = {
      ...savedLine,
      id: 'saved-line-existing',
      docId: 'an-existing-document',
      text: 'Keep this existing memory.',
    }
    let restoredLines: SavedLine[] = [existingSavedLine]

    await importKtbIntoLibrary(serializeKtb(bundle), destination, { store: testStore,
      newId: sequentialIds('import'),
      appendVersion: (item) => restoredVersions.unshift(item),
      appendCut: (item) => restoredCuts.push(item),
      writeTakes: (docId, item) => restoredTakes.set(docId, item),
      readSavedLines: () => restoredLines,
      writeSavedLines: (items) => {
        restoredLines = [...items]
      },
    })

    expect(await destination.get(document.id)).toEqual(existing)
    const [importedSummary] = (await destination.list()).filter((item) => item.id !== document.id)
    if (!importedSummary) throw new Error('the imported document is missing')
    const imported = await destination.get(importedSummary.id)
    if (!imported) throw new Error('the imported document could not be opened')
    const importedOpening = imported.sections[0]
    if (!importedOpening) throw new Error('the imported opening is missing')

    expect(imported.id).not.toBe(document.id)
    expect(importedOpening.id).not.toBe(opening.id)
    expect(importedOpening).toMatchObject({
      body: 'The line that survives every recovery path.',
      threads: ['Main thread'],
      reel: true,
    })
    expect(imported.links?.[0]?.sectionId).toBe(importedOpening.id)
    expect(imported.promises?.[0]).toMatchObject({
      setupSectionId: importedOpening.id,
      payoffSectionId: importedOpening.id,
    })
    expect(restoredVersions[0]?.docId).toBe(imported.id)
    expect(restoredVersions[0]?.snapshot.sections[0]?.id).toBe(importedOpening.id)

    expect(restoredCuts).toHaveLength(1)
    expect(restoredCuts[0]).toMatchObject({ docId: imported.id, title: 'Removed' })
    expect(restoredCuts[0]?.id).not.toBe(cut.id)
    expect(restoredCuts[0]?.section.id).not.toBe(cut.section.id)

    const importedTakes = restoredTakes.get(imported.id)
    expect(importedTakes?.anchors[0]).toMatchObject({ id: 'anchor-1', sectionId: importedOpening.id })
    expect(importedTakes?.takes[0]).toMatchObject({ id: 'take-1', anchorId: 'anchor-1' })

    expect(restoredLines).toHaveLength(2)
    const importedLine = restoredLines.find((line) => line.text === savedLine.text)
    expect(importedLine).toMatchObject({ docId: imported.id, sectionId: importedOpening.id })
    expect(importedLine?.id).not.toBe(savedLine.id)
  })

  it('round-trips the same state through IndexedDB and the production side stores', async () => {
    const repository = createIndexedDbRepository()
    const clearRepository = async () => {
      for (const summary of await repository.list()) await repository.delete(summary.id)
    }
    await clearRepository()
    localStorage.clear()

    try {
      const source = makeDoc({
        id: 'production-source',
        title: 'Production source',
        sections: [
          {
            id: 'production-section',
            title: 'Opening',
            body: 'A durable production-store round trip.',
            threads: ['Main thread'],
            reel: true,
          },
        ],
      })
      const sourceSection = source.sections[0]
      if (!sourceSection) throw new Error('the production fixture needs one section')
      await repository.save(source)
      const version = makeVersion(source.id, 'production-version')
      version.snapshot = source
      appendVersion(version)
      appendCut(makeCut(source.id, { id: 'removed-production-section', title: 'Removed', body: 'Cut text' }, '2026-08-13T00:00:00.000Z', 0))
      const takes: DocTakes = {
        anchors: [
          {
            id: 'production-anchor',
            sectionId: sourceSection.id,
            text: `${sourceSection.title}\n\n${sourceSection.body}`,
            currentId: null,
          },
        ],
        takes: [
          {
            id: 'production-take',
            anchorId: 'production-anchor',
            text: 'Alternate production text',
            preview: 'Alternate production text',
            name: '',
            note: '',
            createdAt: '2026-08-13T00:00:00.000Z',
            state: 'kept',
          },
        ],
      }
      writeTakes(source.id, takes)
      writeSavedLines([
        {
          id: 'production-line',
          text: sourceSection.body,
          docId: source.id,
          docTitle: source.title,
          sectionId: sourceSection.id,
          sectionTitle: sourceSection.title,
          savedAt: '2026-08-13T00:00:00.000Z',
        },
      ])

      const archive = await exportLibraryToKtb(repository, { store: testStore,
        now: '2026-08-13T00:01:00.000Z',
        appVersion: '0.0.0',
      })

      await clearRepository()
      localStorage.clear()
      const existing = makeDoc({ id: source.id, title: 'Existing destination document' })
      await repository.save(existing)

      await importKtbIntoLibrary(serializeKtb(archive), repository, { store: testStore,
        newId: sequentialIds('production-import'),
      })

      expect(await repository.get(source.id)).toEqual(existing)
      const importedSummary = (await repository.list()).find((summary) => summary.id !== source.id)
      if (!importedSummary) throw new Error('the production import is missing')
      const imported = await repository.get(importedSummary.id)
      if (!imported) throw new Error('the imported production document cannot be opened')
      const importedSection = imported.sections[0]
      if (!importedSection) throw new Error('the imported production section is missing')

      expect(listVersions(imported.id)).toHaveLength(1)
      expect(listVersions(imported.id)[0]?.snapshot.id).toBe(imported.id)
      expect(listCuts(imported.id)[0]).toMatchObject({ docId: imported.id, title: 'Removed' })
      expect(listCuts(imported.id)[0]?.section.id).not.toBe('removed-production-section')
      expect(readTakes(imported.id).anchors[0]?.sectionId).toBe(importedSection.id)
      expect(readTakes(imported.id).takes[0]).toMatchObject({ id: 'production-take', anchorId: 'production-anchor' })
      expect(readSavedLines()).toMatchObject([
        { docId: imported.id, sectionId: importedSection.id, text: sourceSection.body },
      ])
    } finally {
      await clearRepository()
      localStorage.clear()
    }
  })
})

describe('one-Project .ktb copy', () => {
  it('uses the visible working document and carries every selected-Project state category', async () => {
    const stored = makeDoc({ id: 'dirty', projectId: 'series', sections: [{ id: 'dirty-section', title: 'Old', body: 'stored' }] })
    const visible = { ...stored, title: 'عنوان Title', sections: [{ ...stored.sections[0]!, title: 'بداية', body: 'visible عربي' }] }
    const project = {
      ...createProject({ id: 'series', now: '2026-08-13T00:00:00.000Z', title: 'مشروع Project' }),
      documentIds: [stored.id],
      sharedMaterials: [{ id: 'shared-material', title: 'Shared', sources: [{ id: 's1', text: 'source' }], body: 'context' }],
    }
    const version = makeVersion(stored.id, 'dirty-version')
    const cut: KtbCut = {
      id: 'dirty-cut', docId: stored.id,
      section: { id: 'removed-section', title: 'Removed', body: 'kept' },
      title: 'Removed', preview: 'kept', cutAt: stored.updatedAt,
    }
    const takes: DocTakes = {
      anchors: [{ id: 'dirty-anchor', sectionId: 'dirty-section', text: 'visible عربي', currentId: null }],
      takes: [{ id: 'dirty-take', anchorId: 'dirty-anchor', text: 'بديل', preview: 'بديل', name: '', note: '', createdAt: stored.updatedAt, state: 'kept' }],
    }
    const bundle = await exportProjectToKtb(memoryRepo([stored]), { store: testStore,
      now: '2026-08-13T00:00:00.000Z', appVersion: '0.0.0', project, visibleDocument: visible,
      listVersions: () => [version], listCuts: () => [cut], readTakes: () => takes,
      readSavedLines: () => [{ id: 'dirty-line', text: 'سطر', docId: stored.id, docTitle: stored.title, sectionId: 'dirty-section', sectionTitle: 'Old', savedAt: stored.updatedAt }],
    })
    expect(bundle.documents).toEqual([visible])
    expect(bundle.project.sharedMaterials).toEqual(project.sharedMaterials)
    expect(bundle.materials).toEqual(project.sharedMaterials)
    expect(bundle.versions[stored.id]).toEqual([version])
    expect(bundle.cuts?.[stored.id]).toEqual([cut])
    expect(bundle.takes?.[stored.id]).toEqual(takes)
    expect(bundle.savedLines).toHaveLength(1)
  })

  it('round-trips one stable comment identity from saved History into its Cut and rejects conflicts', async () => {
    const section = { id: 'commented-section', title: 'Opening', body: 'one two three' }
    const comment = {
      id: 'stable-comment', body: 'Keep this note', state: 'open' as const,
      createdAt: '2026-08-13T00:00:00.000Z', updatedAt: '2026-08-13T00:00:00.000Z',
      anchor: {
        id: 'stable-comment-anchor', sectionId: section.id, start: 0, end: 3,
        quote: 'one', prefix: '', suffix: ' two three', state: 'attached' as const,
      },
    }
    const saved = makeDoc({ id: 'commented-doc', projectId: 'series', sections: [section], comments: [comment] })
    const current = { ...saved, sections: [], comments: undefined }
    const version = { ...makeVersion(saved.id, 'commented-version'), snapshot: structuredClone(saved) }
    const cut: KtbCut = {
      id: 'commented-cut', docId: saved.id, section: structuredClone(section),
      title: section.title, preview: section.body, cutAt: '2026-08-13T01:00:00.000Z',
      comments: [structuredClone(comment)],
    }
    const project = {
      ...createProject({ id: 'series', now: '2026-08-13T00:00:00.000Z' }),
      documentIds: [saved.id],
    }

    const exported = await exportProjectToKtb(memoryRepo([current]), { store: testStore,
      now: '2026-08-13T02:00:00.000Z', appVersion: '0.0.0', project,
      listVersions: () => [version], listCuts: () => [cut], readSavedLines: () => [],
    })
    const roundTripped = parseKtb(serializeKtb(exported))
    expect(roundTripped.versions[saved.id]?.[0]?.snapshot.comments?.[0]).toEqual(comment)
    expect(roundTripped.cuts?.[saved.id]?.[0]?.comments?.[0]).toEqual(comment)

    const conflictingCut = structuredClone(cut)
    conflictingCut.comments![0]!.anchor.id = 'conflicting-anchor'
    await expect(exportProjectToKtb(memoryRepo([current]), { store: testStore,
      now: '2026-08-13T02:00:00.000Z', appVersion: '0.0.0', project,
      listVersions: () => [version], listCuts: () => [conflictingCut], readSavedLines: () => [],
    })).rejects.toThrow(KtbFormatError)

    // One section cut twice is written once; a file that holds it twice is still refused.
    const twice = { ...structuredClone(cut), id: 'duplicate-comment-cut' }
    const once = await exportProjectToKtb(memoryRepo([current]), { store: testStore,
      now: '2026-08-13T02:00:00.000Z', appVersion: '0.0.0', project,
      listVersions: () => [version],
      listCuts: () => [cut, twice],
      readSavedLines: () => [],
    })
    expect(once.cuts?.[saved.id]).toEqual([cut])
    expect(() => validateKtbAggregate({ ...once, cuts: { [saved.id]: [cut, twice] } })).toThrow(KtbFormatError)
  })

  it('exports only the selected Project, in validated Project order, then imports one fresh copy', async () => {
    const series = {
      ...createProject({ id: 'series', now: '2026-02-01T00:00:00.000Z', title: 'The Column' }),
      documentIds: ['c', 'b'],
    }
    const source = memoryRepo([
      makeDoc({ id: 'a', sections: [{ id: 'a-s1', title: 'Other', body: 'unrelated' }] }),
      makeDoc({ id: 'b', projectId: 'series', sections: [{ id: 'b-s1', title: 'B', body: 'b' }], materials: [{ id: 'b-m1', title: 'B source', sources: [], body: '' }] }),
      makeDoc({ id: 'c', projectId: 'series', sections: [{ id: 'c-s1', title: 'C', body: 'c' }], materials: [{ id: 'c-m1', title: 'C source', sources: [], body: '' }] }),
    ])
    const bundle = await exportProjectToKtb(source, { store: testStore,
      now: '2026-06-01T00:00:00.000Z',
      appVersion: '0.0.0',
      project: series,
      listVersions: () => [],
      readSavedLines: () => [],
    })
    expect(bundle.project.id).toBe('series')
    expect(bundle.documents.map((document) => document.id)).toEqual(['c', 'b'])
    expect(bundle.documents.some((document) => document.id === 'a')).toBe(false)

    const documents = memoryRepo()
    const projects = memoryProjects()
    const result = await importKtbIntoLibrary(serializeKtb(bundle), documents, { store: testStore,
      newId: sequentialIds(),
      appendVersion: () => undefined,
      projectRepository: projects,
    })
    const [project] = await projects.list()
    expect(result).toEqual({ imported: 2, projectsCreated: 1, leftOut: 0, projectIds: [project?.id] })
    expect(project?.title).toBe('The Column')
    expect(project?.id).not.toBe('series')
    const summaries = await documents.list()
    expect(project?.documentIds).toHaveLength(2)
    expect(summaries.every((document) => document.projectId === project?.id)).toBe(true)
    expect(groupDocumentsByProject(summaries, [project!])[0]?.documents.map((document) => document.id)).toEqual(project?.documentIds)
  })

  it('rejects an ambiguous old whole-Library archive before writing', async () => {
    const bundle = await exportLibraryToKtb(memoryRepo([makeDoc({ id: 'a' })]), { store: testStore,
      now: '2026-06-01T00:00:00.000Z',
      appVersion: '0.0.0',
      projects: withDefaultProject([
        createProject({ id: 'series', now: '2026-02-01T00:00:00.000Z' }),
      ]),
    })
    const destination = memoryRepo()
    await expect(importKtbIntoLibrary(serializeKtb(bundle), destination, { store: testStore })).rejects.toThrow(/more than one Project/)
    expect(await destination.list()).toEqual([])
  })
})

describe('.ktb round-trip WITHOUT projects (an older file still imports)', () => {
  /** Exactly what a pre-projects Katib wrote: no `projects`, no `projectId` anywhere. */
  const oldFile = JSON.stringify({
    ktbFormatVersion: 1,
    app: 'katib-studio',
    appVersion: '0.0.0',
    project: {
      id: 'p',
      title: 'My Library',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      documentIds: ['a', 'b'],
      sharedMaterials: [],
    },
    documents: [
      makeDoc({ id: 'a' }),
      makeDoc({ id: 'b', sections: [
        { id: 'b-s1', title: 'Opening', body: 'one two three' },
        { id: 'b-s2', title: 'Turn', body: 'four five' },
      ], materials: [{ id: 'b-m1', title: 'Source', sources: [{ id: 's1', text: 'url' }], body: 'note' }] }),
    ],
    materials: [],
    versions: {},
  })

  it('repairs the unambiguous wrapper as one fresh Project copy', async () => {
    const documents = memoryRepo()
    const projects = memoryProjects()
    const result = await importKtbIntoLibrary(oldFile, documents, { store: testStore,
      newId: sequentialIds(),
      appendVersion: () => undefined,
      projectRepository: projects,
    })

    expect(result).toEqual({ imported: 2, projectsCreated: 1, leftOut: 0, projectIds: (await projects.list()).map((project) => project.id) })
    expect(await projects.list()).toHaveLength(1)
    const groups = groupDocumentsByProject(
      await documents.list(),
      withDefaultProject(await projects.list()),
    )
    expect(groups).toHaveLength(2)
    expect(groups[1]?.documents).toHaveLength(2)
  })

  it('files every imported document under the same fresh Project id', async () => {
    const documents = memoryRepo()
    await importKtbIntoLibrary(oldFile, documents, { store: testStore,
      newId: sequentialIds(),
      appendVersion: () => undefined,
      projectRepository: memoryProjects(),
    })
    const summaries = await documents.list()
    expect(new Set(summaries.map((summary) => summary.projectId)).size).toBe(1)
    expect(summaries[0]?.projectId).toBeDefined()
  })

  it('drops the grouping (rather than orphaning a document) when no projects store is given', async () => {
    const documents = memoryRepo()
    await importKtbIntoLibrary(oldFile, documents, { store: testStore,
      newId: sequentialIds(),
      appendVersion: () => undefined,
    })
    const [only] = await documents.list()
    expect(only?.projectId).toBeUndefined()
  })
})

describe('exportLibraryToKtb (projects)', () => {
  it('writes the projects list into the file, and the parse reads it back', async () => {
    const bundle = await exportLibraryToKtb(memoryRepo([makeDoc({ id: 'a' })]), { store: testStore,
      now: '2026-06-01T00:00:00.000Z',
      appVersion: '0.0.0',
      listVersions: () => [],
      projects: withDefaultProject([createProject({ id: 'series', now: '2026-02-01T00:00:00.000Z', title: 'Series' })]),
    })
    expect(parseKtb(serializeKtb(bundle)).projects?.map((p) => p.title)).toEqual([
      'Notebook',
      'Series',
    ])
  })

  it('writes an empty projects list when the library has never made one', async () => {
    const bundle = await exportLibraryToKtb(memoryRepo([makeDoc({ id: 'a' })]), { store: testStore,
      now: '2026-06-01T00:00:00.000Z',
      appVersion: '0.0.0',
      listVersions: () => [],
    })
    expect(bundle.projects).toEqual([])
  })
})

describe('suggestedKtbFileName', () => {
  it('builds a safe .ktb filename from the project title', () => {
    expect(suggestedKtbFileName('My Library')).toBe('My Library.ktb')
    expect(suggestedKtbFileName('  ')).toBe('katib-project.ktb')
    expect(suggestedKtbFileName('a/b:c*?')).toBe('abc.ktb')
  })
})

describe('a material that keeps its file travels with its bytes (ADR 0244 §1)', () => {
  // "%PDF-1.7", which base64 writes as JVBERi0xLjc=.
  const pdf = (): ArrayBuffer => new Uint8Array([37, 80, 68, 70, 45, 49, 46, 55]).buffer
  const file = { name: 'INSAG-7.pdf', type: 'application/pdf', size: 8, key: 'file-pdf' }
  const kept = (): StudioDocument =>
    makeDoc({
      id: 'kept',
      projectId: 'series',
      materials: [{ id: 'm-pdf', title: 'INSAG-7.pdf', sources: [], body: '', file }],
    })
  const series = (): Project => {
    const project = createProject({ title: 'Series', now: '2026-01-01T00:00:00.000Z', id: 'series' })
    project.documentIds = ['kept']
    return project
  }

  it('writes the bytes into the file, and a copy made from it has them', async () => {
    const source = createMemoryStorage()
    await source.materialFiles.put('file-pdf', { type: 'application/pdf', bytes: pdf() })
    const bundle = await exportProjectToKtb(memoryRepo([kept()]), {
      store: source, now: '2026-01-01T00:00:00.000Z', appVersion: 'test', project: series(),
    })
    expect(bundle.materialFiles).toEqual({ 'file-pdf': { type: 'application/pdf', data: 'JVBERi0xLjc=' } })

    const destination = createMemoryStorage()
    const repository = memoryRepo()
    await importKtbIntoLibrary(serializeKtb(bundle), repository, { store: destination, newId: sequentialIds('copy') })
    const [summary] = await repository.list()
    const copy = await repository.get(summary!.id)
    expect(copy?.materials?.[0]?.file).toEqual(file)
    const bytes = (await destination.materialFiles.get('file-pdf'))?.bytes
    expect([...new Uint8Array(bytes ?? new ArrayBuffer(0))]).toEqual([...new Uint8Array(pdf())])
  })

  it('carries the bytes a History version names, and from a whole-library copy too', async () => {
    const source = createMemoryStorage()
    await source.materialFiles.put('file-old', { type: 'image/png', bytes: new Uint8Array([1, 2]).buffer })
    const older = { ...makeVersion('kept', 'v-old'), snapshot: makeDoc({ id: 'kept', materials: [
      { id: 'm-png', title: 'map.png', sources: [], body: '', file: { name: 'map.png', type: 'image/png', size: 2, key: 'file-old' } },
    ] }) }
    const bundle = await exportLibraryToKtb(memoryRepo([makeDoc({ id: 'kept' })]), {
      store: source, now: '2026-01-01T00:00:00.000Z', appVersion: 'test', listVersions: () => [older],
    })
    expect(bundle.materialFiles).toEqual({ 'file-old': { type: 'image/png', data: 'AQI=' } })
  })

  it("keeps this device's bytes for a key it already holds, and writes no bytes for a file with none", async () => {
    const source = createMemoryStorage()
    await source.materialFiles.put('file-pdf', { type: 'application/pdf', bytes: pdf() })
    const bundle = await exportProjectToKtb(memoryRepo([kept()]), {
      store: source, now: '2026-01-01T00:00:00.000Z', appVersion: 'test', project: series(),
    })
    const here = createMemoryStorage()
    await here.materialFiles.put('file-pdf', { type: 'application/pdf', bytes: new Uint8Array([7]).buffer })
    await importKtbIntoLibrary(serializeKtb(bundle), memoryRepo(), { store: here, newId: sequentialIds('again') })
    expect([...new Uint8Array((await here.materialFiles.get('file-pdf'))!.bytes)]).toEqual([7])

    const plain = await exportProjectToKtb(memoryRepo([makeDoc({ id: 'kept', projectId: 'series' })]), {
      store: source, now: '2026-01-01T00:00:00.000Z', appVersion: 'test', project: series(),
    })
    expect('materialFiles' in plain).toBe(false)
  })
})
