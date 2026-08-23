import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { WriteBackHint } from './WriteBackHint'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
})

function mount(node: React.ReactElement): HTMLElement {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(node))
  return host
}

describe('WriteBackHint (ADR 0079, IDE-042) — reuses LineageLine’s own three-state vocabulary', () => {
  it('states the local-only contract in LineageLine’s own words by default', () => {
    const el = mount(<WriteBackHint contract="local-only" />)
    expect(el.textContent).toBe('Nothing here changes unless you change it — local to this field.')
  })

  it('states the one-time-copy contract', () => {
    const el = mount(<WriteBackHint contract="one-time-copy" />)
    expect(el.textContent).toContain('will not update if the source changes later')
  })

  it('states the writes-to-source contract', () => {
    const el = mount(<WriteBackHint contract="writes-to-source" />)
    expect(el.textContent).toContain('Writes back to the script')
  })

  it('lets a caller name what specifically stays local, without losing the contract word', () => {
    const el = mount(<WriteBackHint contract="local-only">Local to Arabic.</WriteBackHint>)
    expect(el.textContent).toBe('Local to Arabic.')
  })
})
