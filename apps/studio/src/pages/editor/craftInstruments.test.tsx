import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  constraintsOf,
  obviousTakesOf,
  sparkOf,
  worriesOf,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { CraftTab } from './CraftTab'
import { ObviousTakesCard } from './IdeatePanel'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

/**
 * THE FOUR RECLAIMED CRAFT INSTRUMENTS — the surface (ADR 0187).
 *
 * The records, their residue-free writes and their bilingual matching are proven where
 * they live, in `@katib/core`'s `craftInstruments.test.ts` and `checks.test.ts`. This
 * file covers only what is invisible without something rendering: that the three tabs
 * carry the instruments rather than a fourth tab existing, that a worry is parked with
 * one key without a button press, that a constraint ticked with nothing set is not
 * stored but stays open to type into, and that Edit ▸ Park a worry lands the caret in
 * the capture field.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({
        id: doc.id,
        title: doc.title,
        formatId: doc.formatId,
        status: doc.status,
        updatedAt: doc.updatedAt,
        wordCount: 0,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

function setValue(field: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const prototype =
    field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value')
  if (!descriptor?.set) throw new Error('value setter is unavailable')
  descriptor.set.call(field, value)
  field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
}

function mount(reveal: { token: number } | null = null) {
  return render((studio) => (
    <CraftTab section={studio.activeDocument?.sections[0] ?? null} revealWorries={reveal} />
  ))
}

/**
 * The Ideate panel is a chunk of its own, reached through a dynamic import (ADR 0180),
 * so a card inside it never renders in the same flush as the tab press. It is mounted
 * here directly, the way `craftQuestions.test.tsx` mounts the panel's other pieces.
 */
function mountObviousTakes() {
  return render(() => <ObviousTakesCard />)
}

function render(view: (studio: StudioValue) => React.ReactNode) {
  let latest: StudioValue | null = null

  function Harness() {
    const studio = useStudio()
    latest = studio
    return <>{view(studio)}</>
  }

  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() =>
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: noProjects })}>
        <Harness />
      </StudioProvider>,
    ),
  )
  const studio = (): StudioValue => {
    if (!latest) throw new Error('studio did not mount')
    return latest
  }
  return { studio, host: container }
}

const openDocument = async (studio: () => StudioValue) => {
  await act(async () => {
    await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
  })
}

/** Press a sub-tab of the drawer by its label. */
const openTab = (host: HTMLElement, label: string) => {
  const tab = [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)
  if (!tab) throw new Error(`no ${label} tab`)
  act(() => tab.click())
}

describe('the drawer still has three tabs, and they carry the four instruments', () => {
  it('adds no fourth tab', async () => {
    const { studio, host } = mount()
    await openDocument(studio)
    const labels = [...host.querySelectorAll('[role="tab"]')].map((t) => t.textContent?.trim())
    expect(labels).toEqual(['Method', 'Ideate', 'Memory'])
  })
})

describe('Memory — why you started, and the parked worries', () => {
  it('writes the founding note and keeps its date', async () => {
    const { studio, host } = mount()
    await openDocument(studio)
    openTab(host, 'Memory')
    const field = host.querySelector<HTMLTextAreaElement>('.ed-craft-spark')
    if (!field) throw new Error('no spark field')
    act(() => setValue(field, 'لأن أحدًا لم يقلها بصوت عالٍ.'))
    expect(sparkOf(studio().activeDocument!)?.text).toBe('لأن أحدًا لم يقلها بصوت عالٍ.')
    expect(host.textContent).toContain('Written')
  })

  it('parks a worry on Enter alone, and clears the field for the next one', async () => {
    const { studio, host } = mount()
    await openDocument(studio)
    openTab(host, 'Memory')
    const field = host.querySelector<HTMLInputElement>('.ed-craft-park-field')
    if (!field) throw new Error('no capture field')
    act(() => setValue(field, 'هذا مملّ.'))
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(worriesOf(studio().activeDocument!).map((w) => w.text)).toEqual(['هذا مملّ.'])
    expect(field.value).toBe('')
  })

  it('settles a worry with its own tick rather than removing it', async () => {
    const { studio, host } = mount()
    await openDocument(studio)
    act(() => studio().parkWorry('This is derivative.'))
    openTab(host, 'Memory')
    const box = host.querySelector<HTMLInputElement>('.ed-craft-worry-box')
    if (!box) throw new Error('no worry row')
    act(() => box.click())
    expect(worriesOf(studio().activeDocument!)[0]!.settled).toBe(true)
    expect(worriesOf(studio().activeDocument!)).toHaveLength(1)
  })

  it('puts the caret in the capture field when Edit ▸ Park a worry asks for it', async () => {
    const { studio, host } = mount({ token: 1 })
    await openDocument(studio)
    // The request arrives with the drawer on Method; it has to switch tabs itself.
    expect(document.activeElement).toBe(host.querySelector('.ed-craft-park-field'))
  })
})

describe('Ideate — the obvious takes', () => {
  it('writes a slot and counts only the ones with words in them', async () => {
    const { studio, host } = mountObviousTakes()
    await openDocument(studio)
    const slots = host.querySelectorAll<HTMLInputElement>('.ed-craft-obvious-input')
    expect(slots).toHaveLength(5)
    act(() => setValue(slots[0]!, 'It is about the money.'))
    expect(obviousTakesOf(studio().activeDocument!)).toEqual(['It is about the money.'])
    expect(host.textContent).toContain('1 of 5 written')
  })
})

describe('Method — the constraint rack', () => {
  it('opens from the picker and stores a cap the writer sets', async () => {
    const { studio, host } = mount()
    await openDocument(studio)
    const row = [...host.querySelectorAll('.ed-craft-pick')].find((b) =>
      b.textContent?.includes('Constraints'),
    )
    if (!(row instanceof HTMLElement)) throw new Error('no constraints row')
    act(() => row.click())
    const box = host.querySelector<HTMLInputElement>('.ed-craft-constraint-box')
    if (!box) throw new Error('no constraint row')
    act(() => box.click())
    expect(constraintsOf(studio().activeDocument!)).toEqual([{ id: 'sentence-cap', number: 15 }])
  })

  it('keeps an empty avoid-list row open to type into without storing a rule that cannot be crossed', async () => {
    const { studio, host } = mount()
    await openDocument(studio)
    const row = [...host.querySelectorAll('.ed-craft-pick')].find((b) =>
      b.textContent?.includes('Constraints'),
    )
    act(() => (row as HTMLElement).click())
    const boxes = host.querySelectorAll<HTMLInputElement>('.ed-craft-constraint-box')
    act(() => boxes[1]!.click())
    expect(constraintsOf(studio().activeDocument!)).toEqual([])
    const words = host.querySelector<HTMLTextAreaElement>('.ed-craft-constraint-words')
    if (!words) throw new Error('the row closed instead of waiting for words')
    act(() => setValue(words, 'رحلة\njourney'))
    expect(constraintsOf(studio().activeDocument!)).toEqual([
      { id: 'avoid', words: ['رحلة', 'journey'] },
    ])
  })
})
