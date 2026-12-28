import { describe, expect, it } from 'vitest'
import {
  addDocumentToProject,
  createProject,
  DEFAULT_PROJECT_ID,
  DEFAULT_PROJECT_TITLE,
  defaultProject,
  fileDocumentInProject,
  groupDocumentsByProject,
  isDefaultProject,
  isHomeProject,
  notHome,
  projectIdOf,
  projectIsNamed,
  projectTypeIdOf,
  documentIsSetAside,
  documentReasonOf,
  liveDocumentRecordOf,
  resolveLiveDocument,
  withDocumentReason,
  withDocumentSetAside,
  withLiveDocument,
  PROJECT_LIVE_DOCUMENT_KEY,
  reconcileProjectDocumentOrder,
  removeDocumentFromProject,
  renameProject,
  reorderProjectDocuments,
  unshareProject,
  withDefaultProject,
  withProjectNamed,
  withProjectType,
  type Project,
} from './project'
import { joinHomes } from './joinHomes'

const NOW = '2026-08-12T00:00:00.000Z'

describe('createProject', () => {
  it('starts with empty documentIds and sharedMaterials', () => {
    const project = createProject({ id: 'proj-1', now: NOW })
    expect(project.documentIds).toEqual([])
    expect(project.sharedMaterials).toEqual([])
  })

  it('sets id and both timestamps from opts', () => {
    const project = createProject({ id: 'proj-1', now: NOW })
    expect(project.id).toBe('proj-1')
    expect(project.createdAt).toBe(NOW)
    expect(project.updatedAt).toBe(NOW)
  })

  it('uses opts.title when provided, else "Untitled Project"', () => {
    expect(createProject({ id: 'p', now: NOW, title: 'My Series' }).title).toBe('My Series')
    expect(createProject({ id: 'p', now: NOW }).title).toBe('Untitled Project')
  })
})

describe('reconcileProjectDocumentOrder', () => {
  it('keeps valid relative order, removes foreign/duplicate ids, and appends missing members', () => {
    const project = {
      ...createProject({ id: 'series', now: NOW }),
      documentIds: ['b', 'foreign', 'b'],
    }
    const [reconciled] = reconcileProjectDocumentOrder([project], [
      { id: 'a', projectId: 'series' },
      { id: 'b', projectId: 'series' },
      { id: 'elsewhere' },
    ])
    expect(reconciled?.documentIds).toEqual(['b', 'a'])
  })

  it('returns the same Project reference when validated order already agrees with membership', () => {
    const project = { ...createProject({ id: 'series', now: NOW }), documentIds: ['a'] }
    expect(reconcileProjectDocumentOrder([project], [{ id: 'a', projectId: 'series' }])[0]).toBe(project)
  })
})

describe('addDocumentToProject', () => {
  const base = (): Project => createProject({ id: 'proj-1', now: NOW })

  it('appends a new document id, in order', () => {
    const p = addDocumentToProject(addDocumentToProject(base(), 'a'), 'b')
    expect(p.documentIds).toEqual(['a', 'b'])
  })

  it('returns the SAME reference (no-op) when the id is already present', () => {
    const p = addDocumentToProject(base(), 'a')
    expect(addDocumentToProject(p, 'a')).toBe(p)
  })

  it('does not mutate the input project', () => {
    const p = base()
    addDocumentToProject(p, 'a')
    expect(p.documentIds).toEqual([])
  })
})

describe('removeDocumentFromProject', () => {
  const withDocs = (): Project => ({
    ...createProject({ id: 'proj-1', now: NOW }),
    documentIds: ['a', 'b', 'c'],
  })

  it('removes the matching id, preserving order of the rest', () => {
    expect(removeDocumentFromProject(withDocs(), 'b').documentIds).toEqual(['a', 'c'])
  })

  it('returns the SAME reference (no-op) on an unknown id', () => {
    const p = withDocs()
    expect(removeDocumentFromProject(p, 'nope')).toBe(p)
  })

  it('does not mutate the input project', () => {
    const p = withDocs()
    removeDocumentFromProject(p, 'b')
    expect(p.documentIds).toEqual(['a', 'b', 'c'])
  })
})

