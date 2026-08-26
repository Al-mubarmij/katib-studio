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

/**
 * The shared focus trap (ADR 0124). Before this unit `MobileMenu` handled Escape only
 * — no Tab wrap at all — despite carrying the same `aria-modal="true"` claim as
 * `StudioWindow`. It also never returned focus to the "Menu" trigger on close;
 * live-browser recon (Pixel-7 emulation, 2026-08-26) found Escape closing the sheet
 * but leaving focus on `<body>`, where `StudioWindow` returns it to its own trigger.
 * Unlike the command palette (one real tab stop), the sheet has several — Close, Save,
 * a nested submenu row, and the Shelf toggle — so the wrap here is the same
 * multi-element case `StudioWindow.test.tsx`'s own trap test exercises.
 */
describe('MobileMenu — the shared focus trap (ADR 0124)', () => {
  function openViaTrigger(): HTMLButtonElement {
    const trigger = container!.querySelector<HTMLButtonElement>('.mobile-menu__trigger')!
    // Focus it first, the way a keyboard/AT user (or a real mouse click, which also
    // focuses the clicked button) would arrive at it — `previouslyFocused` captures
    // whatever `document.activeElement` is at the moment the sheet opens.
    act(() => trigger.focus())
    act(() => trigger.click())
    return trigger
  }

  it('traps Tab, because saying aria-modal and then letting it out would be a lie', () => {
    mount()
    openViaTrigger()
    const sheet = container!.querySelector<HTMLElement>('.mobile-menu__sheet')!
    const first = sheet.querySelector<HTMLElement>('.mobile-menu__close')!
    const last = [...sheet.querySelectorAll<HTMLElement>('.mobile-menu__item')].at(-1)!
    expect(document.activeElement).toBe(first) // the open-effect's own focus-on-open

    act(() => last.focus())
    act(() => {
      sheet.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    })
    expect(document.activeElement).toBe(first)

    act(() => {
      sheet.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }))
    })
    expect(document.activeElement).toBe(last)
  })

  it('gives the keyboard back to the Menu trigger when Escape closes the sheet', () => {
    mount()
    const trigger = openViaTrigger()
    expect(container!.querySelector('[role="dialog"]')).not.toBeNull()
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(container!.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('gives the keyboard back to the Menu trigger when the Close button closes the sheet', () => {
    mount()
    const trigger = openViaTrigger()
    act(() => container!.querySelector<HTMLButtonElement>('.mobile-menu__close')!.click())
    expect(container!.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it('gives the keyboard back to the Menu trigger when running a command closes the sheet', () => {
    mount()
    const trigger = openViaTrigger()
    const saveRow = [...container!.querySelectorAll<HTMLButtonElement>('.mobile-menu__item')].find(
      (b) => b.textContent?.includes('Save'),
    )!
    // `save` is a module-level spy shared with the earlier "runs a command and
    // closes" test above (no per-test mock reset in this file) — assert it ran
    // AGAIN, not that this is its only call ever.
    const before = save.mock.calls.length
    act(() => saveRow.click())
    expect(save.mock.calls.length).toBe(before + 1)
    expect(container!.querySelector('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })
})
