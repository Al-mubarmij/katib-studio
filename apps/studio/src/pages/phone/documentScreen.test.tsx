import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { preloadPhoneMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { LOCAL_ACTS } from '@/pages/phone/localActs'
import { createMemoryStorage, StudioStorageContext } from '@/shared/persistence/studioStorage'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { DocumentTopBar, type DocumentTopBarProps } from './documentScreen'

/**
 * The document's one top bar on a phone (P1C; the phone design's §6.2 and §6.16): in each of
 * its three states it holds that state's controls, in the design's order, and its More gets
 * the screen's own rows. Its sizes, its slide on a drag and the keyboard are measured in a
 * real browser (`e2e/phone-document.spec.ts`).
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

// The phone's menu drawing (`ContextMenu.tsx`'s lazy `PhoneMenu`) loads once, the first time
// any phone part opens a menu; a `MoreButton`'s own module already starts that load, but this
// test's More opens synchronously (no `await`), so it must be settled first — the same
// `beforeAll` `MoreButton.test.tsx` already carries for the same reason.
beforeAll(() => preloadPhoneMenu())

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === COMPACT_QUERY,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(over: Partial<DocumentTopBarProps> = {}) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  const page = document.createElement('div')
  page.className = 'pc-editor'
  page.contentEditable = 'true'
  page.tabIndex = 0
  document.body.append(page)
  const props: DocumentTopBarProps = {
    title: 'The word for coffee',
    back: { label: 'Tutorial project', accessibleName: 'Back to “Tutorial project”', onBack: () => {} },
    readingView: false,
    role: null,
    offline: false,
    comments: { count: 3, open: false, onOpen: vi.fn() },
    outline: { open: false, filtered: false, onOpen: vi.fn() },
    buildMore: (locals) => [...locals],
    onReadingView: vi.fn(),
    onAskToEdit: vi.fn(),
    hidesOnTyping: false,
    ...over,
  }
  root = createRoot(container)
  // The counter's choice (Word count's "Show Word Count") is kept in the view state.
  act(() =>
    root?.render(
      <StudioStorageContext.Provider value={createMemoryStorage()}>
        <DocumentTopBar {...props} />
      </StudioStorageContext.Provider>,
    ),
  )
  return { props, page }
}

/** The bar's buttons, leading to trailing, by their names. */
const buttons = () => [...document.querySelectorAll('.phone-document-bar button')].map((button) => button.getAttribute('aria-label') ?? button.textContent)

describe("the document's top bar on a phone (§6.2)", () => {
  it('Reading: Back, the title, the open threads, Outline and More', async () => {
    mount()
    expect(buttons()).toEqual(['Back to “Tutorial project”', 'Comments, 3', 'Outline', 'More'])
    expect(document.querySelector('.phone-bar__title')?.textContent).toBe('The word for coffee')
    await expectAxeClean(document.body)
  })

  it('no open thread, no count', () => {
    mount({ comments: { count: 0, open: false, onOpen: vi.fn() } })
    expect(buttons()).toEqual(['Back to “Tutorial project”', 'Outline', 'More'])
  })

  it('Writing, while the page has the focus: More, then Done, which lowers the keyboard (Undo now stands on the bar on the keyboard)', async () => {
    const { page } = mount()
    act(() => page.focus())
    expect(buttons()).toEqual(['Back to “Tutorial project”', 'More', 'Done'])
    await expectAxeClean(document.body)
    const done = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Done')
    act(() => done?.click())
    expect(document.activeElement).not.toBe(page)
    expect(buttons()).toEqual(['Back to “Tutorial project”', 'Comments, 3', 'Outline', 'More'])
  })

  it('Reading View: as Reading, with Edit last, which leaves it', () => {
    const { props } = mount({ readingView: true })
    expect(buttons()).toEqual(['Back to “Tutorial project”', 'Comments, 3', 'Outline', 'More', 'Edit'])
    const edit = [...document.querySelectorAll('button')].find((button) => button.textContent === 'Edit')
    act(() => edit?.click())
    expect(props.onReadingView).toHaveBeenCalledWith(false)
  })

  it('More hands in Reading View (Edit while in it) and Comments', () => {
    const built: MenuBarItem[][] = []
    mount({ buildMore: (locals) => (built.push([...locals]), [...locals]) })
    const more = document.querySelector<HTMLButtonElement>('button[aria-label="More"]')
    act(() => more?.click())
    const ids = built.at(-1)?.map((item) => (item.kind === 'action' ? [item.id, item.label] : null))
    expect(ids).toEqual([
      [LOCAL_ACTS.readingView, 'Reading View'],
      [LOCAL_ACTS.comments, 'Comments'],
    ])
    expect(document.querySelector('[role="menu"]')?.getAttribute('aria-label')).toBe('The word for coffee')
  })

  it('More holds Word count, and View options\' Show Word Count, ticked once chosen (§6.14)', () => {
    const built: MenuBarItem[][] = []
    const onWordCount = vi.fn()
    mount({ onWordCount, buildMore: (locals) => (built.push([...locals]), [...locals]) })
    const openMore = () => act(() => document.querySelector<HTMLButtonElement>('button[aria-label="More"]')?.click())
    openMore()
    const rows = () => built.at(-1)?.flatMap((item) => (item.kind === 'action' ? [[item.id, item.label, item.checked ?? null]] : [])) ?? []
    expect(rows().slice(2)).toEqual([
      [LOCAL_ACTS.wordCount, 'Word count', null],
      [LOCAL_ACTS.showWordCount, 'Show Word Count', false],
    ])
    const act0 = built.at(-1)?.find((item) => item.kind === 'action' && item.id === LOCAL_ACTS.wordCount)
    if (act0?.kind === 'action') act(() => act0.run())
    expect(onWordCount).toHaveBeenCalledOnce()
    const show = built.at(-1)?.find((item) => item.kind === 'action' && item.id === LOCAL_ACTS.showWordCount)
    if (show?.kind === 'action') act(() => show.run())
    openMore()
    expect(rows().at(-1)).toEqual([LOCAL_ACTS.showWordCount, 'Show Word Count', true])
  })

  it('a viewer or a commenter: the second line says so, More asks to edit, and there is no Edit', () => {
    const built: MenuBarItem[][] = []
    const { props } = mount({ role: 'viewer', readingView: true, offline: true, buildMore: (locals) => (built.push([...locals]), [...locals]) })
    expect(document.querySelector('.phone-bar__state')?.textContent).toBe('View only · Offline')
    expect(buttons()).not.toContain('Edit')
    act(() => document.querySelector<HTMLButtonElement>('button[aria-label="More"]')?.click())
    const first = built.at(-1)?.[0]
    expect(first?.kind === 'action' ? [first.id, first.label] : null).toEqual([LOCAL_ACTS.askToEdit, 'Request edit access'])
    if (first?.kind === 'action') act(() => first.run())
    expect(props.onAskToEdit).toHaveBeenCalledOnce()
  })

  it('a commenter’s second line says "Commenting"', () => {
    mount({ role: 'commenter', readingView: true })
    expect(document.querySelector('.phone-bar__state')?.textContent).toBe('Commenting')
  })
})
