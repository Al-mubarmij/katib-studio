/**
 * ADR 0257 VD-3: a rename that also merges two names, over a real job.
 *
 * What only the provider can show: the list and the open document are ONE step of Undo; the
 * document nobody has open is saved with the old word changed (ADR 0225, its own version to come
 * back to); a job that could not be read merges nothing; and a document that could not be saved
 * is said, with the merge standing.
 *
 * Same harness SHAPE as `StudioProvider.jobKeywords.test.tsx`, its own small copy, per this
 * repo's convention.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_PROJECT_ID,
  changeFormInDocuments,
  mergeLexiconEntries,
  projectLexiconOf,
  setBriefField,
  withStatus,
  splitLexiconSpelling,
  type DocumentRepository,
  type DocumentSummary,
  type LexiconEntry,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type ChangeEveryDocument, type StudioValue } from './StudioProvider'
import type * as JobWideActs from './jobWideActs'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { listVersions } from '@/shared/persistence/versionsStore'

/** Set, the run fails before anything is changed, as when its code could not be fetched. */
const run = vi.hoisted(() => ({ fails: false }))
vi.mock('./jobWideActs', async (original) => {
  const acts = await original<typeof JobWideActs>()
  return {
    ...acts,
    changeEveryDocument: ((job, door) =>
      acts.changeEveryDocument(
        run.fails
          ? {
              ...job,
              change: () => {
                throw new Error('no network')
              },
            }
          : job,
        door,
      )) satisfies typeof acts.changeEveryDocument,
  }
})

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  /** The document whose save fails. */
  refuses: string | null = null

  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({
        id: doc.id,
        title: doc.title,
        formatId: doc.formatId,
        status: doc.status,
        updatedAt: doc.updatedAt,
        wordCount: 0,
        projectId: doc.projectId,
      })),
    )
  }

  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }

  save(doc: StudioDocument): Promise<void> {
    if (doc.id === this.refuses) return Promise.reject(new Error('full'))
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }

  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

const projectRecords = new Map<string, Project>()
const projects: ProjectRepository = {
  list: () => Promise.resolve([...projectRecords.values()]),
  save: (project) => {
    projectRecords.set(project.id, project)
    return Promise.resolve()
  },
  delete: (id) => {
    projectRecords.delete(id)
    return Promise.resolve()
  },
}

function doc(over: Partial<StudioDocument> & Pick<StudioDocument, 'id' | 'title'>): StudioDocument {
  return {
    formatId: 'format.message',
    status: 'draft',
    projectId: DEFAULT_PROJECT_ID,
    sections: [],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...over,
  }
}

const MESSAGE = doc({ id: 'message', title: 'Message', sections: [{ id: 's1', title: 'Hook', body: 'The old Khartum station, in Khartoum.' }] })
/** The document nobody has open. */
const EMAIL = doc({ id: 'email', title: 'Launch email', sections: [{ id: 's1', title: 'Subject', body: 'From Khartum.' }] })

/** The writer has just changed the first name's word to the second's. */
const NAMES: LexiconEntry[] = [
  { id: 'a', word: 'Khartoum', note: 'As the old signs have it.' },
  { id: 'b', word: 'Khartoum', note: 'The capital.' },
]
const MERGED: LexiconEntry[] = [{ id: 'a', word: 'Khartoum', note: 'As the old signs have it. · The capital.', aliases: ['Khartum'] }]

interface Harness {
  studio: () => StudioValue
  repository: MemoryDocuments
  root: Root
  container: HTMLElement
}

function mountStudio(): Harness {
  let latest: StudioValue | null = null

  function Probe() {
    latest = useStudio()
    return null
  }

  const repository = new MemoryDocuments()
  repository.docs.set(MESSAGE.id, structuredClone(MESSAGE))
  repository.docs.set(EMAIL.id, structuredClone(EMAIL))
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => {
    root.render(
      <StudioProvider storage={createBrowserStorage({ documents: repository, projects: projects })}>
        <Probe />
      </StudioProvider>,
    )
  })
  return {
    studio: () => {
      if (!latest) throw new Error('the studio never rendered')
      return latest
    },
    repository,
    root,
    container,
  }
}

