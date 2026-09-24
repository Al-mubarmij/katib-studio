/**
 * The project's deleted documents (S-12, `restoring-a-deleted-page-inside-a-shared-item.md`
 * rows 3, 7 and 8): a window titled "Trash", each document by its name with Restore, described
 * by that name; Restore puts it back and the caret goes to the Restore now in its place; a role
 * that may not change the project sees Restore unavailable with the reason on hover. The
 * two-studio proofs are in `app/sharedProjectDeletedDocuments.test.tsx`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetTooltipWarmth } from '@/shared/Tooltip'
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

const DOCUMENTS = [
  { id: 'd2', title: 'Notes' },
  { id: 'd3', title: 'ملاحظات' },
]

function show(documents: { id: string; title: string }[], limit: string | null, onRestore = vi.fn(() => Promise.resolve())) {
  act(() => root.render(<DeletedDocumentsWindow open onClose={() => {}} documents={documents} limit={limit} onRestore={onRestore} />))
  return onRestore
}

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!
const rows = () => [...dialog().querySelectorAll('li')]
const restoreOf = (row: Element) => row.querySelector('button')!

describe('the project\'s deleted documents', () => {
  it('is a window titled "Trash", each deleted document by its name with Restore, described by that name', () => {
    show(DOCUMENTS, null)
    expect(dialog().getAttribute('aria-label')).toBe('Trash')
    expect(rows().map((row) => row.querySelector('.share-grow')?.textContent)).toEqual(['Notes', 'ملاحظات'])
    for (const row of rows()) {
      const restore = restoreOf(row)
      expect(restore.textContent).toBe('Restore')
      expect(document.getElementById(restore.getAttribute('aria-describedby')!)?.textContent).toBe(row.querySelector('.share-grow')?.textContent)
    }
  })

  it('restores the pressed one, and the caret goes to the Restore now in its place', () => {
    const onRestore = show(DOCUMENTS, null)
    act(() => restoreOf(rows()[0]!).click())
    expect(onRestore).toHaveBeenCalledWith('d2')
    show([DOCUMENTS[1]!], null, onRestore)
    expect(document.activeElement).toBe(restoreOf(rows()[0]!))
    // The last one: the caret stays in the window.
    act(() => restoreOf(rows()[0]!).click())
    show([], null, onRestore)
    expect(dialog().contains(document.activeElement)).toBe(true)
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
})
