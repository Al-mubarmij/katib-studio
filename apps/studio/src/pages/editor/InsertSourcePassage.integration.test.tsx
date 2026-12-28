/**
 * A SOURCE'S WORDS INTO THE WRITING, END TO END (ADR 0230) — the real `EditorPage` over
 * a real `StudioProvider`, driven the way a writer reaches it: pick the section you are
 * working in, open a source, select a phrase, press Insert into the writing. What lands
 * is the words and their citation, in one step the writer can take back in one.
 * `MaterialsBesidePane.integration.test.tsx` is the harness this borrows. The source's
 * body is a page since ADR 0244 §3: its text is typed after "Edit", and words in it are
 * selected as a DOM range. Every press is sent the way a browser sends it.
 *
 * WHAT jsdom CAN AND CANNOT GIVE, said rather than faked. Clicking a section row really
 * does put a caret at the start of that section's body (`locateSection` → the canvas's
 * own `focusSection`), so the target rule's CARET branch is driven through the real
 * surface below. Its other two branches are not reachable from here: a non-empty canvas
 * selection is ProseMirror's to make, and the "end of the section the writer last worked
 * in" branch needs the scroll spy, which needs scrolling, which jsdom does not do. Both
 * are exercised one layer down instead, at the provider door the page hands its resolved
 * target to. The look of any of it is the walkthrough's to see.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  createProject,
  insertPassageIntoSection,
  type DocumentRepository,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage } from './EditorPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { browserClick, pressKey } from '@/testBrowserEvents'
import { lazyViewReady } from '@/testLazyReady'
// The Inspector fetches it when a passage is linked; here it is ready before the first click.
import './sourcesGroup'
import { selectInPage } from './materials/pageText'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  readonly save = vi.fn((document: StudioDocument) => {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  })
  readonly delete = vi.fn((id: string) => {
    this.docs.delete(id)
    return Promise.resolve()
  })
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
        projectId: document.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}

/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })
const kept = new Map([[OWN.id, OWN]])
afterEach(() => void kept.set(OWN.id, OWN))
const oneProject: ProjectRepository = {
  list: () => Promise.resolve([...kept.values()]),
  save: (project) => Promise.resolve(void kept.set(project.id, project)),
  delete: () => Promise.resolve(),
}

const SOURCE_BODY = 'rainfall fell by a third and the price of water doubled'

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

function studio(): StudioValue {
  if (!latest) throw new Error('Studio was not mounted')
  return latest
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve() } })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function openAScript(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new Documents(), projects: oneProject })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
  })
}

function click(element: HTMLElement): void {
  browserClick(element)
}

function setNativeValue(el: HTMLInputElement, value: string): void {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
  descriptor.set?.call(el, value)
  act(() => {
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

/** Click one row of the project tree by its visible label. */
function clickTreeRow(label: string): void {
  const row = [...document.querySelectorAll<HTMLElement>('.pt-row')].find(
    (element) => element.querySelector('.pt-label')?.textContent?.trim() === label,
  )
  if (!row) throw new Error(`No "${label}" row in the tree`)
  click(row)
}

/**
 * Add a source through the Navigator's own "+" and its "Paste text" (ADR 0244 §2): it
 * opens in the pane beside the writing with the caret in its text, which a new material
 * opens ready for, and the first paste returns the page to reading (ADR 0244: an edit ends
 * by a click away, Escape, or a first paste; there is no Done). It is named through the
 * provider, the one door the pane's header renames through.
 */
async function addSourceWithBody(title: string, body: string): Promise<string> {
  click(document.querySelector<HTMLButtonElement>('[data-add-material]')!)
  click([...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((row) => row.textContent === 'Paste text')!)
  // The pane is fetched the first time it opens (ADR 0129's budget).
  await lazyViewReady(() => document.body, '.mr-pane')
  const active = document.activeElement
  if (!(active instanceof HTMLElement) || !/^mr-pane-.+-body$/.test(active.id)) {
    throw new Error('Add material did not put the caret in the new text')
  }
  const materialId = active.id.replace(/^mr-pane-/, '').replace(/-body$/, '')
  act(() => studio().editMaterial(materialId, { title }))
  const page = sourceText(materialId)
  act(() => {
    page.textContent = body
    page.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }))
  })
  if (document.querySelector('.mr-page--editing')) throw new Error('the first paste did not end the edit')
  return materialId
}

const sourceText = (materialId: string): HTMLElement => document.querySelector<HTMLElement>(`#mr-pane-${materialId}-body`)!

/**
 * Select words in the source the way a writer does: a DOM range, then the event. The acts
 * at them are fetched the first time they show (`actsOnWords.tsx`), so this waits for them.
 */
async function selectInSource(page: HTMLElement, start: number, end: number): Promise<void> {
  act(() => {
    selectInPage(page, start, end)
    document.dispatchEvent(new Event('selectionchange'))
  })
  await lazyViewReady(() => document.body, '.mr-selection-acts')
}

const insertButton = (scope: string): HTMLButtonElement => {
  const found = [...document.querySelectorAll<HTMLButtonElement>(`${scope} button`)].find(
    (button) => button.textContent === 'Insert into the writing',
  )
  if (!found) throw new Error(`No insert button under ${scope}`)
  return found
}