describe('reorderProjectDocuments', () => {
  const withDocs = (): Project => ({
    ...createProject({ id: 'proj-1', now: NOW }),
    documentIds: ['a', 'b', 'c'],
  })

  it('moves a document to another\'s position, yielding the expected order', () => {
    expect(reorderProjectDocuments(withDocs(), 'a', 'c').documentIds).toEqual(['b', 'c', 'a'])
  })

  it('returns the SAME reference (no-op) when fromId === toId', () => {
    const p = withDocs()
    expect(reorderProjectDocuments(p, 'a', 'a')).toBe(p)
  })

  it('returns the SAME reference (no-op) when either id is missing', () => {
    const p = withDocs()
    expect(reorderProjectDocuments(p, 'missing', 'a')).toBe(p)
    expect(reorderProjectDocuments(p, 'a', 'missing')).toBe(p)
  })

  it('does not mutate the input project', () => {
    const p = withDocs()
    reorderProjectDocuments(p, 'a', 'c')
    expect(p.documentIds).toEqual(['a', 'b', 'c'])
  })
})

// ---- The default project: the whole migration, as a read-time rule ----------

describe('projectIdOf (the migration rule)', () => {
  it('files a document written before projects existed under the default project', () => {
    expect(projectIdOf({})).toBe(DEFAULT_PROJECT_ID)
  })

  it('keeps an explicit project id', () => {
    expect(projectIdOf({ projectId: 'series-1' })).toBe('series-1')
  })

  it('treats a blank/whitespace id as unfiled rather than as a real project', () => {
    expect(projectIdOf({ projectId: '' })).toBe(DEFAULT_PROJECT_ID)
    expect(projectIdOf({ projectId: '   ' })).toBe(DEFAULT_PROJECT_ID)
  })
})

describe('defaultProject / isDefaultProject', () => {
  it('is named in plain writer language and is empty', () => {
    const p = defaultProject(NOW)
    expect(p.id).toBe(DEFAULT_PROJECT_ID)
    expect(p.title).toBe(DEFAULT_PROJECT_TITLE)
    expect(p.documentIds).toEqual([])
    expect(p.createdAt).toBe(NOW)
  })

  it('recognises only the default id', () => {
    expect(isDefaultProject(DEFAULT_PROJECT_ID)).toBe(true)
    expect(isDefaultProject('series-1')).toBe(false)
  })
})

describe('withDefaultProject', () => {
  const made = (id: string, createdAt: string): Project => ({
    ...createProject({ id, now: createdAt, title: id }),
  })

  it('supplies the default project for a store that has never been written to', () => {
    const list = withDefaultProject([], NOW)
    expect(list).toHaveLength(1)
    expect(list[0]?.id).toBe(DEFAULT_PROJECT_ID)
    expect(list[0]?.title).toBe(DEFAULT_PROJECT_TITLE)
  })

  it('keeps the record of a STORED default, under the one name it has (ADR 0262)', () => {
    const renamed: Project = { ...defaultProject(NOW), title: 'The Column', updatedAt: 'kept' }
    expect(withDefaultProject([renamed], NOW)[0]).toMatchObject({ title: DEFAULT_PROJECT_TITLE, updatedAt: 'kept' })
  })

  it('puts the default first, then the rest oldest-created first', () => {
    const list = withDefaultProject(
      [made('b', '2026-03-01T00:00:00.000Z'), made('a', '2026-01-01T00:00:00.000Z')],
      NOW,
    )
    expect(list.map((p) => p.id)).toEqual([DEFAULT_PROJECT_ID, 'a', 'b'])
  })

  it('does not mutate the stored array', () => {
    const stored = [made('b', '2026-03-01T00:00:00.000Z'), made('a', '2026-01-01T00:00:00.000Z')]
    withDefaultProject(stored, NOW)
    expect(stored.map((p) => p.id)).toEqual(['b', 'a'])
  })
})

