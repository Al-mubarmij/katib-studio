import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { MoreButton } from './MoreButton'
import { COMPACT_QUERY } from '@/shared/useCompactShell'

/**
 * A screen's More (ADR 0247 point 2; `the-overflow-menu.md` rows 1 and 2): the last button of
 * its top bar, named "More", opening the screen's menu below it; a second tap closes it.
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

const preferences = vi.fn()
const ITEMS: MenuBarItem[] = [
  { kind: 'action', id: 'file.preferences', label: 'Preferences…', shortcut: '⌘,', run: preferences },
  { kind: 'action', id: 'help.home', label: 'Studio help', run: vi.fn() },
]

function mount() {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(<MoreButton items={ITEMS} />))
}

const more = () => document.querySelector<HTMLButtonElement>('.phone-more')

describe('a screen\'s More (ADR 0247 point 2)', () => {
  it('is a button named "More" that opens the screen\'s menu below it', async () => {
    mount()
    expect(more()?.getAttribute('aria-label')).toBe('More')
    expect(more()?.getAttribute('aria-haspopup')).toBe('menu')
    await expectAxeClean(container!)
    act(() => more()?.click())
    const menu = document.querySelector('[role="menu"]')
    expect(menu?.getAttribute('aria-label')).toBe('More')
    expect(menu?.classList.contains('ed-context-menu--touch')).toBe(true)
    expect(menu?.textContent).not.toContain('⌘')
    expect(more()?.getAttribute('aria-expanded')).toBe('true')
  })

  it('a second tap on it closes the menu, and a row runs', () => {
    mount()
    act(() => more()?.click())
    act(() => more()?.click())
    expect(document.querySelector('[role="menu"]')).toBeNull()
    act(() => more()?.click())
    const row = document.querySelector<HTMLButtonElement>('[role="menuitem"]')
    act(() => row?.click())
    expect(preferences).toHaveBeenCalledOnce()
    expect(document.querySelector('[role="menu"]')).toBeNull()
  })
})
