/**
 * `CoWritingHostProvider` is a thin pass-through: every surface T1-4 builds under one
 * provider shares the SAME `useCoWritingHost` instance, rather than each starting its
 * own session.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { describe, expect, it, afterEach, beforeEach } from 'vitest'
import { CoWritingHostProvider, useCoWritingHostContext } from './CoWritingHostContext'

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function Reader({ label }: { label: string }) {
  const host = useCoWritingHostContext()
  return (
    <span data-testid={label}>
      {host.snapshot ? host.snapshot.status : 'no session'}
    </span>
  )
}

describe('CoWritingHostProvider', () => {
  it('hands the same host to every reader beneath it', () => {
    root = createRoot(container)
    act(() =>
      root!.render(
        <CoWritingHostProvider documentId="doc-1">
          <Reader label="a" />
          <Reader label="b" />
        </CoWritingHostProvider>,
      ),
    )
    expect(container.querySelector('[data-testid="a"]')?.textContent).toBe('no session')
    expect(container.querySelector('[data-testid="b"]')?.textContent).toBe('no session')
  })

  it('throws a clear error for a reader outside the provider', () => {
    const messages: string[] = []
    const onError = (event: ErrorEvent) => {
      event.preventDefault()
      messages.push(event.message)
    }
    window.addEventListener('error', onError)
    try {
      root = createRoot(container)
      expect(() => act(() => root!.render(<Reader label="orphan" />))).toThrow(
        /outside CoWritingHostProvider/,
      )
    } finally {
      window.removeEventListener('error', onError)
    }
  })
})
