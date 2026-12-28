/** A project that was not a piece yet becomes one (ADR 0261), and one that starts new is as it was. */
import { describe, expect, it, vi } from 'vitest'
import { createDocument, createProject, projectTypeIdOf, withProjectType, type Project, type StudioDocument } from '@katib/core'
import { fetchTypeData, formatFor, projectTypeFor } from '@katib/packs'
import { startProjectOfType, type StartProject } from './startProject'

async function start(typeId: string, named?: string) {
  await fetchTypeData([typeId, 'project.count'])
  const type = projectTypeFor(typeId)
  let project: Project = withProjectType(createProject({ id: 'p', now: '2026-12-28T00:00:00.000Z', title: 'x' }), 'project.count')
  project = { ...project, title: named ?? projectTypeFor('project.count').label, documentIds: ['the-count'] }
  const opened: string[] = []
  const shape = vi.fn((made: StudioDocument) => made)
  const made = (formatId: string, projectId: string, title?: string) => {
    const doc = { ...createDocument(formatFor(formatId), { title: title ?? '' }), projectId }
    project = { ...project, documentIds: [...(project.documentIds ?? []), doc.id] }
    return doc
  }
  const seams = {
    typeId, languageId: undefined, from: { projectId: project.id, shape },
    projects: () => [project],
    createProject: vi.fn(),
    started: vi.fn(),
    writeProject: (next: Project) => void (project = next),
    makeDocument: (formatId: string, projectId: string, title?: string) => Promise.resolve(made(formatId, projectId, title)),
    createDocument: async (formatId: string, projectId: string, title?: string, by?: (doc: StudioDocument) => unknown) => {
      const doc = made(formatId, projectId, title)
      await by?.(doc)
      opened.push(formatId)
    },
    opensProject: vi.fn(),
    projectsAgain: () => Promise.resolve(),
  } as unknown as StartProject
  await startProjectOfType(seams)
  return { project, opened, shape, type, seams }
}

/** A page of the Notebook asks for a project of its own (ADR 0262). */
it('a page that is one more than its type starts with is first in a new project, before the type’s own', async () => {
  await fetchTypeData(['project.long-video', 'format.note'])
  const type = projectTypeFor('project.long-video')
  let project: Project = withProjectType(createProject({ id: 'p', now: '2026-12-28T00:00:00.000Z', title: type.label }), type.id)
  const add = (formatId: string, id?: string) => {
    const doc = { ...createDocument(formatFor(formatId)), ...(id && { id }), projectId: 'p' }
    project = { ...project, documentIds: [...(project.documentIds ?? []), doc.id] }
    return doc
  }
  const started = vi.fn()
  await startProjectOfType({
    typeId: type.id, languageId: undefined,
    from: { formatId: 'format.note', shape: (made: StudioDocument) => ({ ...made, id: 'the-note' }) },
    projects: () => [project],
    createProject: () => Promise.resolve('p'),
    started,
    writeProject: (next: Project) => void (project = next),
    makeDocument: (formatId: string) => Promise.resolve(add(formatId)),
    createDocument: async (formatId: string, _in: string, _title: undefined, by: (doc: StudioDocument) => Promise<StudioDocument>) => {
      expect(formatId).toBe('format.note')
      add(formatId, (await by(createDocument(formatFor(formatId)))).id)
    },
    opensProject: vi.fn(),
    projectsAgain: () => Promise.resolve(),
  } as unknown as StartProject)
  expect(project.documentIds[0]).toBe('the-note')
  expect(project.documentIds).toHaveLength(type.documents.length + 1)
  expect(started).toHaveBeenCalledWith('p')
})

describe('a count’s project becomes a piece', () => {
  it('is of the new type, and the count stays, after the piece’s own documents', async () => {
    const { project, opened, shape, type, seams } = await start('project.long-video')
    expect(projectTypeIdOf(project)).toBe('project.long-video')
    expect(project.title).toBe(type.label)
    expect(project.documentIds.at(-1)).toBe('the-count')
    expect(project.documentIds).toHaveLength(type.documents.length + 1)
    expect(opened).toHaveLength(1)
    expect(shape).toHaveBeenCalledOnce()
    // No second project, and nothing new for the account to take.
    expect(seams.createProject).not.toHaveBeenCalled()
    expect(seams.started).not.toHaveBeenCalled()
  })

  it('keeps a name somebody chose', async () => {
    expect((await start('project.long-video', 'Rent in this city')).project.title).toBe('Rent in this city')
  })

  it('opens where the words are written, for a type whose projects open elsewhere', async () => {
    const { opened, type, project } = await start('project.podcast')
    expect(type.pieceFormatId).toBeDefined()
    expect(opened).toEqual([type.pieceFormatId])
    // What every podcast starts with is there too.
    expect(project.documentIds).toHaveLength(type.documents.length + 2)
  })
})
