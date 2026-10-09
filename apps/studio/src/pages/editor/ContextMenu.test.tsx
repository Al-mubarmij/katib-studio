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
 * may not import from `app/` (ADR 0002's layering law) — `MenuBar.reachability.test.tsx`
 * builds its own fixture menus for the same reason.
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
import { AT_POINT, AT_POINTER, placeFloating } from '@/shared/floatingMenu'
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

  /**
   * HOW IT CLOSES (`the-text-context-menu.md`, Steps 7): on a choice, on Escape, and on
   * a click outside it. A click inside it, on a greyed row, leaves it open.
   */
  describe('closing', () => {
    async function renderWith(onClose: () => void, items: MenuBarItem[] = ITEMS) {
      await act(async () => {
        root?.render(<ContextMenu label="Selection" items={items} x={40} y={40} onClose={onClose} opensAtPointer />)
        await Promise.resolve()
      })
    }

    it('closes on Escape', async () => {
      const onClose = vi.fn()
      await renderWith(onClose)
      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      })
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('closes on a click outside it, and not on a click inside it', async () => {
      const onClose = vi.fn()
      await renderWith(onClose)
      const remove = host!.querySelector<HTMLElement>('[role="menuitem"][aria-disabled="true"]')!
      act(() => {
        remove.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
        remove.click()
      })
      // A greyed row is inside the menu and cannot act: the menu stays.
      expect(onClose).not.toHaveBeenCalled()
      act(() => {
        document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
      })
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('closes on a choice, and runs it', async () => {
      const onClose = vi.fn()
      const run = vi.fn()
      await renderWith(onClose, [{ kind: 'action', id: 'cut', label: 'Cut', run }])
      act(() => {
        host!.querySelector<HTMLElement>('[role="menuitem"]')!.click()
      })
      expect(onClose).toHaveBeenCalledTimes(1)
      expect(run).toHaveBeenCalledTimes(1)
    })

    it('prints no shortcut column for rows that carry none', async () => {
      await renderWith(() => {}, [
        { kind: 'action', id: 'bold', label: 'Bold', run: vi.fn() },
        { kind: 'action', id: 'cut', label: 'Cut', run: vi.fn() },
      ])
      expect(host!.querySelectorAll('.ed-menu-shortcut')).toHaveLength(0)
      expect(host!.querySelector('[aria-keyshortcuts]')).toBeNull()
    })
  })

  /**
   * WHERE IT OPENS (`the-text-context-menu.md`, Steps 2): at the pointer, and on the
   * pointer's other side near an edge of the window, so it is never pinned to the top
   * of the window. jsdom lays nothing out, so the menu's size is given here.
   */
  describe('placement at the pointer', () => {
    const WIDTH = 1024
    const HEIGHT = 768
    const MENU = { width: 220, height: 300 }
    let restore: (() => void) | null = null

    beforeEach(() => {
      const inner = { w: window.innerWidth, h: window.innerHeight }
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: WIDTH })
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: HEIGHT })
      const rect = vi
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockImplementation(function (this: HTMLElement) {
          const size = this.classList.contains('ed-context-menu') ? MENU : { width: 0, height: 0 }
          return { x: 0, y: 0, top: 0, left: 0, right: size.width, bottom: size.height, ...size, toJSON: () => ({}) }
        })
      restore = () => {
        rect.mockRestore()
        Object.defineProperty(window, 'innerWidth', { configurable: true, value: inner.w })
        Object.defineProperty(window, 'innerHeight', { configurable: true, value: inner.h })
        document.documentElement.style.direction = ''
      }
    })

    afterEach(() => {
      restore?.()
      restore = null
    })

    async function openAt(x: number, y: number, opensAtPointer = true) {
      await act(async () => {
        root?.render(
          <ContextMenu
            key={`${x}-${y}-${opensAtPointer}`}
            label="Selection"
            items={ITEMS}
            x={x}
            y={y}
            onClose={() => {}}
            opensAtPointer={opensAtPointer}
          />,
        )
        await Promise.resolve()
      })
      const menu = host!.querySelector<HTMLElement>('[role="menu"]')!
      return {
        inline: menu.style.getPropertyValue('--fm-inline-start'),
        block: menu.style.getPropertyValue('--fm-block-start'),
      }
    }

    it('opens at the pointer where it fits', async () => {
      expect(await openAt(100, 120)).toEqual({ inline: '100px', block: '120px' })
    })

    it('opens above the pointer near the bottom edge', async () => {
      expect(await openAt(100, 700)).toEqual({ inline: '100px', block: `${700 - MENU.height}px` })
    })

    it('opens before the pointer near the trailing edge', async () => {
      expect(await openAt(950, 120)).toEqual({ inline: `${950 - MENU.width}px`, block: '120px' })
    })

    it('flips both ways in the corner', async () => {
      expect(await openAt(1000, 760)).toEqual({ inline: `${1000 - MENU.width}px`, block: `${760 - MENU.height}px` })
    })

    it('stays inside the margin at the top and leading edges', async () => {
      expect(await openAt(2, 3)).toEqual({ inline: '8px', block: '8px' })
    })

    it('measures from the right edge in a right-to-left document, and flips there too', async () => {
      document.documentElement.style.direction = 'rtl'
      // 100px from the left is 924px from the inline-start (right) edge: no room after
      // it, so the menu opens on the pointer's other side, towards the middle.
      expect(await openAt(100, 120)).toEqual({ inline: `${WIDTH - 100 - MENU.width}px`, block: '120px' })
      expect(await openAt(900, 120)).toEqual({ inline: `${WIDTH - 900}px`, block: '120px' })
    })

    it('a menu dropped from a button slides back inside the window instead of flipping', async () => {
      expect(await openAt(950, 700, false)).toEqual({
        inline: `${WIDTH - MENU.width - 8}px`,
        block: `${HEIGHT - MENU.height - 8}px`,
      })
    })

    it('never starts outside the margin, even when the window is shorter than the menu', () => {
      const point = (y: number) => ({ left: 20, right: 20, top: y, bottom: y })
      const size = { width: 100, height: 300 }
      const room = { width: 400, height: 250 }
      expect(placeFloating(point(200), size, room, false, AT_POINTER).blockStart).toBe(8)
      expect(placeFloating(point(40), size, room, false, AT_POINT).blockStart).toBe(8)
    })
  })
})
