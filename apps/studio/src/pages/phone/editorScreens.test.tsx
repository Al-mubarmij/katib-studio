import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { tooltipTextOf } from '@/testTooltip'
import type { MenuBarAction } from '@/pages/editor/MenuBar'
import type { ScreenBarActs } from '@/pages/editor/ContextMenu'
import { LONG_PRESS_MS } from '@/shared/phone/useLongPress'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { EditorTopBar } from './editorScreens'

/**
 * A document's top bar on a phone (ADR 0247 point 2; `every-command-on-a-phone.md`, the top
 * bar's rows): Undo is the undo arrow Notes, Pages and Google Docs put there, a button named
 * "Undo" that says so on hover, and a held Undo offers Redo, the row wearing the redo arrow.
 */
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

const row = (id: string, label: string, run = vi.fn(), disabled = false): MenuBarAction => ({
  kind: 'action',
  id,
  label,
  run,
  ...(disabled ? { disabled: true, disabledReason: 'This project saves as it changes.' } : {}),
})

function mount(acts: ScreenBarActs) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() =>
    root?.render(<EditorTopBar title="Script" back={{ label: 'Rome’s roads', accessibleName: 'Back to “Rome’s roads”', onBack: () => {} }} acts={acts} />),
  )
}

const undoButton = () => document.querySelector<HTMLButtonElement>('button[aria-label="Undo"]')

describe("a document's top bar on a phone: Undo is an icon (ADR 0247 point 2)", () => {
  it('is the undo arrow, named "Undo", saying so on hover, and it undoes', async () => {
    const undo = vi.fn()
    mount({ undo: row('edit.undo', 'Undo', undo), redo: row('edit.redo', 'Redo'), save: row('file.save', 'Save', vi.fn(), true), properties: row('view.toggleProperties', 'Show properties') })
    const button = undoButton()
    expect(button).not.toBeNull()
    // The glyph, not the word: the name is the button's, the drawing hidden from readers.
    expect(button?.textContent).toBe('')
    expect(button?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(tooltipTextOf(button)).toBe('Undo')
    act(() => button?.click())
    expect(undo).toHaveBeenCalledOnce()
    await expectAxeClean(document.body)
  })

  it('held, offers Redo, the row wearing the redo arrow', () => {
    vi.useFakeTimers()
    const redo = vi.fn()
    mount({ undo: row('edit.undo', 'Undo'), redo: row('edit.redo', 'Redo', redo), save: row('file.save', 'Save', vi.fn(), true), properties: row('view.toggleProperties', 'Show properties') })
    const button = undoButton()
    if (!button) throw new Error('no Undo')
    const down = new MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: 30, clientY: 20 })
    Object.assign(down, { pointerId: 3, pointerType: 'touch', isPrimary: true })
    act(() => {
      button.dispatchEvent(down)
    })
    act(() => {
      vi.advanceTimersByTime(LONG_PRESS_MS)
    })
    const redoRow = [...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (element) => element.querySelector('.ed-menu-label')?.textContent === 'Redo',
    )
    expect(redoRow).toBeDefined()
    expect(redoRow?.querySelector('.ed-menu-icon svg')).not.toBeNull()
    act(() => redoRow?.click())
    expect(redo).toHaveBeenCalledOnce()
  })
})
