/**
 * The project's deleted documents (S-12, completed by S-12b from
 * `restoring-a-deleted-page-inside-a-shared-item.md` rows 3 to 8): a window titled "Trash" with a
 * search; each document by its name, newest first, with when it went and Restore, described by
 * that name, the Trash page's own row; its name opens its contents, to read; Restore puts it back
 * and the caret goes to the Restore now in its place; a role that may not change the project sees
 * Restore unavailable with the reason on hover; the writer's own document has Delete forever with
 * its confirmation, a shared project's has none; and with nothing there, "Nothing in Trash.". The
 * two-studio proofs are in `app/sharedProjectDeletedDocuments.test.tsx`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { resetTooltipWarmth } from '@/shared/Tooltip'
import type { DeletedDocument } from '@/shared/persistence/studioStorage'
import { expectAxeClean } from '@/testA11y'
import { DeletedDocumentsWindow } from './DeletedDocumentsWindow'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  resetTooltipWarmth()
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.useRealTimers()
})

function deleted(id: string, title: string, deletedAt: string, body = 'Its words.'): DeletedDocument {
  const document: StudioDocument = {
    id,
    title,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: `${id}-s1`, title: 'Opening', body }],
    projectId: 'p1',
    createdAt: deletedAt,
    updatedAt: deletedAt,
  }
  return { id, title, deletedAt, document }
}

// The older first, as the server lists them; the window shows the newest first.
const DOCUMENTS = [deleted('d3', 'ملاحظات', '2026-09-20T10:00:00.000Z'), deleted('d2', 'Notes', '2026-09-24T10:00:00.000Z', 'What the notes said.')]

function show(
  documents: readonly DeletedDocument[],
  limit: string | null,
  onRestore = vi.fn(() => Promise.resolve()),
  onDeleteForever?: (id: string) => void,
) {
  act(() =>
    root.render(<DeletedDocumentsWindow open onClose={() => {}} documents={documents} limit={limit} onRestore={onRestore} onDeleteForever={onDeleteForever} />),
  )
  return onRestore
}

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!
const rows = () => [...dialog().querySelectorAll<HTMLLIElement>('.doc-list > li')]
const names = () => rows().map((row) => row.querySelector('.doc-title')?.textContent)
const buttonOf = (row: Element, words: string) => [...row.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === words)
const restoreOf = (row: Element) => buttonOf(row, 'Restore')!

describe('the project\'s deleted documents', () => {
  it('is a window titled "Trash", each deleted document by its name, newest first, with when it went and Restore, described by that name', () => {
    show(DOCUMENTS, null)
    expect(dialog().getAttribute('aria-label')).toBe('Trash')
    expect(names()).toEqual(['Notes', 'ملاحظات'])
    for (const row of rows()) {
      expect(row.querySelector('.doc-trashed')?.textContent).not.toBe('')
      const restore = restoreOf(row)
      expect(document.getElementById(restore.getAttribute('aria-describedby')!)?.textContent).toBe(row.querySelector('.doc-title')?.textContent)
    }
  })

  it('searches the deleted documents by name, from a field named "Search"', () => {
    show(DOCUMENTS, null)
    const field = dialog().querySelector<HTMLInputElement>('input[type="search"]')!
    expect(field.getAttribute('aria-label')).toBe('Search')
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, 'note')
      field.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(names()).toEqual(['Notes'])
  })

  it('opens a document from its name to show its contents, to read, and closes them again', () => {
    show(DOCUMENTS, null)
    const name = rows()[0]!.querySelector<HTMLButtonElement>('.doc-open')!
    expect(name.getAttribute('aria-expanded')).toBe('false')
    expect(rows()[0]!.querySelector('.doc-contents')).toBeNull()
    act(() => name.click())
    expect(name.getAttribute('aria-expanded')).toBe('true')
    const contents = rows()[0]!.querySelector<HTMLElement>('.doc-contents')!
    expect(name.getAttribute('aria-controls')).toBe(contents.id)
    expect([...contents.querySelectorAll('p')].map((line) => line.textContent)).toEqual(['Opening', 'What the notes said.'])
    // To read: nothing in it can be changed.
    expect(contents.querySelector('input, textarea, [contenteditable="true"]')).toBeNull()
    act(() => name.click())
    expect(rows()[0]!.querySelector('.doc-contents')).toBeNull()
  })

  it('restores the pressed one, and the caret goes to the Restore now in its place', () => {
    const onRestore = show(DOCUMENTS, null)
    act(() => restoreOf(rows()[0]!).click())
    expect(onRestore).toHaveBeenCalledWith('d2')
    show([DOCUMENTS[0]!], null, onRestore)
    expect(document.activeElement).toBe(restoreOf(rows()[0]!))
    // The last one: the caret stays in the window.
    act(() => restoreOf(rows()[0]!).click())
    show([], null, onRestore)
    expect(dialog().contains(document.activeElement)).toBe(true)
  })

  it('says "Nothing in Trash." with nothing deleted, and shows no search', () => {
    show([], null)
    expect(dialog().querySelector('.library-empty')?.textContent).toBe('Nothing in Trash.')
    expect(dialog().querySelector('input')).toBeNull()
  })

  it("keeps Restore unavailable for a role that may not change the project, with the reason on hover", () => {
    vi.useFakeTimers()
    const onRestore = show(DOCUMENTS, 'You can view this project but not change it.')
    const restore = restoreOf(rows()[0]!)
    expect(restore.getAttribute('aria-disabled')).toBe('true')
    act(() => restore.click())
    expect(onRestore).not.toHaveBeenCalled()
    const over = new MouseEvent('pointerover', { bubbles: true, relatedTarget: document.body })
    Object.defineProperty(over, 'pointerType', { value: 'mouse' })
    act(() => {
      restore.dispatchEvent(over)
    })
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(document.querySelector('.w-tooltip')?.textContent).toBe('You can view this project but not change it.')
  })

  it("gives the writer's own document Delete forever, asked first with the Trash's confirmation; a shared project's has none", () => {
    const onDeleteForever = vi.fn()
    show(DOCUMENTS, null, undefined, onDeleteForever)
    act(() => buttonOf(rows()[0]!, 'Delete forever')!.click())
    expect(onDeleteForever).not.toHaveBeenCalled()
    expect(rows()[0]!.querySelector('.doc-confirm-heading')?.textContent).toBe('Permanently delete document')
    act(() => buttonOf(rows()[0]!, 'Permanently delete')!.click())
    expect(onDeleteForever).toHaveBeenCalledWith('d2')

    show(DOCUMENTS, null)
    for (const row of rows()) expect(buttonOf(row, 'Delete forever')).toBeUndefined()
  })

  it('is axe-clean with a document open to read', async () => {
    show(DOCUMENTS, null, undefined, () => {})
    act(() => rows()[0]!.querySelector<HTMLButtonElement>('.doc-open')!.click())
    await expectAxeClean(dialog())
  })
})
