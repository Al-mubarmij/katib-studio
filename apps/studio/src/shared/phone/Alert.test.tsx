import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { Alert, type AlertButton } from './Alert'

/**
 * The alert (the phone design's §3.11; HIG Alerts): centred over the dimmed screen, its title
 * and message, and its buttons side by side when two fit, stacked otherwise; the destructive one
 * in red; the keyboard on the way out that loses nothing, which Escape and Back also take.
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

function mount(buttons: readonly AlertButton[], message?: string) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  container.innerHTML = '<button type="button" id="behind">Behind</button>'
  document.body.append(container)
  root = createRoot(container.appendChild(document.createElement('div')))
  act(() => root?.render(<Alert open title="Permanently delete project" message={message} buttons={buttons} />))
}

const alert = () => document.querySelector<HTMLElement>('[role="alertdialog"]')
const buttonNamed = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('.phone-alert__button')].find((b) => b.textContent === name)

describe('the alert (§3.11)', () => {
  it('names itself by its title, describes itself by its message, and makes the page behind inert', async () => {
    const cancel = vi.fn()
    mount(
      [
        { label: 'Cancel', onPress: cancel, cancel: true },
        { label: 'Permanently delete', onPress: vi.fn(), destructive: true },
      ],
      'You won\'t be able to restore it.',
    )
    const dialog = alert()
    expect(dialog?.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(dialog!.getAttribute('aria-labelledby')!)?.textContent).toBe('Permanently delete project')
    expect(document.getElementById(dialog!.getAttribute('aria-describedby')!)?.textContent).toBe('You won\'t be able to restore it.')
    expect(container?.inert).toBe(true)
    await expectAxeClean(document.body)
  })

  it('puts the keyboard on Cancel, draws the destructive button in red, and answers Escape with Cancel', () => {
    const cancel = vi.fn()
    const remove = vi.fn()
    mount([
      { label: 'Cancel', onPress: cancel, cancel: true },
      { label: 'Permanently delete', onPress: remove, destructive: true },
    ])
    expect(document.activeElement).toBe(buttonNamed('Cancel'))
    expect(buttonNamed('Permanently delete')?.classList.contains('phone-alert__button--destructive')).toBe(true)
    act(() => {
      alert()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(cancel).toHaveBeenCalledOnce()
    expect(remove).not.toHaveBeenCalled()
  })

  it('stands two buttons side by side and three or more in a stack', () => {
    mount([
      { label: 'Cancel', onPress: vi.fn(), cancel: true },
      { label: 'Delete forever', onPress: vi.fn(), destructive: true },
    ])
    expect(document.querySelector('.phone-alert__buttons--stacked')).toBeNull()
    act(() => root?.unmount())
    root = null
    document.body.innerHTML = ''
    mount([
      { label: 'Discard & Sign out', onPress: vi.fn(), destructive: true },
      { label: 'Show changes', onPress: vi.fn() },
      { label: 'Cancel', onPress: vi.fn(), cancel: true },
    ])
    expect(document.querySelector('.phone-alert__buttons--stacked')).not.toBeNull()
  })
})
