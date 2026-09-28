import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StudioWindow } from './StudioWindow'
import { Sheet } from './phone/Sheet'
import { ListGroup, ListRow } from './phone/rows'
import { usePushedPage } from './windowPages'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { lazyViewReady } from '@/testLazyReady'
import { expectAxeClean } from '@/testA11y'

/**
 * THE STUDIO'S WINDOWS ON A PHONE (ADR 0247 point 3; the phone design's §3.2 and Part 8;
 * `reference/patterns/a-window-on-a-phone.md`): under 600px a window is the phone's window
 * sheet, fetched then: one bar, the title and the close glyph, or what the window hands it
 * (Cancel and its act); no grabber. A window with pages pushes a page inside its sheet, with
 * Back to the list. From 600 up, the centred window as before (`StudioWindow.test.tsx`, which
 * runs with no `matchMedia`).
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

function stubWidth(compact: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: compact && query === COMPACT_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(node: React.ReactNode) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(node))
}

function click(element: Element | null | undefined) {
  if (!(element instanceof HTMLElement)) throw new Error('nothing to press')
  act(() => element.click())
}

const sheetReady = () => lazyViewReady(() => document.body, '.phone-sheet')
const barButtons = () =>
  [...document.querySelectorAll('.phone-sheet__head button')].map((button) => button.getAttribute('aria-label') ?? button.textContent)

/** A window with two pages, the shape Preferences, Help and the account take. */
function TwoPages() {
  const { page, push, pop } = usePushedPage<'One' | 'Two'>()
  return (
    <Sheet
      open
      kind="window"
      title={page ?? 'Things'}
      onClose={() => {}}
      back={page ? { accessibleName: 'Back to Things', onBack: pop } : undefined}
      className="phone-window"
    >
      {page ? <p>{page}’s page</p> : null}
      <div className="phone-window__list" hidden={page !== null}>
        <ListGroup>
          {(['One', 'Two'] as const).map((name) => (
            <ListRow
              key={name}
              title={name}
              chevron
              rowRef={(row) => row?.querySelector('button')?.setAttribute('id', `row-${name}`)}
              onPress={() => push(name, document.getElementById(`row-${name}`))}
            />
          ))}
        </ListGroup>
      </div>
    </Sheet>
  )
}

describe('a window on a phone (ADR 0247 point 3)', () => {
  it('takes a history entry of its own while open, so the browser’s Back can close it', async () => {
    stubWidth(true)
    const depth = () => (window.history.state as { katibStack?: number } | null)?.katibStack ?? 0
    const before = depth()
    mount(
      <StudioWindow open title="Studio help" onClose={() => {}} variant="help">
        <p>Body</p>
      </StudioWindow>,
    )
    await sheetReady()
    // The stack writes its entry a microtask later (`historyStack.ts`).
    await act(async () => {
      await Promise.resolve()
    })
    expect(depth()).toBe(before + 1)
  })

  it('is the window sheet: one bar with its title and the close glyph, no grabber', async () => {
    stubWidth(true)
    const onClose = vi.fn()
    mount(
      <StudioWindow open title="Move to trash" onClose={onClose} variant="move-to-trash">
        <p>Body</p>
      </StudioWindow>,
    )
    await sheetReady()
    const sheet = document.querySelector('.phone-sheet')
    expect(sheet?.classList.contains('phone-sheet--window')).toBe(true)
    expect(sheet?.classList.contains('phone-window--move-to-trash')).toBe(true)
    expect(sheet?.getAttribute('role')).toBe('dialog')
    expect(sheet?.getAttribute('aria-label') ?? document.getElementById(sheet?.getAttribute('aria-labelledby') ?? '')?.textContent).toBe(
      'Move to trash',
    )
    expect(sheet?.querySelector('.phone-sheet__title')?.textContent).toBe('Move to trash')
    expect(document.querySelector('.phone-sheet__grabber')).toBeNull()
    expect(document.querySelector('.sw-panel')).toBeNull()
    expect(barButtons()).toEqual(['Close'])
    await expectAxeClean(document.querySelector<HTMLElement>('.phone-sheet-layer')!)
    click(document.querySelector('.phone-sheet__close'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('holds what the window hands its bar: Cancel first, its act last, dimmed until it can run', async () => {
    stubWidth(true)
    const onClose = vi.fn()
    const onAct = vi.fn()
    mount(
      <StudioWindow open title="Share" onClose={onClose} variant="share" phone={{ cancel: onClose, act: { label: 'Send', onAct, disabled: true }, close: null }}>
        <p>Body</p>
      </StudioWindow>,
    )
    await sheetReady()
    expect(barButtons()).toEqual(['Cancel', 'Send'])
    const send = [...document.querySelectorAll('.phone-sheet__head button')].find((button) => button.textContent === 'Send')
    expect(send?.getAttribute('aria-disabled')).toBe('true')
    click(send)
    expect(onAct).not.toHaveBeenCalled()
    click([...document.querySelectorAll('.phone-sheet__head button')].find((button) => button.textContent === 'Cancel'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('stays the centred window from 600 up: no sheet', () => {
    stubWidth(false)
    mount(
      <StudioWindow open title="Preferences" onClose={() => {}} variant="preferences">
        <p>Body</p>
      </StudioWindow>,
    )
    expect(document.querySelector('.phone-sheet')).toBeNull()
    expect(document.querySelector('.sw-panel')).not.toBeNull()
  })

  it('pushes a page inside the sheet with Back to its list; Back gives the keyboard to the row again', async () => {
    stubWidth(true)
    mount(<TwoPages />)
    const rows = () => [...document.querySelectorAll<HTMLButtonElement>('.phone-window__list:not([hidden]) .phone-item__main')]
    expect(rows().map((row) => row.textContent)).toEqual(['One', 'Two'])
    click(rows()[1])
    const back = document.querySelector<HTMLButtonElement>('.phone-sheet__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to Things')
    expect(document.activeElement).toBe(back)
    expect(document.querySelector('.phone-sheet__title')?.textContent).toBe('Two')
    expect(rows()).toHaveLength(0)
    await expectAxeClean(document.querySelector<HTMLElement>('.phone-sheet-layer')!)
    click(back)
    expect(rows()).toHaveLength(2)
    expect(document.activeElement?.id).toBe('row-Two')
  })
})
