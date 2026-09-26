import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { CreateButton } from './CreateButton'
import { COMPACT_QUERY } from '@/shared/useCompactShell'

/**
 * The create button (ADR 0247 point 4; `a-create-button-and-its-menu.md`): a plus in the
 * bottom trailing corner, named by the desk's act. In a project ("Add document") its menu
 * opens as a sheet from the bottom, the kinds first and the ways to bring work in after; in
 * the library ("New project") it opens the New project window instead (ADR 0243).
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

const short = vi.fn()
const ITEMS: MenuBarItem[] = [
  { kind: 'action', id: 'short', label: 'Add a Short', run: short },
  { kind: 'action', id: 'newsletter', label: 'Add a Newsletter', run: vi.fn() },
  { kind: 'separator', id: 'sep' },
  { kind: 'action', id: 'import', label: 'Import older writing (.txt, .md, .docx)…', run: vi.fn() },
]

function mount(onPress?: () => void) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() =>
    root?.render(
      onPress ? <CreateButton label="New project" onPress={onPress} /> : <CreateButton label="Add document" menuTitle="Add" items={ITEMS} />,
    ),
  )
}

const button = () => document.querySelector<HTMLButtonElement>('.phone-create')

describe('the create button (ADR 0247 point 4)', () => {
  it('is a button named by the desk\'s act, that opens a menu', async () => {
    mount()
    expect(button()?.getAttribute('aria-label')).toBe('Add document')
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
    // The sheet is titled with the menu's own name, Drive's "New" (the phone design's §3.6).
    expect(menu?.getAttribute('aria-label')).toBe('Add')
    expect([...(menu?.querySelectorAll('[role="menuitem"]') ?? [])].map((row) => row.textContent)).toEqual([
      'Add a Short',
      'Add a Newsletter',
      'Import older writing (.txt, .md, .docx)…',
    ])
    expect(button()?.getAttribute('aria-expanded')).toBe('true')
    await expectAxeClean(document.body)
    const first = menu?.querySelector<HTMLButtonElement>('[role="menuitem"]')
    act(() => first?.click())
    expect(short).toHaveBeenCalledOnce()
    expect(document.querySelector('.phone-sheet')).toBeNull()
  })

  it('in the library, opens the New project window rather than a menu', async () => {
    const open = vi.fn()
    mount(open)
    expect(button()?.getAttribute('aria-label')).toBe('New project')
    expect(button()?.getAttribute('aria-haspopup')).toBe('dialog')
    expect(button()?.hasAttribute('aria-expanded')).toBe(false)
    await expectAxeClean(container!)
    act(() => button()?.click())
    expect(open).toHaveBeenCalledOnce()
    expect(document.querySelector('.phone-sheet')).toBeNull()
  })
})
