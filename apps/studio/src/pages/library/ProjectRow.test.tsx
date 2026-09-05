import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tooltipTextOf } from '@/testTooltip'
import { createProject } from '@katib/core'
import { ProjectRow } from './ProjectRow'
import { type ProjectRowModel } from './projectsView'

/**
 * One project on the front door — a CARD since ADR 0138 (owner rulings 2026-08-27):
 * what it says about itself, press-anywhere-to-open through the ONE control on the
 * heading (Inclusive Components' Cards pattern — the separate Open button is gone),
 * and the per-project acts behind the ⋯ menu (Rename… / Download a copy (.ktb)… /
 * ⎯ / Delete…). Deleting stays a two-step inline confirm, never a one-click delete
 * and never a modal (C-026): the menu's Delete… row swaps the card's corner to
 * "Delete “X”? [Delete] [Cancel]"; Escape, an outside click, or Cancel back out with
 * nothing done.
 */

const NOW = '2026-08-13T00:00:00.000Z'
const row: ProjectRowModel = {
  project: createProject({ id: 'p1', title: 'Empty Series', now: NOW }),
  typeLabel: 'YouTube video',
  documentCount: 0,
  lastWorkedAt: NOW,
}

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  host.remove()
  root = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

interface RenderOptions {
  model?: ProjectRowModel
  deleteBlockedReason?: string | null
  onOpen?: () => void
  onExport?: () => void
  onRename?: (title: string) => void
}

function renderRow(onDelete: () => void, options: RenderOptions = {}) {
  act(() => {
    root!.render(
      <ul>
        <ProjectRow
          row={options.model ?? row}
          deleteBlockedReason={options.deleteBlockedReason ?? null}
          onOpen={options.onOpen ?? (() => undefined)}
          onRename={options.onRename ?? (() => undefined)}
          onDelete={onDelete}
          onExport={options.onExport ?? (() => undefined)}
        />
      </ul>,
    )
  })
}

/** The card's ⋯ trigger. */
function kebab(): HTMLButtonElement {
  const btn = host.querySelector<HTMLButtonElement>('[aria-label="More actions for Empty Series"]')
  if (!btn) throw new Error('no ⋯ button on the card')
  return btn
}

/** Open the ⋯ menu and return its rows (the shared ContextMenu's own menuitems). */
function openMenu(): HTMLButtonElement[] {
  act(() => kebab().click())
  return [...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]')]
}

function menuRow(label: string): HTMLButtonElement {
  const item = openMenuRows().find(
    (el) => el.querySelector('.ed-menu-label')?.textContent === label,
  )
  if (!item) {
    throw new Error(
      `no "${label}" row — have: ${openMenuRows()
        .map((el) => el.querySelector('.ed-menu-label')?.textContent)
        .join(', ')}`,
    )
  }
  return item
}

/** The rows of an ALREADY-open menu (menuRow's own lookup, shared). */
function openMenuRows(): HTMLButtonElement[] {
  return [...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]')]
}

describe('what a project card says about itself', () => {
  it('names the project, its production kind, what it holds and when it was last worked on', () => {
    renderRow(() => undefined, { model: { ...row, documentCount: 3 } })
    expect(host.querySelector('.project-name')?.textContent).toBe('Empty Series')
    // The type label is the pack's own word, passed in — never spelled by the card.
    expect(host.querySelector('.tag')?.textContent).toBe('YouTube video')
    expect(host.querySelector('.project-count')?.textContent).toBe('3 documents')
    expect(host.querySelector('.project-updated')?.textContent).not.toBe('')
  })

  it('isolates the name for bidi, so an Arabic project reads correctly in English chrome', () => {
    renderRow(() => undefined, {
      model: {
        ...row,
        project: createProject({ id: 'ar', title: 'مشروع الفيديو', now: NOW }),
      },
    })
    const name = host.querySelector('.project-name bdi')
    expect(name?.textContent).toBe('مشروع الفيديو')
  })

  /**
   * NO TIME ON AN EMPTY PROJECT (acceptance walkthrough, 2026-08-20).
   *
   * `lastWorkedAt` is the newest of the project's DOCUMENTS precisely because the
   * project record's own `updatedAt` is stamped by renames and never by writing — the
   * module's own comment calls printing it "confident-but-wrong". With no documents the
   * model has nothing else to fall back to, and the card was printing exactly that: the
   * observed symptom was a time jumping BACKWARDS when the last document left.
   */
  it('prints no time at all for a project holding nothing — "No documents" is the state', () => {
    renderRow(() => undefined, { model: { ...row, documentCount: 0 } })
    expect(host.querySelector('.project-count')?.textContent).toBe('No documents')
    expect(host.querySelector('.project-updated')).toBeNull()
    // And no orphaned separator left hanging after it.
    expect(host.querySelector('.project-meta .sep')).toBeNull()
  })

  it('prints the time again the moment it holds something', () => {
    renderRow(() => undefined, { model: { ...row, documentCount: 1 } })
    expect(host.querySelector('.project-updated')?.textContent).not.toBe('')
    expect(host.querySelector('.project-meta .sep')).not.toBeNull()
  })
})

