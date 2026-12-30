import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { NumberField, figures, type NumberFieldProps } from './NumberField'

let host: HTMLDivElement
let root: Root
beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

function Held(props: Omit<Partial<NumberFieldProps>, 'value' | 'onChange'> & { from?: number; kept: (number | null)[] }) {
  const { from, kept, ...rest } = props
  const [value, setValue] = useState<number | null>(from ?? null)
  return (
    <NumberField
      aria-label="Minutes"
      {...rest}
      value={value}
      onChange={(next) => {
        kept.push(next)
        setValue(next)
      }}
    />
  )
}
const field = () => host.querySelector('input')!
const type = (text: string) =>
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field(), text)
    field().dispatchEvent(new InputEvent('input', { bubbles: true }))
  })
const press = (key: string) => act(() => void field().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })))

describe('a box for a number (ADR 0243 point 10)', () => {
  it('takes both kinds of Arabic figures as 0-9', () => {
    const kept: (number | null)[] = []
    act(() => root.render(<Held kept={kept} />))
    type('٢٥')
    expect(field().value).toBe('25')
    type('۲۵')
    expect(kept.at(-1)).toBe(25)
    type('')
    expect(kept.at(-1)).toBeNull()
  })

  it('takes nothing that is not a number, and a point only where it goes by less than one', () => {
    expect(figures('12 دقيقة')).toBe('12')
    expect(figures('1,000')).toBe('1000')
    expect(figures('٢٫٥', true)).toBe('2.5')
    expect(figures('1.2.3', true)).toBe('1.23')
  })

  it('goes by its step within its limits, by the keys', () => {
    const kept: (number | null)[] = []
    act(() => root.render(<Held kept={kept} from={2} min={1} max={3} />))
    press('ArrowUp')
    press('ArrowUp')
    expect(kept.at(-1)).toBe(3)
    press('ArrowDown')
    press('ArrowDown')
    press('ArrowDown')
    expect(kept.at(-1)).toBe(1)
    expect(field().getAttribute('role')).toBe('spinbutton')
    expect(['aria-valuemin', 'aria-valuemax', 'aria-valuenow'].map((name) => field().getAttribute(name))).toEqual(['1', '3', '1'])
  })

  it('goes on to the next step from between two, and holds "1." while 1.5 is typed', () => {
    const kept: (number | null)[] = []
    act(() => root.render(<Held kept={kept} from={1.7} min={0.5} step={0.5} />))
    press('ArrowUp')
    expect(kept.at(-1)).toBe(2)
    press('ArrowDown')
    expect(kept.at(-1)).toBe(1.5)
    type('1.')
    expect(field().value).toBe('1.')
  })
})
