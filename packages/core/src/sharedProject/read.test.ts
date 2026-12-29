import { describe, expect, it } from 'vitest'
import { answerExample, countedOf } from '../count'
import { withQuestion } from '../catchUp'
import type { StudioDocument } from '../document'
import { projectLexiconOf, withProjectLexicon, type LexiconEntry } from '../lexicon'
import { mergeLexiconEntries, splitLexiconSpelling } from '../lexiconMerge'
import { fieldWordsOf, senderOf, withFieldWords, withSender } from '../mergeFields'
import { owedOf, setOwing } from '../owes'
import { dayNotesOf, withDayNote } from '../posts'
import { withFolder, withFolderAt, withOtherLanguage, withoutFolder, withPagesIn } from '../pageFolders'
import { folderOf, foldersOf, otherLanguageOf } from '../pageOrder'
import type { Project } from '../project'
import { RecordsStore, type RecordOp } from './records'
import {
  assignOrder,
  collectionsView,
  documentChanges,
  projectChanges,
  projectContents,
  projectDocumentIds,
  projectEntryChanges,
  readDocument,
  readProject,
  readProjectContent,
  readTakes,
  readVersions,
  removeDocumentChanges,
  takesChanges,
  versionChanges,
  type Manuscript,
  type RecordsView,
} from './read'
import { projectRecords, type LocalProjectContent } from './seed'

const AT = '2026-09-23T10:00:00.000Z'

