import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FindingsPanel } from './FindingsPanel'
import { type RangeComment } from '@katib/core'

const comment: RangeComment = {
  id: 'c', body: 'راجع هذا', state: 'open', createdAt: '2026-08-13T00:00:00.000Z', updatedAt: '2026-08-13T00:00:00.000Z',
  anchor: { id: 'a', sectionId: 's', start: 0, end: 6, quote: 'مرحبًا', prefix: '', suffix: ' 👩🏽‍💻', state: 'attached' },
}

beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true })
afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  document.body.replaceChildren()
})

describe('open comments in Findings', () => {
  it('lists bidi-safe comment facts and delegates a direct range jump', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const jump = vi.fn()
    act(() => root.render(<FindingsPanel findings={null} comments={[comment]} onRun={() => undefined} onJump={() => undefined} onJumpComment={jump} />))
    expect(host.textContent).toContain('Comments')
    expect(host.textContent).toContain('راجع هذا')
    expect(host.textContent).toContain('مرحبًا')
    act(() => host.querySelector<HTMLButtonElement>('.ed-findings-row')!.click())
    expect(jump).toHaveBeenCalledWith(comment)
    act(() => root.unmount())
  })
})
