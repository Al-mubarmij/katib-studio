import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { tooltipTextOf } from '@/testTooltip'
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'
import type { TreeRow } from '@/pages/editor/projectTreeModel'
import type { PhoneProjectScreen } from './projectScreenModel'
import { landOnDocument } from '@/shared/phone/historyStack'
import { LONG_PRESS_MS } from '@/shared/phone/useLongPress'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { ProjectScreen, ProjectTopBar, type ProjectTopBarProps } from './editorScreens'

/**
 * A project's own screen on a phone (ADR 0247; the phone design's Part 5, mocks 08, 09, 10):
 * its documents, the open document's own rows under its title, the project's rows under no
 * heading, and "Add". A row that holds a list pushes it as a screen with its own Back; every
 * other row opens its page. The bar's primary act is "Hand off".
 */
// The Cuts tray is its own chunk (`historyAndCuts.tsx`, proved in `e2e/phone-history-cuts.spec.ts`);
// this stands in for it and says the Back it was handed.
vi.mock('./historyAndCuts', () => ({
  PhoneCuts: ({ back }: { back: { accessibleName: string } }) => <p className="the-cuts-tray">{back.accessibleName}</p>,
}))

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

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
  vi.useRealTimers()
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const tree = (id: string, label: string, action: TreeRow['action'], over: Partial<TreeRow> = {}): TreeRow => ({ id, label, depth: 0, action, ...over })

const SCREEN: PhoneProjectScreen = {
  leadRows: [],
  typeRows: [],
  documents: [
    tree('doc:1', 'The word for coffee', { kind: 'open-document', documentId: '1' }, { current: true }),
    tree('doc:2', 'Newsletter', { kind: 'open-document', documentId: '2' }, { note: 'Newsletter' }),
  ],
  documentRows: {
    title: 'The word for coffee',
    rows: [
      tree('pack', 'Packaging', { kind: 'open-view', view: 'packaging', documentId: '1' }),
      tree('deliv', 'Deliverables', { kind: 'branch' }, { count: 2 }),
      tree('reels', 'Shorts to cut', { kind: 'branch' }),
      tree('cuts', 'Cuts', { kind: 'open-panel', panel: 'cuts' }, { count: 1 }),
    ],
  },
  projectRows: [tree('brief', 'Brief', { kind: 'open-view', view: 'brief' }), tree('mat', 'Materials', { kind: 'branch' })],
  lists: {
    deliv: {
      title: 'Deliverables',
      rows: [
        tree('deliv/shots', 'Shot list', { kind: 'open-deliverable', deliverable: 'shots', documentId: '1' }),
        tree('deliv/captions', 'Captions', { kind: 'open-deliverable', deliverable: 'captions', documentId: '1' }),
      ],
    },
    reels: { title: 'Shorts to cut', rows: [], empty: 'Nothing marked as a Short yet — mark a moment from the Inspector.' },
    cuts: { title: 'Cuts', rows: [], tray: true },
    mat: { title: 'Materials', rows: [], empty: 'No materials yet' },
  },
}

interface Mounted {
  onOpen: ReturnType<typeof vi.fn>
  onLand: ReturnType<typeof vi.fn>
}

function mount(options: { documentMenu?: () => MenuBarItem[]; addMenu?: () => MenuBarItem[] } = {}): Mounted {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const onOpen = vi.fn()
  const onLand = vi.fn()
  // The page holds the pushed list; this stands in for it.
  function Page() {
    const [pushed, setPushed] = useState<string | null>(null)
    return (
      <ProjectScreen
        projectTitle="Coffee"
        screen={SCREEN}
        onOpen={onOpen}
        documentMenu={options.documentMenu}
        addMenu={options.addMenu}
        onRestoreCut={() => null}
        pushed={pushed}
        onPush={setPushed}
        onLand={onLand}
      />
    )
  }
  act(() => root?.render(<Page />))
  return { onOpen, onLand }
}

const rowNamed = (label: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('.phone-item__main')].find((button) => button.querySelector('.phone-item__line1')?.textContent === label)
const headings = () => [...document.querySelectorAll('.phone-group__heading')].map((heading) => heading.textContent)
const listScreen = () => document.querySelector<HTMLElement>('.phone-project-list')

