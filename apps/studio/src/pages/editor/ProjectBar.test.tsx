import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProjectBar } from './ProjectBar'

/**
 * The project bar's NAME — and the first-save ask that opens it (2026-08-17).
 *
 * The walkthrough of 2026-08-16 found four unrelated projects in one Library all called
 * "YouTube video", because a typed project is named after its type until the writer says
 * otherwise and nothing ever asks them to. The studio now asks at the first explicit
 * save, which is Word's / Pages' / TextEdit's moment. What a unit can pin is the
 * contract: the ask opens the real name field with the name selected, Enter keeps what
 * was typed, Escape keeps the old name, and either way the question is settled so the
 * next save does not ask again.
 */
let host: HTMLDivElement | null = null
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function render(props: Partial<Parameters<typeof ProjectBar>[0]> = {}) {
  act(() =>
    root!.render(
      <ProjectBar
        projectTitle="YouTube video"
        typeLabel="YouTube video"
        back={{ label: 'Library', accessibleName: 'Back to the Library', onBack: () => undefined }}
        // The way IN to the export step (F6, C-044). What this control does is pinned
        // through the real shell in `app/handoffHasAHome.integration.test.tsx`, where the
        // point — that the bar and the File menu run the ONE registry action — can
        // actually be shown; here it is only present so the bar renders.
        handoff={{
          available: { enabled: true, whyDisabled: 'unused' },
          current: false,
          onOpen: () => undefined,
        }}
        promise={null}
        {...props}
      />,
    ),
  )
}

const field = () => host?.querySelector<HTMLInputElement>('.ed-project-name-input') ?? null

/**
 * Type into a controlled field the way a person does. Setting `.value` directly is
 * invisible to React — its own value tracker sees no change and the state never moves —
 * so this goes through the prototype's setter, which is what the tracker watches.
 */
function type(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}
const name = () => host?.querySelector('.ed-project-name')?.textContent ?? null

describe('the project bar’s name', () => {
  it('shows the name as plain text until something asks for it', () => {
    render()
    expect(name()).toBe('YouTube video')
    expect(field()).toBeNull()
  })

  it('shows the name in its field when the first save asks, and leaves the keyboard where it was', () => {
    render()
    const page = document.createElement('textarea')
    document.body.append(page)
    page.focus()
    render({ askForName: true })
    const input = field()
    expect(document.activeElement).toBe(page)
    page.remove()
    expect(input).not.toBeNull()
    expect(input?.value).toBe('YouTube video')
    expect(input?.getAttribute('aria-label')).toBe('Project name')
    // Selected once the writer is in it, so the first keystroke replaces the type's name.
    act(() => input?.focus())
    expect(input?.selectionStart).toBe(0)
    expect(input?.selectionEnd).toBe('YouTube video'.length)
  })

  it('answers with what was typed on Enter — once, so nothing races', () => {
    const onNameChosen = vi.fn()
    render({ askForName: true, onNameChosen })
    const input = field()!
    act(() => type(input, 'Rome’s roads'))
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(onNameChosen).toHaveBeenCalledTimes(1)
    expect(onNameChosen).toHaveBeenCalledWith('Rome’s roads')
  })

  it('answers with the name it already had on Escape, so it is not asked twice', () => {
    const onNameChosen = vi.fn()
    render({ askForName: true, onNameChosen })
    const input = field()!
    act(() => type(input, 'half a thought'))
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onNameChosen).toHaveBeenCalledTimes(1)
    expect(onNameChosen).toHaveBeenCalledWith('YouTube video')
    expect(name()).toBe('YouTube video')
  })

  it('can be renamed at any time by double-clicking it, like the Library’s own rows', () => {
    render()
    const label = host!.querySelector('.ed-project-name')!
    act(() => {
      label.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    expect(field()).not.toBeNull()
  })

  it('drops the type qualifier only while it would repeat the name', () => {
    render({ projectTitle: 'Rome’s roads', typeLabel: 'YouTube video' })
    expect(host?.querySelector('.ed-project-type')?.textContent).toBe('YouTube video')
    render({ projectTitle: 'YouTube video', typeLabel: 'YouTube video' })
    expect(host?.querySelector('.ed-project-type')).toBeNull()
  })
})
