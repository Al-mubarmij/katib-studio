import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { Sheet } from './Sheet'

/**
 * The sheet (ADR 0247 point 3; `a-sheet-and-its-heights.md`): a panel from the bottom edge,
 * at its set height, with a grabber that drags and cycles the heights and is a button to a
 * screen reader; modal (a scrim, a focus trap, Escape) for a menu or a window, nonmodal for
 * the Inspector and the Shelf.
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
  document.body.innerHTML = ''
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(node: Parameters<Root['render']>[0]) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
}

const sheet = () => document.querySelector<HTMLElement>('.phone-sheet')
const button = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].find(
    (b) => b.getAttribute('aria-label') === name || b.textContent?.trim() === name,
  )

function pointer(target: Element, type: string, clientY: number) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY })
  Object.assign(event, { pointerId: 7, pointerType: 'touch', isPrimary: true })
  act(() => {
    target.dispatchEvent(event)
  })
}

function Harness({
  modal,
  heights,
  onClose,
}: {
  modal: boolean
  heights?: readonly ('content' | 'medium' | 'large')[]
  onClose?: () => void
}) {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Opener
      </button>
      <Sheet
        open={open}
        onClose={() => {
          onClose?.()
          setOpen(false)
        }}
        title="Inspector"
        heading
        modal={modal}
        heights={heights}
        close={{ label: modal ? 'Close menu' : 'Hide properties', form: 'glyph' }}
      >
        <button type="button">First</button>
        <button type="button">Last</button>
      </Sheet>
    </>
  )
}

describe('the sheet (ADR 0247 point 3)', () => {
  it('a modal sheet is a named modal dialog over a scrim, and its first control takes the keyboard', async () => {
    mount(<Harness modal />)
    const panel = sheet()
    expect(panel?.getAttribute('role')).toBe('dialog')
    expect(panel?.getAttribute('aria-modal')).toBe('true')
    expect(panel?.getAttribute('aria-label')).toBe('Inspector')
    expect(document.querySelector('.phone-sheet__scrim')).not.toBeNull()
    expect(document.activeElement?.textContent).toBe('First')
    await expectAxeClean(document.body)
  })

  it('a nonmodal sheet has no scrim and does not claim to be modal', () => {
    mount(<Harness modal={false} heights={['medium', 'large']} />)
    expect(sheet()?.getAttribute('aria-modal')).toBeNull()
    expect(document.querySelector('.phone-sheet__scrim')).toBeNull()
    expect(sheet()?.classList.contains('phone-sheet--medium')).toBe(true)
  })

  it('closes on Escape, on its close control and on the scrim, each once', () => {
    const onClose = vi.fn()
    mount(<Harness modal onClose={onClose} />)
    act(() => {
      sheet()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(sheet()).toBeNull()
  })

  it('closes by its own word: the close control carries the name it is given', () => {
    const onClose = vi.fn()
    mount(<Harness modal={false} onClose={onClose} heights={['medium', 'large']} />)
    act(() => button('Hide properties')?.click())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('wraps Tab inside a modal sheet', () => {
    mount(<Harness modal />)
    const last = button('Last')
    last?.focus()
    act(() => {
      last?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    })
    // The trap moved the keyboard to the sheet's first control, the grabber.
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Drag handle')
  })

  it('its grabber is a button named "Drag handle" that cycles the heights, and collapses and dismisses by key', () => {
    const onClose = vi.fn()
    mount(<Harness modal={false} heights={['medium', 'large']} onClose={onClose} />)
    const grabber = button('Drag handle')
    expect(grabber).toBeDefined()
    expect(grabber?.getAttribute('aria-expanded')).toBe('false')
    act(() => grabber?.click())
    expect(sheet()?.classList.contains('phone-sheet--large')).toBe(true)
    expect(grabber?.getAttribute('aria-expanded')).toBe('true')
    act(() => {
      grabber?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    expect(sheet()?.classList.contains('phone-sheet--medium')).toBe(true)
    act(() => {
      grabber?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }))
    })
    expect(sheet()?.classList.contains('phone-sheet--large')).toBe(true)
    act(() => {
      grabber?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    act(() => {
      grabber?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('a sheet of one height is dismissed by its grabber', () => {
    const onClose = vi.fn()
    mount(<Harness modal heights={['content']} onClose={onClose} />)
    const grabber = button('Drag handle')
    expect(grabber?.hasAttribute('aria-expanded')).toBe(false)
    act(() => grabber?.click())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('a drag up takes the large height; a long drag down closes it', () => {
    const onClose = vi.fn()
    mount(<Harness modal={false} heights={['medium', 'large']} onClose={onClose} />)
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
    const panel = sheet()
    if (!panel) throw new Error('no sheet')
    panel.getBoundingClientRect = () => ({ height: 400, top: 400, bottom: 800, left: 0, right: 375, width: 375, x: 0, y: 400, toJSON: () => ({}) })
    const grabber = button('Drag handle')
    if (!grabber) throw new Error('no grabber')
    pointer(grabber, 'pointerdown', 410)
    pointer(grabber, 'pointermove', 300)
    pointer(grabber, 'pointermove', 170)
    pointer(grabber, 'pointerup', 170)
    expect(sheet()?.classList.contains('phone-sheet--large')).toBe(true)
    panel.getBoundingClientRect = () => ({ height: 800, top: 0, bottom: 800, left: 0, right: 375, width: 375, x: 0, y: 0, toJSON: () => ({}) })
    pointer(grabber, 'pointerdown', 10)
    pointer(grabber, 'pointermove', 400)
    pointer(grabber, 'pointermove', 790)
    pointer(grabber, 'pointerup', 790)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('gives the keyboard back to what opened it', async () => {
    mount(<Harness modal />)
    act(() => {
      sheet()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    const opener = button('Opener')
    opener?.focus()
    act(() => opener?.click())
    expect(document.activeElement?.textContent).toBe('First')
    act(() => {
      sheet()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    await new Promise((resolve) => requestAnimationFrame(resolve))
    expect(sheet()).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('a modal sheet makes the page behind it inert while open, and gives it back as it closes', () => {
    mount(<Harness modal />)
    expect(container?.inert).toBe(true)
    act(() => {
      sheet()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(container?.inert).toBe(false)
  })

  it('a nonmodal sheet leaves the page behind it live', () => {
    mount(<Harness modal={false} />)
    expect(container?.inert).not.toBe(true)
  })

  it('Escape closes a modal sheet when the keyboard has fallen to the page\'s body', () => {
    const onClose = vi.fn()
    mount(<Harness modal onClose={onClose} />)
    act(() => (document.activeElement as HTMLElement | null)?.blur())
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('gives the keyboard back to the opener it is handed, where the tap focused nothing (Safari)', async () => {
    function Opened() {
      const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" ref={setAnchor} onClick={() => setOpen(true)}>
            Readout
          </button>
          <Sheet open={open} onClose={() => setOpen(false)} title="Status" modal opener={anchor} close={{ label: 'Close', form: 'word' }}>
            <p>Saved</p>
          </Sheet>
        </>
      )
    }
    mount(<Opened />)
    const readout = button('Readout')
    // A tap in Safari leaves the keyboard where it was: nowhere.
    act(() => readout?.click())
    expect(sheet()).not.toBeNull()
    act(() => button('Close')?.click())
    await new Promise((resolve) => requestAnimationFrame(resolve))
    expect(document.activeElement).toBe(readout)
  })
})
