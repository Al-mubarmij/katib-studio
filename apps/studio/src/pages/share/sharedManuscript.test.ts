/**
 * The round trip through the real canvas (S-6a brief, "The proof"): a project with several
 * documents and every kind of record is seeded exactly as S-5 seeds it (`buildProjectSeed`,
 * each manuscript through `docToProse`), sent as JSON, and read back (`readProjectContent`,
 * each manuscript read by `snapshotProse` off the canvas schema's own document) — and is the
 * project it was. Then the codec's patch: a change made outside the canvas becomes one
 * transaction, and a section that only moved becomes a move for the server to make.
 */
import { describe, expect, it } from 'vitest'
import { EditorState } from 'prosemirror-state'
import type { Project, StudioDocument } from '@katib/core'
import { canvasSchema } from '@katib/core/canvasSchema'
import { buildProjectSeed, collectionsView, readProjectContent, type LocalProjectContent } from '@katib/core/sharedProject'
import { manuscriptCodec } from './sharedManuscript'

const AT = '2026-09-24T10:00:00.000Z'

function document(id: string, extra: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id,
    title: `Document ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: `${id}-s1`, role: 'hook', title: 'Hook', body: 'The opening line.\nA soft break.', marks: [{ kind: 'bold', start: 4, end: 11 }], reel: true, threads: ['A'] },
      { id: `${id}-s2`, title: 'Body', body: 'One paragraph.\n\n\nAnother, after three.', paragraphDirections: [{ start: 17, end: 38, dir: 'rtl' }] },
      { id: `${id}-s3`, title: '', body: '' },
    ],
    projectId: 'p1',
    notes: 'Notes',
    target: { minutes: 8 },
    comments: [{ id: 'c1', anchor: { sectionId: `${id}-s2` } as never, body: 'Check this', state: 'open', createdAt: AT, updatedAt: AT }],
    materials: [{ id: 'm1', title: 'Source', sources: [], body: 'Quoted' }],
    links: [{ id: 'l1', materialId: 'm1', sectionId: `${id}-s1` } as never],
    promises: [{ id: 'p1', text: 'A promise' } as never],
    heldBeats: [{ id: 'h1', sectionId: `${id}-s1`, durationSeconds: 2 } as never],
    breathMarks: [{ id: 'b1', sectionId: `${id}-s2`, at: 3 } as never],
    markedPassages: [{ id: 'mp1', keywords: ['x'] } as never],
    dismissedFindings: [{ grain: 'passage', check: 'long-sentence', text: 'x' } as never],
    worries: [{ id: 'w1', text: 'Too long?' } as never],
    constraints: [{ id: 'no-adverbs' } as never],
    translations: [{ id: 't-ar', lang: 'ar' } as never],
    createdAt: AT,
    updatedAt: AT,
    ...extra,
  }
}

const PROJECT: Project = {
  id: 'p1',
  title: 'Episode 12',
  createdAt: AT,
  updatedAt: AT,
  documentIds: ['d1', 'd2'],
  sharedMaterials: [{ id: 'sm1', title: 'Archive', sources: [], body: 'Notes on the archive' }],
  sharedId: 'srv-1',
}

function content(): LocalProjectContent {
  return {
    project: PROJECT,
    documents: [document('d1'), document('d2', { title: 'وثيقة', status: 'revised' })],
    takes: {
      d1: {
        anchors: [{ id: 'a1', sectionId: 'd1-s1', text: 'The opening line.', currentId: 't1' }],
        takes: [{ id: 't1', anchorId: 'a1', text: 'Another opening.', preview: 'Another opening.', name: 'B', note: '', createdAt: AT, state: 'kept' }],
      },
    },
    cuts: { d2: [{ id: 'cut1', docId: 'd2', section: { id: 'gone', title: 'Gone', body: 'Cut text' }, title: 'Gone', preview: 'Cut text', cutAt: AT } as never] },
    savedLines: [{ id: 'sl1', text: 'A line', docId: 'd1', docTitle: 'Document d1', sectionId: null, sectionTitle: '', savedAt: AT }],
  }
}

describe('a shared project read back through the canvas', () => {
  it('is the project it was: seeded as S-5 seeds it, sent as JSON, read back', () => {
    const start = content()
    const seed = JSON.parse(JSON.stringify(buildProjectSeed(start, (doc) => manuscriptCodec.toManuscript(doc).toJSON()))) as ReturnType<typeof buildProjectSeed>
    const manuscripts = new Map(seed.documents.map((entry) => [entry.documentId, canvasSchema.nodeFromJSON(entry.doc)]))
    const read = readProjectContent(
      collectionsView(seed.collections),
      (documentId) => {
        const doc = manuscripts.get(documentId)
        return doc ? manuscriptCodec.read(doc) : null
      },
      'srv-1',
    )
    expect(read).toEqual(start)
  })
})

describe('a change made outside the canvas', () => {
  const doc = document('d1')
  const state = () => EditorState.create({ doc: manuscriptCodec.toManuscript(doc) })

  it('is nothing when the manuscript already holds it', () => {
    expect(manuscriptCodec.patch(state(), doc)).toEqual({ tr: null, moves: [] })
  })

  it('becomes one transaction, and the manuscript then holds it', () => {
    const next = { ...doc, sections: [{ ...doc.sections[0]!, body: 'A new opening.', marks: [] }, ...doc.sections.slice(1)] }
    const { tr, moves } = manuscriptCodec.patch(state(), next)
    expect(moves).toEqual([])
    expect(manuscriptCodec.read(tr!.doc).sections[0]!.body).toBe('A new opening.')
  })

  it('leaves a section that only moved to the server, as a move', () => {
    const [s1, s2, s3] = doc.sections
    const next = { ...doc, sections: [s2!, s3!, s1!] }
    const { tr, moves } = manuscriptCodec.patch(state(), next)
    expect(moves).toEqual([{ sectionId: 'd1-s1', before: null }])
    expect(tr).toBeNull()
  })
})