describe('groupDocumentsByProject', () => {
  const projects = withDefaultProject([createProject({ id: 'series', now: NOW, title: 'Series' })])

  it('files unfiled documents (the old library) under the default project', () => {
    const groups = groupDocumentsByProject([{ id: 'a' }, { id: 'b' }], projects)
    expect(groups[0]?.project.id).toBe(DEFAULT_PROJECT_ID)
    expect(groups[0]?.documents.map((d) => d.id)).toEqual(['a', 'b'])
    expect(groups[1]?.documents).toEqual([])
  })

  it('files documents under the project they name', () => {
    const groups = groupDocumentsByProject(
      [{ id: 'a' }, { id: 'b', projectId: 'series' }],
      projects,
    )
    expect(groups[0]?.documents.map((d) => d.id)).toEqual(['a'])
    expect(groups[1]?.documents.map((d) => d.id)).toEqual(['b'])
  })

  it('rescues an orphan (a project id that no longer exists) into the default group', () => {
    const groups = groupDocumentsByProject([{ id: 'a', projectId: 'gone' }], projects)
    expect(groups[0]?.documents.map((d) => d.id)).toEqual(['a'])
  })

  it('returns a group for every project, including empty ones, in project order', () => {
    const groups = groupDocumentsByProject([], projects)
    expect(groups.map((g) => g.project.id)).toEqual([DEFAULT_PROJECT_ID, 'series'])
  })

  it('preserves the incoming order inside a group (the caller still sorts)', () => {
    const groups = groupDocumentsByProject([{ id: 'c' }, { id: 'a' }, { id: 'b' }], projects)
    expect(groups[0]?.documents.map((d) => d.id)).toEqual(['c', 'a', 'b'])
  })

  it('never loses a document, whatever it points at', () => {
    const docs = [{ id: 'a' }, { id: 'b', projectId: 'series' }, { id: 'c', projectId: 'gone' }]
    const total = groupDocumentsByProject(docs, projects).reduce(
      (n, g) => n + g.documents.length,
      0,
    )
    expect(total).toBe(docs.length)
  })
})

describe('renameProject', () => {
  const p = createProject({ id: 'series', now: NOW, title: 'Series' })

  it('sets the trimmed title and stamps updatedAt', () => {
    const next = renameProject(p, '  The Column  ', '2026-09-01T00:00:00.000Z')
    expect(next.title).toBe('The Column')
    expect(next.updatedAt).toBe('2026-09-01T00:00:00.000Z')
    expect(next.createdAt).toBe(NOW)
  })

  it('returns the SAME reference (no-op) for an unchanged or blank title', () => {
    expect(renameProject(p, 'Series', NOW)).toBe(p)
    expect(renameProject(p, '   ', NOW)).toBe(p)
  })

  it('records that the writer has named it, so the first save stops asking', () => {
    expect(projectIsNamed(p)).toBe(false)
    expect(projectIsNamed(renameProject(p, 'The Column', NOW))).toBe(true)
  })
})

describe('unshareProject (S-8\'s stated limit: an unlinked copy stays a project of its own)', () => {
  const p = createProject({ id: 'series', now: NOW, title: 'Series' })

  it('drops sharedId and keeps everything else', () => {
    const shared: Project = { ...p, sharedId: 'srv-1' }
    expect(unshareProject(shared)).toEqual(p)
  })

  it('returns the SAME reference (no-op) for a project never shared', () => {
    expect(unshareProject(p)).toBe(p)
  })
})

