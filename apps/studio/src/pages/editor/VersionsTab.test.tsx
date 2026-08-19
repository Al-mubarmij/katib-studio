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

function renderTab(onRestore: (id: string) => void) {
  act(() => {
    root!.render(
      <VersionsTab
        versions={[version]}
        comparisonSelection={[]}
        onComparisonSelectionChange={() => undefined}
        onCompare={() => undefined}
        onRestore={onRestore}
        onRename={() => undefined}
        onLock={() => undefined}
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
