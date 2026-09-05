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

function renderTab(
  onRestore: (id: string) => void,
  onLock: (label: string) => void = () => undefined,
  onDescribe: (versionId: string, note: string) => void = () => undefined,
) {
  act(() => {
    root!.render(
      <VersionsTab
        versions={[version]}
        comparisonSelection={[]}
        onComparisonSelectionChange={() => undefined}
        onCompare={() => undefined}
        onRestore={onRestore}
        onRename={() => undefined}
        onDescribe={onDescribe}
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

/**
 * THE CHANGE NOTE (ADR 0198, roadmap M7) — the writer's own account of what changed in
 * one version, written on purpose. Never generated: the studio counts the sections and
 * the words itself, and this sentence is the writer's, printed verbatim on the copy
 * deck's start-here page.
 */
describe('Say what changed: the writer writes the note, the studio never does', () => {
  function field(): HTMLTextAreaElement {
    const element = host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')
    if (!element) throw new Error('no change-note field')
    return element
  }
  /**
   * React tracks a controlled field's value on the DOM node itself, so assigning
   * `.value` directly is invisible to it — the prototype setter is what a real keystroke
   * goes through. Same helper as `MaterialsBesidePane.integration.test.tsx`.
   */
  function typeInto(el: HTMLTextAreaElement, value: string): void {
    const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el) as object, 'value')!
    descriptor.set!.call(el, value)
    act(() => {
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
  function button(name: string): HTMLButtonElement {
    const element = [...host.querySelectorAll<HTMLButtonElement>('button')].find(
      (candidate) => candidate.textContent === name,
    )
    if (!element) throw new Error(`no “${name}” button`)
    return element
  }

  it('opens a field on ask, and writes what was typed', () => {
    const onDescribe = vi.fn()
    renderTab(() => undefined, () => undefined, onDescribe)
    expect(host.querySelector('.ed-versions-note-field')).toBeNull()
    act(() => button('Say what changed').click())
    typeInto(field(), 'Cut the discount from the open.')
    act(() => button('Save').click())
    expect(onDescribe).toHaveBeenCalledWith(version.id, 'Cut the discount from the open.')
    // The field closes again — the row is a row, not a form.
    expect(host.querySelector('.ed-versions-note-field')).toBeNull()
  })

  it('writes nothing when the writer cancels', () => {
    const onDescribe = vi.fn()
    renderTab(() => undefined, () => undefined, onDescribe)
    act(() => button('Say what changed').click())
    typeInto(field(), 'typed, then thought better of it')
    act(() => button('Cancel').click())
    expect(onDescribe).not.toHaveBeenCalled()
  })

  it('clears the note when the field is submitted empty — one gesture, not two controls', () => {
    const onDescribe = vi.fn()
    renderTab(() => undefined, () => undefined, onDescribe)
    act(() => button('Say what changed').click())
    act(() => button('Save').click())
    expect(onDescribe).toHaveBeenCalledWith(version.id, '')
  })

  it('shows a note that is already written, and offers to edit that one', () => {
    const described = { ...version, note: 'Took the second proof out.' }
    act(() => {
      root!.render(
        <VersionsTab
          versions={[described]}
          comparisonSelection={[]}
          onComparisonSelectionChange={() => undefined}
          onCompare={() => undefined}
          onRestore={() => undefined}
          onRename={() => undefined}
          onDescribe={() => undefined}
          onLock={() => undefined}
        />,
      )
    })
    expect(host.querySelector('.ed-versions-note-text')?.textContent).toBe('Took the second proof out.')
    act(() => button('Edit what changed').click())
    expect(field().value).toBe('Took the second proof out.')
  })
})