async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** Open the Message, which makes the Launch email the job's other, closed document. */
async function openTheJob(harness: Harness): Promise<void> {
  await flush()
  await act(async () => {
    await harness.studio().openDocument('message')
  })
  await flush()
}

let harness: Harness | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  projectRecords.clear()
  run.fails = false
})

afterEach(() => {
  const live = harness
  harness = null
  if (live) {
    act(() => live.root.unmount())
    live.container.remove()
  }
  localStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const names = () => projectLexiconOf(harness!.studio().activeProject ?? {})
const body = () => harness!.studio().activeDocument?.sections[0]?.body

async function withNames(): Promise<void> {
  harness = mountStudio()
  await openTheJob(harness)
  act(() => harness!.studio().editProjectTerms(() => NAMES))
  expect(names()).toEqual(NAMES)
}

/** The rename, merging as the page asks it to (`termActs.tsx`). */
async function renameAndMerge(): Promise<{ changed: readonly { id: string }[]; left?: boolean; failure: string | null }> {
  let outcome: Awaited<ReturnType<StudioValue['renameTermEverywhere']>> | null = null
  await act(async () => {
    outcome = await harness!
      .studio()
      .renameTermEverywhere('Khartum', 'Khartoum', (entries) => mergeLexiconEntries(entries, 'a', (entry) => (entry.id === 'a' ? 'Khartum' : entry.word)))
  })
  await flush()
  return outcome!
}

describe('a rename that merges two names (ADR 0257 VD-3)', () => {
  it('changes the list and both documents, and one undo takes back the list and the open one', async () => {
    await withNames()
    const outcome = await renameAndMerge()
    expect(outcome.failure).toBeNull()
    expect(outcome.changed.map((place) => place.id)).toEqual(['message', 'email'])
    expect(names()).toEqual(MERGED)
    expect(body()).toBe('The old Khartoum station, in Khartoum.')
    expect(harness!.repository.docs.get('email')?.sections[0]?.body).toBe('From Khartoum.')
    expect(listVersions('email')).toHaveLength(1)

    act(() => harness!.studio().undo())
    expect(names()).toEqual(NAMES)
    expect(body()).toBe('The old Khartum station, in Khartoum.')
    // The other document is saved: History is its way back, as for every rename (ADR 0225).
    expect(harness!.repository.docs.get('email')?.sections[0]?.body).toBe('From Khartoum.')

    act(() => harness!.studio().redo())
    expect(names()).toEqual(MERGED)
    expect(body()).toBe('The old Khartoum station, in Khartoum.')
  })

  it('merges the two where no document has the old word, as one step', async () => {
    await withNames()
    act(() => harness!.studio().editSection('s1', { body: 'Nothing of the kind.' }))
    harness!.repository.docs.delete('email')
    const outcome = await renameAndMerge()
    expect(outcome).toEqual({ changed: [], failure: null })
    expect(names()).toEqual(MERGED)
    act(() => harness!.studio().undo())
    expect(names()).toEqual(NAMES)
    expect(body()).toBe('Nothing of the kind.')
  })

  it('merges nothing when the job could not be read', async () => {
    await withNames()
    run.fails = true
    const outcome = await renameAndMerge()
    expect(outcome).toEqual({ changed: [], failure: 'Sorry, that word could not be changed.' })
    expect(names()).toEqual(NAMES)
    expect(body()).toBe('The old Khartum station, in Khartoum.')
  })

  it('says which part could not be saved, the merge and the rest standing', async () => {
    await withNames()
    harness!.repository.refuses = 'email'
    const outcome = await renameAndMerge()
    expect(outcome.changed.map((place) => place.id)).toEqual(['message'])
    expect(outcome.failure).toMatch(/could not be saved/)
    expect(names()).toEqual(MERGED)
    expect(harness!.repository.docs.get('email')?.sections[0]?.body).toBe('From Khartum.')
  })

  it('leaves a plain rename as it was: the documents, and not the list', async () => {
    await withNames()
    await act(async () => {
      await harness!.studio().renameTermEverywhere('Khartum', 'Khartoum')
    })
    expect(names()).toEqual(NAMES)
    expect(body()).toBe('The old Khartoum station, in Khartoum.')
  })
})

describe('a page marked Final (ADR 0259 point 8)', () => {
  it('keeps its words, and a rename that only such pages have changes nothing and says they are left', async () => {
    await withNames()
    harness!.repository.docs.set('email', withStatus(EMAIL, 'final'))
    const email = () => harness!.repository.docs.get('email')?.sections[0]?.body
    expect((await renameAndMerge()).changed.map((place) => place.id)).toEqual(['message'])
    expect(email()).toBe('From Khartum.')
    expect(await renameAndMerge()).toEqual({ changed: [], left: true, failure: null })
    expect(email()).toBe('From Khartum.')
    // Its words written over since, it is Final no more, and changes with the rest.
    harness!.repository.docs.set('email', { ...harness!.repository.docs.get('email')!, sections: [{ id: 's1', title: 'Subject', body: 'To Khartum.' }] })
    expect((await renameAndMerge()).changed.map((place) => place.id)).toEqual(['email'])
    expect(email()).toBe('To Khartoum.')
  })
})

describe('one form of a name, changed from its page', () => {
  it('reaches every document through the rename, and changes the form given and no other', async () => {
    await withNames()
    const change: ChangeEveryDocument = (documents) => changeFormInDocuments(documents, ['Khartoum', 'Khartum'], 'Khartum', 'Khartoum', {})
    await act(async () => {
      await harness!.studio().renameTermEverywhere('Khartum', 'Khartoum', undefined, change)
    })
    expect(names()).toEqual(NAMES)
    expect(body()).toBe('The old Khartoum station, in Khartoum.')
    expect(harness!.repository.docs.get('email')?.sections[0]?.body).toBe('From Khartoum.')
    act(() => harness!.studio().undo())
    expect(body()).toBe('The old Khartum station, in Khartoum.')
  })
})

describe('a merge and a split of the list alone', () => {
  it('are one undo each, and touch no document', async () => {
    await withNames()
    act(() => harness!.studio().editProjectTerms((entries) => mergeLexiconEntries(entries, 'a', () => 'Khartum')))
    act(() => harness!.studio().editProjectTerms((entries) => splitLexiconSpelling(entries, 'a', 'Khartum', 'new')))
    expect(names().map((entry) => entry.word)).toEqual(['Khartoum', 'Khartum'])
    act(() => harness!.studio().undo())
    expect(names()).toEqual(MERGED)
    act(() => harness!.studio().undo())
    expect(names()).toEqual(NAMES)
    expect(body()).toBe('The old Khartum station, in Khartoum.')
    expect(harness!.repository.docs.get('email')?.sections[0]?.body).toBe('From Khartum.')
  })
})

describe('an act pressed before the last one is painted', () => {
  it('a merge right after an undo works on the names the undo put back', async () => {
    await withNames()
    await renameAndMerge()
    // One turn, with no paint between the two, as a quick press after Undo is.
    act(() => {
      harness!.studio().undo()
      harness!.studio().editProjectTerms((entries) => mergeLexiconEntries(entries, 'a', () => 'Khartum'))
    })
    expect(names()).toEqual(MERGED)
    expect(body()).toBe('The old Khartum station, in Khartoum.')
  })

  it('two changes to the names, and two to the brief, all stand', async () => {
    await withNames()
    act(() => {
      const studio = harness!.studio()
      studio.editProjectTerms((entries) => entries.filter(({ id }) => id !== 'b'))
      studio.editProjectTerms((entries) => [...entries, { id: 'c', word: 'Omdurman' }])
      studio.editProjectBrief((brief) => setBriefField(brief, 'audience', 'Riders'))
      studio.editProjectBrief((brief) => setBriefField(brief, 'goal', 'One ride'))
    })
    expect(names().map(({ word }) => word)).toEqual(['Khartoum', 'Omdurman'])
    expect(harness!.studio().projectBrief.fields).toMatchObject({ audience: 'Riders', goal: 'One ride' })
  })
})
