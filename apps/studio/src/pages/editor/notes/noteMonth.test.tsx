// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { HOME_TYPE_ID, NOTE_FORMAT_ID, PROJECT_TYPE_KEY, type DocumentSummary, type Project, type StudioDocument } from '@katib/core'
import { fetchTypeData } from '@katib/packs'
import type { Month } from '../calendar/monthActs'
import { useNoteMonth } from './useNoteMonth'

const studio = vi.hoisted((): { now: Record<string, unknown> } => ({ now: {} }))
vi.mock('@/features/session/StudioProvider', () => ({ useStudio: () => studio.now }))
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const home = { id: 'home', title: 'Notebook', documentIds: [], createdAt: '', updatedAt: '', metadata: { [PROJECT_TYPE_KEY]: HOME_TYPE_ID } } as unknown as Project
const note = (id: string, more: Partial<DocumentSummary> = {}) => ({ id, title: id, formatId: NOTE_FORMAT_ID, projectId: 'home', updatedAt: '2026-12-20T10:00:00.000Z', ...more }) as DocumentSummary
const out = new Date(2026, 11, 28, 9).toISOString()

let root: Root
const month = {} as { current: Month }
function Read() {
  month.current = useNoteMonth()
  return null
}
const draw = (documents: DocumentSummary[]) => {
  studio.now = { ...studio.now, documents }
  act(() => root.render(<Read />))
}
const stands = () => month.current.posts.map(({ id, day, fixed }) => [id, day, fixed])

describe('the Notebook’s month (ADR 0262 point 7)', () => {
  beforeAll(async () => void (await fetchTypeData([NOTE_FORMAT_ID, 'format.x-post'])))
  beforeEach(() => {
    studio.now = { projects: [home], activeDocument: null, activeProject: home, projectLanguage: { language: 'en' }, showNotice: vi.fn(), changeDocument: vi.fn(() => new Promise(() => {})), createDocument: vi.fn() }
    root = createRoot(document.createElement('div'))
  })
  afterEach(() => act(() => root.unmount()))

  it('has what was given a day on it, what went out on the day it did, and the rest on none', () => {
    draw([note('sunday', { day: '2027-01-03', hour: '09:00' }), note('gone', { formatId: 'format.x-post', day: '2027-01-09', publishedAt: out }), note('loose')])
    expect(stands()).toEqual(expect.arrayContaining([['sunday', '2027-01-03', false], ['gone', '2026-12-28', true], ['loose', null, false]]))
    const place = (id: string) => month.current.posts.find((post) => post.id === id)!.place
    expect(place('sunday')).toBe('Note · 9:00 AM')
    expect(place('gone')).toBe('X · Post')
  })

  it('moves one at once, and it is kept as a day on the note', () => {
    draw([note('sunday', { day: '2027-01-03' })])
    act(() => month.current.move('sunday', '2027-01-05'))
    expect(stands()).toEqual([['sunday', '2027-01-05', false]])
    const [id, edit] = vi.mocked(studio.now.changeDocument as (id: string, edit: (doc: StudioDocument) => StudioDocument) => void).mock.calls[0]!
    expect(id).toBe('sunday')
    expect(edit({ id: 'sunday', sections: [] } as unknown as StudioDocument).day).toBe('2027-01-05')
  })

  it('starts a note or a post on a day, and says how many without a target', () => {
    draw([note('loose')])
    const rows = month.current.plain!.begin('2027-01-03')
    expect(rows[0]).toMatchObject({ label: 'Note' })
    expect(month.current.plain!.counted(1)).toBe('1 note')
  })
})
