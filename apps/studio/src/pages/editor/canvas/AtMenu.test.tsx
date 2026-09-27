/**
 * The "@" menu's SURFACE (ADR 0145) — the filter, the keyboard, the greyed rows, and the
 * combobox ARIA that rides on the manuscript while the menu is open.
 *
 * `atTrigger.test.ts` beside this covers the document arithmetic (when a menu opens, what
 * closes it, what the two endings do to the text). This file covers what the writer sees
 * and drives: it never touches ProseMirror at all, because the surface takes its rows as
 * data and answers keys through the same small box the plugin reads.
 *
 * jsdom has no layout, so the placement is `visibility: hidden` here and stays that way —
 * the geometry claim belongs to the real-browser suite (HANDOFF constraint 7), not here.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type MenuBarAction, type MenuBarItem } from '../MenuBar'
import { AtMenu, filterAtMenuRows, type AtMenuForm } from './AtMenu'
import { type AtMenuBox } from './atTrigger'
import { type AtMenuOpen } from './useProseCanvas'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

const CARET: AtMenuOpen['caret'] = { left: 120, top: 200, bottom: 218 }

function action(id: string, label: string, extra: Partial<MenuBarAction> = {}): MenuBarAction {
  return { kind: 'action', id, label, run: () => {}, ...extra }
}

const ROWS: MenuBarItem[] = [
  action('edit.link.m1', 'INSAG-7 report'),
  action('edit.link.m2', 'Interview transcript'),
  { kind: 'separator', id: 'sep-1' },
  action('edit.addOnScreenText', 'Add on-screen text', {
    disabled: true,
    disabledReason: 'Select the line of script this belongs to first.',
  }),
  action('edit.addBreathMark', 'Add breath mark', { shortcut: '⌥⌘R' }),
]

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

interface Mounted {
  box: AtMenuBox
  editorEl: HTMLElement
  chosen: MenuBarAction[]
  entered: MenuBarAction[]
  dismissed: () => number
}

function mount(
  query: string,
  rows: MenuBarItem[] = ROWS,
  held = false,
  entryIds?: ReadonlySet<string>,
  form?: AtMenuForm,
): Mounted {
  host = document.createElement('div')
  document.body.append(host)
  const editorEl = document.createElement('div')
  editorEl.contentEditable = 'true'
  document.body.append(editorEl)

  const box: AtMenuBox = { onKey: null }
  const chosen: MenuBarAction[] = []
  const entered: MenuBarAction[] = []
  let dismissCount = 0

  root = createRoot(host)
  act(() => {
    root!.render(
      <AtMenu
        open={{ char: '@', query, held, caret: CARET }}
        build={() => ({ label: 'Sources and actions', items: rows })}
        box={box}
        editorEl={editorEl}
        onChoose={(item) => chosen.push(item)}
        entryIds={entryIds}
        onEntry={(item) => entered.push(item)}
        onDismiss={() => {
          dismissCount += 1
        }}
        form={form}
      />,
    )
  })
  return { box, editorEl, chosen, entered, dismissed: () => dismissCount }
}

const listbox = () => document.querySelector('[role="listbox"]')
const options = () => [...document.querySelectorAll('[role="option"]')]
const press = (box: AtMenuBox, key: string): boolean => {
  let used = false
  act(() => {
    used = box.onKey?.(key) ?? false
  })
  return used
}

describe('the filter', () => {
  it('shows every row, separators included, before anything is typed', () => {
    const kinds = filterAtMenuRows(ROWS, '').map((row) => row.kind)
    expect(kinds).toEqual(['action', 'action', 'separator', 'action', 'action'])
  })

  it('narrows to the rows whose own label matches, and drops the rules between groups', () => {
    const rows = filterAtMenuRows(ROWS, 'insag')
    expect(rows.map((row) => row.kind === 'action' && row.id)).toEqual(['edit.link.m1'])
  })

  it('finds a source by part of its name, which is the whole point of typing after "@"', () => {
    const rows = filterAtMenuRows(ROWS, 'transcript')
    expect(rows.map((row) => row.kind === 'action' && row.id)).toEqual(['edit.link.m2'])
  })

  it('keeps a greyed row in the results — it is the answer, not noise', () => {
    const rows = filterAtMenuRows(ROWS, 'on-screen')
    expect(rows.map((row) => row.kind === 'action' && row.id)).toEqual(['edit.addOnScreenText'])
  })

  it('returns nothing when nothing matches, so the menu can say so', () => {
    expect(filterAtMenuRows(ROWS, 'zzzzz')).toEqual([])
  })
})

describe('the surface', () => {
  it('is a listbox with the menu\'s own name, drawn beside the caret', () => {
    mount('')
    expect(listbox()?.getAttribute('aria-label')).toBe('Sources and actions')
    expect(options()).toHaveLength(4)
  })

  it('takes a phone\'s form: as wide as the field, each option drawn by the caller, the same keys', () => {
    const PEOPLE: MenuBarItem[] = [action('person:1', 'Maya'), action('person:2', 'Omar')]
    const form: AtMenuForm = {
      width: 343,
      option: (row, active) => ({ className: active ? 'phone-item is-current' : 'phone-item', content: <span>{row.label}</span> }),
    }
    const { box, chosen } = mount('', PEOPLE, false, undefined, form)
    const drop = document.querySelector<HTMLElement>('.at-menu')
    expect(drop?.classList.contains('at-menu--phone')).toBe(true)
    expect(drop?.style.inlineSize).toBe('343px')
    expect(options().map((el) => el.className)).toEqual(['phone-item is-current', 'phone-item'])
    expect(options()[0]?.getAttribute('aria-selected')).toBe('true')
    press(box, 'ArrowDown')
    expect(options().map((el) => el.className)).toEqual(['phone-item', 'phone-item is-current'])
    act(() => (options()[0] as HTMLElement).click())
    expect(chosen.map((row) => row.id)).toEqual(['person:1'])
  })

  it('greys a row with aria-disabled and shows the registry\'s own reason', () => {
    mount('')
    const greyed = options().find((el) => el.id.includes('addOnScreenText'))
    expect(greyed?.getAttribute('aria-disabled')).toBe('true')
    expect(greyed?.textContent).toContain('Select the line of script this belongs to first.')
  })

  it('says what to do when nothing matches, rather than showing an empty box', () => {
    mount('zzzzz')
    expect(options()).toHaveLength(0)
    expect(listbox()?.textContent).toContain('Escape to keep the “@”')
  })

  it('promises the right thing over HELD words — there is no typed character to keep', () => {
    mount('zzzzz', ROWS, true)
    expect(listbox()?.textContent).toContain('Escape to keep your words')
    expect(listbox()?.textContent).not.toContain('“@”')
  })
})

describe('the keyboard, answered while the caret stays in the writing', () => {
  it('moves the highlight down and up, and names it on the manuscript', () => {
    const { box, editorEl } = mount('')
    expect(editorEl.getAttribute('role')).toBe('combobox')
    expect(editorEl.getAttribute('aria-expanded')).toBe('true')
    expect(editorEl.getAttribute('aria-activedescendant')).toBe('at-menu-option-edit.link.m1')

    expect(press(box, 'ArrowDown')).toBe(true)
    expect(editorEl.getAttribute('aria-activedescendant')).toBe('at-menu-option-edit.link.m2')
    expect(press(box, 'ArrowUp')).toBe(true)
    expect(editorEl.getAttribute('aria-activedescendant')).toBe('at-menu-option-edit.link.m1')
  })

  it('stops at the ends rather than wrapping — Home and End reach them directly', () => {
    const { box, editorEl } = mount('')
    press(box, 'ArrowUp')
    expect(editorEl.getAttribute('aria-activedescendant')).toBe('at-menu-option-edit.link.m1')
    press(box, 'End')
    expect(editorEl.getAttribute('aria-activedescendant')).toBe('at-menu-option-edit.addBreathMark')
    press(box, 'ArrowDown')
    expect(editorEl.getAttribute('aria-activedescendant')).toBe('at-menu-option-edit.addBreathMark')
    press(box, 'Home')
    expect(editorEl.getAttribute('aria-activedescendant')).toBe('at-menu-option-edit.link.m1')
  })

  it('Enter chooses the highlighted row', () => {
    const mounted = mount('')
    press(mounted.box, 'ArrowDown')
    expect(press(mounted.box, 'Enter')).toBe(true)
    expect(mounted.chosen.map((item) => item.id)).toEqual(['edit.link.m2'])
  })

  it('Enter on a GREYED row does nothing — and is still claimed, so it never splits a paragraph', () => {
    const mounted = mount('on-screen')
    expect(press(mounted.box, 'Enter')).toBe(true)
    expect(mounted.chosen).toEqual([])
  })

  it('Escape dismisses, which is the route to a literal "@"', () => {
    const mounted = mount('')
    expect(press(mounted.box, 'Escape')).toBe(true)
    expect(mounted.dismissed()).toBe(1)
    expect(mounted.chosen).toEqual([])
  })

  /**
   * ── TAB NEVER LEAVES AN OPEN LIST (owner catch, 2026-08-29; ADR 0145 addendum 4) ──
   *
   * The first shipped rule claimed Tab only when an entry started, and let it keep
   * "the way OUT of the manuscript" everywhere else — so pressing Tab on an ordinary
   * row threw focus out of the editor mid-flow, which is exactly what the owner hit
   * ("tab always changes focus"). Real completion lists do the opposite: VS Code's
   * completion ACCEPTS on Tab, and its snippet convention opens the entry when the
   * act carries text of its own. Escape remains the way out, and after the list
   * closes Tab's standing meaning returns — no key is trapped (WCAG 2.1.2 needs a
   * keyboard EXIT, which Escape is; it does not need Tab specifically).
   */
  const ENTRY = new Set(['edit.addBreathMark'])

  it('Tab on an entry-capable row starts the entry, claimed', () => {
    const mounted = mount('breath', ROWS, false, ENTRY)
    expect(press(mounted.box, 'Tab')).toBe(true)
    expect(mounted.entered.map((item) => item.id)).toEqual(['edit.addBreathMark'])
    expect(mounted.chosen).toEqual([])
  })

  it('Tab on a row with no text of its own ACCEPTS it, like Enter — never a focus escape', () => {
    const mounted = mount('insag', ROWS, false, ENTRY)
    expect(press(mounted.box, 'Tab')).toBe(true)
    expect(mounted.chosen.map((item) => item.id)).toEqual(['edit.link.m1'])
    expect(mounted.entered).toEqual([])
  })

  it('Tab with an empty list is still claimed — a no-op, never a focus escape', () => {
    const empty = mount('zzz-no-match')
    expect(press(empty.box, 'Tab')).toBe(true)
    expect(empty.chosen).toEqual([])
  })

  it('Tab with only a greyed match is still claimed — a no-op, never a focus escape', () => {
    const greyed = mount('on-screen')
    expect(press(greyed.box, 'Tab')).toBe(true)
    expect(greyed.chosen).toEqual([])
  })

  it('Tab on a GREYED entry-capable row is claimed and starts nothing — focus stays put', () => {
    const mounted = mount('on-screen', ROWS, false, new Set(['edit.addOnScreenText']))
    expect(press(mounted.box, 'Tab')).toBe(true)
    expect(mounted.entered).toEqual([])
    expect(mounted.chosen).toEqual([])
  })

  it('leaves an ordinary character alone, so typing keeps filtering', () => {
    const { box } = mount('')
    expect(press(box, 'a')).toBe(false)
  })
})

describe('what happens on the way out', () => {
  it('takes the combobox ARIA back off the manuscript when the menu closes', () => {
    host = document.createElement('div')
    document.body.append(host)
    const editorEl = document.createElement('div')
    document.body.append(editorEl)
    const box: AtMenuBox = { onKey: null }
    const props = {
      build: () => ({ label: 'Sources and actions', items: ROWS }),
      box,
      editorEl,
      onChoose: vi.fn(),
      onDismiss: vi.fn(),
    }
    root = createRoot(host)
    act(() => {
      root!.render(<AtMenu open={{ char: '@', query: '', held: false, caret: CARET }} {...props} />)
    })
    expect(editorEl.getAttribute('role')).toBe('combobox')

    act(() => {
      root!.render(<AtMenu open={null} {...props} />)
    })
    expect(editorEl.getAttribute('role')).toBeNull()
    expect(editorEl.getAttribute('aria-activedescendant')).toBeNull()
    expect(listbox()).toBeNull()
    // And the box is handed back, so a stray key can never reach a menu that is gone.
    expect(box.onKey).toBeNull()
  })
})
