import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { MobileMenu } from './MobileMenu'
import type { MenuBarMenu } from './MenuBar'

/**
 * The mobile menu overflow (ADR 0110 Phase 5). It collapses the desktop menu bar into one "Menu"
 * button that opens a sheet of the SAME commands, grouped by category, run from the same model.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const save = vi.fn()
const newVideo = vi.fn()
const closeDoc = vi.fn()

const MENUS: MenuBarMenu[] = [
  {
    id: 'file',
    label: 'File',
    items: [
      { kind: 'action', id: 'save', label: 'Save', shortcut: '⌘S', run: save },
      { kind: 'separator', id: 'sep' },
      {
        kind: 'submenu',
        id: 'new',
        label: 'New',
        items: [{ kind: 'action', id: 'newvid', label: 'YouTube video', run: newVideo }],
      },
      {
        kind: 'action',
        id: 'close',
        label: 'Close',
        disabled: true,
        disabledReason: 'Open a project first',
        run: closeDoc,
      },
    ],
  },
  {
    id: 'view',
    label: 'View',
    items: [{ kind: 'action', id: 'shelf', label: 'Shelf', checked: true, run: vi.fn() }],
  },
]

function mount() {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => {
    root?.render(<MobileMenu menus={MENUS} />)
  })
}

describe('MobileMenu — one overflow, grouped commands from the shared model', () => {
  it('starts as a single Menu trigger, no sheet', () => {
    mount()
    const trigger = container!.querySelector('.mobile-menu__trigger')!
    expect(trigger.textContent).toBe('Menu')
    expect(container!.querySelector('[role="dialog"]')).toBeNull()
  })

  it('opens a dialog whose commands stay grouped by their original category', () => {
    mount()
    act(() => container!.querySelector<HTMLButtonElement>('.mobile-menu__trigger')!.click())
    const dialog = container!.querySelector('[role="dialog"]')!
    expect(dialog.getAttribute('aria-label')).toBe('Menu')
    // the category headings survive — not flattened into one list
    const heads = [...dialog.querySelectorAll('.mobile-menu__grouphead')].map((h) => h.textContent)
    expect(heads).toEqual(['File', 'View'])
    // the submenu renders as an inline nested group with its own sub-head
    expect(dialog.querySelector('.mobile-menu__subhead')?.textContent).toBe('New')
  })

  it('is axe-clean with the sheet open', async () => {
    mount()
    act(() => container!.querySelector<HTMLButtonElement>('.mobile-menu__trigger')!.click())
    await expectAxeClean(container!)
  })

  it('runs a command and closes; a disabled row is aria-disabled and does not run', () => {
    mount()
    act(() => container!.querySelector<HTMLButtonElement>('.mobile-menu__trigger')!.click())
    const items = [...container!.querySelectorAll<HTMLButtonElement>('.mobile-menu__item')]
    const disabled = items.find((b) => b.textContent?.includes('Close'))!
    expect(disabled.getAttribute('aria-disabled')).toBe('true')
    act(() => disabled.click())
    expect(closeDoc).not.toHaveBeenCalled()
    expect(container!.querySelector('[role="dialog"]')).not.toBeNull() // stays open

    const saveRow = items.find((b) => b.textContent?.includes('Save'))!
    act(() => saveRow.click())
    expect(save).toHaveBeenCalledOnce()
    expect(container!.querySelector('[role="dialog"]')).toBeNull() // ran → closed
  })

  it('renders a checkable View toggle as an aria-pressed button', () => {
    mount()
    act(() => container!.querySelector<HTMLButtonElement>('.mobile-menu__trigger')!.click())
    const shelf = [...container!.querySelectorAll<HTMLButtonElement>('.mobile-menu__item')].find(
      (b) => b.textContent?.includes('Shelf'),
    )!
    expect(shelf.getAttribute('aria-pressed')).toBe('true')
  })
})
