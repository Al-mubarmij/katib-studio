import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TrashCard, type TrashEntry } from './TrashCard'

/**
 * Erase permanently: a two-step inline confirm, never a one-click erase and never a
 * modal (F2 follow-up to C-026 — Erase is the single most destructive act in the app,
 * permanent with no undo possible by definition). First click swaps the row's actions
 * to "Erase “X” forever? [Erase] [Cancel]"; Escape, an outside click, or Cancel back
 * out with nothing done.
 */

const doc: TrashEntry = {
  kind: 'document',
  id: 'd1',
  title: 'Old Draft',
  deletedAt: '2026-08-13T00:00:00.000Z',
  projectTitle: 'Rome’s roads',
}

const trashedProject: TrashEntry = {
  kind: 'project',
  id: 'rome',
  title: 'Rome’s roads',
  deletedAt: '2026-08-13T00:00:00.000Z',
  typeLabel: 'YouTube video',
  documentCount: 3,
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

function render(entry: TrashEntry, onErase: () => void = () => undefined, onRestore: () => void = () => undefined) {
  act(() => {
    root!.render(<TrashCard entry={entry} onRestore={onRestore} onErase={onErase} />)
  })
}

function renderCard(onErase: () => void, onRestore: () => void = () => undefined) {
  render(doc, onErase, onRestore)
}

describe('Erase permanently: two clicks, never one', () => {
  it('does nothing on the first click — it only opens the confirm step', () => {
    const onErase = vi.fn()
    renderCard(onErase)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Erase Old Draft permanently"]')!.click())
    expect(onErase).not.toHaveBeenCalled()
    expect(host.textContent).toContain('forever?')
    expect(host.querySelector('.doc-actions--confirm')).not.toBeNull()
  })

  it('erases only on the second click, on the confirm step\'s own Erase button', () => {
    const onErase = vi.fn()
    renderCard(onErase)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Erase Old Draft permanently"]')!.click())
    const confirmBtn = [...host.querySelectorAll<HTMLButtonElement>('.doc-actions--confirm button')]
      .find((b) => b.textContent === 'Erase')!
    act(() => confirmBtn.click())
    expect(onErase).toHaveBeenCalledTimes(1)
  })

  it('Cancel backs out with nothing erased, and the ordinary row actions return', () => {
    const onErase = vi.fn()
    renderCard(onErase)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Erase Old Draft permanently"]')!.click())
    const cancelBtn = [...host.querySelectorAll<HTMLButtonElement>('.doc-actions--confirm button')]
      .find((b) => b.textContent === 'Cancel')!
    act(() => cancelBtn.click())
    expect(onErase).not.toHaveBeenCalled()
    expect(host.querySelector('.doc-actions--confirm')).toBeNull()
    expect(host.querySelector('[aria-label="Erase Old Draft permanently"]')).not.toBeNull()
  })

  it('Escape cancels the confirm step exactly like Cancel does', () => {
    const onErase = vi.fn()
    renderCard(onErase)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Erase Old Draft permanently"]')!.click())
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(onErase).not.toHaveBeenCalled()
    expect(host.querySelector('.doc-actions--confirm')).toBeNull()
  })

  it('a click outside the row cancels the confirm step, leaving the document intact', () => {
    const onErase = vi.fn()
    renderCard(onErase)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Erase Old Draft permanently"]')!.click())
    act(() => { document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })) })
    expect(onErase).not.toHaveBeenCalled()
    expect(host.querySelector('.doc-actions--confirm')).toBeNull()
  })

  it('Restore is untouched by the confirm step — it still fires on one click', () => {
    const onRestore = vi.fn()
    renderCard(() => undefined, onRestore)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Restore Old Draft"]')!.click())
    expect(onRestore).toHaveBeenCalledTimes(1)
  })
})

/**
 * WHICH ONE AM I ERASING? (acceptance walkthrough, 2026-08-20)
 *
 * Two rows reading "Untitled Short — In Trash", identical in every character, each with
 * its own irreversible Erase beside it. The two-step confirm above is no protection when
 * the writer cannot tell the two apart, so the row carries the facts that separate them.
 */
describe('what a Trash row says about itself', () => {
  it('names the project it came out of and when it was thrown away', () => {
    renderCard(() => undefined)
    expect(host.querySelector('.doc-project')?.textContent).toContain('Rome’s roads')
    expect(host.querySelector('.doc-trashed')?.textContent).not.toBe('')
  })

  /**
   * "In Trash" was dropped when the rows moved behind the Trash card (ADR 0141). On a
   * page whose heading is Trash it repeated what the writer could already see, and the
   * owner's standing rule is no redundant explainer labels.
   */
  it('does not repeat "In Trash" back at a writer standing in the Trash', () => {
    renderCard(() => undefined)
    expect(host.textContent).not.toContain('In Trash')
  })

  it('isolates the project name for bidi, so an Arabic project reads in English chrome', () => {
    render({ ...doc, projectTitle: 'طريق الحرير' })
    expect(host.querySelector('.doc-project bdi')?.textContent).toBe('طريق الحرير')
  })

  it('prints NO time rather than a wrong one for a record written before the field', () => {
    // The read-forward case: `readJsonStrict` validates nothing, so a Trash record can
    // reach the row with no `deletedAt`. Saying nothing beats inventing a date (ADR 0004).
    render({ ...doc, deletedAt: '' })
    expect(host.querySelector('.doc-trashed')).toBeNull()
    // The project is still named — one missing fact must not take the other with it.
    expect(host.querySelector('.doc-project')?.textContent).toContain('Rome’s roads')
  })
})

/**
 * A TRASHED PROJECT WEARS THE SAME ROW (ADR 0141; ADR 0046 — one pattern, one
 * implementation). Only the line of plain facts differs, because a project answers a
 * different question about itself than a document does.
 */
describe('a project in Trash', () => {
  it('says what kind it is and how much is in it, in the same row shape', () => {
    render(trashedProject)
    expect(host.querySelector('.doc-row')).not.toBeNull()
    expect(host.querySelector('.tag')?.textContent).toBe('YouTube video')
    expect(host.querySelector('.project-count')?.textContent).toBe('3 documents')
    // A project came out of nothing — the document row's "from ⟨project⟩" is absent.
    expect(host.querySelector('.doc-project')).toBeNull()
  })

  it('names the cascade in the confirm step, so the documents are never a surprise', () => {
    render(trashedProject)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Erase Rome’s roads permanently"]')!.click())
    expect(host.querySelector('.doc-confirm-text')?.textContent).toBe(
      'Erase Rome’s roads and 3 documents forever?',
    )
  })

  it('says only "forever?" for an empty project — no phantom documents', () => {
    render({ ...trashedProject, documentCount: 0 })
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Erase Rome’s roads permanently"]')!.click())
    expect(host.querySelector('.doc-confirm-text')?.textContent).toBe('Erase Rome’s roads forever?')
  })

  it('takes the same two-step confirm as a document — a project is never erased in one click', () => {
    const onErase = vi.fn()
    render(trashedProject, onErase)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Erase Rome’s roads permanently"]')!.click())
    expect(onErase).not.toHaveBeenCalled()
    const confirmBtn = [...host.querySelectorAll<HTMLButtonElement>('.doc-actions--confirm button')]
      .find((b) => b.textContent === 'Erase')!
    act(() => confirmBtn.click())
    expect(onErase).toHaveBeenCalledTimes(1)
  })
})
