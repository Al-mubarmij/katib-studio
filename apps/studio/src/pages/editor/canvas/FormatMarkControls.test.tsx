/**
 * The seven formatting/delivery marks, drawn once (F5; ADR 0035 §7 + addendum; ADR 0091)
 * — the row the persistent toolbar renders (its only mount since the floating selection
 * bar was removed, ADR 0055). This file is the row's own contract, independent of its
 * caller.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  COLOR_SWATCHES,
  DEFAULT_HIGHLIGHT,
  DEFAULT_TEXT_COLOR,
  HIGHLIGHT_SWATCHES,
  TEXT_MARK_KINDS,
  type TextMarkKind,
} from '@katib/core'
import { FormatMarkControls } from './FormatMarkControls'
import { tooltipTextOf } from '@/testTooltip'
import { NO_COLOUR, swatchToApply, type SwatchMemory } from './swatches'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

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

function mount(props: {
  activeMarks?: readonly { kind: TextMarkKind; value?: string }[]
  onToggleMark: (kind: TextMarkKind, value?: string) => void
  availability?: { enabled: boolean; whyDisabled: string }
  selectionToken?: string
  lastSwatch?: SwatchMemory
  onSwatchPicked?: (kind: TextMarkKind, id: string) => void
  emphasisAllowed?: boolean
}) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  render(props)
}

function render(props: {
  activeMarks?: readonly { kind: TextMarkKind; value?: string }[]
  onToggleMark: (kind: TextMarkKind, value?: string) => void
  availability?: { enabled: boolean; whyDisabled: string }
  selectionToken?: string
  lastSwatch?: SwatchMemory
  onSwatchPicked?: (kind: TextMarkKind, id: string) => void
  emphasisAllowed?: boolean
}) {
  act(() =>
    root?.render(
      <FormatMarkControls
        activeMarks={props.activeMarks ?? []}
        onToggleMark={props.onToggleMark}
        availability={props.availability}
        selectionToken={props.selectionToken}
        lastSwatch={props.lastSwatch}
        onSwatchPicked={props.onSwatchPicked}
        emphasisAllowed={props.emphasisAllowed}
      />,
    ),
  )
}

function marksRow(): HTMLElement[] {
  return [...host!.querySelectorAll<HTMLElement>('.pc-format-btn')]
}

function named(name: string): HTMLButtonElement {
  return [...host!.querySelectorAll<HTMLButtonElement>('button')].find(
    (button) => button.getAttribute('aria-label') === name,
  )!
}

describe('the seven formatting/delivery marks, in the research base\'s own order', () => {
  it('renders bold, italic, underline, strikethrough, emphasis, highlight, colour — in that order', () => {
    mount({ onToggleMark: () => undefined })
    expect(TEXT_MARK_KINDS).toEqual([
      'bold',
      'italic',
      'underline',
      'strikethrough',
      'emphasis',
      'highlight',
      'color',
    ])
    const names = marksRow().map((btn) => btn.getAttribute('aria-label'))
    expect(names).toEqual([
      'Bold',
      'Italic',
      'Underline',
      'Strikethrough',
      'Emphasis mark',
      'Highlight',
      'Text colour',
    ])
  })

  it('divides the five plain toggles from the two that carry a swatch', () => {
    mount({ onToggleMark: () => undefined })
    expect(host!.querySelectorAll('.pc-toolbar-sep')).toHaveLength(1)
    const children = [...host!.querySelector('.pc-format-row')!.children]
    const separator = children.findIndex((el) => el.classList.contains('pc-toolbar-sep'))
    // Five slots before it (B I U S E), two after (Highlight, Colour).
    expect(separator).toBe(5)
    expect(children).toHaveLength(8)
  })

  it('the plain toggles fire the mark directly, with no value — strikethrough included', () => {
    const onToggleMark = vi.fn()
    mount({ onToggleMark })
    act(() => named('Bold').click())
    expect(onToggleMark).toHaveBeenCalledWith('bold', undefined)
    act(() => named('Strikethrough').click())
    expect(onToggleMark).toHaveBeenCalledWith('strikethrough', undefined)
  })

  it('strikethrough carries ⌘⇧X — the owner’s chosen chord (A2b; ADR 0062)', () => {
    // ADR 0035 shipped it keyless (no universal chord); the owner chose ⌘⇧X, the most
    // common in the modern web-editor cohort. Its tooltip now names the key, like B/I/U.
    mount({ onToggleMark: () => undefined })
    const strike = named('Strikethrough')
    expect(strike.getAttribute('aria-keyshortcuts')).toBeTruthy()
    expect(tooltipTextOf(strike)?.startsWith('Strikethrough — ')).toBe(true)
    expect(tooltipTextOf(strike)).toContain('X')
  })

  it('carries the name and the key in the tooltip, and the key in aria-keyshortcuts', () => {
    mount({ onToggleMark: () => undefined })
    const bold = named('Bold')
    // The formatter is platform-aware, so assert the shape rather than one platform's glyph.
    expect(tooltipTextOf(bold)?.startsWith('Bold — ')).toBe(true)
    expect(tooltipTextOf(bold)).toContain('B')
    expect(bold.getAttribute('aria-keyshortcuts')).toBeTruthy()
    // Highlight has no key; its tooltip names the swatch it is about to apply instead.
    expect(tooltipTextOf(named('Highlight'))).toBe(
      `Highlight — ${HIGHLIGHT_SWATCHES.find((s) => s.id === DEFAULT_HIGHLIGHT)!.label}`,
    )
  })
})

describe('highlight and colour are SPLIT buttons (Word/Docs)', () => {
  it('gives each of them two named halves, and marks the caret half as opening a menu', () => {
    mount({ onToggleMark: () => undefined })
    const names = [...host!.querySelectorAll<HTMLElement>('button')].map((b) =>
      b.getAttribute('aria-label'),
    )
    expect(names).toEqual([
      'Bold',
      'Italic',
      'Underline',
      'Strikethrough',
      'Emphasis mark',
      'Highlight',
      'Choose a highlight colour',
      'Text colour',
      'Choose a text colour',
    ])
    const caret = named('Choose a highlight colour')
    expect(caret.getAttribute('aria-haspopup')).toBe('menu')
    expect(caret.getAttribute('aria-expanded')).toBe('false')
  })

  it('the wide half applies the pack\'s default swatch without opening anything', () => {
    const onToggleMark = vi.fn()
    mount({ onToggleMark })
    act(() => named('Highlight').click())
    expect(onToggleMark).toHaveBeenCalledWith('highlight', DEFAULT_HIGHLIGHT)
    expect(host!.querySelector('.pc-swatches')).toBeNull()
  })

  /*
   * CHANGED BY F5's swatch fix. "Last used" used to be this component's own state, which
   * meant the persistent toolbar and the floating bar each kept a separate one and the
   * Edit menu had none at all. The memory now lives in `ProseCanvas` and arrives as a
   * prop, so picking a swatch REPORTS the choice instead of storing it. The round trip
   * is asserted here in full — report, then the owner feeding it back — which pins more
   * than the old version did: it proves the wide half really reads the shared memory.
   */
  it('the caret half opens the named list, and picking REPORTS the choice to the owner', () => {
    const onToggleMark = vi.fn()
    const onSwatchPicked = vi.fn()
    mount({ onToggleMark, onSwatchPicked })
    act(() => named('Choose a highlight colour').click())
    expect(named('Choose a highlight colour').getAttribute('aria-expanded')).toBe('true')
    const swatch = [...host!.querySelectorAll<HTMLButtonElement>('.pc-swatch')].find(
      (b) => b.getAttribute('aria-label') === 'Blue',
    )!
    act(() => swatch.click())
    expect(onToggleMark).toHaveBeenLastCalledWith('highlight', 'blue')
    expect(onSwatchPicked).toHaveBeenCalledWith('highlight', 'blue')
    expect(host!.querySelector('.pc-swatches')).toBeNull()

    // The owner stores it and hands it back — now the wide half repeats it.
    render({ onToggleMark, onSwatchPicked, lastSwatch: { highlight: 'blue' } })
    act(() => named('Highlight').click())
    expect(onToggleMark).toHaveBeenLastCalledWith('highlight', 'blue')
    expect(tooltipTextOf(named('Highlight'))).toBe('Highlight — Blue')
  })

  it('reads its swatch from the SHARED rule, so no surface can resolve a different one', () => {
    // The wide half must apply exactly what `swatchToApply` says, because that is the
    // function the Edit menu and the palette resolve through too (`swatches.ts`). If the
    // button ever grew its own copy of the fallback, this would catch it.
    const onToggleMark = vi.fn()
    const lastSwatch = { highlight: 'teal' }
    const activeMarks = [{ kind: 'highlight' as const, value: 'purple' }]

    mount({ onToggleMark, lastSwatch })
    act(() => named('Highlight').click())
    expect(onToggleMark).toHaveBeenLastCalledWith(
      'highlight',
      swatchToApply('highlight', [], lastSwatch),
    )

    // …and with a mark already on the words, the same rule returns THAT one, so the
    // next press takes it off rather than swapping the colour.
    render({ onToggleMark, lastSwatch, activeMarks })
    act(() => named('Highlight').click())
    expect(onToggleMark).toHaveBeenLastCalledWith(
      'highlight',
      swatchToApply('highlight', activeMarks, lastSwatch),
    )
    expect(onToggleMark).toHaveBeenLastCalledWith('highlight', 'purple')
  })

  it('a mark already on the words comes off on the next press of the wide half', () => {
    const onToggleMark = vi.fn()
    mount({ onToggleMark, activeMarks: [{ kind: 'highlight', value: 'purple' }] })
    expect(named('Highlight').getAttribute('aria-pressed')).toBe('true')
    act(() => named('Highlight').click())
    expect(onToggleMark).toHaveBeenCalledWith('highlight', 'purple')
  })

  /*
   * ADR 0048 addendum: the wide half's own icon now PREVIEWS which colour a plain press
   * is about to apply — Word's and TinyMCE's documented behaviour for the button face,
   * which the audit found missing. The preview reads the exact same `applies` value the
   * click handler acts with, so it cannot show one colour and apply another.
   */
  it('the wide half previews the colour it is about to apply, and follows the same rule as the click', () => {
    const onToggleMark = vi.fn()
    mount({ onToggleMark })
    // Before any use: the pack's own default (Green for highlight).
    const defaultPreview = named('Highlight').querySelector('.pc-format-swatch-preview')
    expect(defaultPreview?.className).toContain(`w-mark-highlight-${DEFAULT_HIGHLIGHT}`)
    expect(defaultPreview?.querySelector('.pc-swatch-chip')).not.toBeNull()

    // The last-used swatch, once one exists.
    render({ onToggleMark, lastSwatch: { highlight: 'blue' } })
    expect(
      named('Highlight').querySelector('.pc-format-swatch-preview')?.className,
    ).toContain('w-mark-highlight-blue')

    // A mark already on the words wins over the last-used memory — the same fallback
    // order `swatchToApply` resolves for the click itself.
    render({
      onToggleMark,
      lastSwatch: { highlight: 'blue' },
      activeMarks: [{ kind: 'highlight', value: 'purple' }],
    })
    expect(
      named('Highlight').querySelector('.pc-format-swatch-preview')?.className,
    ).toContain('w-mark-highlight-purple')

    // Text colour previews independently, off its own default.
    const colourPreview = named('Text colour').querySelector('.pc-format-swatch-preview')
    expect(colourPreview?.className).toContain(`w-mark-color-${DEFAULT_TEXT_COLOR}`)
  })

  it('the five plain toggles carry no preview — they have no swatch to show', () => {
    mount({ onToggleMark: () => undefined })
    expect(named('Bold').querySelector('.pc-format-swatch-preview')).toBeNull()
    expect(named('Italic').querySelector('.pc-format-swatch-preview')).toBeNull()
    expect(named('Underline').querySelector('.pc-format-swatch-preview')).toBeNull()
    expect(named('Strikethrough').querySelector('.pc-format-swatch-preview')).toBeNull()
    expect(named('Emphasis mark').querySelector('.pc-format-swatch-preview')).toBeNull()
  })
})

