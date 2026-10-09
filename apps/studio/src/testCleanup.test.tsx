/**
 * `testCleanup.ts` closes every React root a test opened. These two tests run in order:
 * the first mounts a tree and, like a test that forgot its `afterEach`, never unmounts
 * it; the second sees that tree gone.
 */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'

const host = document.createElement('div')

describe('a root a test leaves open (testCleanup.ts)', () => {
  it('mounts and does not unmount', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    act(() => createRoot(host).render(<p>still here</p>))
    expect(host.textContent).toBe('still here')
  })

  it('is closed by the time the next test starts', () => {
    expect(host.textContent).toBe('')
  })
})
