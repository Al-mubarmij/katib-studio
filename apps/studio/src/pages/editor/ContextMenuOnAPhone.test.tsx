import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import type { MenuBarItem, MenuBarSubmenu } from './MenuBar'
import { chosenIn, PULL_DOWN_MOST_ROWS, rowCountOf, UNDER_BUTTON } from '@/pages/phone/menuOnAPhone'
import { placeFloating } from '@/shared/floatingMenu'
import { ContextMenu, preloadPhoneMenu } from './ContextMenu'
import { lazyViewReady } from '@/testLazyReady'

/**
 * The studio's one menu on a phone (ADR 0247 point 2): the registry's rows with no desk
 * shortcut; a dimmed row keeps its reason as its second line; a group row opens its rows in
 * place with a back row at their head; below its button, beside a held row, or as a sheet
 * from the bottom (`the-overflow-menu.md`, `a-long-press-menu-on-a-row.md`,
 * `a-create-button-and-its-menu.md`). The desk's form is `ContextMenu.test.tsx`'s.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

// The menu's phone drawing, here before the first menu opens, as a phone's More brings it.
beforeAll(() => preloadPhoneMenu())

beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === COMPACT_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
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

function mount(node: Parameters<Root['render']>[0]) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
}

/** Let a lazily fetched part (a drop's history entry) arrive; a sheet is waited for by name. */
async function settle() {
  for (let i = 0; i < 20; i++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
}

const rename = vi.fn()
const trash = vi.fn()
const shelf = vi.fn()

const ROWS: MenuBarItem[] = [
  { kind: 'action', id: 'rename', label: 'Rename…', shortcut: 'F2', run: rename },
  { kind: 'action', id: 'download', label: 'Download a copy (.ktb)…', run: vi.fn() },
  {
    kind: 'submenu',
    id: 'view',
    label: 'View',
    items: [
      { kind: 'action', id: 'shelf', label: 'Show shelf', checked: false, run: shelf },
      { kind: 'action', id: 'width', label: 'Wide', disabled: true, disabledReason: 'Open a project first.', run: vi.fn() },
    ],
  },
  { kind: 'separator', id: 'sep' },
  {
    kind: 'action',
    id: 'trash',
    label: 'Move to trash',
    disabled: true,
    disabledReason: 'This is where writing with no project of its own lives — it cannot be deleted.',
    run: trash,
  },
]

const menu = () => document.querySelector<HTMLElement>('[role="menu"]')
const label = (r: HTMLElement) => r.querySelector('.ed-menu-label')?.firstChild?.textContent ?? r.querySelector('.ed-menu-label')?.textContent
const rows = () => [...(menu()?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])]
const row = (name: string) => rows().find((r) => (r.getAttribute('aria-label') ?? r.textContent) === name || r.textContent?.startsWith(name))

function anchor(): HTMLButtonElement {
  const button = document.createElement('button')
  button.textContent = 'More'
  button.getBoundingClientRect = () => ({ top: 8, bottom: 52, left: 320, right: 364, width: 44, height: 44, x: 320, y: 8, toJSON: () => ({}) })
  document.body.append(button)
  return button
}

const below = (opener: HTMLElement) => ({ x: opener.getBoundingClientRect().left, y: opener.getBoundingClientRect().bottom + 4, anchor: opener })