describe('has the writer named it (the first-save prompt)', () => {
  const p = createProject({ id: 'lv', now: NOW, title: 'YouTube video' })

  it('reads a project written before this existed as not yet named', () => {
    expect(projectIsNamed(p)).toBe(false)
    expect(projectIsNamed({ metadata: undefined })).toBe(false)
    // Anything other than the literal true is "not yet", never a throw.
    expect(projectIsNamed({ metadata: { nameChosen: 'yes' } })).toBe(false)
  })

  it('records the answer, keeping the name the writer decided to keep', () => {
    const named = withProjectNamed(p)
    expect(projectIsNamed(named)).toBe(true)
    expect(named.title).toBe('YouTube video')
  })

  it('does NOT stamp updatedAt — answering a question is not writing', () => {
    expect(withProjectNamed(p).updatedAt).toBe(NOW)
  })

  it('returns the SAME reference (no-op) once it is recorded', () => {
    const named = withProjectNamed(p)
    expect(withProjectNamed(named)).toBe(named)
  })

  it('leaves the project type alone', () => {
    const typed = withProjectType(p, 'project.long-video')
    expect(projectTypeIdOf(withProjectNamed(typed))).toBe('project.long-video')
  })
})

describe('fileDocumentInProject (the "Move to" move)', () => {
  it('sets the project id when moving to a real project', () => {
    expect(fileDocumentInProject({ id: 'a' }, 'series').projectId).toBe('series')
  })

  it('DELETES the key when moving back to the default — no residue at all', () => {
    const moved = fileDocumentInProject({ id: 'a', projectId: 'series' }, DEFAULT_PROJECT_ID)
    expect(Object.hasOwn(moved, 'projectId')).toBe(false)
  })

  it('round-trips to a value identical to the pre-projects document', () => {
    const before = { id: 'a', title: 'Essay' }
    const there = fileDocumentInProject(before, 'series')
    const back = fileDocumentInProject(there, DEFAULT_PROJECT_ID)
    expect(back).toEqual(before)
  })

  it('returns the SAME reference (no-op) when it is already filed there', () => {
    const filed = { id: 'a', projectId: 'series' }
    expect(fileDocumentInProject(filed, 'series')).toBe(filed)
    const unfiled = { id: 'a' }
    expect(fileDocumentInProject(unfiled, DEFAULT_PROJECT_ID)).toBe(unfiled)
  })

  it('does not mutate the input, and leaves every other field alone', () => {
    const doc = { id: 'a', title: 'Essay', updatedAt: NOW }
    const moved = fileDocumentInProject(doc, 'series')
    expect(doc).toEqual({ id: 'a', title: 'Essay', updatedAt: NOW })
    expect(moved.title).toBe('Essay')
    // Filing is not writing: the timestamp must not move.
    expect(moved.updatedAt).toBe(NOW)
  })
})

/* ---- the Notebook on the account (ADR 0262) ------------------------------------ */

describe('two devices, each with a Notebook of its own, meet on one account', () => {
  const home = (metadata: Record<string, unknown>, sharedMaterials: Project['sharedMaterials'] = []): Project => ({
    ...defaultProject(NOW),
    sharedMaterials,
    metadata: { ...defaultProject(NOW).metadata, ...metadata },
  })
  const source = (id: string) => ({ id, title: id }) as unknown as Project['sharedMaterials'][number]

  it('keeps what only one of them holds, and the first one there where both say something else', () => {
    const met = joinHomes(home({ language: 'ar', terms: [{ id: 'a' }] }, [source('m1')]), home({ language: 'en', terms: [{ id: 'a' }, { id: 'b' }], note: 'x' }, [source('m1'), source('m2')]))
    expect(met.metadata).toMatchObject({ language: 'ar', terms: [{ id: 'a' }, { id: 'b' }], note: 'x' })
    expect(met.sharedMaterials.map(({ id }) => id)).toEqual(['m1', 'm2'])
  })

  it('does not bring back a source thrown away on the account, and changes nothing that is already there', () => {
    const there = { ...home({}, [source('m1')]), deletedMaterials: [{ ...source('m2'), at: NOW }] } as unknown as Project
    expect(joinHomes(there, home({}, [source('m2')]))).toBe(there)
  })

  it('a copy or a file of it is an ordinary project', () => {
    expect(isHomeProject(defaultProject(NOW))).toBe(true)
    expect(isHomeProject(notHome(defaultProject(NOW)))).toBe(false)
    const made = createProject({ id: 'p', now: NOW })
    expect(notHome(made)).toBe(made)
  })
})

/* ---- which one goes in the hand-off, and which are set aside (ADR 0231) ------ */

