import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FRAME_ATTRIBUTE, FRAME_BLOCK, FRAME_KEYBOARD, useVisualViewportFrame } from './visualViewportFrame'

/**
 * The room above the keyboard (`visualViewportFrame.ts`): while any part asks, the visual
 * viewport's height and the keyboard's are written onto the root, "keyboard" marked while one
 * covers the foot; the watch is counted, so the values stay while any part still asks.
 */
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
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function Asker({ on }: { on: boolean }) {
  useVisualViewportFrame(on)
  return null
}

function viewport(height: number) {
  const target = new EventTarget()
  const vv = Object.assign(target, { height, offsetTop: 0, scale: 1 })
  vi.stubGlobal('visualViewport', vv)
  vi.stubGlobal('innerHeight', 844)
  return vv
}

function mount(node: Parameters<Root['render']>[0]) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
}

const rootStyle = (name: string) => document.documentElement.style.getPropertyValue(name)

describe('the room above the keyboard', () => {
  it('writes the frame, and marks a keyboard only when one covers the foot', () => {
    const vv = viewport(844)
    mount(<Asker on />)
    expect(document.documentElement.getAttribute(FRAME_ATTRIBUTE)).toBe('')
    expect(rootStyle(FRAME_KEYBOARD)).toBe('0px')
    act(() => {
      vv.height = 464
      vv.dispatchEvent(new Event('resize'))
    })
    expect(document.documentElement.getAttribute(FRAME_ATTRIBUTE)).toBe('keyboard')
    expect(rootStyle(FRAME_BLOCK)).toBe('464px')
    expect(rootStyle(FRAME_KEYBOARD)).toBe('380px')
  })

  it('keeps the frame while any part still asks, and clears it when the last one leaves', () => {
    viewport(844)
    mount(
      <>
        <Asker on />
        <Asker on />
      </>,
    )
    act(() => root?.render(<Asker on />))
    expect(document.documentElement.hasAttribute(FRAME_ATTRIBUTE)).toBe(true)
    act(() => root?.render(<Asker on={false} />))
    expect(document.documentElement.hasAttribute(FRAME_ATTRIBUTE)).toBe(false)
    expect(rootStyle(FRAME_BLOCK)).toBe('')
  })
})