/** A document holding something in every list and every record field a writer fills. */
function document(id: string, extra: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id,
    title: `Document ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: 's1', title: 'Hook', body: 'The opening.', role: 'hook', reel: true, threads: ['A'], read: { seconds: 4, words: 2, on: '2026-12-23', mark: 7, by: { id: 'u1', name: 'Lina' } }, marks: [{ kind: 'bold', start: 0, end: 3 }] },
      { id: 's2', title: 'Body', body: 'The rest.\n\nMore.', paragraphDirections: [{ start: 11, end: 16, dir: 'rtl' }] },
    ],
    projectId: 'p1',
    notes: 'Notes here',
    packaging: { title: 'A title' } as never,
    target: { minutes: 8 } as never,
    beatSheet: ['a'],
    comments: [
      { id: 'c1', anchor: { sectionId: 's2' } as never, body: 'Check this', state: 'open', createdAt: AT, updatedAt: AT },
      { id: 'c2', anchor: { sectionId: 's1' } as never, body: 'And this', state: 'resolved', createdAt: AT, updatedAt: AT },
    ],
    materials: [{ id: 'm1', title: 'Source', sources: [], body: 'Quoted' }],
    links: [{ id: 'l1', materialId: 'm1', sectionId: 's1' } as never],
    promises: [{ id: 'p1', text: 'A promise' } as never],
    motifs: [{ id: 'mo1', phrase: 'the blue door', restSeconds: 90 } as never],
    usual: [{ id: 'u1', in: ['title'], ends: '2027-03-21', words: 'Wednesday' } as never],
    keptPromises: [{ id: 'k1' } as never],
    heldBeats: [{ id: 'h1', sectionId: 's1', durationSeconds: 2 } as never],
    breathMarks: [{ id: 'b1', sectionId: 's2', at: 3 } as never],
    passageLinks: [{ id: 'pl1' } as never],
    markedPassages: [{ id: 'mp1', keywords: ['x'] } as never],
    dismissedFindings: [{ grain: 'passage', check: 'long-sentence', text: 'x' } as never, { grain: 'section', check: 'x', text: 'y' } as never],
    worries: [{ id: 'w1', text: 'Too long?' } as never],
    constraints: [{ id: 'no-adverbs' } as never],
    piles: [{ id: 'pi1', name: 'Flats', day: '2026-12-27' }],
    counted: [{ id: 'ex1', pile: 'pi1', text: 'Two rooms', answer: 'yes' }, { id: 'ex2', pile: 'pi1', text: 'One room' }],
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
  documentIds: ['d1', 'd2', 'd3'],
  sharedMaterials: [{ id: 'sm1', title: 'Archive', sources: [], body: 'Notes on the archive' }],
  metadata: { brief: { goal: 'Explain it' } } as never,
  sharedId: 'server-1',
}

function content(): LocalProjectContent {
  return {
    project: PROJECT,
    documents: [document('d1'), document('d2', { comments: undefined, constraints: [{ id: 'no-adverbs' } as never] }), document('d3', { sections: [{ id: 's1', title: '', body: '' }] })],
    takes: {
      d1: {
        anchors: [{ id: 'a1', sectionId: 's1', text: 'The opening.', currentId: 't1' }, { id: 'a2', sectionId: null, text: 'Gone', currentId: null }],
        takes: [{ id: 't1', anchorId: 'a1', text: 'Another opening.', preview: 'Another opening.', name: '', note: '', createdAt: AT, state: 'kept' }],
      },
    },
    cuts: { d2: [{ id: 'cut2', docId: 'd2' } as never, { id: 'cut1', docId: 'd2' } as never] },
    savedLines: [
      { id: 'sl1', text: 'A line', docId: 'd1', docTitle: 'Document d1', sectionId: 's1', sectionTitle: 'Hook', savedAt: AT },
      { id: 'sl2', text: 'Another', docId: 'd1', docTitle: 'Document d1', sectionId: null, sectionTitle: '', savedAt: AT },
      { id: 'sl3', text: 'Third', docId: 'd2', docTitle: 'Document d2', sectionId: 's2', sectionTitle: 'Body', savedAt: AT },
    ],
  }
}

/** A document's manuscript, as the canvas carries it. */
function manuscriptOf(doc: StudioDocument): Manuscript {
  return {
    title: doc.title,
    sections: doc.sections.map(({ id, role, title, body, marks, paragraphDirections }) => ({ id, role, title, body, marks, paragraphDirections })),
  }
}

/** The server: every op applied in order, as the project object applies them. */
function server(start: LocalProjectContent) {
  const store = new RecordsStore()
  store.restore({ collections: projectRecords(start) })
  const view: RecordsView = {
    record: (collection, id) => store.get(collection, id),
    recordIds: (collection) => store.ids(collection),
  }
  return { store, view, apply: (ops: readonly RecordOp[]) => ops.forEach((op) => store.apply(op)) }
}

let counter = 0
const newKey = () => `k${(counter += 1)}`

describe('reading a shared project back', () => {
  it('is the exact inverse of the seed: a project seeded and read back is the project it was', () => {
    const start = content()
    const view = collectionsView(projectRecords(start))
    const byId = new Map(start.documents.map((doc) => [doc.id, doc]))
    const read = readProjectContent(view, (id) => (byId.has(id) ? manuscriptOf(byId.get(id)!) : null), 'server-1')
    expect(read).toEqual(start)
  })

  it('reads a comment\'s replies back as they were seeded (S-9)', () => {
    const start = content()
    const replies = [
      { id: 'r1', body: 'Yes', createdAt: AT, updatedAt: AT, author: { id: 'ben', name: 'Ben' }, mentions: [{ id: 'ana', name: 'Ana' }] },
      { id: 'r0', body: 'Later', createdAt: '2026-09-23T11:00:00.000Z', updatedAt: '2026-09-23T11:00:00.000Z' },
    ]
    const d1 = start.documents[0]!
    const withReplies: LocalProjectContent = {
      ...start,
      documents: [{ ...d1, comments: [{ ...d1.comments![0]!, mentions: [{ id: 'ben', name: 'Ben' }], replies }, d1.comments![1]!] }, ...start.documents.slice(1)],
    }
    const view = collectionsView(projectRecords(withReplies))
    const byId = new Map(withReplies.documents.map((doc) => [doc.id, doc]))
    expect(readProjectContent(view, (id) => (byId.has(id) ? manuscriptOf(byId.get(id)!) : null), 'server-1')).toEqual(withReplies)
  })

  it('reads what the project holds: its documents, and the newest of their change times (ACCT-3)', () => {
    const later = '2026-09-24T09:00:00.000Z'
    const start = content()
    const { view, apply } = server({ ...start, documents: start.documents.map((doc) => (doc.id === 'd2' ? { ...doc, updatedAt: later } : doc)) })
    expect(projectContents(view)).toEqual({ documentCount: 3, lastWorkedAt: later })
    apply(removeDocumentChanges(view, 'd2'))
    expect(projectContents(view)).toEqual({ documentCount: 2, lastWorkedAt: AT })
    expect(projectContents(collectionsView({}))).toEqual({ documentCount: 0, lastWorkedAt: null })
  })

  it('reads a removed property as absent, and keeps a null the studio\'s own type holds', () => {
    const { view, apply } = server(content())
    apply([{ op: 'set', collection: 'document', id: 'd1', properties: { notes: null } }])
    expect(readDocument(view, 'd1', manuscriptOf(document('d1')))).not.toHaveProperty('notes')
    expect(readTakes(view, 'd1').anchors[1]).toEqual({ id: 'a2', sectionId: null, text: 'Gone', currentId: null })
  })
})

describe('writing the studio\'s changes as record changes', () => {
  it('changes nothing when nothing changed', () => {
    const start = content()
    const { view } = server(start)
    for (const doc of start.documents) expect(documentChanges(view, doc, newKey)).toEqual([])
    expect(projectChanges(view, start.project, newKey)).toEqual([])
    expect(takesChanges(view, 'd1', start.takes.d1!, newKey)).toEqual([])
  })

  it('adds a comment as a new record at the end, and reads back what was written', () => {
    const start = content()
    const { view, apply } = server(start)
    const before = start.documents[0]!
    const next: StudioDocument = {
      ...before,
      updatedAt: '2026-09-24T09:00:00.000Z',
      comments: [...before.comments!, { id: 'c3', anchor: { sectionId: 's1' } as never, body: 'New', state: 'open', createdAt: AT, updatedAt: AT }],
    }
    const ops = documentChanges(view, next, newKey, before)
    expect(ops.map((op) => [op.op, op.collection])).toEqual([
      ['set', 'document'],
      ['create', 'comments'],
    ])
    apply(ops)
    expect(readDocument(view, 'd1', manuscriptOf(next))).toEqual(next)
  })

  it('removes a property with null, and brings back a deleted element under a new record', () => {
    const start = content()
    const { view, apply } = server(start)
    const before = start.documents[0]!
    const unmarked: StudioDocument = { ...before, sections: [{ ...before.sections[0]!, reel: undefined }, before.sections[1]!], comments: [before.comments![1]!] }
    apply(documentChanges(view, unmarked, newKey, before))
    const read = readDocument(view, 'd1', manuscriptOf(unmarked))!
    expect(read.sections[0]).not.toHaveProperty('reel')
    expect(read.comments!.map((comment) => comment.id)).toEqual(['c2'])

    // Undo brings the first comment back: its old record is deleted for good, so it comes
    // back in a new one, in its old place.
    const restored = documentChanges(view, before, newKey, unmarked)
    expect(restored.find((op) => op.collection === 'comments')).toMatchObject({ op: 'create', id: expect.stringMatching(/^d1:k\d+$/) })
    apply(restored)
    expect(readDocument(view, 'd1', manuscriptOf(before))!.comments!.map((comment) => comment.id)).toEqual(['c1', 'c2'])
  })

  it('sends a reply as one property of its comment\'s record, so two replies at once both stand (S-9)', () => {
    const start = content()
    const { view, apply } = server(start)
    const before = start.documents[0]!
    const reply = (id: string, who: string) => ({ id, body: `From ${who}`, createdAt: AT, updatedAt: AT, author: { id: who, name: who } })
    const withReply = (document: StudioDocument, id: string, who: string): StudioDocument => ({
      ...document,
      comments: document.comments!.map((comment) => (comment.id === 'c1' ? { ...comment, replies: [...(comment.replies ?? []), reply(id, who)] } : comment)),
    })
    // Two people reply to the same comment from the same state; both changes land.
    const fromAna = documentChanges(view, withReply(before, 'r1', 'ana'), newKey, before)
    const fromBen = documentChanges(view, withReply(before, 'r2', 'ben'), newKey, before)
    expect(fromAna).toEqual([{ op: 'set', collection: 'comments', id: expect.any(String), properties: { 'reply:r1': reply('r1', 'ana') } }])
    apply(fromAna)
    apply(fromBen)
    const read = readDocument(view, 'd1', manuscriptOf(before))!
    expect(read.comments![0]!.replies!.map((one) => one.id)).toEqual(['r1', 'r2'])
    // Removing one sets its property to null, and the other stays.
    const both = read
    const withoutAna: StudioDocument = { ...both, comments: both.comments!.map((comment) => (comment.id === 'c1' ? { ...comment, replies: [comment.replies![1]!] } : comment)) }
    const removal = documentChanges(view, withoutAna, newKey, both)
    expect(removal).toEqual([{ op: 'set', collection: 'comments', id: expect.any(String), properties: { 'reply:r1': null } }])
    apply(removal)
    expect(readDocument(view, 'd1', manuscriptOf(before))!.comments![0]!.replies!.map((one) => one.id)).toEqual(['r2'])
  })

  it('sends whom a question is for, its day and its pages each on its own, so two who change one at once both keep theirs (ADR 0259 point 7)', () => {
    const start = content()
    const { view, apply } = server(start)
    const plain = start.documents[0]!
    apply(documentChanges(view, withQuestion(plain, 'c1', { for: { id: 'lina', name: 'Lina' }, by: '2026-03-08' }), newKey, plain))
    const before = readDocument(view, 'd1', manuscriptOf(plain))!
    // One gives it another day while the other gives it to somebody else and says what it holds up.
    const dated = documentChanges(view, withQuestion(before, 'c1', { by: '2026-03-10' }), newKey, before)
    const given = documentChanges(view, withQuestion(before, 'c1', { for: { name: 'Tareq' }, holds: ['d2'] }), newKey, before)
    expect(dated).toEqual([{ op: 'set', collection: 'comments', id: expect.any(String), properties: { by: '2026-03-10' } }])
    // And an answer comes in at the same moment.
    const replied = documentChanges(view, { ...before, comments: before.comments!.map((one) => (one.id === 'c1' ? { ...one, replies: [...(one.replies ?? []), { id: 'yes', body: 'Yes', createdAt: AT, updatedAt: AT, author: { id: 'lina', name: 'Lina' } }] } : one)) }, newKey, before)
    for (const ops of [dated, given, replied]) apply(ops)
    const read = readDocument(view, 'd1', manuscriptOf(plain))!
    expect(read.comments![0]).toMatchObject({ for: { name: 'Tareq' }, by: '2026-03-10', holds: ['d2'], replies: expect.arrayContaining([expect.objectContaining({ id: 'yes' })]) })
    // Taken away, it is not there; a studio from before it reads the comment as it always did.
    apply(documentChanges(view, withQuestion(read, 'c1', { for: null, by: null, holds: [] }), newKey, read))
    const bare = readDocument(view, 'd1', manuscriptOf(plain))!.comments![0]!
    for (const field of ['for', 'by', 'holds']) expect((bare as unknown as Record<string, unknown>)[field] ?? null).toBeNull()
  })

  it('moves an element by changing its order alone', () => {
    const start = content()
    const { view, apply } = server(start)
    const before = start.documents[0]!
    const swapped: StudioDocument = { ...before, comments: [before.comments![1]!, before.comments![0]!] }
    const ops = documentChanges(view, swapped, newKey, before)
    expect(ops).toHaveLength(1)
    expect(ops[0]).toMatchObject({ op: 'set', collection: 'comments' })
    expect(Object.keys((ops[0] as { properties: object }).properties)).toEqual(['order'])
    apply(ops)
    expect(readDocument(view, 'd1', manuscriptOf(swapped))!.comments!.map((comment) => comment.id)).toEqual(['c2', 'c1'])
  })

  it('orders the project\'s documents, adds one at the end, and takes one out', () => {
    const start = content()
    const { view, apply } = server(start)
    apply(projectChanges(view, { ...start.project, documentIds: ['d3', 'd1', 'd2'], title: 'Renamed' }, newKey, start.project))
    expect(projectDocumentIds(view)).toEqual(['d3', 'd1', 'd2'])
    apply(projectEntryChanges(view, 'd4', newKey))
    expect(projectEntryChanges(view, 'd4', newKey)).toEqual([])
    expect(projectDocumentIds(view)).toEqual(['d3', 'd1', 'd2', 'd4'])
    apply(removeDocumentChanges(view, 'd1'))
    expect(projectDocumentIds(view)).toEqual(['d3', 'd2', 'd4'])
    // Back from the Trash: a new entry, since the old one is deleted for good.
    apply(projectEntryChanges(view, 'd1', newKey))
    expect(projectDocumentIds(view)).toEqual(['d3', 'd2', 'd4', 'd1'])
    // A list that is out of date never takes out a document someone else added.
    apply(projectChanges(view, { ...start.project, documentIds: ['d1', 'd2', 'd3'] }, newKey, start.project))
    expect(projectDocumentIds(view)).toEqual(['d1', 'd2', 'd3', 'd4'])
  })

  it('keeps a note to a day, so two people writing on two days at once both keep theirs (ADR 0258)', () => {
    const start = content()
    const noted = withDayNote(start.project, '2027-03-14', 'We open')
    const { view, apply } = server({ ...start, project: noted })
    expect(dayNotesOf(readProject(view))).toEqual({ '2027-03-14': 'We open' })
    expect(readProject(view)!.metadata).toEqual(noted.metadata)
    expect(projectChanges(view, noted, newKey, noted)).toEqual([])
    // Both from the same project, neither having heard of the other's.
    const mine = projectChanges(view, withDayNote(noted, '2027-03-12', 'Left open'), newKey, noted)
    const theirs = withDayNote(withDayNote(noted, '2027-03-07', 'Lawyer reads'), '2027-03-14', '')
    apply(mine)
    apply(projectChanges(view, theirs, newKey, noted))
    expect(dayNotesOf(readProject(view))).toEqual({ '2027-03-12': 'Left open', '2027-03-07': 'Lawyer reads' })
    // One that says nothing of the days leaves them, and leaves the rest of the project's own.
    apply(projectChanges(view, { ...theirs, title: 'Renamed' }, newKey, theirs))
    expect(dayNotesOf(readProject(view))).toEqual({ '2027-03-12': 'Left open', '2027-03-07': 'Lawyer reads' })
    expect(readProject(view)!.metadata?.projectTypeId).toEqual(start.project.metadata?.projectTypeId)
  })

  it('keeps where each page stands by itself, so two people who move two pages, or tie and rename, keep both (ADR 0259 point 12)', () => {
    const start = content()
    const begun = withFolder(withFolder(start.project, 'f1', 'Page'), 'f2', 'Ads')
    const { view, apply } = server({ ...start, project: begun })
    const now = () => readProject(view)!
    expect(now().metadata).toEqual(begun.metadata)
    expect(projectChanges(view, begun, newKey, begun)).toEqual([])
    const both = (...changes: ((project: typeof begun) => typeof begun)[]) => {
      const from = now()
      for (const ops of changes.map((change) => projectChanges(view, change(from), newKey, from))) apply(ops)
    }
    // Two pages into two folders, one folder named while the other person moves it.
    both((p) => withPagesIn(p, ['d1'], 'f1'), (p) => withPagesIn(p, ['d2'], 'f2'))
    both((p) => withFolder(p, 'f2', 'الإعلانات'), (p) => withFolderAt(p, 'f2', 'f1'))
    expect([folderOf(now(), 'd1'), folderOf(now(), 'd2'), foldersOf(now())]).toEqual(['f1', 'f2', [{ id: 'f2', name: 'الإعلانات' }, { id: 'f1', name: 'Page' }]])
    // One takes a folder away while the other moves a page into it: the page stands in none, and is in it again
    // when the folder is back.
    both((p) => withoutFolder(p, 'f1'), (p) => withPagesIn(p, ['d2'], 'f1'))
    expect([folderOf(now(), 'd1'), folderOf(now(), 'd2')]).toEqual([null, null])
    both((p) => withFolder(p, 'f1', 'Page'))
    expect([folderOf(now(), 'd1'), folderOf(now(), 'd2')]).toEqual(['f1', 'f1'])
    // Both tie the same page to two others: the last to reach the server stands, and the third page is alone.
    both((p) => withOtherLanguage(p, 'd1', 'd2', { its: 'ar', others: 'en' }), (p) => withOtherLanguage(p, 'd1', 'd3', { its: 'ar', others: 'en' }))
    expect(['d1', 'd2', 'd3'].map((id) => otherLanguageOf(now(), id)?.id ?? null)).toEqual(['d3', null, 'd1'])
  })

  it('keeps what stands for a field, and who it is from, each by itself (ADR 0259)', () => {
    const start = content()
    const named = withSender(withFieldWords(start.project, '{name}', 'missing', 'there'), 'email', 'Rawa')
    const { view, apply } = server({ ...start, project: named })
    expect(readProject(view)!.metadata).toEqual(named.metadata)
    // One writes the example of the other field, the other the name the messages are from.
    const mine = projectChanges(view, withFieldWords(named, '{الاسم}', 'example', 'ريم'), newKey, named)
    apply(projectChanges(view, withSender(named, 'sms', 'روا'), newKey, named))
    apply(mine)
    const read = readProject(view)
    expect([fieldWordsOf(read, '{name}'), fieldWordsOf(read, '{الاسم}')]).toEqual([{ missing: 'there' }, { example: 'ريم' }])
    expect([senderOf(read, 'email'), senderOf(read, 'sms')]).toEqual(['Rawa', 'روا'])
  })

  it('keeps which pieces owe a line, so two people ticking at two lines both keep theirs (ADR 0259)', () => {
    const start = content()
    const kinds = [{ id: 'pages', label: 'Pages', owes: true as const }, { id: 'ads', label: 'Ads' }]
    const from = setOwing(withDayNote(start.project, '2027-03-14', 'We open'), 'Terms apply', 'ads', true, kinds)
    const { view, apply } = server({ ...start, project: from })
    expect(readProject(view)!.metadata).toEqual(from.metadata)
    const mine = projectChanges(view, setOwing(from, 'Tax is in it', 'ads', true, kinds), newKey, from)
    const theirs = projectChanges(view, setOwing(setOwing(from, 'Terms apply', 'ads', false, kinds), 'On Thursday', 'pages', false, kinds), newKey, from)
    apply(mine)
    apply(theirs)
    expect(owedOf(readProject(view))).toEqual({ 'Tax is in it': ['pages', 'ads'], 'On Thursday': [] })
    expect(dayNotesOf(readProject(view))).toEqual({ '2027-03-14': 'We open' })
  })

  it('keeps an answer to an example, so two people counting one pile both keep theirs (ADR 0261)', () => {
    const start = content()
    const ask = ['ex1', 'ex2', 'ex3'].map((id) => ({ id, pile: 'pi1', text: id }))
    const pile = document('d1', { counted: ask })
    const { view, apply } = server({ ...start, documents: [pile, ...start.documents.slice(1)] })
    const read = () => readDocument(view, 'd1', manuscriptOf(pile))!
    // Neither has heard of the other: Ana answered the first two, Ben the last two, the middle one differently.
    const ana = documentChanges(view, answerExample(answerExample(pile, 'ex1', 'yes'), 'ex2', 'yes'), newKey)
    const ben = documentChanges(view, answerExample(answerExample(pile, 'ex2', 'no'), 'ex3', 'no'), newKey)
    // An answer is one value of one record, and nothing else of the example goes with it.
    expect(ana.filter(({ collection }) => collection === 'counted')).toMatchObject([
      { op: 'set', id: 'd1:ex1', properties: { answer: 'yes' } },
      { op: 'set', id: 'd1:ex2', properties: { answer: 'yes' } },
    ])
    expect(Object.keys((ana[0] as Extract<RecordOp, { op: 'set' }>).properties)).toEqual(['answer'])
    apply(ana)
    apply(ben)
    // Both kept; where both answered one, the last to reach the server.
    expect(countedOf(read()).map(({ answer }) => answer)).toEqual(['yes', 'no', 'no'])
    // Ana takes her first back, from the page as it now is, and Ben's stay.
    apply(documentChanges(view, answerExample(read(), 'ex1', undefined), newKey))
    expect(countedOf(read()).map(({ answer }) => answer)).toEqual([undefined, 'no', 'no'])
  })

  it('keeps each folder that went by itself, so two who hand over at once both keep theirs, and Undo takes only its own (ADR 0259 point 9)', () => {
    const start = content()
    const { view, apply } = server(start)
    const before = start.project
    const went = (who: string): Pick<Project, 'handOvers' | 'wentOut'> => ({
      handOvers: [{ id: `h-${who}`, at: AT, for: who, items: ['pages'], language: 'en', pages: { d1: `d1:${who}` } }],
      wentOut: [{ id: `d1:${who}`, page: 'd1', title: 'Document d1', parts: [{ id: 's1', label: 'Hook', words: `As ${who} has it` }] }],
    })
    const fromAna = projectChanges(view, { ...before, ...went('Omar') }, newKey, before)
    const fromBen = projectChanges(view, { ...before, ...went('Sara') }, newKey, before)
    apply(fromAna)
    apply(fromBen)
    const both = readProject(view)!
    expect(both.handOvers!.map((one) => one.for).sort()).toEqual(['Omar', 'Sara'])
    expect(both.wentOut!.map((one) => one.id).sort()).toEqual(['d1:Omar', 'd1:Sara'])
    // Ana's was never sent. Her device had not heard of Ben's.
    apply(projectChanges(view, before, newKey, { ...before, ...went('Omar') }))
    expect(readProject(view)).toMatchObject(went('Sara'))
  })

  it('takes nothing away that an older studio reads past: what went out, an ad’s names and figures, and where it leads (protocol 11)', () => {
    const start = content()
    const { view, apply } = server(start)
    const metadata = { adNames: { d1: 'B-2' }, outKeys: { s1: 'cta' }, refused: { r1: { why: 'A claim', words: [] } }, adFigures: { 'd1 Cost': { said: '2,310', at: AT } } }
    const out = { handOvers: [{ id: 'h1', at: AT, for: 'Sara', items: ['pages'], language: 'en', pages: { d1: 'd1:a' } }], wentOut: [{ id: 'd1:a', page: 'd1', title: 'Ad', parts: [] }] }
    apply(projectChanges(view, { ...start.project, ...out, metadata: { ...start.project.metadata, ...metadata } }, newKey, start.project))
    apply([{ op: 'set', collection: 'document', id: 'd1', properties: { leadsTo: 'd2' } }])
    // What it holds is what it knows the names of; it writes a title, and a status.
    const read = start.project
    apply(projectChanges(view, { ...read, title: 'Renamed' }, newKey, read))
    const page = start.documents.find(({ id }) => id === 'd1')!
    apply(documentChanges(view, { ...page, status: 'final' }, newKey, page))
    expect(readProject(view)).toMatchObject({ title: 'Renamed', ...out, metadata })
    expect(view.record('document', 'd1')).toMatchObject({ status: 'final', leadsTo: 'd2' })
  })

  it('leaves what somebody else changed in the project\'s own facts when this person only wrote a day\'s note', () => {
    const start = content()
    const { view, apply } = server(start)
    const from = start.project
    apply(projectChanges(view, { ...from, metadata: { ...from.metadata, weekStarts: 'monday' } } as Project, newKey, from))
    // Mine is written from the project as it was: my note goes in, and their Monday stays.
    apply(projectChanges(view, withDayNote(from, '2027-03-14', 'We open'), newKey, from))
    expect(readProject(view)!.metadata).toMatchObject({ weekStarts: 'monday', dayNotes: { '2027-03-14': 'We open' } })
  })

  it('sends a merge of two names, and a split, as one change of the project\'s own record, and a second copy ends with the same list (ADR 0257 VD-3)', () => {
    const names: LexiconEntry[] = [
      { id: 'a', word: 'Khartoum', note: 'The capital.', aliases: ['Khartum'] },
      { id: 'b', word: 'Khartum', note: 'Where the rivers meet.', aliases: ['كرتوم'] },
      { id: 'c', word: 'Omdurman' },
    ]
    const start = content()
    const before = withProjectLexicon(start.project, names)
    const { view, apply } = server({ ...start, project: before })
    // Another device's copy, which hears each change after the server has it.
    const other = server({ ...start, project: before })
    const send = (project: Project, from: Project) => {
      const ops = projectChanges(view, project, newKey, from)
      expect(ops.map((op) => [op.op, op.collection, 'properties' in op ? Object.keys(op.properties) : []])).toEqual([['set', 'project', ['metadata']]])
      apply(ops)
      other.apply(ops)
      for (const copy of [view, other.view]) expect(projectLexiconOf(readProject(copy)!)).toEqual(projectLexiconOf(project))
    }

    const merged = withProjectLexicon(before, mergeLexiconEntries(names, 'a'))
    expect(projectLexiconOf(merged)).toEqual([
      { id: 'a', word: 'Khartoum', note: 'The capital. · Where the rivers meet.', aliases: ['Khartum', 'كرتوم'] },
      { id: 'c', word: 'Omdurman' },
    ])
    send(merged, before)
    const split = withProjectLexicon(merged, splitLexiconSpelling(projectLexiconOf(merged), 'a', 'كرتوم', 'new'))
    send(split, merged)
    expect(projectLexiconOf(readProject(other.view)!).map((entry) => entry.word)).toEqual(['Khartoum', 'كرتوم', 'Omdurman'])
    // The brief beside the list is as it was, and nothing else is sent.
    expect(readProject(other.view)!.metadata?.brief).toEqual(before.metadata?.brief)
    expect(projectChanges(view, split, newKey, split)).toEqual([])
  })

  it('keeps a document\'s versions, newest first, and reads each back whole (S-6b)', () => {
    const store = new RecordsStore()
    const older = { id: 'v1', docId: 'd1', label: 'Offline changes, 10:00', createdAt: '2026-09-24T10:00:00.000Z', wordCount: 3, note: '', snapshot: document('d1') }
    const newer = { ...older, id: 'v2', label: 'Named', createdAt: '2026-09-24T11:00:00.000Z' }
    for (const op of [...versionChanges('d1', older), ...versionChanges('d1', newer), ...versionChanges('d2', { ...older, id: 'v3', docId: 'd2' })]) store.apply(op)
    const view: RecordsView = { record: (collection, id) => store.get(collection, id), recordIds: (collection) => store.ids(collection) }
    expect(versionChanges('d1', older)).toEqual([{ op: 'create', collection: 'versions', id: 'd1:v1', properties: { ...older, documentId: 'd1' } }])
    expect(readVersions(view, 'd1')).toEqual([newer, older])
    expect(readVersions(view, 'd2').map((version) => version.id)).toEqual(['v3'])
  })

  it('keeps the keys already in order and puts new ones between their neighbours', () => {
    const keys = assignOrder(['a0', null, 'a2', 'a1', null])
    expect(keys[0]).toBe('a0')
    expect(keys[2]).toBe('a2')
    expect([...keys].sort()).toEqual(keys)
    expect(new Set(keys).size).toBe(5)
  })
})
