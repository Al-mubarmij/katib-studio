/**
 * The path separator's accessible form (ADR 0147) — the jsdom half. The REAL
 * accessibility-tree proof, with its positive control (a raw `>` failing the same
 * assertion), lives in e2e/pathSeparator.spec.ts on all three engines; what jsdom
 * can honestly pin is the markup shape and the visible-text invariant: wrapping
 * changes NOTHING the eye sees.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { computeAccessibleName } from './accessibleName'
import { PathSeparator, withPathSeparators } from './PathSeparator'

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

describe('PathSeparator (ADR 0147) — Google’s accessible path separator, one home', () => {
  it('renders the visible `>` with the accessible name "and then"', () => {
    const el = mount(<PathSeparator />)
    const span = el.querySelector('span')
    expect(span?.textContent).toBe('>')
    expect(span && computeAccessibleName(span)).toBe('and then')
  })

  it('withPathSeparators leaves a string with no separator untouched — the same words, in no wrapper', () => {
    expect(mount(<p>{withPathSeparators('Nothing in Trash.')}</p>).innerHTML).toBe('<p>Nothing in Trash.</p>')
  })

  it('wraps each separator without changing one visible character', () => {
    const sentence = 'The shortest way in: New project > YouTube video > Create.'
    const el = mount(<p>{withPathSeparators(sentence)}</p>)
    // What the eye sees is exactly the input string.
    expect(el.textContent).toBe(sentence)
    // What the accessibility tree carries: one named separator per bracket.
    const separators = el.querySelectorAll('span[aria-label]')
    expect(separators).toHaveLength(2)
    for (const separator of separators) {
      expect(separator.textContent).toBe('>')
      expect(computeAccessibleName(separator)).toBe('and then')
    }
  })
})
