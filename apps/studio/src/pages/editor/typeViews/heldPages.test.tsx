/** Pages read whole, for a view that shows many of them (ADR 0238, ADR 0259 point 7). */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createProject, type Project, type StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { useHeldPages } from './heldPages'

const NOW = '2026-01-01T00:00:00.000Z'
const page = (id: string, title: string) => ({ id, title, formatId: 'format.message', status: 'draft', projectId: 'p1', createdAt: NOW, updatedAt: NOW, sections: [{ id: 's1', title: '', body: '' }] }) as unknown as StudioDocument

beforeEach(() => vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true))
afterEach(() => vi.unstubAllGlobals())

it('reads a page again that somebody else changed while it was being read', async () => {
  const project: Project = { ...createProject({ id: 'p1', now: NOW, title: 'Rawa' }), documentIds: ['one', 'two'], metadata: { projectTypeId: 'project.campaign' } }
  let kept = 'Before'
  let slow: (() => void) | undefined
  // The first reading of the second page is under way when the change comes, and has what was there before it.
  const get = async (id: string) => {
    const read = page(id, id === 'two' ? kept : 'one')
    if (id === 'two' && !slow) await new Promise<void>((done) => (slow = done))
    return read
  }
  const none = { save: () => Promise.resolve(), delete: () => Promise.resolve() }
  const storage = createBrowserStorage({ documents: { ...none, get, list: () => Promise.resolve(['one', 'two'].map((id) => ({ ...page(id, id), wordCount: 0 }))) }, projects: { ...none, list: () => Promise.resolve([project]) } })
  const told = new Set<Parameters<StudioStorage['live']['subscribe']>[0]>()
  const live: StudioStorage['live'] = { ...storage.live, subscribe: (listener) => (told.add(listener), () => void told.delete(listener)) }
  let studio!: StudioValue
  let titles: string[] = []
  const all = () => true
  function Shown() {
    studio = useStudio()
    titles = useHeldPages(all).pages.map(({ title }) => title)
    return null
  }
  const root = createRoot(document.createElement('div'))
  act(() => root.render(<StudioProvider storage={{ ...storage, live }}><Shown /></StudioProvider>))
  await act(() => studio.openDocument('one'))
  await vi.waitFor(() => expect(slow).toBeDefined())
  kept = 'After'
  act(() => told.forEach((listener) => listener({ kind: 'document', documentId: 'two' } as never)))
  act(() => slow!())
  await act(() => new Promise((done) => setTimeout(done, 20)))
  expect(titles).toEqual(['one', 'After'])
  act(() => root.unmount())
})
