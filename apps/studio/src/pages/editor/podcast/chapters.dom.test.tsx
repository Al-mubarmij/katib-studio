/**
 * Chapters as they are drawn and used on the desk (ADR 0238 P-4a): the rows, a time typed, one
 * step to undo for each act, a list pasted, and what a role may not do. The arithmetic is
 * `packages/core/src/chapters.test.ts`'s and the reader `markerList.test.ts`'s; the walks in real
 * browsers are `e2e/chapters.spec.ts` and `e2e/phone-chapters.spec.ts`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DocumentRepository, DocumentSummary, Project, ProjectRepository, StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { ProjectLimit } from '@/shared/projectLimit'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { waitUntil } from '@/testWaits'
import { ChapterFacts } from './ChapterFacts'
import { ChaptersView } from './ChaptersView'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}
const documents = new Map<string, StudioDocument>()
const projects = new Map<string, Project>()
const documentStore: DocumentRepository = {
  list: () => Promise.resolve([...documents.values()].map((doc): DocumentSummary => ({ ...doc, wordCount: 0 }))),
  get: (id) => Promise.resolve(documents.get(id)),
  save: (doc) => Promise.resolve(void documents.set(doc.id, doc)),
  delete: (id) => Promise.resolve(void documents.delete(id)),
}
const projectStore: ProjectRepository = {
  list: () => Promise.resolve([...projects.values()]),
  save: (project) => Promise.resolve(void projects.set(project.id, project)),
  delete: (id) => Promise.resolve(void projects.delete(id)),
}

let root: Root
let host: HTMLElement
let studio: StudioValue

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  documents.clear()
  projects.clear()
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  document.querySelectorAll('.sw-scrim, .sw-panel').forEach((element) => element.remove())
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const PARTS: [string, string, number][] = [['Intro', 'intro', 45], ['The oven', 'topic', 540], ['Rihla Olive Oil', 'sponsor', 60], ['The night shift', 'topic', 600], ['Outro', 'outro', 40]]
async function open(limit: string | null = null): Promise<void> {
  function Probe() {
    const value = useStudio()
    studio = value
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root.render(
    <StudioProvider storage={createBrowserStorage({ documents: documentStore, projects: projectStore })}>
      <Probe />
      <ProjectLimit.Provider value={limit}>
        <ChaptersView title="Chapters" phone={{ back: { accessibleName: 'Back', onBack: () => {} } }} />
        <aside><ChapterFacts /></aside>
      </ProjectLimit.Provider>
    </StudioProvider>,
  ))
  await act(() => Promise.resolve())
  await act(() => studio.createProjectOfType('project.podcast'))
  await act(() => studio.changeDocument(studio.activeDocument!.id, (doc) => ({ ...doc, title: 'The bakery', sections: PARTS.map(([title, role, plannedSeconds], at) => ({ id: `p${at}`, title, role, body: '', plannedSeconds })) })))
}
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]
const text = (selector: string) => all(selector).map((element) => element.textContent)
const button = (words: string) => all('button').find((element) => element.textContent === words)
const click = (element: Element | null | undefined) => act(async () => {
  element!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  await Promise.resolve()
})
const type = (field: HTMLInputElement | HTMLTextAreaElement, words: string) => act(() => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field) as object, 'value')!.set!.call(field, words)
  field.dispatchEvent(new Event('input', { bubbles: true }))
})
const key = (element: Element, name: string) => act(() => void element.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })))
const times = () => all('.ch-table tbody tr').map((row) => row.querySelector('.ch-typed')?.textContent ?? '')

describe('Chapters on the desk', () => {
  it('are the parts with their estimates, and one typed moves the rest in one step', async () => {
    await open()
    expect(times()).toEqual(['≈ 00:00', '≈ 00:45', '', '≈ 10:45', '≈ 20:45'])
    expect(text('.ch-counts')).toEqual(['≈ 21:25 long · 4 chapters'])
    await click(all('.ch-table .ch-typed')[1])
    const field = document.querySelector<HTMLInputElement>('.ch-table input[type="text"]')!
    expect([field.value, field.placeholder]).toEqual(['', '≈ 00:45'])
    type(field, '12')
    key(field, 'Enter')
    expect(document.querySelector('[role="alert"]')?.textContent).toBe('Type a time like 8:30 or 1:05:00.')
    type(field, '٠١:١٢')
    key(field, 'Enter')
    expect(times()).toEqual(['00:00', '01:12', '', '≈ 11:12', '≈ 21:12'])
    act(() => studio.undo())
    expect(times()[1]).toBe('≈ 00:45')
  })

  it('are filled down the list by the keyboard alone', async () => {
    await open()
    all('.ch-table .ch-typed')[1]!.focus()
    const down = async (time: string) => {
      key(document.activeElement!, time[0]!)
      const field = document.querySelector<HTMLInputElement>('.ch-table input[type="text"]')!
      expect(field.value).toBe(time[0])
      type(field, time)
      key(field, 'Enter')
      await waitUntil(() => document.activeElement?.className.includes('ch-typed') === true, 'the time has the keyboard again')
      key(document.activeElement!, 'ArrowDown')
    }
    for (const time of ['1:12', '10:05', '20:31']) await down(time)
    expect(times()).toEqual(['00:00', '01:12', '', '10:05', '20:31'])
  })

  it('have one added that nobody had written a part for', async () => {
    await open()
    await click(button('New chapter…'))
    await waitUntil(() => button('Add') !== undefined, 'the window')
    const [title, time] = all('.sw-panel input[type="text"], .sw-panel input:not([type])') as HTMLInputElement[]
    await click(button('Add'))
    expect(button('Add')).toBeDefined()
    type(title!, 'Flour doubles')
    type(time!, '6:20')
    await click(button('Add'))
    expect(button('Add')).toBeUndefined()
    expect(studio.activeDocument!.sections.map(({ title }) => title)).toEqual(['Intro', 'The oven', 'Flour doubles', 'Rihla Olive Oil', 'The night shift', 'Outro'])
    expect(times()[2]).toBe('06:20')
    act(() => studio.undo())
    expect(studio.activeDocument!.sections).toHaveLength(5)
  })

  it('refuse a time before the chapter above, and Return keeps an estimate', async () => {
    await open()
    const rows = all('.ch-table tbody tr')
    key(rows[3]!, 'Enter')
    expect(times()[3]).toBe('10:45')
    await click(all('.ch-table .ch-typed')[3])
    const field = document.querySelector<HTMLInputElement>('.ch-table input[type="text"]')!
    type(field, '10:00')
    key(field, 'Enter')
    expect(document.querySelector('[role="alert"]')?.textContent).toBe('This is before the chapter above it.')
    key(field, 'Escape')
    expect(times()[4]).toBe('≈ 20:45')
  })

  it('are kept all at once, copied, and off a sponsor’s read until it is ticked', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator) as Navigator, { clipboard: { writeText } }))
    await open()
    expect(button('Copy')?.getAttribute('aria-disabled')).toBe('true')
    await click(button('Copy'))
    expect(writeText).not.toHaveBeenCalled()
    await click(button('Keep these times'))
    expect(button('Keep these times')).toBeUndefined()
    await click(button('Copy'))
    expect(writeText).toHaveBeenCalledWith('00:00 Intro\n00:45 The oven\n10:45 The night shift\n20:45 Outro')
    await click(document.querySelector('[aria-label="“Rihla Olive Oil” is a chapter"]'))
    expect(times()[2]).toBe('≈ 09:45')
    expect(button('Copy')?.getAttribute('aria-disabled')).toBe('true')
  })

  it('take a pasted list, each line beside its chapter, in one step', async () => {
    await open()
    await click(button('Times from the cut…'))
    await waitUntil(() => document.querySelector('textarea') !== null, 'the field')
    const field = document.querySelector('textarea')!
    type(field, 'nothing here')
    await click(button('Use these times'))
    expect(document.querySelector('[role="alert"]')?.textContent).toBe('No times found in this list.')
    act(() => void field.dispatchEvent(new Event('paste', { bubbles: true })))
    type(field, '00:00 Intro\n01:12 the oven\n10:05 Marker 03\n12:00 The night shift')
    expect(text('.ch-window__list p')).toEqual(['4 markers'])
    const picks = all('.ch-markers select') as HTMLSelectElement[]
    expect(picks.map(({ value }) => value)).toEqual(['p0', 'p1', '', 'p3'])
    // Given to another line, a chapter is taken from the one that had it.
    act(() => {
      picks[2]!.value = 'p3'
      picks[2]!.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(picks.map(({ value }) => value)).toEqual(['p0', 'p1', 'p3', ''])
    const length = document.querySelector<HTMLInputElement>('.ch-window__time')!
    type(length, '9:00')
    await click(button('Use these times'))
    expect(document.querySelector('[role="alert"]')?.textContent).toBe('This is before the last chapter.')
    type(length, '21:00')
    await click(button('Use these times'))
    expect(document.querySelector('.ch-window')).toBeNull()
    expect(times().slice(0, 4)).toEqual(['00:00', '01:12', '', '10:05'])
    expect(studio.activeDocument!.cutSeconds).toBe(1260)
    act(() => studio.undo())
    expect(studio.activeDocument!.cutSeconds).toBeUndefined()
    expect(times()[1]).toBe('≈ 00:45')
  })

  it('take a line of the list as a new chapter, where nobody had written a part for it', async () => {
    await open()
    await click(button('Times from the cut…'))
    await waitUntil(() => document.querySelector('textarea') !== null, 'the field')
    const field = document.querySelector('textarea')!
    act(() => void field.dispatchEvent(new Event('paste', { bubbles: true })))
    type(field, '00:00 Intro\n01:12 the oven\n06:20 Flour doubles\n07:00 Marker 04\n10:05 The night shift\n20:31 Outro')
    const picks = all('.ch-markers select') as HTMLSelectElement[]
    const offered = (at: number) => [...picks[at]!.options].some(({ text }) => text === 'New chapter')
    expect([offered(2), offered(3)]).toEqual([true, false])
    act(() => {
      picks[2]!.value = 'new'
      picks[2]!.dispatchEvent(new Event('change', { bubbles: true }))
    })
    await click(button('Use these times'))
    expect(times()).toEqual(['00:00', '01:12', '06:20', '', '10:05', '20:31'])
    expect(studio.activeDocument!.sections[2]).toMatchObject({ title: 'Flour doubles', cutAt: 380 })
    act(() => studio.undo())
    expect(studio.activeDocument!.sections).toHaveLength(5)
    expect(times()[1]).toBe('≈ 00:45')
  })

  it('have their facts beside them, with Apple’s own rules once the times are known', async () => {
    await open()
    await click(all('.ch-table tbody tr')[1])
    expect(document.querySelector('aside .ed-insp-section-name')?.textContent).toBe('The oven')
    expect(button('Shift this and later…')).toHaveProperty('disabled', true)
    expect(document.querySelector('aside')?.textContent).toContain('Apple Podcasts15 of 45 characters')
    await click(button('Keep these times'))
    await click(button('≈ 21:25 long'))
    const field = document.querySelector<HTMLInputElement>('.ch-counts input')!
    type(field, '21:25')
    key(field, 'Enter')
    expect(text('.ch-says')).toEqual(['4 chapters in 21 minutes. Apple asks for 6 an hour at most.', 'Intro and Outro are under 2 minutes.'])
    await click(button('Shift this and later…'))
    await waitUntil(() => button('Earlier') !== undefined, 'the window')
    const by = document.querySelector<HTMLInputElement>('.ch-window__time')!
    type(by, '1:00')
    await click(button('Earlier'))
    expect(document.querySelector('.ch-window [role="alert"]')?.textContent).toBe('This is before 00:00.')
    type(by, '0:35')
    await click(button('Later'))
    expect(times()).toEqual(['00:00', '01:20', '', '11:20', '21:20'])
    expect(text('.ch-length')).toEqual(['22:00 long'])
  })

  it('stay where they are for a role that may not change them', async () => {
    await open('Only an editor can change this.')
    const limited = all('.ch-view [data-limited], aside [data-limited]')
    expect(limited.some((each) => each.textContent === 'Times from the cut…')).toBe(true)
    for (const each of all('.ch-table input, .ch-table .ch-typed, .ch-length')) expect(each.getAttribute('aria-disabled')).toBe('true')
    await click(all('.ch-table .ch-typed')[1])
    key(all('.ch-table tbody tr')[1]!, 'Enter')
    expect(document.querySelector('.ch-table input[type="text"]')).toBeNull()
    expect(times()[1]).toBe('≈ 00:45')
  })
})