describe('the swatch dropdown is a GRID of chips, not a list of names (ADR 0048 addendum)', () => {
  it('each cell is a coloured chip named by its accessible name — chip AND name together, per ADR 0004', () => {
    mount({ onToggleMark: () => undefined })
    act(() => named('Choose a text colour').click())
    const swatches = [...host!.querySelectorAll<HTMLButtonElement>('.pc-swatch')]
    expect(swatches).toHaveLength(COLOR_SWATCHES.length)
    for (const [index, swatch] of swatches.entries()) {
      const expectedLabel = COLOR_SWATCHES[index]!.label
      // The name lives on the BUTTON (accessible name + tooltip) — never as a separate
      // visible text row, and the chip never stands for the value with no name at all.
      expect(swatch.getAttribute('aria-label')).toBe(expectedLabel)
      expect(tooltipTextOf(swatch)).toBe(expectedLabel)
      expect(swatch.querySelector('.pc-swatch-chip')).not.toBeNull()
      expect(swatch.textContent?.trim()).toBe('')
    }
  })
})

describe('the swatch list goes away the way every menu here does', () => {
  it('closes on Escape, and hands the keyboard back to the half that opened it', () => {
    mount({ onToggleMark: () => undefined })
    const caret = named('Choose a highlight colour')
    act(() => caret.click())
    expect(host!.querySelector('.pc-swatches')).not.toBeNull()
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    expect(host!.querySelector('.pc-swatches')).toBeNull()
    expect(document.activeElement).toBe(named('Choose a highlight colour'))
  })

  it('closes on a click outside itself', () => {
    mount({ onToggleMark: () => undefined })
    act(() => named('Choose a highlight colour').click())
    expect(host!.querySelector('.pc-swatches')).not.toBeNull()
    act(() => {
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(host!.querySelector('.pc-swatches')).toBeNull()
  })

  it('stays open for a click on its own rows', () => {
    mount({ onToggleMark: () => undefined })
    act(() => named('Choose a highlight colour').click())
    const swatch = host!.querySelector<HTMLButtonElement>('.pc-swatch')!
    act(() => {
      swatch.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(host!.querySelector('.pc-swatches')).not.toBeNull()
  })

  it('closes when the selection changes — a new selection is a new question', () => {
    mount({ onToggleMark: () => undefined, selectionToken: '10:20' })
    act(() => named('Choose a highlight colour').click())
    expect(host!.querySelector('.pc-swatches')).not.toBeNull()
    render({ onToggleMark: () => undefined, selectionToken: '80:96' })
    expect(host!.querySelector('.pc-swatches')).toBeNull()
  })
})

/** A pointer press the way a browser delivers one: mousedown, mouseup, click, at a point. */
function press(element: HTMLElement): void {
  const at = { bubbles: true, cancelable: true, clientX: 4, clientY: 4, button: 0 }
  act(() => {
    element.dispatchEvent(new MouseEvent('mousedown', at))
    element.dispatchEvent(new MouseEvent('mouseup', at))
    element.dispatchEvent(new MouseEvent('click', at))
  })
}

function noColourRow(): HTMLButtonElement | undefined {
  return [...host!.querySelectorAll<HTMLButtonElement>('.pc-swatches button')].find(
    (button) => button.textContent === 'No colour',
  )
}

describe('No colour, in both colour menus (ADR 0245 §4)', () => {
  it.each([
    ['highlight', 'Choose a highlight colour'],
    ['color', 'Choose a text colour'],
  ] as const)('the %s menu ends with a worded "No colour" row, a menu item like the rows above it', (_kind, caretName) => {
    mount({ onToggleMark: () => undefined })
    press(named(caretName))
    const menu = host!.querySelector<HTMLElement>('.pc-swatches')!
    const row = noColourRow()!
    expect(row).toBeDefined()
    expect(menu.getAttribute('role')).toBe('menu')
    expect(row.getAttribute('role')).toBe('menuitem')
    // A real button with its word as its name: Tab reaches it and Enter or Space press it,
    // as they do the chips; nothing about it is drawn only as colour.
    expect(row.tagName).toBe('BUTTON')
    expect(row.getAttribute('type')).toBe('button')
    expect(row.getAttribute('tabindex')).toBeNull()
    expect(row.hasAttribute('aria-label')).toBe(false)
    expect(menu.lastElementChild).toBe(row)
  })

  it.each([
    ['highlight', 'Choose a highlight colour'],
    ['color', 'Choose a text colour'],
  ] as const)('pressing it in the %s menu takes that colour off, closes the menu, and leaves the last swatch alone', (kind, caretName) => {
    const onToggleMark = vi.fn()
    const onSwatchPicked = vi.fn()
    mount({ onToggleMark, onSwatchPicked, activeMarks: [{ kind, value: 'blue' }] })
    press(named(caretName))
    press(noColourRow()!)
    expect(onToggleMark).toHaveBeenCalledTimes(1)
    expect(onToggleMark).toHaveBeenLastCalledWith(kind, NO_COLOUR)
    expect(onSwatchPicked).not.toHaveBeenCalled()
    expect(host!.querySelector('.pc-swatches')).toBeNull()
  })

  it('in a right-to-left page it is the same row, doing the same thing', () => {
    document.documentElement.setAttribute('dir', 'rtl')
    try {
      const onToggleMark = vi.fn()
      mount({ onToggleMark })
      press(named('Choose a text colour'))
      press(noColourRow()!)
      expect(onToggleMark).toHaveBeenLastCalledWith('color', NO_COLOUR)
    } finally {
      document.documentElement.removeAttribute('dir')
    }
  })

  it('keeps the menu open for a press on itself until the click, and Escape from it hands focus back', () => {
    mount({ onToggleMark: () => undefined })
    press(named('Choose a highlight colour'))
    const row = noColourRow()!
    act(() => {
      row.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    expect(host!.querySelector('.pc-swatches')).not.toBeNull()
    act(() => row.focus())
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }))
    })
    expect(host!.querySelector('.pc-swatches')).toBeNull()
    expect(document.activeElement).toBe(named('Choose a highlight colour'))
  })
})

describe('greyed, never hidden (ADR 0047)', () => {
  it('reads a mark covering the whole selection as aria-pressed', () => {
    mount({ onToggleMark: () => undefined, activeMarks: [{ kind: 'bold' }] })
    expect(named('Bold').getAttribute('aria-pressed')).toBe('true')
    expect(named('Italic').getAttribute('aria-pressed')).toBe('false')
  })

  it('greys every button with aria-disabled — never the native attribute', () => {
    mount({
      onToggleMark: () => undefined,
      availability: { enabled: false, whyDisabled: 'Select some words first.' },
    })
    for (const btn of [...host!.querySelectorAll<HTMLButtonElement>('button')]) {
      expect(btn.getAttribute('aria-disabled')).toBe('true')
      // The whole point of ADR 0047: a natively disabled button takes no pointer
      // events, so its reason could never be read.
      expect(btn.disabled).toBe(false)
      expect(tooltipTextOf(btn)).toBe('Select some words first.')
    }
  })

  it('a greyed button does not fire, and its caret does not open the list', () => {
    const onToggleMark = vi.fn()
    mount({ onToggleMark, availability: { enabled: false, whyDisabled: 'Select some words first.' } })
    act(() => named('Bold').click())
    act(() => named('Choose a highlight colour').click())
    expect(onToggleMark).not.toHaveBeenCalled()
    expect(host!.querySelector('.pc-swatches')).toBeNull()
  })

  /*
   * EMPHASIS'S OWN SECOND GATE (ADR 0091). `emphasisAllowed` defaults true, so every
   * test above that never mentions it keeps behaving exactly as before it existed —
   * the whole point of the default.
   */
  it('greys ONLY Emphasis, with its own sentence, when the Format has no spoken read', () => {
    mount({ onToggleMark: () => undefined, emphasisAllowed: false })
    const emphasis = named('Emphasis mark')
    expect(emphasis.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(emphasis)).toBe('This format does not use Emphasis marks.')
    // Every other mark stays live — this is a SECOND gate on top of `availability`,
    // never a substitute for it.
    expect(named('Bold').getAttribute('aria-disabled')).toBeNull()
    expect(named('Strikethrough').getAttribute('aria-disabled')).toBeNull()
  })

  it('does not fire a greyed Emphasis button', () => {
    const onToggleMark = vi.fn()
    mount({ onToggleMark, emphasisAllowed: false })
    act(() => named('Emphasis mark').click())
    expect(onToggleMark).not.toHaveBeenCalled()
  })

  it('lets the base condition win when BOTH gates fail — the ordinary sentence, not the surface one', () => {
    // Mirrors `edit.addHeldBeat`'s own precedence: "somewhere to act" first.
    mount({
      onToggleMark: () => undefined,
      availability: { enabled: false, whyDisabled: 'Put the cursor in the writing first.' },
      emphasisAllowed: false,
    })
    expect(tooltipTextOf(named('Emphasis mark'))).toBe('Put the cursor in the writing first.')
  })

  it('reads live when the Format has a spoken read, exactly like every other mark', () => {
    mount({ onToggleMark: () => undefined, emphasisAllowed: true })
    expect(named('Emphasis mark').getAttribute('aria-disabled')).toBeNull()
  })
})
