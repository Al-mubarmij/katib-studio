import { describe, expect, it } from 'vitest'
import {
  addDocumentToProject,
  createProject,
  removeDocumentFromProject,
  reorderProjectDocuments,
  type Project,
} from './project'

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