/**
 * PRESS ANYWHERE OPENS (ADR 0138, Inclusive Components' Cards pattern). The one real
 * control is a button ON the heading carrying the old Open button's own unique name;
 * the whole-card pointer target is that button's CSS stretch, so nothing else on the
 * card is (or needs to be) interactive for opening — and the nested ⋯ button stays a
 * SIBLING of the open control, never swallowed inside it (the nested-interactive
 * failure the pattern exists to avoid; axe's own rule runs over the front door in
 * LibraryFrontDoor.test.tsx).
 */
describe('the way in — the card itself', () => {
  it('the open control is the heading, wearing the old Open button\'s unique name', () => {
    const onOpen = vi.fn()
    renderRow(() => undefined, { onOpen })
    const open = host.querySelector<HTMLButtonElement>('.project-name .project-open')
    expect(open).not.toBeNull()
    expect(open?.getAttribute('aria-label')).toBe('Open Empty Series')
    act(() => open!.click())
    expect(onOpen).toHaveBeenCalledTimes(1)
    // The separate Open button is GONE — the heading is the way in.
    expect(host.querySelector('.icon-btn--primary')).toBeNull()
    expect(
      [...host.querySelectorAll('button')].filter((b) => b.textContent === 'Open'),
    ).toHaveLength(0)
  })

  it('keeps the ⋯ button OUTSIDE the open control, independently pressable', () => {
    const onOpen = vi.fn()
    renderRow(() => undefined, { onOpen })
    // Not nested: pressing the ⋯ must never also be a press on the open control.
    expect(kebab().closest('.project-open')).toBeNull()
    act(() => kebab().click())
    expect(onOpen).not.toHaveBeenCalled()
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
  })

  /**
   * THE TEST THAT USED TO STAND HERE PROVED THE WRONG THING (ADR 0204).
   *
   * It dispatched a bare `dblclick` at the open control and asserted the name field
   * appeared, and it passed for as long as the card shipped — while the gesture was
   * dead in every real browser. jsdom delivers exactly the events a test dispatches;
   * a browser never delivers `dblclick` without the `click` that precedes it, and that
   * first click had already opened the project and taken the card off the screen.
   *
   * So the replacement dispatches the REAL order. `onOpen` is a spy here rather than a
   * navigation, which is precisely why the assertion has to be about the first press
   * winning rather than about what is left on screen afterwards.
   */
  it('a double-click opens the project and never renames — the first press has already gone in', () => {
    const onOpen = vi.fn()
    renderRow(() => undefined, { onOpen })
    const open = host.querySelector<HTMLButtonElement>('.project-open')!
    act(() => {
      open.click()
      open.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(host.querySelector<HTMLInputElement>('.project-name-input')).toBeNull()
  })

  /**
   * F2 IS THE KEYBOARD ROUTE (ADR 0204, transcribed from VS Code's own Explorer —
   * `research/rename-on-a-single-click-opens-surface.md`). It sits on the card's one
   * tab stop, so a writer arriving by Tab can rename without first opening the project
   * to find the act.
   */
  it('F2 on the card\'s own control opens the name field without opening the project', () => {
    const onOpen = vi.fn()
    renderRow(() => undefined, { onOpen })
    const open = host.querySelector<HTMLButtonElement>('.project-open')!
    expect(open.getAttribute('aria-keyshortcuts')).toBe('F2')
    act(() => {
      open.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true }))
    })
    expect(host.querySelector<HTMLInputElement>('.project-name-input')).not.toBeNull()
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('leaves every other key to the button itself', () => {
    renderRow(() => undefined)
    const open = host.querySelector<HTMLButtonElement>('.project-open')!
    act(() => {
      open.dispatchEvent(new KeyboardEvent('keydown', { key: 'F3', bubbles: true }))
    })
    expect(host.querySelector<HTMLInputElement>('.project-name-input')).toBeNull()
  })
})

/**
 * THE ⋯ MENU (ADR 0138) — the studio's own ContextMenu, never a second menu
 * implementation (ADR 0046), holding the card's three acts in Material's
 * card-overflow order with the destructive row fenced last.
 */
describe('the card\'s ⋯ menu', () => {
  it('opens the shared menu with Rename… / Download a copy (.ktb)… / ⎯ / Delete…', () => {
    renderRow(() => undefined)
    expect(kebab().getAttribute('aria-haspopup')).toBe('menu')
    expect(kebab().getAttribute('aria-expanded')).toBe('false')
    const labels = openMenu().map((el) => el.querySelector('.ed-menu-label')?.textContent)
    expect(labels).toEqual(['Rename…', 'Download a copy (.ktb)…', 'Delete…'])
    expect(kebab().getAttribute('aria-expanded')).toBe('true')
    // The destructive row is fenced from the rest (the house separator rule).
    expect(document.querySelector('[role="menu"] [role="separator"]')).not.toBeNull()
  })

  /**
   * The menu is where a writer LOOKS for the act, so it is where the key is printed —
   * VS Code puts the same F2 on the same Explorer-context row (ADR 0204).
   */
  it('the Rename… row prints its key, so the shortcut is discoverable at all', () => {
    renderRow(() => undefined)
    openMenu()
    const renameRow = menuRow('Rename…')
    expect(renameRow.querySelector('.ed-menu-shortcut')?.textContent).toBe('F2')
    expect(renameRow.getAttribute('aria-keyshortcuts')).toBe('F2')
  })

  it('the Download row keeps ADR 0134\'s words and wears the download glyph as decoration', () => {
    renderRow(() => undefined)
    openMenu()
    const download = menuRow('Download a copy (.ktb)…')
    const icon = download.querySelector('.ed-menu-icon')
    expect(icon).not.toBeNull()
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
    expect(icon?.querySelector('svg')).not.toBeNull()
  })

  it('Download a copy runs the export; Rename… opens the name field', () => {
    const onExport = vi.fn()
    renderRow(() => undefined, { onExport })
    openMenu()
    act(() => menuRow('Download a copy (.ktb)…').click())
    expect(onExport).toHaveBeenCalledTimes(1)
    // The menu closed itself (a menu row acts once, then goes away).
    expect(document.querySelector('[role="menu"]')).toBeNull()

    openMenu()
    act(() => menuRow('Rename…').click())
    expect(host.querySelector<HTMLInputElement>('.project-name-input')).not.toBeNull()
  })
})

/**
 * GREYED, NEVER HIDDEN (ADR 0047) — the rule moved into the menu WITH the act. The
 * Delete… row stays in the menu on a project that cannot go, greyed, carrying the
 * true reason; the click is refused rather than opening the confirm step.
 */
describe('the Delete… row on a project that cannot be deleted', () => {
  const WHY = 'This project still holds its documents — move them out first.'

  it('stays in the menu, greyed, carrying the reason', () => {
    renderRow(() => undefined, {
      model: { ...row, documentCount: 3 },
      deleteBlockedReason: WHY,
    })
    openMenu()
    const del = menuRow('Delete…')
    expect(del.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(del)).toBe(WHY)
  })

  it('refuses the click rather than opening the confirm step', () => {
    const onDelete = vi.fn()
    renderRow(onDelete, { model: { ...row, documentCount: 3 }, deleteBlockedReason: WHY })
    openMenu()
    act(() => menuRow('Delete…').click())
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
  })

  it('carries no aria-disabled and no reason when the project CAN go', () => {
    renderRow(() => undefined)
    openMenu()
    const del = menuRow('Delete…')
    expect(del.getAttribute('aria-disabled')).toBeNull()
    expect(tooltipTextOf(del)).toBeNull()
  })
})

describe('deleting: two clicks, never one', () => {
  /** Through the real route: ⋯ menu → Delete… row → the card's confirm step. */
  function requestDelete(onDelete: () => void, options: RenderOptions = {}) {
    renderRow(onDelete, options)
    openMenu()
    act(() => menuRow('Delete…').click())
  }

  it('the Delete… row does nothing by itself — it only opens the confirm step', () => {
    const onDelete = vi.fn()
    requestDelete(onDelete)
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).not.toBeNull()
    expect(host.textContent).toContain('Delete')
  })

  it('acts only on the second click, on the Delete button of the confirm step', () => {
    const onDelete = vi.fn()
    requestDelete(onDelete)
    const buttons = [...host.querySelectorAll<HTMLButtonElement>('.project-actions--confirm button')]
    const confirmBtn = buttons.find((b) => b.textContent === 'Delete')!
    act(() => confirmBtn.click())
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('Cancel backs out with nothing done, and the card\'s ⋯ control comes back', () => {
    const onDelete = vi.fn()
    requestDelete(onDelete)
    const cancelBtn = [...host.querySelectorAll<HTMLButtonElement>('.project-actions--confirm button')]
      .find((b) => b.textContent === 'Cancel')!
    act(() => cancelBtn.click())
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
    expect(host.querySelector('[aria-label="More actions for Empty Series"]')).not.toBeNull()
  })

  it('Escape cancels the confirm step exactly like Cancel does', () => {
    const onDelete = vi.fn()
    requestDelete(onDelete)
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
  })

  it('a click outside the card cancels the confirm step', () => {
    const onDelete = vi.fn()
    requestDelete(onDelete)
    act(() => {
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
  })
})
