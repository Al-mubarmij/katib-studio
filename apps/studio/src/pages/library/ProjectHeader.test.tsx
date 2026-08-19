import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createProject } from '@katib/core'
import { ProjectHeader } from './ProjectHeader'

/**
 * The library row's bin: a two-step inline confirm, never a one-click delete and never
 * a modal (C-026). First click swaps the row's actions to "Delete “X”? [Delete]
 * [Cancel]"; Escape, an outside click, or Cancel back out with nothing done.
 */

const project = createProject({ id: 'p1', title: 'Empty Series', now: '2026-08-13T00:00:00.000Z' })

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

function renderHeader(onDelete: () => void) {
  act(() => {
    root!.render(
      <ProjectHeader
        project={project}
        count={0}
        total={0}
        canDelete
        onOpen={() => undefined}
        onRename={() => undefined}
        onDelete={onDelete}
        onExport={() => undefined}
      />,
    )
  })
}

describe('the project row bin: two clicks, never one', () => {
  it('does nothing on the first click — it only opens the confirm step', () => {
    const onDelete = vi.fn()
    renderHeader(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.textContent).toContain('Delete')
    expect(host.querySelector('.project-actions--confirm')).not.toBeNull()
  })

  it('acts only on the second click, on the Delete button of the confirm step', () => {
    const onDelete = vi.fn()
    renderHeader(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    const buttons = [...host.querySelectorAll<HTMLButtonElement>('.project-actions--confirm button')]
    const confirmBtn = buttons.find((b) => b.textContent === 'Delete')!
    act(() => confirmBtn.click())
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('Cancel backs out with nothing done, and the ordinary row actions come back', () => {
    const onDelete = vi.fn()
    renderHeader(onDelete)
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
    renderHeader(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
  })

  it('a click outside the row cancels the confirm step', () => {
    const onDelete = vi.fn()
    renderHeader(onDelete)
    act(() => host.querySelector<HTMLButtonElement>('[aria-label="Delete Empty Series"]')!.click())
    act(() => {
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(onDelete).not.toHaveBeenCalled()
    expect(host.querySelector('.project-actions--confirm')).toBeNull()
  })
})
