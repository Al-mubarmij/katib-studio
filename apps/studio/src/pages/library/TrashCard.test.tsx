import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EmptyTrash, TrashCard, type TrashEntry } from './TrashCard'

/**
 * A Trash row (S-12, rebuilt from `deleting-a-shared-item.md`): its name and when it went to the
 * Trash, Restore and Delete forever. Delete forever is a two-step inline confirm, never a
 * one-click delete and never a modal (C-026 — it is permanent, with no undo possible by
 * definition): for a project, the record's heading and sentence, Cancel and Permanently delete;
 * for a document, Cancel and Permanently delete. Escape, an outside click, or Cancel back out
 * with nothing done. Empty trash confirms with Delete forever.
 */

const doc: TrashEntry = { kind: 'document', id: 'd1', title: 'Old Draft', deletedAt: '2026-08-13T00:00:00.000Z' }
const trashedProject: TrashEntry = { kind: 'project', id: 'rome', title: 'Rome’s roads', deletedAt: '2026-08-13T00:00:00.000Z' }
const sharedProject: TrashEntry = { kind: 'shared', id: 'srv-1', title: 'Episode 12', deletedAt: '2026-09-24T00:00:00.000Z' }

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

function render(entry: TrashEntry, onDeleteForever: () => void = () => undefined, onRestore: () => void = () => undefined) {
  act(() => {
    root!.render(<TrashCard entry={entry} onRestore={onRestore} onDeleteForever={onDeleteForever} />)
  })
}

function buttonNamed(words: string): HTMLButtonElement | undefined {
  return [...host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === words)
}

function press(words: string) {
  act(() => buttonNamed(words)!.click())
}

describe('a Trash row, as the record gives it', () => {
  it('shows its name and when it went to the Trash, then Restore and Delete forever', () => {
    render(doc)
    expect(host.querySelector('.doc-title')?.textContent).toBe('Old Draft')
    expect(host.querySelector('.doc-trashed')?.textContent).not.toBe('')
    expect([...host.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Restore', 'Delete forever'])
    // No facts the record does not give.
    expect(host.textContent).not.toContain('In Trash')
    expect(host.querySelector('.tag')).toBeNull()
    expect(host.querySelector('.project-count')).toBeNull()
  })

  it('tells two rows\' buttons apart by the row\'s name, not by words of its own', () => {
    render(doc)
    const name = host.querySelector('.doc-title-wrap')!
    for (const button of host.querySelectorAll('button')) {
      expect(button.getAttribute('aria-label')).toBeNull()
      expect(button.getAttribute('aria-describedby')).toBe(name.id)
    }
  })

  it('isolates the name for bidi, so an Arabic title reads in English chrome', () => {
    render({ ...doc, title: 'طريق الحرير' })
    expect(host.querySelector('.doc-title-wrap bdi')?.textContent).toBe('طريق الحرير')
  })

  it('prints NO time rather than a wrong one for a record written before the field', () => {
    // The read-forward case: a Trash record can reach the row with no `deletedAt`. Saying
    // nothing beats inventing a date (ADR 0004).
    render({ ...doc, deletedAt: '' })
    expect(host.querySelector('.doc-trashed')).toBeNull()
    expect(host.querySelector('.doc-title')?.textContent).toBe('Old Draft')
  })

  it('Restore fires on one click', () => {
    const onRestore = vi.fn()
    render(doc, () => undefined, onRestore)
    press('Restore')
    expect(onRestore).toHaveBeenCalledTimes(1)
  })
})

describe('Delete forever: two clicks, never one', () => {
  it('does nothing on the first click — it only opens the confirm step', () => {
    const onDeleteForever = vi.fn()
    render(doc, onDeleteForever)
    press('Delete forever')
    expect(onDeleteForever).not.toHaveBeenCalled()
    expect([...host.querySelectorAll('.doc-confirm button')].map((button) => button.textContent)).toEqual(['Cancel', 'Permanently delete'])
    // A document has no heading or sentence of its own in the record.
    expect(host.querySelector('.doc-confirm-heading')).toBeNull()
  })

  it('deletes only on the second click, on Permanently delete', () => {
    const onDeleteForever = vi.fn()
    render(doc, onDeleteForever)
    press('Delete forever')
    press('Permanently delete')
    expect(onDeleteForever).toHaveBeenCalledTimes(1)
  })

  it('Cancel backs out with nothing deleted, and the ordinary row actions return', () => {
    const onDeleteForever = vi.fn()
    render(doc, onDeleteForever)
    press('Delete forever')
    press('Cancel')
    expect(onDeleteForever).not.toHaveBeenCalled()
    expect(host.querySelector('.doc-confirm')).toBeNull()
    expect(buttonNamed('Delete forever')).toBeDefined()
  })

  it('Escape cancels the confirm step exactly like Cancel does', () => {
    const onDeleteForever = vi.fn()
    render(doc, onDeleteForever)
    press('Delete forever')
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onDeleteForever).not.toHaveBeenCalled()
    expect(host.querySelector('.doc-confirm')).toBeNull()
  })

  it('a click outside the row cancels the confirm step', () => {
    const onDeleteForever = vi.fn()
    render(doc, onDeleteForever)
    press('Delete forever')
    act(() => {
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onDeleteForever).not.toHaveBeenCalled()
    expect(host.querySelector('.doc-confirm')).toBeNull()
  })
})

describe('a project in Trash, and a shared one', () => {
  it('asks with the record\'s heading and sentence, the studio\'s word for the unit', () => {
    for (const entry of [trashedProject, sharedProject]) {
      render(entry)
      press('Delete forever')
      expect(host.querySelector('.doc-confirm-heading')?.textContent).toBe('Permanently delete project')
      expect(host.querySelector('.doc-confirm-text')?.textContent).toBe(
        `You're about to delete the project ${entry.title} forever. You won't be able to restore it.`,
      )
      expect(host.querySelector('.doc-confirm-text bdi')?.textContent).toBe(entry.title)
      press('Cancel')
    }
  })

  it('takes the same two-step confirm as a document — a project is never deleted in one click', () => {
    const onDeleteForever = vi.fn()
    render(sharedProject, onDeleteForever)
    press('Delete forever')
    expect(onDeleteForever).not.toHaveBeenCalled()
    press('Permanently delete')
    expect(onDeleteForever).toHaveBeenCalledTimes(1)
  })
})

describe('Empty trash', () => {
  it('asks with its one "Delete forever", and empties only then', () => {
    const onEmpty = vi.fn()
    act(() => {
      root!.render(<EmptyTrash onEmpty={onEmpty} />)
    })
    press('Empty trash')
    expect(onEmpty).not.toHaveBeenCalled()
    expect([...host.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Delete forever'])
    press('Delete forever')
    expect(onEmpty).toHaveBeenCalledTimes(1)
    expect(buttonNamed('Empty trash')).toBeDefined()
  })

  it('keeps everything when the confirmation is dismissed', () => {
    const onEmpty = vi.fn()
    act(() => {
      root!.render(<EmptyTrash onEmpty={onEmpty} />)
    })
    press('Empty trash')
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onEmpty).not.toHaveBeenCalled()
    expect(buttonNamed('Empty trash')).toBeDefined()
  })
})
