import { beforeEach, describe, expect, it } from 'vitest'
import { formatFor } from '@katib/packs'
import {
  createDocument,
  createProject,
  withProjectType,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { listTrash, moveToTrash, trashSummaries } from './trashStore'
import {
  PROJECT_TRASH_KEY,
  eraseProjectPermanently,
  listProjectTrash,
  moveProjectToTrash,
  projectTrashSummaries,
  recoverProjectTrash,
  restoreProjectFromTrash,
  trashedProjectIds,
} from './projectTrashStore'

/**
 * PROJECT SOFT-DELETE (ADR 0141, §G15).
 *
 * What these pin is the half that did not exist: a project can be deleted while it still
 * holds work, the work goes with it, and both halves come back. The document Trash's own
 * store is reused rather than copied, so these tests deliberately assert across BOTH
 * stores — that is the point of one Trash home.
 */

function documents(seed: StudioDocument[] = []): DocumentRepository {
  const records = new Map(seed.map((document) => [document.id, document]))
  const summary = (document: StudioDocument): DocumentSummary => ({
    id: document.id,
    title: document.title,
    formatId: document.formatId,
    status: document.status,
    updatedAt: document.updatedAt,
    wordCount: 0,
    projectId: document.projectId,
  })
  return {
    list: () => Promise.resolve([...records.values()].map(summary)),
    get: (id) => Promise.resolve(records.get(id)),
    save: (document) => {
      records.set(document.id, document)
      return Promise.resolve()
    },
    delete: (id) => {
      records.delete(id)
      return Promise.resolve()
    },
  }
}

function projectsRepo(seed: Project[] = []): ProjectRepository {
  const records = new Map(seed.map((project) => [project.id, project]))
  return {
    list: () => Promise.resolve(structuredClone([...records.values()])),
    save: (project) => {
      records.set(project.id, structuredClone(project))
      return Promise.resolve()
    },
    delete: (id) => {
      records.delete(id)
      return Promise.resolve()
    },
  }
}

const NOW = '2026-08-27T10:00:00.000Z'

function project(id = 'rome', title = 'Rome’s roads'): Project {
  return withProjectType(createProject({ id, title, now: '2026-08-01T00:00:00.000Z' }), 'project.long-video')
}

function doc(id: string, projectId = 'rome'): StudioDocument {
  return {
    ...createDocument(formatFor('format.long-video'), { id, now: '2026-08-20T00:00:00.000Z' }),
    projectId,
  }
}

beforeEach(() => localStorage.clear())

describe('a project with work in it can be deleted, and the work goes with it', () => {
  it('moves the project and its live documents to Trash, leaving both stores clean', async () => {
    const script = doc('rome-script')
    const shorts = doc('rome-shorts')
    const repo = documents([script, shorts])
    const projects = projectsRepo([project()])

    await moveProjectToTrash(project(), [script, shorts], [], repo, projects, NOW)

    // The project is gone from its own store…
    expect(await projects.list()).toEqual([])
    // …its documents are gone from theirs…
    expect(await repo.get('rome-script')).toBeUndefined()
    expect(await repo.get('rome-shorts')).toBeUndefined()
    // …and every one of them is recoverable, in the two Trash stores together.
    expect(listProjectTrash()).toHaveLength(1)
    expect(listProjectTrash()[0]?.state).toBe('trashed')
    expect(listTrash().map((record) => record.id).sort()).toEqual(['rome-script', 'rome-shorts'])
  })

  it('summarises a trashed project by plain facts — name, kind, when, how much', async () => {
    const script = doc('rome-script')
    await moveProjectToTrash(project(), [script], [], documents([script]), projectsRepo([project()]), NOW)

    expect(projectTrashSummaries()).toEqual([
      {
        id: 'rome',
        title: 'Rome’s roads',
        typeId: 'project.long-video',
        deletedAt: NOW,
        documentCount: 1,
      },
    ])
  })

  it('counts a document already in Trash as still in the project, without restoring it later', async () => {
    const script = doc('rome-script')
    const thrownAway = doc('rome-old')
    const repo = documents([script, thrownAway])
    const projects = projectsRepo([project()])

    // The writer threw one document away first, on purpose.
    await moveToTrash(thrownAway, repo, '2026-08-26T00:00:00.000Z')
    await moveProjectToTrash(project(), [script], ['rome-old'], repo, projects, NOW)

    expect(projectTrashSummaries()[0]?.documentCount).toBe(2)

    // Restore brings back the project and the document that went WITH it — and leaves
    // the one the writer had already deleted exactly where they put it.
    await restoreProjectFromTrash('rome', repo, projects)
    expect((await projects.list()).map((p) => p.id)).toEqual(['rome'])
    expect(await repo.get('rome-script')).not.toBeUndefined()
    expect(await repo.get('rome-old')).toBeUndefined()
    expect(trashSummaries().map((d) => d.id)).toEqual(['rome-old'])
  })
})

describe('Restore', () => {
  it('puts the project and its documents back, and clears the Trash record', async () => {
    const script = doc('rome-script')
    const repo = documents([script])
    const projects = projectsRepo([project()])
    await moveProjectToTrash(project(), [script], [], repo, projects, NOW)

    await restoreProjectFromTrash('rome', repo, projects)

    expect((await projects.list())[0]?.title).toBe('Rome’s roads')
    expect(await repo.get('rome-script')).toEqual(script)
    expect(listProjectTrash()).toEqual([])
    expect(listTrash()).toEqual([])
  })

  it('does nothing at all for an id that is not in Trash', async () => {
    const repo = documents()
    const projects = projectsRepo()
    await restoreProjectFromTrash('never-existed', repo, projects)
    expect(await projects.list()).toEqual([])
  })
})

describe('Erase permanently', () => {
  it('erases the project AND everything of its own in Trash — no document is stranded', async () => {
    const script = doc('rome-script')
    const thrownAway = doc('rome-old')
    const repo = documents([script, thrownAway])
    const projects = projectsRepo([project()])
    await moveToTrash(thrownAway, repo, '2026-08-26T00:00:00.000Z')
    await moveProjectToTrash(project(), [script], ['rome-old'], repo, projects, NOW)

    eraseProjectPermanently('rome')

    expect(listProjectTrash()).toEqual([])
    // BOTH lists go: a document left in Trash naming a project that can never come back
    // is the orphan the front door's old delete guard existed to prevent (ADR 0049).
    expect(listTrash()).toEqual([])
  })

  it('leaves another project’s Trash alone', async () => {
    const romeScript = doc('rome-script')
    const nileScript = doc('nile-script', 'nile')
    const repo = documents([romeScript, nileScript])
    const projects = projectsRepo([project(), project('nile', 'The Nile')])
    await moveProjectToTrash(project(), [romeScript], [], repo, projects, NOW)
    await moveProjectToTrash(project('nile', 'The Nile'), [nileScript], [], repo, projects, NOW)

    eraseProjectPermanently('rome')

    expect(listProjectTrash().map((record) => record.id)).toEqual(['nile'])
    expect(listTrash().map((record) => record.id)).toEqual(['nile-script'])
  })
})

describe('an interrupted delete', () => {
  it('finishes forward on the next load, so the project is in Trash and nowhere else', async () => {
    const projects = projectsRepo([project()])
    // The exact crash window: the Trash record is written, the project record is not yet
    // deleted. Written by hand because the real path never leaves it open.
    localStorage.setItem(
      PROJECT_TRASH_KEY,
      JSON.stringify({
        rome: {
          id: 'rome',
          deletedAt: NOW,
          state: 'prepared',
          project: project(),
          documentIds: [],
          keptInTrashIds: [],
        },
      }),
    )

    await recoverProjectTrash(projects)

    expect(await projects.list()).toEqual([])
    expect(listProjectTrash()[0]?.state).toBe('trashed')
  })

  it('leaves a settled record untouched', async () => {
    const script = doc('rome-script')
    const repo = documents([script])
    const projects = projectsRepo([project()])
    await moveProjectToTrash(project(), [script], [], repo, projects, NOW)
    const before = localStorage.getItem(PROJECT_TRASH_KEY)

    await recoverProjectTrash(projects)

    expect(localStorage.getItem(PROJECT_TRASH_KEY)).toBe(before)
  })
})

describe('reading forward — a record written by an older build', () => {
  it('prints no time rather than a wrong one, and reads a missing id list as empty', () => {
    localStorage.setItem(
      PROJECT_TRASH_KEY,
      JSON.stringify({ rome: { id: 'rome', state: 'trashed', project: project() } }),
    )

    expect(projectTrashSummaries()).toEqual([
      { id: 'rome', title: 'Rome’s roads', typeId: 'project.long-video', deletedAt: '', documentCount: 0 },
    ])
    // And it still LISTS — a record that cannot be fully read must not disappear.
    expect(listProjectTrash()).toHaveLength(1)
  })

  it('survives a record with no project on it at all', () => {
    localStorage.setItem(PROJECT_TRASH_KEY, JSON.stringify({ ghost: { id: 'ghost', state: 'trashed' } }))
    expect(projectTrashSummaries()).toEqual([
      { id: 'ghost', title: '', typeId: null, deletedAt: '', documentCount: 0 },
    ])
  })

  it('erasing a half-written record still clears it', () => {
    localStorage.setItem(PROJECT_TRASH_KEY, JSON.stringify({ ghost: { id: 'ghost', state: 'trashed' } }))
    eraseProjectPermanently('ghost')
    expect(listProjectTrash()).toEqual([])
  })

  it('names which projects are in Trash, for the page’s own fold rule', async () => {
    const script = doc('rome-script')
    await moveProjectToTrash(project(), [script], [], documents([script]), projectsRepo([project()]), NOW)
    expect([...trashedProjectIds()]).toEqual(['rome'])
  })
})
