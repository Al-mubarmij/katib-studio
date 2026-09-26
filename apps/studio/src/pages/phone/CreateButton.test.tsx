import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { CreateButton } from './CreateButton'
import { COMPACT_QUERY } from '@/shared/useCompactShell'

/**
 * The create button (ADR 0247 point 4; `a-create-button-and-its-menu.md`): a plus in the
 * bottom trailing corner, named by the desk's act ("New project"), whose menu opens as a
 * sheet from the bottom with the kinds first and the ways to bring work in after.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

beforeEach(() => {
  // On a phone: the studio's one menu draws its phone form (`ContextMenu.tsx`).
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

const video = vi.fn()
const ITEMS: MenuBarItem[] = [
  { kind: 'action', id: 'video', label: 'YouTube video', run: video },
  { kind: 'action', id: 'campaign', label: 'Campaign', run: vi.fn() },
  { kind: 'separator', id: 'sep' },
  { kind: 'action', id: 'ktb', label: 'Add a Project Copy (.ktb)…', run: vi.fn() },
]

function mount() {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(<CreateButton label="New project" items={ITEMS} />))
}

const button = () => document.querySelector<HTMLButtonElement>('.phone-create')

describe('the create button (ADR 0247 point 4)', () => {
  it('is a button named by the desk\'s act, that opens a menu', async () => {
    mount()
    expect(button()?.getAttribute('aria-label')).toBe('New project')
    expect(button()?.getAttribute('aria-haspopup')).toBe('menu')
    expect(button()?.getAttribute('aria-expanded')).toBe('false')
    expect(button()?.querySelector('svg')).not.toBeNull()
    await expectAxeClean(container!)
  })

  it('opens its menu as a sheet from the bottom, and a row makes one', async () => {
    mount()
    act(() => button()?.click())
    // The sheet is fetched where a phone first draws one.
    for (let i = 0; i < 20 && !document.querySelector('.phone-sheet'); i++) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5))
      })
    }
    const menu = document.querySelector('.phone-sheet [role="menu"]')
    expect(menu?.getAttribute('aria-label')).toBe('New project')
    expect([...(menu?.querySelectorAll('[role="menuitem"]') ?? [])].map((row) => row.textContent)).toEqual([
      'YouTube video',
      'Campaign',
      'Add a Project Copy (.ktb)…',
    ])
    expect(button()?.getAttribute('aria-expanded')).toBe('true')
    await expectAxeClean(document.body)
    const first = menu?.querySelector<HTMLButtonElement>('[role="menuitem"]')
    act(() => first?.click())
    expect(video).toHaveBeenCalledOnce()
    expect(document.querySelector('.phone-sheet')).toBeNull()
  })
})