describe("a project's own screen on a phone (Part 5, mock 08)", () => {
  it('groups the documents, the open document\'s rows under its title, and the project\'s rows under no heading', async () => {
    mount({ addMenu: () => [] })
    expect(headings()).toEqual(['Documents', 'The word for coffee'])
    // The open document's title is the writer's, as typed: no capitals, its own direction.
    expect(document.querySelectorAll('.phone-group__heading')[1]?.classList.contains('phone-group__heading--typed')).toBe(true)
    expect(document.querySelectorAll('.phone-group')).toHaveLength(3)
    expect(rowNamed('The word for coffee')?.getAttribute('aria-current')).toBe('true')
    expect(rowNamed('Newsletter')?.getAttribute('aria-current')).toBeNull()
    // A count only where there is something to count.
    expect(rowNamed('Deliverables')?.querySelector('.phone-item__count')?.textContent).toBe('2')
    expect(rowNamed('Shorts to cut')?.querySelector('.phone-item__count')).toBeNull()
    // "Add", the create button, names the act.
    expect(document.querySelector('.phone-create')?.getAttribute('aria-label')).toBe('Add')
    await expectAxeClean(container!)
  })

  it('shows the document a search result opened at once, over this screen, and only then', () => {
    expect(mount().onLand).not.toHaveBeenCalled()
    act(() => root?.unmount())
    root = null
    container?.remove()
    landOnDocument('1')
    expect(mount().onLand).toHaveBeenCalledOnce()
  })

  it('opens a row\'s page: a document, a view', () => {
    const { onOpen } = mount()
    act(() => rowNamed('Newsletter')?.click())
    act(() => rowNamed('Brief')?.click())
    expect(onOpen.mock.calls.map(([row]) => (row as TreeRow).label)).toEqual(['Newsletter', 'Brief'])
  })

  it('pushes a list as a screen of its own, whose rows open their pages and whose Back returns', async () => {
    const { onOpen } = mount()
    act(() => rowNamed('Deliverables')?.click())
    expect(listScreen()?.querySelector('.phone-bar__title')?.textContent).toBe('Deliverables')
    const back = listScreen()?.querySelector<HTMLButtonElement>('.phone-bar__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to “Coffee”')
    act(() => rowNamed('Captions')?.click())
    expect((onOpen.mock.calls[0]?.[0] as TreeRow).action).toMatchObject({ kind: 'open-deliverable', deliverable: 'captions' })
    await expectAxeClean(container!)
    act(() => back?.click())
    expect(listScreen()).toBeNull()
  })

  it('says a list holds nothing in the tree\'s own line, and pushes the Cuts tray as its list', async () => {
    mount()
    act(() => rowNamed('Shorts to cut')?.click())
    expect(listScreen()?.querySelector('.phone-project-list__nothing')?.textContent).toMatch(/^Nothing marked as a Short yet/)
    act(() => listScreen()?.querySelector<HTMLButtonElement>('.phone-bar__back')?.click())
    await act(async () => {
      rowNamed('Cuts')?.click()
      await vi.dynamicImportSettled()
    })
    // The tray draws its own bar, with this screen's Back.
    expect(listScreen()?.querySelector('.the-cuts-tray')?.textContent).toBe('Back to “Coffee”')
  })

  it('lifts the open document\'s row with its menu on a held press, and no other row', () => {
    vi.useFakeTimers()
    const rename = vi.fn()
    mount({ documentMenu: () => [{ kind: 'action', id: 'file.rename', label: 'Rename…', run: rename }] })
    const hold = (label: string) => {
      const target = rowNamed(label)!.closest('li')!
      const down = new MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 30, clientY: 20 })
      Object.assign(down, { pointerId: 3, pointerType: 'touch', isPrimary: true })
      act(() => {
        target.dispatchEvent(down)
      })
      act(() => {
        vi.advanceTimersByTime(LONG_PRESS_MS)
      })
    }
    hold('Newsletter')
    expect(document.querySelector('[role="menu"]')).toBeNull()
    hold('The word for coffee')
    expect(document.querySelector('[role="menu"]')?.getAttribute('aria-label')).toBe('Document')
  })
})

describe("the project's bar (Part 5, mock 09): Hand off, its primary act, and the More's own rows", () => {
  const WHY = 'This kind of project has no hand-off folder to make.'
  const handOffAct = (run: () => void, dimmed = false) => ({ reason: dimmed ? WHY : null, run })
  function mountBar(props: Partial<ProjectTopBarProps>) {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() =>
      root?.render(
        <ProjectTopBar
          title="Coffee"
          back={{ label: 'Library', accessibleName: 'Back to the Library', onBack: () => {} }}
          handOff={handOffAct(() => {})}
          rename={{ reason: null, start: () => {} }}
          {...props}
        />,
      ),
    )
  }
  const primary = () => document.querySelector<HTMLButtonElement>('.phone-bar__primary')

  it('stands last, in words, and hands off', async () => {
    const run = vi.fn()
    mountBar({ handOff: handOffAct(run), more: () => [] })
    expect(primary()?.textContent).toBe('Hand off')
    expect([...document.querySelectorAll('.phone-bar button')].at(-1)).toBe(primary())
    act(() => primary()?.click())
    expect(run).toHaveBeenCalledOnce()
    await expectAxeClean(container!)
  })

  it('dimmed, says why on hover, and its reason is the More\'s first row', () => {
    const run = vi.fn()
    const more = vi.fn((locals: readonly MenuBarAction[]) => [...locals])
    mountBar({ handOff: handOffAct(run, true), more, subtitle: 'View only', rename: { reason: 'You can view this project but not change it.', start: () => {} } })
    expect(primary()?.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(primary())).toBe(WHY)
    act(() => primary()?.click())
    expect(run).not.toHaveBeenCalled()
    expect(document.querySelector('.phone-bar__state')?.textContent).toBe('View only')
    act(() => document.querySelector<HTMLButtonElement>('button[aria-label="More"]')?.click())
    const locals = more.mock.calls[0]![0]
    expect(locals.map((row) => [row.label, row.disabled === true, row.disabledReason])).toEqual([
      ['Hand off', true, WHY],
      ['Rename…', true, 'You can view this project but not change it.'],
    ])
  })

  it('hands in Rename…, and a writer\'s own project\'s Move to trash, whose acts are the page\'s', () => {
    const start = vi.fn()
    const trash = vi.fn()
    const more = vi.fn((locals: readonly MenuBarAction[]) => [...locals])
    mountBar({ handOff: handOffAct(vi.fn()), more, rename: { reason: null, start }, trash: { run: trash } })
    act(() => document.querySelector<HTMLButtonElement>('button[aria-label="More"]')?.click())
    const locals = more.mock.calls[0]![0]
    expect(locals.map((row) => row.label)).toEqual(['Rename…', 'Move to trash'])
    locals.forEach((row) => row.run())
    expect(start).toHaveBeenCalledOnce()
    expect(trash).toHaveBeenCalledOnce()
  })
})