describe('the one menu on a phone (ADR 0247 point 2)', () => {
  it('shows the rows in the desk\'s words, without the desk\'s shortcuts', async () => {
    mount(<ContextMenu label="Project" items={ROWS} {...below(anchor())} onClose={() => {}} />)
    expect(menu()?.getAttribute('aria-label')).toBe('Project')
    expect(menu()?.classList.contains('ed-context-menu--touch')).toBe(true)
    expect(rows().map(label)).toEqual([
      'Rename…',
      'Download a copy (.ktb)…',
      'View',
      'Move to trash',
    ])
    expect(menu()?.textContent).not.toContain('F2')
    expect(row('Rename…')?.hasAttribute('aria-keyshortcuts')).toBe(false)
    await settle()
    await expectAxeClean(document.body)
  })

  it('a dimmed row stays, says why as its second line, and does not run', () => {
    mount(<ContextMenu label="Project" items={ROWS} {...below(anchor())} onClose={() => {}} />)
    const dimmed = row('Move to trash')
    expect(dimmed?.getAttribute('aria-disabled')).toBe('true')
    const reasonId = dimmed?.getAttribute('aria-describedby')
    expect(reasonId).toBeTruthy()
    expect(document.getElementById(reasonId ?? '')?.textContent).toBe(
      'This is where writing with no project of its own lives — it cannot be deleted.',
    )
    expect(dimmed?.getAttribute('aria-label')).toBe('Move to trash')
    act(() => dimmed?.click())
    expect(trash).not.toHaveBeenCalled()
    expect(menu()).not.toBeNull()
  })

  it('a row runs its command and the menu closes first', () => {
    const onClose = vi.fn()
    mount(<ContextMenu label="Project" items={ROWS} {...below(anchor())} onClose={onClose} />)
    act(() => row('Rename…')?.click())
    expect(onClose).toHaveBeenCalledOnce()
    expect(rename).toHaveBeenCalledOnce()
  })

  it('a group row opens its rows in place, with a back row at their head', () => {
    mount(<ContextMenu label="More" items={ROWS} {...below(anchor())} onClose={() => {}} />)
    const group = row('View')
    expect(group?.getAttribute('aria-haspopup')).toBe('menu')
    act(() => group?.click())
    const back = rows()[0]
    expect(back?.getAttribute('aria-label')).toBe('Back to More')
    expect(back?.textContent).toBe('More')
    expect(rows().map(label)).toEqual(['More', 'Show shelf', 'Wide'])
    expect(document.activeElement).toBe(back)
    expect(row('Show shelf')?.getAttribute('role')).toBe('menuitemcheckbox')
    act(() => back?.click())
    expect(row('Rename…')).toBeDefined()
  })

  it('takes the keyboard on its first row, and moves with the arrow keys', () => {
    mount(<ContextMenu label="Project" items={ROWS} {...below(anchor())} onClose={() => {}} />)
    expect(document.activeElement).toBe(row('Rename…'))
    act(() => {
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    expect(document.activeElement).toBe(row('Download a copy (.ktb)…'))
    act(() => {
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    })
    expect(document.activeElement).toBe(row('Move to trash'))
  })

  it('closes on Escape', () => {
    const onClose = vi.fn()
    mount(<ContextMenu label="Project" items={ROWS} {...below(anchor())} onClose={onClose} />)
    act(() => {
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('as a sheet: the rows in a sheet from the bottom, closed by "Close menu"', async () => {
    const onClose = vi.fn()
    mount(<ContextMenu label="New project" items={ROWS.slice(0, 2)} x={0} y={0} sheet onClose={onClose} />)
    await lazyViewReady(() => document.body, '.phone-sheet')
    const sheet = document.querySelector('.phone-sheet')
    expect(sheet?.contains(menu())).toBe(true)
    expect(menu()?.getAttribute('aria-label')).toBe('New project')
    const close = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'Close menu' && b.classList.contains('phone-sheet__close'))
    expect(close).toBeDefined()
    await expectAxeClean(document.body)
    act(() => close?.click())
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('beside a held row: it opens where the finger is', () => {
    mount(<ContextMenu label="Project" items={ROWS} x={120} y={300} opensAtPointer onClose={() => {}} />)
    const drop = menu()
    expect(drop?.classList.contains('ed-context-menu')).toBe(true)
    expect(drop?.style.getPropertyValue('--fm-block-start')).toBe('300px')
    // Portalled onto the body, so no transformed row carries it.
    expect(drop?.parentElement).toBe(document.body)
  })

  it('below its button, a menu too long for the room below becomes a sheet', async () => {
    const tall = Array.from({ length: 30 }, (_, i): MenuBarItem => ({ kind: 'action', id: `row-${i}`, label: `Row ${i}`, run: vi.fn() }))
    // The drop measures 1440px tall: more than the room below its button.
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ top: 0, bottom: 1440, left: 0, right: 240, width: 240, height: 1440, x: 0, y: 0, toJSON: () => ({}) })
    try {
      mount(<ContextMenu label="More" items={tall} {...below(anchor())} onClose={() => {}} />)
      await lazyViewReady(() => document.body, '.phone-sheet')
      expect(document.querySelector('.phone-sheet')?.contains(menu())).toBe(true)
      expect(menu()?.classList.contains('ed-context-menu--sheet')).toBe(true)
    } finally {
      rect.mockRestore()
    }
  })

  it('a press on its own button is the button\'s, not a press outside', () => {
    const onClose = vi.fn()
    const opener = anchor()
    mount(<ContextMenu label="More" items={ROWS} {...below(opener)} onClose={onClose} />)
    act(() => {
      opener.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onClose).not.toHaveBeenCalled()
    act(() => {
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('a destructive row is drawn as one', () => {
    mount(<ContextMenu label="Project" items={ROWS} {...below(anchor())} destructive={['trash']} onClose={() => {}} />)
    expect(row('Move to trash')?.classList.contains('ed-menu-item--destructive')).toBe(true)
  })

  it('a pull-down hangs under its button, its trailing edge under the button\'s (§3.3)', () => {
    mount(<ContextMenu label="More" items={ROWS} {...below(anchor())} onClose={() => {}} />)
    const drop = menu()
    expect(drop?.classList.contains('phone-menu--pull-down')).toBe(true)
    // 4px under the button's foot (52), its trailing edge at the button's (364) less its width.
    expect(drop?.style.getPropertyValue('--fm-block-start')).toBe('56px')
    expect(placeFloating({ left: 337, right: 385, top: 47, bottom: 95 }, { width: 250, height: 200 }, { width: 390, height: 844 }, false, UNDER_BUTTON)).toEqual({
      // 8px in from the window's edge: the mock's menu ends at 382 under a More ending at 385.
      inlineStart: 132,
      blockStart: 99,
    })
    // Right to left, the trailing edge is the left.
    expect(placeFloating({ left: 5, right: 53, top: 47, bottom: 95 }, { width: 250, height: 200 }, { width: 390, height: 844 }, true, UNDER_BUTTON)).toEqual({
      inlineStart: 132,
      blockStart: 99,
    })
  })

  it('more than eight rows is a menu sheet at once, titled with what it acts on (§3.3)', async () => {
    const nine = Array.from({ length: PULL_DOWN_MOST_ROWS + 1 }, (_, i): MenuBarItem => ({ kind: 'action', id: `row-${i}`, label: `Row ${i}`, run: vi.fn() }))
    mount(<ContextMenu label="The word for coffee" items={nine} {...below(anchor())} onClose={() => {}} />)
    await lazyViewReady(() => document.body, '.phone-sheet')
    expect(document.querySelector('.phone-sheet')?.contains(menu())).toBe(true)
    expect(document.querySelector('.phone-sheet__title')?.textContent).toBe('The word for coffee')
    expect(rowCountOf(nine)).toBe(9)
  })

  it('a tick trails its row, and a group of one choice shows the choice in force (§3.3)', () => {
    const language: MenuBarItem = {
      kind: 'submenu',
      id: 'language',
      label: 'Language',
      items: [
        { kind: 'action', id: 'automatic', label: 'Automatic', checked: false, run: vi.fn() },
        { kind: 'action', id: 'ar', label: 'Arabic', checked: true, run: vi.fn() },
      ],
    }
    expect(chosenIn(language)).toBe('Arabic')
    // A group that holds a group of its own as well (View options) names no choice.
    const viewOptions: MenuBarSubmenu = {
      kind: 'submenu',
      id: 'view-options',
      label: 'View options',
      items: [
        { kind: 'action', id: 'focus', label: 'Focus lens', checked: true, run: vi.fn() },
        { kind: 'action', id: 'hide', label: 'Hide comments', checked: false, run: vi.fn() },
        { kind: 'submenu', id: 'text-size', label: 'Text size', items: [] },
      ],
    }
    expect(chosenIn(viewOptions)).toBeUndefined()
    mount(<ContextMenu label="Project" items={[language]} {...below(anchor())} onClose={() => {}} />)
    const group = row('Language')
    expect(group?.getAttribute('aria-label')).toBe('Language, Arabic')
    expect(group?.querySelector('.phone-menu__value')?.textContent).toBe('Arabic')
    act(() => group?.click())
    const ticked = row('Arabic')
    expect(ticked?.lastElementChild?.classList.contains('phone-menu__check')).toBe(true)
    expect(ticked?.getAttribute('aria-checked')).toBe('true')
  })

  it('a group inside a group goes back to the one it opened from', async () => {
    const nested: MenuBarItem[] = [
      {
        kind: 'submenu',
        id: 'view-options',
        label: 'View options',
        items: [
          {
            kind: 'submenu',
            id: 'text-size',
            label: 'Text size',
            items: [{ kind: 'action', id: 'large', label: 'Large', checked: false, run: vi.fn() }],
          },
        ],
      },
    ]
    mount(<ContextMenu label="Script" items={nested} x={0} y={0} sheet onClose={() => {}} />)
    await lazyViewReady(() => document.body, '.phone-sheet')
    act(() => row('View options')?.click())
    act(() => row('Text size')?.click())
    const back = document.querySelector<HTMLButtonElement>('.phone-sheet__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to View options')
    act(() => back?.click())
    expect(document.querySelector('.phone-sheet__title')?.textContent).toBe('View options')
    expect(document.querySelector('.phone-sheet__back')?.getAttribute('aria-label')).toBe('Back to Script')
  })

  it('a row\'s menu lifts a picture of its row over the dimmed screen, out of reach (§3.3)', () => {
    const list = document.createElement('ul')
    list.innerHTML = '<li id="the-row"><button type="button" id="open">The word for coffee</button></li>'
    document.body.append(list)
    const lifted = list.querySelector('li')!
    lifted.getBoundingClientRect = () => ({ top: 200, bottom: 264, left: 0, right: 390, width: 390, height: 64, x: 0, y: 200, toJSON: () => ({}) })
    mount(<ContextMenu label="The word for coffee" items={ROWS} x={0} y={0} anchor={anchor()} lift={lifted} onClose={() => {}} />)
    expect(document.querySelector('.phone-menu-dim')).not.toBeNull()
    const picture = document.querySelector<HTMLElement>('.phone-lifted')
    expect(picture?.hasAttribute('inert')).toBe(true)
    expect(picture?.textContent).toBe('The word for coffee')
    expect(picture?.querySelector('[id]')).toBeNull()
    expect(picture?.style.getPropertyValue('--lift-inline-size')).toBe('374px')
    expect(menu()?.style.getPropertyValue('--fm-block-start')).toBe('272px')
  })
})
