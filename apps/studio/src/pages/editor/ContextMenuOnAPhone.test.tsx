import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import type { MenuBarItem } from './MenuBar'
import { ContextMenu } from './ContextMenu'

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

/** Let a lazily fetched part (the sheet, a drop's history entry) arrive. */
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
    await settle()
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
    expect(drop?.style.getPropertyValue('--ctx-block-start')).toBe('300px')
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
      await settle()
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
})
