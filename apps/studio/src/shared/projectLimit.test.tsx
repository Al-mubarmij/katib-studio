import { act, useState, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hearDimmedReasons } from './dimmedReason'
import LimitReasons from './limitReasons'
import { LIMIT_REASON_ID, OpenToAll, ProjectLimit, useWrites, writesUnder } from './projectLimit'
import { Tooltip, resetTooltipWarmth } from './Tooltip'

/** What a role keeps a person from, on a control and on the page (ADR 0236 §1.8). */

const WHY = 'You can view this project but not change it.'
let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  resetTooltipWarmth()
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const show = (limit: string | null, element: ReactElement) =>
  act(() =>
    root.render(
      <ProjectLimit.Provider value={limit}>
        {element}
        {limit === null ? null : <LimitReasons reason={limit} />}
      </ProjectLimit.Provider>,
    ),
  )

function Form({ ran }: { ran: (what: string) => void }) {
  const edits = useWrites()
  const [text, setText] = useState('kept')
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the row round a control, whose own press the control's must not reach
    <div onClick={() => ran('row')}>
      <button type="button" {...edits.press(() => ran('press'))}>
        Remove
      </button>
      <input
        aria-label="Name"
        value={text}
        {...edits.type((event) => {
          ran('type')
          setText(event.target.value)
        })}
      />
      <input type="checkbox" aria-label="Kept" checked={false} {...edits.tick(() => ran('tick'))} />
      <select aria-label="Role" value="a" {...edits.choose(() => ran('choose'))}>
        <option value="a">a</option>
        <option value="b">b</option>
      </select>
    </div>
  )
}

const at = <E extends HTMLElement>(selector: string) => host.querySelector<E>(selector)!
const pressMouse = (element: Element) => {
  const down = new MouseEvent('pointerdown', { bubbles: true })
  Object.defineProperty(down, 'pointerType', { value: 'mouse' })
  act(() => {
    element.dispatchEvent(down)
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  })
}
const pressTouch = (element: Element) => {
  const down = new MouseEvent('pointerdown', { bubbles: true })
  Object.defineProperty(down, 'pointerType', { value: 'touch' })
  act(() => {
    element.dispatchEvent(down)
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  })
}

describe('a control under a limit', () => {
  it('stays, greyed, and is described by the one sentence on the page', () => {
    show(WHY, <Form ran={() => undefined} />)
    expect(at(`#${LIMIT_REASON_ID}`).textContent).toBe(WHY)
    for (const element of host.querySelectorAll('button, input, select')) {
      expect(element.getAttribute('aria-disabled')).toBe('true')
      expect(element.getAttribute('aria-describedby')).toBe(LIMIT_REASON_ID)
      expect(element.hasAttribute('data-limited')).toBe(true)
      // The keyboard still reaches it, or its reason could not be read.
      expect((element as HTMLButtonElement).disabled).toBe(false)
    }
    expect(at<HTMLInputElement>('input[aria-label="Name"]').readOnly).toBe(true)
  })

  it('does nothing, nor does the row it stands in, and says why', () => {
    const ran = vi.fn()
    show(WHY, <Form ran={ran} />)
    pressMouse(at('button'))
    act(() => at('input[type="checkbox"]').click())
    expect(ran.mock.calls.filter(([what]) => what !== 'row')).toEqual([])
    expect(ran).not.toHaveBeenCalledWith('press')
    pressMouse(at('button'))
    expect(host.ownerDocument.querySelector('[role="tooltip"]')?.textContent).toBe(WHY)
  })

  it('says why as a notice when a finger presses it', () => {
    const heard: string[] = []
    const stop = hearDimmedReasons((why) => heard.push(why))
    show(WHY, <Form ran={() => undefined} />)
    pressTouch(at('button'))
    stop()
    expect(heard).toEqual([WHY])
  })

  it('has the reason alone for its tooltip, not its name too', () => {
    const Named = () => (
      <Tooltip label="Remove it">
        <button type="button" aria-label="Remove it" {...useWrites().press(() => undefined)} />
      </Tooltip>
    )
    show(WHY, <Named />)
    act(() => at('button').focus())
    expect([...document.querySelectorAll('[role="tooltip"]')].map((bubble) => bubble.textContent)).toEqual([WHY])
  })

  it('is open again inside what is the reader’s own, and the moment the limit goes', () => {
    const ran = vi.fn()
    show(
      WHY,
      <OpenToAll>
        <Form ran={ran} />
      </OpenToAll>,
    )
    pressMouse(at('button'))
    expect(ran).toHaveBeenCalledWith('press')
    show(WHY, <Form ran={ran} />)
    show(null, <Form ran={ran} />)
    expect(host.querySelector('[data-limited], [aria-disabled], [aria-describedby]')).toBeNull()
  })
})

describe('with no limit', () => {
  it('a control is given its own handler and nothing else', () => {
    const run = () => undefined
    const edits = writesUnder(null)
    expect(edits.press(run)).toEqual({ onClick: run })
    expect(edits.press(run, true)).toEqual({ onClick: run, disabled: true })
    expect(edits.type(run)).toEqual({ onChange: run })
    expect(edits.choose(run)).toEqual({ onChange: run })
    expect(edits.tick(run)).toEqual({ onChange: run })
    expect(edits.twice(run)).toEqual({ onDoubleClick: run })
    expect(edits.marks).toEqual({})
    expect(edits.act(run)).toBe(run)
    const row = { id: 'one', run }
    expect(edits.row(row)).toBe(row)
    expect(edits.described('note')).toBe('note')
    expect(edits.described(undefined)).toBeUndefined()
  })
})

describe('a menu’s row under a limit', () => {
  it('is dimmed with the reason, in place of a reason of its own', () => {
    const run = vi.fn()
    const row = writesUnder(WHY).row({ id: 'one', label: 'Remove', disabled: false, disabledReason: 'Pick one first.', run })
    expect(row).toMatchObject({ id: 'one', label: 'Remove', disabled: true, disabledReason: WHY })
    row.run()
    expect(run).not.toHaveBeenCalled()
  })
})
