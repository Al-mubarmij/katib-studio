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
import { buildProjectSeed, collectionsView, documentChanges, readDocument, readProjectContent, type LocalProjectContent } from '@katib/core/sharedProject'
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

  const cells = (rows: readonly number[]) => rows.flatMap((row) => ['seen', 'on-screen', 'said'].map((role) => ({ id: `${role}${row}`, role, title: '', body: `${role} in ${row}` })))

  it('sends the parts of a row that moved the last of them first, so they stand together at every place (ADR 0258)', () => {
    const film = document('film', { sections: cells([1, 2, 3, 4]) })
    for (const rows of [[1, 3, 2, 4], [2, 3, 4, 1], [4, 1, 2, 3], [2, 1, 3, 4]]) {
      const next = { ...film, sections: cells(rows) }
      const { tr, moves } = manuscriptCodec.patch(EditorState.create({ doc: manuscriptCodec.toManuscript(film) }), next)
      expect(tr, rows.join()).toBeNull()
      expect(moves, rows.join()).toHaveLength(3)
      // As the server makes each: out of its place, and in before the one named.
      const order = film.sections.map(({ id }) => id)
      for (const { sectionId, before } of moves) {
        order.splice(order.indexOf(sectionId), 1)
        order.splice(before === null ? order.length : order.indexOf(before), 0, sectionId)
      }
      expect(order, rows.join()).toEqual(next.sections.map(({ id }) => id))
    }
  })

  it('puts in many rows at once and leaves the page others write on where it stands (ADR 0258)', () => {
    const film = document('film', { sections: cells([1, 2]) })
    const next = { ...film, sections: cells([1, 3, 4, 5, 6, 7, 2]) }
    const { tr } = manuscriptCodec.patch(EditorState.create({ doc: manuscriptCodec.toManuscript(film) }), next)
    expect(manuscriptCodec.read(tr!.doc).sections.map(({ id }) => id)).toEqual(next.sections.map(({ id }) => id))
    // A place in the last cell goes with its words, where a page parsed again would lose it.
    const was = manuscriptCodec.toManuscript(film)
    const at = was.content.size - 4
    expect(tr!.doc.textBetween(tr!.mapping.map(at) - 3, tr!.mapping.map(at))).toBe(was.textBetween(at - 3, at))
  })

  it('a studio that has never heard of a film’s table keeps what it does not know, whatever it writes (ADR 0258)', () => {
    // A tab of the app from before a part had `speaker` reads it as it reads any field it has no name for.
    const film = document('film', { formatId: 'format.instagram-reel', sections: cells([1, 2]).map((cell) => (cell.id === 'said1' ? { ...cell, speaker: 'Maha', plannedSeconds: 3, fromLater: { any: 'thing' } } : cell)) })
    const seed = JSON.parse(JSON.stringify(buildProjectSeed({ ...content(), documents: [film], cuts: {}, takes: {}, savedLines: [] }, (doc) => manuscriptCodec.toManuscript(doc).toJSON()))) as ReturnType<typeof buildProjectSeed>
    const view = collectionsView(seed.collections)
    const read = readDocument(view, 'film', manuscriptCodec.read(canvasSchema.nodeFromJSON(seed.documents[0]!.doc)))!
    expect(read.sections).toEqual(film.sections)
    // It retitles the cell, gives it a keyword and writes in it, as it does to any part.
    const written = { ...read, sections: read.sections.map((cell) => (cell.id === 'said1' ? { ...cell, body: 'New words.', threads: ['price'] } : cell)) }
    const ops = documentChanges(view, written, () => 'new', read)
    const sent = ops.filter(({ collection, id }) => collection === 'sections' && id === 'film:said1')
    expect(sent.map((op) => ('properties' in op ? op.properties : null))).toEqual([{ threads: ['price'] }])
    // And what it does not write is not sent at all, the other cells among them.
    expect(ops.filter(({ collection }) => collection === 'sections')).toHaveLength(1)
  })
})
