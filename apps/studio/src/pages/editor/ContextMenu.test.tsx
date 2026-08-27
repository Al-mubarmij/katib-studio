/**
 * THE RIGHT-CLICK MENU'S OWN COMPONENT TEST (ADR 0123) — the one surface in the
 * dialog/menu inventory that had NO test file at all before this. Confirmed by the
 * grounding spec (`reference/a11y-hardening-grounding-2026-08-26.md`, "Test-coverage
 * gap") by direct search: `contextMenus.test.ts` exercises the REGISTRY/builder in
 * `app/contextMenus.ts`, a different file — never the renderer here.
 *
 * The item shape below stands in for a real menu `app/contextMenus.ts` actually
 * resolves (its `tree-material` spec: an Open action, a checkable Read-beside toggle, a
 * separator, then a disabled Remove — the same row kinds every real spec here mixes).
 * It is hand-written rather than imported from `app/contextMenus.ts`, because `pages/`
 * may not import from `app/` (ADR 0002's layering law) — `MobileMenu.test.tsx` and
 * `MenuBar.reachability.test.tsx` build their own fixture menus for the same reason.
 *
 * This file's job is the axe seam this phase exists to add, not a full behavioural
 * suite: the keyboard walk, Escape, click-outside and focus-return this component
 * implements are exercised live by `EditorPage`'s own integration tests already opening
 * real context menus, so nothing here duplicates that.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { ContextMenu } from './ContextMenu'
import type { MenuBarItem } from './MenuBar'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const ITEMS: MenuBarItem[] = [
  { kind: 'action', id: 'open', label: 'Open', run: vi.fn() },
  { kind: 'action', id: 'readBeside', label: 'Read beside', checked: false, run: vi.fn() },
  { kind: 'separator', id: 'sep' },
  {
    kind: 'action',
    id: 'remove',
    label: 'Remove',
    disabled: true,
    disabledReason: 'Nothing selected',
    run: vi.fn(),
  },
]

let root: Root | null = null
let host: HTMLDivElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  host = null
  root = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function render() {
  await act(async () => {
    root?.render(<ContextMenu label="Material" items={ITEMS} x={40} y={40} onClose={() => {}} />)
    await Promise.resolve()
  })
}

describe('ContextMenu', () => {
  it('renders a real menu, named, with the rows it was handed', async () => {
    await render()
    const menu = host!.querySelector('[role="menu"]')!
    expect(menu.getAttribute('aria-label')).toBe('Material')
    // "Read beside" carries `checked`, so ContextMenu renders it as menuitemcheckbox —
    // two plain actions plus the one checkable row.
    expect(host!.querySelectorAll('[role="menuitem"]')).toHaveLength(2)
    expect(host!.querySelectorAll('[role="menuitemcheckbox"]')).toHaveLength(1)
    expect(host!.querySelectorAll('[role="separator"]')).toHaveLength(1)
  })

  it('is axe-clean', async () => {
    await render()
    await expectAxeClean(host!)
  })

  /**
   * The close-time focus restore, both directions (register row 46; ADR 0033
   * addendum 2026-08-27). jsdom cannot prove where focus VISIBLY lands (HANDOFF
   * constraint 7, blindness 6) — but `document.activeElement` identity is a state
   * check it answers honestly, and the two cases below are each other's positive
   * control. Where the restore's absence actually SCROLLED a real page is pinned in
   * the real-browser suite (`e2e/selectionContextMenu.spec.ts`).
   */
  describe('focus restore on close', () => {
    it('returns a stranded keyboard to where it came from', async () => {
      const trigger = document.createElement('button')
      document.body.append(trigger)
      trigger.focus()
      await render()
      // The menu took the keyboard (its own placed-then-focus sequence).
      expect(host!.contains(document.activeElement)).toBe(true)
      // Unmounting with focus dying alongside the menu strands it on <body>…
      act(() => root?.unmount())
      // …so the restore returns it to the trigger.
      expect(document.activeElement).toBe(trigger)
      trigger.remove()
    })

    it('yields when a command already moved focus somewhere real', async () => {
      const trigger = document.createElement('button')
      const composerField = document.createElement('textarea')
      document.body.append(trigger, composerField)
      trigger.focus()
      await render()
      // Stand-in for a command that focuses its own surface in the close commit —
      // Add comment's composer field is the shipped case.
      composerField.focus()
      act(() => root?.unmount())
      // The restore stands down: stealing the field back is the bug row 46 named.
      expect(document.activeElement).toBe(composerField)
      trigger.remove()
      composerField.remove()
    })
  })
})
