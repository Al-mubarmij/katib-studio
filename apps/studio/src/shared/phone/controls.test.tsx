import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { ChoiceRow, FactRow, OptionList, PhoneField, Stepper, SwitchRow } from './controls'

/**
 * The controls on a phone (the phone design's Part 0 and §3.5): a field with its label above
 * and its help only while focused; a switch named by its row; a stepper's two named halves; a
 * choice row that pushes an option list of the browser's own radios, the chosen one ticked.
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
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(node: Parameters<Root['render']>[0]) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
  return container
}

function Field() {
  const [value, setValue] = useState('')
  return <PhoneField label="Title" value={value} onChange={setValue} help="Up to 100 characters." enterKeyHint="next" />
}

describe('the controls (§3.5)', () => {
  it('a field: its label above, its own direction, its help only while it has focus', async () => {
    const el = mount(<Field />)
    const input = el.querySelector<HTMLInputElement>('.phone-field__input')!
    expect(el.querySelector('label')?.getAttribute('for')).toBe(input.id)
    expect(input.getAttribute('dir')).toBe('auto')
    expect(input.getAttribute('enterkeyhint')).toBe('next')
    expect(el.querySelector('.phone-field__help')).toBeNull()
    act(() => input.focus())
    const help = el.querySelector('.phone-field__help')
    expect(help?.textContent).toBe('Up to 100 characters.')
    expect(input.getAttribute('aria-describedby')).toBe(help?.id)
    await expectAxeClean(el)
  })

  it('a switch is a checkbox the platform reads as a switch, named by its row', async () => {
    const change = vi.fn()
    const el = mount(
      <ul className="phone-items">
        <SwitchRow label="Only show named versions" checked={false} onChange={change} />
      </ul>,
    )
    const input = el.querySelector<HTMLInputElement>('input[role="switch"]')!
    expect(input.labels?.[0]?.textContent).toBe('Only show named versions')
    act(() => input.click())
    expect(change).toHaveBeenCalledWith(true)
    await expectAxeClean(el)
  })

  it('a stepper: two halves named in the caller\'s words, a half that cannot move dimmed', async () => {
    const down = vi.fn()
    const up = vi.fn()
    const el = mount(
      <Stepper value="24 pt" onDecrement={down} onIncrement={up} decrementLabel="Smaller text" incrementLabel="Larger text" canDecrement={false} />,
    )
    const [minus, plus] = [...el.querySelectorAll<HTMLButtonElement>('.phone-stepper__half')]
    expect(minus?.getAttribute('aria-label')).toBe('Smaller text')
    expect(minus?.getAttribute('aria-disabled')).toBe('true')
    act(() => minus?.click())
    act(() => plus?.click())
    expect(down).not.toHaveBeenCalled()
    expect(up).toHaveBeenCalledOnce()
    await expectAxeClean(el)
  })

  it('a choice row shows its answer and pushes its list; the list is one radio group, the chosen one ticked', async () => {
    const push = vi.fn()
    const choose = vi.fn()
    const el = mount(
      <>
        <ul className="phone-items">
          <ChoiceRow label="Language" answer="Automatic" onPress={push} />
        </ul>
        <OptionList
          legend="Language"
          options={[
            { id: 'automatic', label: 'Automatic' },
            { id: 'ar', label: 'Arabic' },
          ]}
          value="automatic"
          onChoose={choose}
        />
      </>,
    )
    expect(el.querySelector('.phone-choice__answer')?.textContent).toBe('Automatic')
    act(() => el.querySelector<HTMLButtonElement>('.phone-choice')?.click())
    expect(push).toHaveBeenCalledOnce()
    const radios = [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
    expect(radios.map((radio) => radio.checked)).toEqual([true, false])
    expect(el.querySelectorAll('.phone-item__check:not(.is-off)')).toHaveLength(1)
    act(() => radios[1]?.click())
    expect(choose).toHaveBeenCalledWith('ar', 'tap')
    await expectAxeClean(el)
  })

  it('a fact is a row read and not changed: its label and value, no control', async () => {
    const el = mount(
      <ul className="phone-items">
        <FactRow label="Words" value="140" />
      </ul>,
    )
    expect(el.querySelector('.phone-choice__label')?.textContent).toBe('Words')
    expect(el.querySelector('.phone-choice__answer')?.textContent).toBe('140')
    expect(el.querySelectorAll('button, input, [tabindex]')).toHaveLength(0)
    await expectAxeClean(el)
  })

  it('a label in Arabic runs its own way in its own box, and is cut at its own end', () => {
    const el = mount(
      <ul className="phone-items">
        <ChoiceRow label="المتحدث" answer="Mona" onPress={vi.fn()} />
        <FactRow label="البداية (تقدير)" value="~00:01" />
      </ul>,
    )
    expect([...el.querySelectorAll('.phone-choice__label')].map((label) => [label.textContent, label.getAttribute('lang'), label.getAttribute('dir')])).toEqual([
      ['المتحدث', 'ar', 'rtl'],
      ['البداية (تقدير)', 'ar', 'rtl'],
    ])
  })
})
