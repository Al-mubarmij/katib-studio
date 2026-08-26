import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDocument, makeVersion } from '@katib/core'
import { listFormats } from '@katib/packs'
import { VersionsTab } from './VersionsTab'

/**
 * Restore's inline two-step confirm (C-026): it fires immediately today, but it is not
 * itself undoable in the ordinary sense — it IS one more entry on the session undo stack
 * (verified against `commitSnapshot`/`restoreDocumentWithCuts` in StudioProvider), so the
 * confirm step states that plainly rather than inventing an "undo" that does not exist.
 */

const doc = createDocument(listFormats()[0]!, { now: '2026-08-13T00:00:00.000Z' })
const version = makeVersion(doc, '2026-08-13T00:01:00.000Z', 'Locked draft')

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

function renderTab(onRestore: (id: string) => void, onLock: (label: string) => void = () => undefined) {
  act(() => {
    root!.render(
      <VersionsTab
        versions={[version]}
        comparisonSelection={[]}
        onComparisonSelectionChange={() => undefined}
        onCompare={() => undefined}
        onRestore={onRestore}
        onRename={() => undefined}
        onLock={onLock}
      />,
    )
  })
}

describe('Restore this version: a two-step inline confirm, not a one click', () => {
  it('does nothing on the first click, and states the true way back', () => {
    const onRestore = vi.fn()
    renderTab(onRestore)
    act(() => host.querySelector<HTMLButtonElement>('.ed-versions-restore')!.click())
    expect(onRestore).not.toHaveBeenCalled()
    expect(host.textContent).toContain('Your current draft stays one Undo (⌘Z) away.')
  })

  it('restores only on the second click', () => {
    const onRestore = vi.fn()
    renderTab(onRestore)
    act(() => host.querySelector<HTMLButtonElement>('.ed-versions-restore')!.click())
    const confirmBtn = [...host.querySelectorAll<HTMLButtonElement>('.ed-versions-restore-confirm button')]
      .find((b) => b.textContent === 'Restore')!
    act(() => confirmBtn.click())
    expect(onRestore).toHaveBeenCalledWith(version.id)
  })

  it('Cancel backs out with nothing done', () => {
    const onRestore = vi.fn()
    renderTab(onRestore)
    act(() => host.querySelector<HTMLButtonElement>('.ed-versions-restore')!.click())
    const cancelBtn = [...host.querySelectorAll<HTMLButtonElement>('.ed-versions-restore-confirm button')]
      .find((b) => b.textContent === 'Cancel')!
    act(() => cancelBtn.click())
    expect(onRestore).not.toHaveBeenCalled()
    expect(host.querySelector('.ed-versions-restore')).not.toBeNull()
  })

  it('Escape cancels the confirm step', () => {
    const onRestore = vi.fn()
    renderTab(onRestore)
    act(() => host.querySelector<HTMLButtonElement>('.ed-versions-restore')!.click())
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(onRestore).not.toHaveBeenCalled()
    expect(host.querySelector('.ed-versions-restore-confirm')).toBeNull()
  })
})

/**
 * "Name this draft" IS A FORM (F4). It used to hand-roll `if (e.key === 'Enter')` —
 * the third of four copies of "Enter commits this field" in the studio — for a
 * behaviour HTML has done by itself since forms existed.
 *
 * jsdom does not implement implicit submission, so a synthetic Enter keydown proves
 * nothing here; the Enter key is verified in a real browser. What jsdom CAN see, and
 * what these two assert, is everything that makes it work: the field is inside a form
 * with a submit handler, and the button really is `type="submit"` rather than a plain
 * button with an onClick.
 */
describe('Name this draft submits, rather than watching for a key (F4)', () => {
  const lockInput = (): HTMLInputElement =>
    host.querySelector<HTMLInputElement>('.ed-versions-lock-input')!

  it('is a real form whose button submits it', () => {
    renderTab(() => undefined)
    const form = lockInput().form
    expect(form).not.toBeNull()
    expect(form!.className).toContain('ed-versions-lockbar')
    const button = host.querySelector<HTMLButtonElement>('.ed-versions-lock-btn')!
    expect(button.type).toBe('submit')
    expect(button.form).toBe(form)
  })

  it('locks the typed name on submit, and falls back to the default name when blank', () => {
    const onLock = vi.fn()
    renderTab(() => undefined, onLock)
    const field = lockInput()
    // The same idiom `InspectorTab.test.tsx` uses: React listens for `input`, and
    // setting `.value` on a controlled field directly does not raise one.
    const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
    if (!descriptor?.set) throw new Error('input value setter is unavailable')
    act(() => {
      descriptor.set!.call(field, 'The one with the cold open')
      field.dispatchEvent(new InputEvent('input', { bubbles: true }))
    })
    act(() => field.form!.requestSubmit())
    expect(onLock).toHaveBeenCalledWith('The one with the cold open')
    // The field empties itself for the next one, and a blank name still locks.
    expect(lockInput().value).toBe('')
    act(() => lockInput().form!.requestSubmit())
    expect(onLock).toHaveBeenLastCalledWith('Untitled draft')
  })
})
