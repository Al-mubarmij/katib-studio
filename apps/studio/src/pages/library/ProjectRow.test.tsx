import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createProject } from '@katib/core'
import { ProjectRow } from './ProjectRow'
import { type ProjectRowModel } from './projectsView'

/**
 * One project on the front door: what it says about itself, and its bin — a two-step
 * inline confirm, never a one-click delete and never a modal (C-026). First click swaps
 * the row's actions to "Delete “X”? [Delete] [Cancel]"; Escape, an outside click, or
 * Cancel back out with nothing done.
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

function renderRow(
  onDelete: () => void,
  model: ProjectRowModel = row,
  deleteBlockedReason: string | null = null,
) {
  act(() => {
    root!.render(
      <ul>
        <ProjectRow
          row={model}
          deleteBlockedReason={deleteBlockedReason}
          onOpen={() => undefined}
          onRename={() => undefined}
          onDelete={onDelete}
          onExport={() => undefined}
        />
      </ul>,
    )
  })
}

describe('what a project row says about itself', () => {
  it('names the project, its production kind, what it holds and when it was last worked on', () => {
    renderRow(() => undefined, { ...row, documentCount: 3 })
    expect(host.querySelector('.project-name')?.textContent).toBe('Empty Series')
    // The type label is the pack's own word, passed in — never spelled by the row.
    expect(host.querySelector('.tag')?.textContent).toBe('YouTube video')
    expect(host.querySelector('.project-count')?.textContent).toBe('3 documents')
    expect(host.querySelector('.project-updated')?.textContent).not.toBe('')
  })

  it('isolates the name for bidi, so an Arabic project reads correctly in English chrome', () => {
    renderRow(() => undefined, {
      ...row,
      project: createProject({ id: 'ar', title: 'مشروع الفيديو', now: NOW }),
    })
    const name = host.querySelector('.project-name bdi')
    expect(name?.textContent).toBe('مشروع الفيديو')
  })

  it('offers the way IN as the row\'s primary action (ADR 0023)', () => {
    renderRow(() => undefined)
    expect(host.querySelector('[aria-label="Open Empty Series"]')).not.toBeNull()
    expect(host.querySelector('[aria-label="Download a copy of Empty Series"]')).not.toBeNull()
    expect(host.querySelector('[aria-label="Rename Empty Series"]')).not.toBeNull()
  })

  /**
   * NO TIME ON AN EMPTY PROJECT (acceptance walkthrough, 2026-08-20).
   *
   * `lastWorkedAt` is the newest of the project's DOCUMENTS precisely because the
   * project record's own `updatedAt` is stamped by renames and never by writing — the
   * module's own comment calls printing it "confident-but-wrong". With no documents the
   * model has nothing else to fall back to, and the row was printing exactly that: the
   * observed symptom was a time jumping BACKWARDS when the last document left.
   */
  it('prints no time at all for a project holding nothing — "No documents" is the state', () => {
    renderRow(() => undefined, { ...row, documentCount: 0 })
    expect(host.querySelector('.project-count')?.textContent).toBe('No documents')
    expect(host.querySelector('.project-updated')).toBeNull()
    // And no orphaned separator left hanging after it.
    expect(host.querySelector('.project-meta .sep')).toBeNull()
  })

  it('prints the time again the moment it holds something', () => {
    renderRow(() => undefined, { ...row, documentCount: 1 })
    expect(host.querySelector('.project-updated')?.textContent).not.toBe('')
    expect(host.querySelector('.project-meta .sep')).not.toBeNull()
  })
})

/**
 * GREYED, NEVER HIDDEN (ADR 0047). The bin used to VANISH on any project that was not
 * empty, so the rule it enforces — a project never takes documents down with it — was
 * invisible at the one moment a writer wanted to know it. Worse for the case the
 * walkthrough found: a project whose only documents were in Trash read "No documents"
 * AND had no bin, so neither fact was reachable from the row.
 */
describe('the bin on a project that cannot be deleted', () => {
  const WHY = 'This project still holds its documents — move them out first.'

  it('stays on the row, greyed, carrying the reason', () => {
    renderRow(() => undefined, { ...row, documentCount: 3 }, WHY)
    const bin = host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')
    expect(bin).not.toBeNull()
    expect(bin?.getAttribute('aria-disabled')).toBe('true')
    expect(bin?.getAttribute('title')).toBe(WHY)
  })

  it('refuses the click rather than opening the confirm step', () => {
    const onDelete = vi.fn()
    renderRow(onDelete, { ...row, documentCount: 3 }, WHY)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
  })

  it('carries no aria-disabled and no reason when the project CAN go', () => {
    renderRow(() => undefined)
    const bin = host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')
    expect(bin?.getAttribute('aria-disabled')).toBeNull()
    expect(bin?.getAttribute('title')).toBeNull()
  })
})

describe('the project row bin: two clicks, never one', () => {
  it('does nothing on the first click — it only opens the confirm step', () => {
    const onDelete = vi.fn()
    renderRow(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.textContent).toContain('Delete')
    expect(host.querySelector('.project-actions--confirm')).not.toBeNull()
  })

  it('acts only on the second click, on the Delete button of the confirm step', () => {
    const onDelete = vi.fn()
    renderRow(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    const buttons = [...host.querySelectorAll<HTMLButtonElement>('.project-actions--confirm button')]
    const confirmBtn = buttons.find((b) => b.textContent === 'Delete')!
    act(() => confirmBtn.click())
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('Cancel backs out with nothing done, and the ordinary row actions come back', () => {
    const onDelete = vi.fn()
    renderRow(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    const cancelBtn = [...host.querySelectorAll<HTMLButtonElement>('.project-actions--confirm button')]
      .find((b) => b.textContent === 'Cancel')!
    act(() => cancelBtn.click())
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
    expect(host.querySelector('[aria-label="Delete Empty Series"]')).not.toBeNull()
  })

  it('Escape cancels the confirm step exactly like Cancel does', () => {
    const onDelete = vi.fn()
    renderRow(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
  })

  it('a click outside the row cancels the confirm step', () => {
    const onDelete = vi.fn()
    renderRow(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    act(() => {
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
  })
})