/** Press it. The act is fetched the first time (`exactQuotes.tsx`), so this waits for the words. */
async function insertFrom(scope: string): Promise<void> {
  const links = () => studio().activeDocument?.passageLinks?.length ?? 0
  const before = links()
  click(insertButton(scope))
  for (let turn = 0; turn < 200 && links() === before; turn += 1) {
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)))
  }
  expect(links()).toBe(before + 1)
}

const bodies = (): string[] => studio().activeDocument?.sections.map((section) => section.body) ?? []

describe('a source passage goes into the writing, cited (ADR 0230)', () => {
  it('puts the words where the caret is, with their link, and says where they went', async () => {
    await openAScript()
    // Clicking the section puts the caret at the start of its body — the same act a
    // writer makes when they decide which part of the script they are working on.
    clickTreeRow('Hook')
    const materialId = await addSourceWithBody('Interview one', SOURCE_BODY)

    await selectInSource(sourceText(materialId), 0, 24)
    await insertFrom('.mr-selection-acts')

    expect(bodies()[0]).toBe('rainfall fell by a third')
    const link = studio().activeDocument?.passageLinks?.[0]
    expect(link?.manuscript).toMatchObject({ start: 0, end: 24, quote: 'rainfall fell by a third' })
    expect(link?.material).toMatchObject({ materialId, quote: 'rainfall fell by a third' })
    // Both names are isolated, so an Arabic title keeps its own direction (ADR 0237).
    expect(studio().notice?.text).toBe('Inserted into \u2068Hook\u2069, linked to \u2068Interview one\u2069.')
    // The source is untouched, and the writer is still reading it.
    expect(sourceText(materialId).textContent).toBe(SOURCE_BODY)

    // A second passage lands AFTER the first, with one space between: the caret was put
    // after the inserted words once the canvas held them. The 2026-09-12 walk met the
    // other order — a caret placed one frame too early, on the old body, stayed at the
    // start, and every next insert landed before the last.
    await selectInSource(sourceText(materialId), 33, 38)
    await insertFrom('.mr-selection-acts')
    expect(bodies()[0]).toBe('rainfall fell by a third price')
    expect(studio().activeDocument?.passageLinks).toHaveLength(2)
  })

  it('takes the words and their citation back together on one undo', async () => {
    await openAScript()
    clickTreeRow('Hook')
    const materialId = await addSourceWithBody('Interview one', SOURCE_BODY)
    await selectInSource(sourceText(materialId), 0, 8)
    await insertFrom('.mr-selection-acts')
    expect(bodies()[0]).toBe('rainfall')
    expect(studio().activeDocument?.passageLinks).toHaveLength(1)

    act(() => studio().undo())
    expect(bodies()[0]).toBe('')
    expect(studio().activeDocument?.passageLinks).toBeUndefined()
  })

  it('says on the marked passage’s own row that it is now in the script', async () => {
    await openAScript()
    clickTreeRow('Hook')
    const materialId = await addSourceWithBody('Interview one', SOURCE_BODY)
    await selectInSource(sourceText(materialId), 0, 8)

    // Mark it first, so the row exists to read the fact off (ADR 0228).
    click(document.querySelector<HTMLButtonElement>('.mr-selection-acts .ed-thread-plus')!)
    const keyword = document.querySelector<HTMLInputElement>('.ed-thread-input')!
    setNativeValue(keyword, 'Water')
    pressKey(keyword, 'Enter')
    expect(document.querySelector('.mr-mark__state')?.textContent).toBe('Attached')

    await insertFrom('.mr-mark__actions')
    expect(bodies()[0]).toBe('rainfall')
    // Derived from the link's own offsets, never stored twice (ADR 0228 §4).
    expect(document.querySelector('.mr-mark__state')?.textContent).toBe('Attached · Linked to the script')
  })

  it('replaces a selection, and reaches the end of a section, through the door the page uses', async () => {
    await openAScript()
    clickTreeRow('Hook')
    const materialId = await addSourceWithBody('Interview one', SOURCE_BODY)
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => {
      studio().editSection(sectionId, { body: 'We know nothing today.' })
    })

    // A point inside the words, with one space added on each side of the insertion.
    act(() => {
      studio().insertMaterialPassage(materialId, 0, 8, { sectionId, at: 8 }, insertPassageIntoSection)
    })
    expect(bodies()[0]).toBe('We know rainfall nothing today.')

    // A selection: everything between `at` and `replaceTo` gives way to the words.
    act(() => {
      studio().insertMaterialPassage(materialId, 42, 47, { sectionId, at: 17, replaceTo: 24 }, insertPassageIntoSection)
    })
    expect(bodies()[0]).toBe('We know rainfall water today.')

    // The end of the section — the branch the page takes when nothing holds a caret.
    const atEnd = studio().activeDocument!.sections[0]!.body.length
    act(() => {
      studio().insertMaterialPassage(materialId, 48, 55, { sectionId, at: atEnd }, insertPassageIntoSection)
    })
    expect(bodies()[0]).toBe('We know rainfall water today. doubled')
    expect(studio().activeDocument?.passageLinks).toHaveLength(3)
  })
})
