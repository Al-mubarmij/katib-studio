import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { preloadPhoneMenu } from '@/pages/editor/ContextMenu'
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

// The menu's phone pieces, which the button's own module starts fetching, here before a test opens it.
beforeAll(() => preloadPhoneMenu())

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

  it('a row\'s ⋯ is named for its row, and its menu lifts the row it stands in (§3.3)', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('ul')
    document.body.append(container)
    const item = document.createElement('li')
    container.append(item)
    root = createRoot(item)
    act(() =>
      root?.render(
        <MoreButton items={ITEMS} place="row" label="More actions for The word for coffee" hint="More actions" menuLabel="The word for coffee" />,
      ),
    )
    expect(more()?.classList.contains('phone-more--row')).toBe(true)
    expect(more()?.getAttribute('aria-label')).toBe('More actions for The word for coffee')
    act(() => more()?.click())
    expect(document.querySelector('[role="menu"]')?.getAttribute('aria-label')).toBe('The word for coffee')
    expect(document.querySelector('.phone-lifted')).not.toBeNull()
  })

  it('draws iOS\'s horizontal More: the kebab\'s three dots, turned a quarter by its stylesheet', () => {
    mount()
    expect(more()?.classList.contains('phone-more--bar')).toBe(true)
    // The desk's kebab stands its dots in a column...
    const dots = [...(more()?.querySelectorAll('circle') ?? [])].map((dot) => dot.getAttribute('cx'))
    expect(dots).toHaveLength(3)
    expect(new Set(dots).size).toBe(1)
    // ...and a phone's More lays them in a row.
    const css = readFileSync(resolve(process.cwd(), 'src/pages/phone/phoneMenu.css'), 'utf8')
    expect(css).toMatch(/\.phone-more svg\s*\{\s*transform:\s*rotate\(90deg\);?\s*\}/)
  })
})