describe('the live document and the ones set aside', () => {
  const MESSAGE = 'format.message'
  const EMAIL = 'format.newsletter'
  /** A campaign holding two alternatives and one asset, in the project's own order. */
  const JOB = [
    { id: 'm1', formatId: MESSAGE },
    { id: 'm2', formatId: MESSAGE },
    { id: 'e1', formatId: EMAIL },
  ]
  const blank = (): Project => createProject({ id: 'campaign', now: NOW })

  it('reads nothing off a project written before the key existed', () => {
    const project = blank()
    expect(liveDocumentRecordOf(project)).toBeNull()
    expect(documentIsSetAside(project, 'm1')).toBe(false)
    // And it behaves exactly as it did: the first of the Format is the live one.
    expect(resolveLiveDocument(project, JOB, MESSAGE)).toBe('m1')
  })

  it('takes the writer’s choice once it is made, and puts the document in the hand-off', () => {
    const chosen = withLiveDocument(blank(), 'm2')
    expect(resolveLiveDocument(chosen, JOB, MESSAGE)).toBe('m2')
    expect(liveDocumentRecordOf(chosen)).toEqual({ liveId: 'm2' })
  })

  it('falls back when the stored id names a document the job no longer holds', () => {
    const stale = withLiveDocument(blank(), 'deleted')
    expect(resolveLiveDocument(stale, JOB, MESSAGE)).toBe('m1')
  })

  it('ignores a stored id whose document is of another Format', () => {
    const wrong = withLiveDocument(blank(), 'e1')
    expect(resolveLiveDocument(wrong, JOB, MESSAGE)).toBe('m1')
  })

  it('skips a set-aside document when nothing has been chosen', () => {
    const aside = withDocumentSetAside(blank(), 'm1', true, 'm2')
    expect(resolveLiveDocument(aside, JOB, MESSAGE)).toBe('m2')
    expect(documentIsSetAside(aside, 'm1')).toBe(true)
  })

  it('answers null when the job holds no document of that Format at all', () => {
    expect(resolveLiveDocument(blank(), [{ id: 'e1', formatId: EMAIL }], MESSAGE)).toBeNull()
  })

  it('refuses to set the live one aside, and hands the same project back', () => {
    const project = blank()
    expect(withDocumentSetAside(project, 'm1', true, 'm1')).toBe(project)
    expect(documentIsSetAside(withDocumentSetAside(project, 'm1', true, 'm1'), 'm1')).toBe(false)
  })

  it('takes a set-aside document out of the list when it is put in the hand-off', () => {
    const aside = withDocumentSetAside(blank(), 'm2', true, 'm1')
    const chosen = withLiveDocument(aside, 'm2')
    expect(documentIsSetAside(chosen, 'm2')).toBe(false)
    expect(resolveLiveDocument(chosen, JOB, MESSAGE)).toBe('m2')
  })

  it('is residue-free: bringing the last one back leaves no key behind', () => {
    const project = blank()
    const aside = withDocumentSetAside(project, 'm2', true, 'm1')
    expect(aside.metadata?.[PROJECT_LIVE_DOCUMENT_KEY]).toBeDefined()
    const back = withDocumentSetAside(aside, 'm2', false, 'm1')
    expect(back.metadata?.[PROJECT_LIVE_DOCUMENT_KEY]).toBeUndefined()
    expect(liveDocumentRecordOf(back)).toBeNull()
  })

  it('returns the SAME reference on a no-op, so a caller can skip the write', () => {
    const chosen = withLiveDocument(blank(), 'm1')
    expect(withLiveDocument(chosen, 'm1')).toBe(chosen)
    expect(withDocumentSetAside(chosen, 'm2', false, 'm1')).toBe(chosen)
  })

  it('never stamps updatedAt — a choice about the job is not an edit to the writing', () => {
    const chosen = withLiveDocument(blank(), 'm2')
    expect(chosen.updatedAt).toBe(NOW)
    expect(withDocumentSetAside(chosen, 'm1', true, 'm2').updatedAt).toBe(NOW)
  })

  it('treats a damaged bag as no record rather than throwing', () => {
    for (const raw of ['yes', 42, null, { liveId: 7 }, { setAsideIds: 'm1' }, { liveId: '  ' }]) {
      const project = { ...blank(), metadata: { liveDocument: raw } }
      expect(liveDocumentRecordOf(project)).toBeNull()
      expect(resolveLiveDocument(project, JOB, MESSAGE)).toBe('m1')
    }
    // A half-readable value keeps the half that reads.
    const half = { ...blank(), metadata: { liveDocument: { liveId: 'm2', setAsideIds: [1, 'm1'] } } }
    expect(liveDocumentRecordOf(half)).toEqual({ liveId: 'm2', setAsideIds: ['m1'] })
  })
})

