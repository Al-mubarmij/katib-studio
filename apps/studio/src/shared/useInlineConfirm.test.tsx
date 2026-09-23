import { act, type RefObject } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useInlineConfirm } from './useInlineConfirm'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/**
 * A row shaped like the three real callers (`ProjectRow`, `TrashCard`,
 * `VersionHistoryPanel`): a trigger button that unmounts the instant the confirm step swaps
 * in, replaced by [Danger] [Cancel].
 */
function Row({ onConfirm }: { onConfirm: () => void }) {
  const confirm = useInlineConfirm(onConfirm)
  return (
    <div ref={confirm.ref as RefObject<HTMLDivElement>}>
      {confirm.isConfirming ? (
        <>
          <button type="button" onClick={confirm.confirm}>
            Delete
          </button>
          <button type="button" onClick={confirm.cancel}>
            Cancel
          </button>
        </>
      ) : (
        <button type="button" onClick={confirm.request}>
          Delete this
        </button>
      )}
    </div>
  )
}

function mount(onConfirm: () => void) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(<Row onConfirm={onConfirm} />))
}

describe('useInlineConfirm moves focus into the newly revealed confirm step', () => {
  /**
   * Accessibility audit finding — `useInlineRename` focuses the field it opens;
   * `useInlineConfirm` did nothing at all. The trigger button unmounts the instant the
   * confirm step swaps in, so without this a keyboard user's focus silently dropped to
   * `<body>` and a screen reader announced nothing about the two new buttons.
   */
  it('focuses the confirm step’s own first (danger) button once it appears', () => {
    mount(() => undefined)
    const trigger = container!.querySelector<HTMLButtonElement>('button')!
    act(() => trigger.click())

    const buttons = [...container!.querySelectorAll<HTMLButtonElement>('button')]
    expect(buttons.map((b) => b.textContent)).toEqual(['Delete', 'Cancel'])
    expect(document.activeElement).toBe(buttons[0])
  })

  it('lets the focused danger button complete the action on a second activation', () => {
    const onConfirm = vi.fn()
    mount(onConfirm)
    act(() => container!.querySelector<HTMLButtonElement>('button')!.click())
    const danger = document.activeElement as HTMLButtonElement
    act(() => danger.click())
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})