/* ---- the one line of why, per document (ADR 0232) ---------------------------- */

describe('the one line of why on an alternative', () => {
  const NOW2 = '2026-08-12T00:00:00.000Z'
  const blank = (): Project => createProject({ id: 'campaign', now: NOW2 })

  it('holds nothing until a line is written, and reads back exactly what was typed', () => {
    const project = blank()
    expect(documentReasonOf(project, 'm1')).toBe('')
    const written = withDocumentReason(project, 'm1', 'Straightforward. Feeds the search word. ')
    expect(documentReasonOf(written, 'm1')).toBe('Straightforward. Feeds the search word. ')
    expect(documentReasonOf(written, 'm2')).toBe('')
  })

  it('keeps one line per document, and neither line touches the other', () => {
    const both = withDocumentReason(withDocumentReason(blank(), 'm1', 'Plain.'), 'm2', 'Playful.')
    expect(documentReasonOf(both, 'm1')).toBe('Plain.')
    expect(documentReasonOf(both, 'm2')).toBe('Playful.')
  })

  it('is residue-free: emptying the last line leaves no key behind', () => {
    const written = withDocumentReason(blank(), 'm1', 'Plain.')
    expect(written.metadata?.[PROJECT_LIVE_DOCUMENT_KEY]).toBeDefined()
    const cleared = withDocumentReason(written, 'm1', '   ')
    expect(cleared.metadata?.[PROJECT_LIVE_DOCUMENT_KEY]).toBeUndefined()
    expect(liveDocumentRecordOf(cleared)).toBeNull()
  })

  it('survives the two cull acts — a line says why an alternative exists, whichever one is live', () => {
    const written = withDocumentReason(withDocumentReason(blank(), 'm1', 'Plain.'), 'm2', 'Playful.')
    const chosen = withLiveDocument(written, 'm2')
    expect(documentReasonOf(chosen, 'm1')).toBe('Plain.')
    expect(documentReasonOf(chosen, 'm2')).toBe('Playful.')
    const aside = withDocumentSetAside(chosen, 'm1', true, 'm2')
    expect(documentReasonOf(aside, 'm1')).toBe('Plain.')
    expect(liveDocumentRecordOf(aside)).toEqual({
      liveId: 'm2',
      setAsideIds: ['m1'],
      reasons: { m1: 'Plain.', m2: 'Playful.' },
    })
  })

  it('returns the SAME reference on a no-op, and never stamps updatedAt', () => {
    const written = withDocumentReason(blank(), 'm1', 'Plain.')
    expect(withDocumentReason(written, 'm1', 'Plain.')).toBe(written)
    expect(withDocumentReason(blank(), 'm1', '')).toEqual(blank())
    expect(written.updatedAt).toBe(NOW2)
  })

  it('treats a damaged reasons map as none, and keeps the entries that read', () => {
    const broken = { ...blank(), metadata: { liveDocument: { reasons: 'plain' } } }
    expect(liveDocumentRecordOf(broken)).toBeNull()
    const half = { ...blank(), metadata: { liveDocument: { reasons: { m1: 7, m2: 'Playful.', m3: ' ' } } } }
    expect(liveDocumentRecordOf(half)).toEqual({ reasons: { m2: 'Playful.' } })
  })
})
