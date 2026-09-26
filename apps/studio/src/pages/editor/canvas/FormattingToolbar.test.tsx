/**
 * The persistent formatting toolbar (F5; C-053) — order, wiring, the greyed state and
 * the APG Toolbar keyboard. `FormatMarkControls.test.tsx` covers the marks row itself;
 * this file covers what the toolbar adds around it.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  FORMAT_MARK_WHY,
  PARAGRAPH_DIRECTION_WHY,
  SINGLE_SECTION_SELECTION_WHY,
} from '@/shared/commandFacts'
import { tooltipTextOf } from '@/testTooltip'
import { type BuiltContextMenu } from '../ContextMenu'
import { FormattingToolbar } from './FormattingToolbar'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

const LIVE = { enabled: true, whyDisabled: '' }
/**
 * The marks' own gate. Its sentence CHANGED in F5 — a caret in the writing is now enough
 * to press Bold, so "Select some words first." became untrue — and it is imported rather
 * than written out, because a fixture that quotes a constant is a copy that can drift.
 */
const NOWHERE_TO_FORMAT = { enabled: false, whyDisabled: FORMAT_MARK_WHY }
/** The ANCHORED gate, which really does still need words. Deliberately a different one. */
const NO_SELECTION = { enabled: false, whyDisabled: SINGLE_SECTION_SELECTION_WHY }
const CROSS_SECTION = {
  enabled: false,
  whyDisabled: 'These need words inside one section — this selection crosses a section break.',
}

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
  marks?: { enabled: boolean; whyDisabled: string }
  anchored?: { enabled: boolean; whyDisabled: string }
  onLinkSourcePassage?: () => void
  onAddComment?: () => void
  emphasisAllowed?: boolean
  overflowMenu?: () => BuiltContextMenu
  direction?: {
    value: 'rtl' | 'ltr' | null
    availability: { enabled: boolean; whyDisabled: string }
    onSet: (dir: 'rtl' | 'ltr' | null) => void
  }
}) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <FormattingToolbar
        activeMarks={[]}
        onToggleMark={() => undefined}
        onLinkSourcePassage={props.onLinkSourcePassage}
        onAddComment={props.onAddComment}
        marks={props.marks ?? LIVE}
        anchored={props.anchored ?? LIVE}
        emphasisAllowed={props.emphasisAllowed}
        direction={props.direction}
        overflowMenu={props.overflowMenu}
      />,
    ),
  )
}

function buttons(): HTMLButtonElement[] {
  return [...host!.querySelectorAll<HTMLButtonElement>('button')]
}

function named(name: string): HTMLButtonElement {
  return buttons().find((b) => b.getAttribute('aria-label') === name)!
}

describe('the standard toolbar — B I U │ Highlight▾ Colour▾ │ Link · Comment (F5)', () => {
  it('renders the research base\'s own order: the seven marks, then Link, then Comment', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Bold',
      'Italic',
      'Underline',
      'Strikethrough',
      'Emphasis mark',
      'Highlight',
      'Choose a highlight colour',
      'Text colour',
      'Choose a text colour',
      'Link source passage',
      'Add comment',
    ])
  })

  it('draws BOTH dividers: after the plain marks, and before Link', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(host!.querySelectorAll('.pc-toolbar-sep')).toHaveLength(2)
  })

  it('is a real WAI-ARIA toolbar, named apart from the marks group inside it', () => {
    mount({})
    const toolbar = host!.querySelector('[role="toolbar"]')
    expect(toolbar?.getAttribute('aria-label')).toBe('Formatting')
    expect(host!.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Text style')
  })

  it('Link runs edit.linkSourcePassage\'s own route, Comment runs Add comment\'s', () => {
    const onLinkSourcePassage = vi.fn()
    const onAddComment = vi.fn()
    mount({ onLinkSourcePassage, onAddComment })
    act(() => named('Link source passage').click())
    act(() => named('Add comment').click())
    expect(onLinkSourcePassage).toHaveBeenCalledTimes(1)
    expect(onAddComment).toHaveBeenCalledTimes(1)
  })

  it('drops Link when the page has no route for it, without leaving a dead slot', () => {
    mount({ onAddComment: () => undefined })
    expect(buttons().map((b) => b.getAttribute('aria-label'))).not.toContain('Link source passage')
  })
})

describe('a greyed button says why, and stays reachable (ADR 0047)', () => {
  it('greys with aria-disabled and never with the native attribute', () => {
    mount({
      marks: NO_SELECTION,
      anchored: NO_SELECTION,
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
    })
    for (const btn of buttons()) {
      expect(btn.getAttribute('aria-disabled')).toBe('true')
      expect(btn.disabled).toBe(false)
      expect((tooltipTextOf(btn) ?? '').length).toBeGreaterThan(0)
    }
  })

  it('a greyed Link and Comment do not fire', () => {
    const onLinkSourcePassage = vi.fn()
    const onAddComment = vi.fn()
    mount({ anchored: NO_SELECTION, onLinkSourcePassage, onAddComment })
    act(() => named('Link source passage').click())
    act(() => named('Add comment').click())
    expect(onLinkSourcePassage).not.toHaveBeenCalled()
    expect(onAddComment).not.toHaveBeenCalled()
  })

  it('states the name (and its key) when live, and the condition\'s own sentence when greyed', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    // Link has no key in the registry; Add comment has ⌥⌘M, and the tooltip prints it.
    expect(tooltipTextOf(named('Link source passage'))).toBe('Link source passage')
    expect(tooltipTextOf(named('Add comment'))?.startsWith('Add comment — ')).toBe(true)
    expect(named('Add comment').getAttribute('aria-keyshortcuts')).toBeTruthy()

    mount({ anchored: CROSS_SECTION, onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(tooltipTextOf(named('Link source passage'))).toBe(CROSS_SECTION.whyDisabled)
    expect(tooltipTextOf(named('Add comment'))).toBe(CROSS_SECTION.whyDisabled)
  })

  /*
   * F5's final item. A caret in the writing arms all seven marks, so the two gates now
   * disagree in the OTHER direction too: with only a caret the marks are live while Link
   * and Comment are greyed. Before this, the marks greyed alongside them and the writer
   * had to select something before ⌘B or the B button would do anything at all.
   */
  it('keeps the seven marks LIVE at a bare caret, while Link and Comment stay greyed', () => {
    mount({
      marks: LIVE,
      anchored: NO_SELECTION,
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
    })
    for (const name of [
      'Bold',
      'Italic',
      'Underline',
      'Strikethrough',
      'Emphasis mark',
      'Highlight',
      'Text colour',
    ]) {
      expect(named(name).getAttribute('aria-disabled')).toBeNull()
    }
    expect(named('Link source passage').getAttribute('aria-disabled')).toBe('true')
    expect(named('Add comment').getAttribute('aria-disabled')).toBe('true')
    // …and each greyed one says the condition it actually failed, which is about WORDS.
    expect(tooltipTextOf(named('Add comment'))).toBe(SINGLE_SECTION_SELECTION_WHY)
  })

  it('says where to put the cursor when there is nowhere in the writing to format', () => {
    mount({ marks: NOWHERE_TO_FORMAT, anchored: NO_SELECTION })
    // The marks' own sentence, not the anchored one — two conditions, two sentences.
    expect(tooltipTextOf(named('Bold'))).toBe(FORMAT_MARK_WHY)
    expect(tooltipTextOf(named('Bold'))).not.toBe(SINGLE_SECTION_SELECTION_WHY)
    // It must not ask for a selection any more: a caret is enough, so saying "select"
    // would send the writer to do something the studio no longer needs.
    expect(tooltipTextOf(named('Bold'))).not.toMatch(/select/i)
  })

  it('greys Link and Comment on THEIR command\'s rule, not the marks\' wider one', () => {
    // A selection crossing a section break: every mark still works (each section keeps
    // its own spans), but a comment and a passage link are single-Section by their models.
    mount({
      marks: LIVE,
      anchored: CROSS_SECTION,
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
    })
    expect(named('Bold').getAttribute('aria-disabled')).toBeNull()
    expect(named('Highlight').getAttribute('aria-disabled')).toBeNull()
    expect(named('Link source passage').getAttribute('aria-disabled')).toBe('true')
    expect(named('Add comment').getAttribute('aria-disabled')).toBe('true')
  })

  it('threads emphasisAllowed through to the marks row (ADR 0091)', () => {
    mount({ marks: LIVE, emphasisAllowed: false })
    expect(named('Emphasis mark').getAttribute('aria-disabled')).toBe('true')
    expect(named('Bold').getAttribute('aria-disabled')).toBeNull()
  })
})

/**
 * The five selection actions as the bar's own ICON buttons, and the kebab as the
 * responsive collapse only (ADR 0136 + its 2026-08-27 addendum; owner register row
 * 30). The stub plays the shell's part — in the app the rows come from the ONE
 * command registry via `buildToolbarOverflowMenu` (`app/contextMenus.ts`), whose
 * contents and parity are pinned by `contextMenus.test.ts`; here the question is the
 * CONTROL: five buttons carrying the registry's own labels and greyed reasons, and
 * the collapse contract.
 *
 * jsdom has no layout engine and no `ResizeObserver` (HANDOFF constraint 7,
 * blindness 6), so WHEN the bar overflows is a claim only the real-browser suite can
 * make (`e2e/toolbar.spec.ts`, three engines, two widths). What jsdom CAN pin is the
 * mechanism at its own seam: the component reads `scrollWidth`/`clientWidth` off the
 * bar and re-asks on every observer fire — both mockable here — so the collapse
 * tests below drive exactly that seam and assert the invariant, not the geometry.
 */
const FIVE_LABELS = [
  'Add on-screen text',
  'Add quote card',
  'Add to shot list',
  'Keep as-is (do not translate)',
  'Add pronunciation guide',
] as const

function actionsStub(run = vi.fn(), greyedRun = vi.fn()) {
  const built = (): BuiltContextMenu => ({
    label: 'More actions',
    items: [
      { kind: 'action', id: 'edit.addOnScreenText', label: 'Add on-screen text', run },
      { kind: 'action', id: 'edit.addQuoteCard', label: 'Add quote card', run },
      { kind: 'action', id: 'edit.addShotRow', label: 'Add to shot list', run },
      { kind: 'separator', id: 'sep-1' },
      { kind: 'action', id: 'edit.addDoNotTranslate', label: 'Keep as-is (do not translate)', run },
      {
        kind: 'action',
        id: 'edit.addPronunciation',
        label: 'Add pronunciation guide',
        disabled: true,
        disabledReason: 'Select the word at its first mention in the script first.',
        run: greyedRun,
      },
    ],
  })
  return { built, run, greyedRun }
}

describe('the five actions as icon buttons on the bar (ADR 0136 addendum)', () => {
  it('renders all five after Comment, registry labels as accessible names, no kebab', () => {
    mount({
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
      overflowMenu: actionsStub().built,
    })
    const labels = buttons().map((b) => b.getAttribute('aria-label'))
    expect(labels.slice(-5)).toEqual([...FIVE_LABELS])
    // The kebab is the responsive-collapse target ONLY — nothing is collapsed here.
    expect(labels).not.toContain('More actions')
    // Each wears a drawn glyph, not a text label (the owner's row-30 correction).
    for (const name of FIVE_LABELS) {
      expect(named(name).querySelector('svg'), `${name} wears a glyph`).toBeTruthy()
      expect(named(name).textContent).toBe('')
    }
    // Dividers: the marks row's own, before Link, before the action group, and the
    // group rule between the creation trio and the attach pair.
    expect(host!.querySelectorAll('.pc-toolbar-sep')).toHaveLength(4)
  })

  it('renders none of it when the shell gave no rows — Link and Comment\'s own rule', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    const labels = buttons().map((b) => b.getAttribute('aria-label'))
    for (const name of FIVE_LABELS) expect(labels).not.toContain(name)
    expect(labels).not.toContain('More actions')
  })

  it('a live button runs its registry row; a greyed one refuses and says why', () => {
    const stub = actionsStub()
    mount({ overflowMenu: stub.built })
    act(() => named('Add quote card').click())
    expect(stub.run).toHaveBeenCalledTimes(1)
    const greyed = named('Add pronunciation guide')
    expect(greyed.getAttribute('aria-disabled')).toBe('true')
    expect(greyed.disabled).toBe(false)
    expect(tooltipTextOf(greyed)).toBe('Select the word at its first mention in the script first.')
    act(() => greyed.click())
    expect(stub.greyedRun).not.toHaveBeenCalled()
  })

  it('joins the bar\'s own roving arrow order, greyed buttons included (ADR 0047)', () => {
    mount({
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
      overflowMenu: actionsStub().built,
    })
    const all = buttons()
    expect(all).toHaveLength(16)
    all[0]?.focus()
    act(() => {
      all[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    })
    expect(document.activeElement).toBe(named('Add pronunciation guide'))
    expect(buttons().filter((b) => b.tabIndex === 0)).toHaveLength(1)
  })
})

describe('the responsive collapse and its kebab (ADR 0136 addendum)', () => {
  /** Observer instances the component created, so a test can fire a width change. */
  let observed: HTMLElement[] = []
  let fireResize: (() => void)[] = []

  beforeEach(() => {
    observed = []
    fireResize = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          fireResize.push(cb)
        }
        observe(el: HTMLElement) {
          observed.push(el)
        }
        unobserve() {}
        disconnect() {}
      },
    )
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  /** The seam the component measures through, mocked to a fixed answer. */
  function mockGeometry(el: Element, scrollWidth: number, clientWidth: number) {
    Object.defineProperty(el, 'scrollWidth', { configurable: true, get: () => scrollWidth })
    Object.defineProperty(el, 'clientWidth', { configurable: true, get: () => clientWidth })
  }

  function bar(): Element {
    return host!.querySelector('[role="toolbar"]')!
  }

  it('watches the bar itself for width changes', () => {
    mount({ overflowMenu: actionsStub().built })
    expect(observed).toContain(bar())
  })

  it('an overflowing bar tucks the trailing actions, then Comment and Link, into the kebab, names and reasons intact', () => {
    mount({
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
      overflowMenu: actionsStub().built,
    })
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))

    // The mocked bar never fits, so the loop converges at everything tucked away —
    // the jsdom-stable endpoint (partial tucks are geometry, the e2e suite's claim).
    const labels = buttons().map((b) => b.getAttribute('aria-label'))
    for (const name of [...FIVE_LABELS, 'Link source passage', 'Add comment']) expect(labels).not.toContain(name)
    const more = named('More actions')
    expect(more.getAttribute('aria-haspopup')).toBe('menu')
    expect(more.getAttribute('aria-expanded')).toBe('false')
    // Never greyed itself: the rows inside carry their own greyed states.
    expect(more.getAttribute('aria-disabled')).toBeNull()

    act(() => more.click())
    const menu = host!.querySelector('[role="menu"][aria-label="More actions"]')
    expect(menu).toBeTruthy()
    expect(named('More actions').getAttribute('aria-expanded')).toBe('true')
    const rows = [...menu!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')]
    // In the bar's own order: Link and Comment, then the five.
    expect(rows.map((r) => r.querySelector('.ed-menu-label')?.textContent)).toEqual([
      'Link source passage',
      'Add comment',
      ...FIVE_LABELS,
    ])
    expect(menu!.querySelector('[role="separator"]')).toBeTruthy()
    const greyed = rows[6]!
    expect(greyed.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(greyed)).toBe('Select the word at its first mention in the script first.')
  })

  it('tucks the five actions first, then Comment, then Link, then the direction pair, each a row of the same menu', () => {
    const onSet = vi.fn()
    const onLinkSourcePassage = vi.fn()
    mount({
      onLinkSourcePassage,
      onAddComment: () => undefined,
      overflowMenu: actionsStub().built,
      direction: { value: 'rtl', availability: LIVE, onSet },
    })
    // A bar with room for `slots` buttons of 30px: the geometry the loop reads, by count.
    let slots = 12
    const onBar = () => buttons().filter((b) => b.closest('[role="menu"]') === null)
    Object.defineProperty(bar(), 'scrollWidth', { configurable: true, get: () => onBar().length * 30 })
    Object.defineProperty(bar(), 'clientWidth', { configurable: true, get: () => slots * 30 })
    act(() => fireResize.forEach((fire) => fire()))

    // Nine marks and the kebab leave room for two: the direction pair stays, Link and
    // Comment go after the five.
    const MARKS = buttons().slice(0, 9).map((b) => b.getAttribute('aria-label'))
    expect(onBar().map((b) => b.getAttribute('aria-label'))).toEqual([
      ...MARKS,
      'Right-to-left text direction',
      'Left-to-right text direction',
      'More actions',
    ])
    act(() => named('More actions').click())
    const menuLabels = () =>
      [...host!.querySelectorAll('[role="menu"][aria-label="More actions"] .ed-menu-label')].map((l) => l.textContent)
    expect(menuLabels()).toEqual(['Link source passage', 'Add comment', ...FIVE_LABELS])
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })

    // Room for the marks and the kebab only: the pair goes too, as ticked rows, a rule
    // between each group.
    slots = 10
    act(() => fireResize.forEach((fire) => fire()))
    expect(onBar().map((b) => b.getAttribute('aria-label'))).toEqual([...MARKS, 'More actions'])
    act(() => named('More actions').click())
    const menu = host!.querySelector('[role="menu"][aria-label="More actions"]')!
    expect(menuLabels()).toEqual([
      'Right-to-left text direction',
      'Left-to-right text direction',
      'Link source passage',
      'Add comment',
      ...FIVE_LABELS,
    ])
    const ticks = [...menu.querySelectorAll('[role="menuitemcheckbox"]')]
    expect(ticks.map((t) => t.getAttribute('aria-checked'))).toEqual(['true', 'false'])
    for (const row of menu.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"]')) {
      expect(row.querySelector('.ed-menu-icon svg'), `${row.textContent} wears its glyph`).toBeTruthy()
    }
    expect(menu.querySelectorAll('[role="separator"]').length).toBeGreaterThanOrEqual(3)
    act(() => (ticks[1] as HTMLButtonElement).click())
    expect(onSet).toHaveBeenCalledWith('ltr')
    act(() => named('More actions').click())
    const link = [...host!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (r) => r.querySelector('.ed-menu-label')?.textContent === 'Link source passage',
    )!
    act(() => link.click())
    expect(onLinkSourcePassage).toHaveBeenCalledTimes(1)
  })

  it('activating a collapsed live row runs it and closes the menu', () => {
    const stub = actionsStub()
    mount({ overflowMenu: stub.built })
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
    act(() => named('More actions').click())
    const row = [...host!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (r) => r.textContent === 'Add on-screen text',
    )!
    act(() => row.click())
    expect(stub.run).toHaveBeenCalledTimes(1)
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeNull()
    expect(named('More actions').getAttribute('aria-expanded')).toBe('false')
  })

  it('a second press closes the menu instead of reopening it, and Escape closes it too', () => {
    mount({ overflowMenu: actionsStub().built })
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
    const more = named('More actions')
    act(() => more.click())
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeTruthy()
    // A real press is mousedown (which ContextMenu's outside-close hears) then click.
    act(() => {
      more.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    act(() => more.click())
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeNull()
    expect(more.getAttribute('aria-expanded')).toBe('false')

    act(() => more.click())
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeNull()
  })

  it('room coming back brings the buttons back and removes the kebab', () => {
    mount({
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
      overflowMenu: actionsStub().built,
    })
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toContain('More actions')

    mockGeometry(bar(), 300, 300)
    act(() => fireResize.forEach((fire) => fire()))
    const labels = buttons().map((b) => b.getAttribute('aria-label'))
    expect(labels.slice(-5)).toEqual([...FIVE_LABELS])
    expect(labels).not.toContain('More actions')
  })

  it('a press on More actions makes it the current item, and Escape from its menu hands the keyboard back to it (APG Menu Button)', () => {
    mount({ overflowMenu: actionsStub().built })
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
    // The keyboard was last on another button of the bar.
    const colour = named('Choose a text colour')
    act(() => colour.focus())
    expect(colour.tabIndex).toBe(0)

    // A press, as the pointer gives it: mousedown (which moves no focus here) then click.
    const more = named('More actions')
    act(() => {
      more.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    act(() => more.click())
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeTruthy()
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    })
    expect(host!.querySelector('[role="menu"][aria-label="More actions"]')).toBeNull()
    expect(document.activeElement).toBe(more)
    const inBar = buttons().filter((b) => b.closest('[role="menu"]') === null)
    expect(inBar.filter((b) => b.tabIndex === 0)).toEqual([more])
  })

  it('a press on a colour list’s button makes it the current item too, and Escape returns there', () => {
    mount({})
    const bold = buttons()[0]!
    act(() => bold.focus())
    const caret = named('Choose a text colour')
    act(() => {
      caret.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    })
    expect(caret.tabIndex).toBe(0)
    act(() => caret.click())
    expect(host!.querySelector('[role="menu"][aria-label]')).toBeTruthy()
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(document.activeElement).toBe(caret)
    expect(buttons().filter((b) => b.closest('[role="menu"]') === null && b.tabIndex === 0)).toEqual([caret])
  })

  it('the kebab joins the roving arrow order, and its menu rows stay out of it', () => {
    mount({
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
      overflowMenu: actionsStub().built,
    })
    mockGeometry(bar(), 600, 300)
    act(() => fireResize.forEach((fire) => fire()))
    const all = buttons()
    all[0]?.focus()
    act(() => {
      all[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
    })
    expect(document.activeElement).toBe(named('More actions'))
    // Open the menu: the toolbar's single tab stop must not count the menu's rows.
    act(() => named('More actions').click())
    const inBar = buttons().filter((b) => b.closest('[role="menu"]') === null)
    expect(inBar.filter((b) => b.tabIndex === 0)).toHaveLength(1)
  })
})

describe('the APG Toolbar keyboard: one tab stop, arrows inside', () => {
  function arrow(from: HTMLElement, key: string) {
    act(() => {
      from.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
    })
  }

  it('puts exactly one control in the tab order', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(buttons().filter((b) => b.tabIndex === 0)).toHaveLength(1)
    expect(buttons()[0]?.tabIndex).toBe(0)
  })

  it('moves focus with the arrows, wrapping at both ends', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    const all = buttons()
    all[0]?.focus()
    arrow(all[0]!, 'ArrowRight')
    expect(document.activeElement).toBe(all[1])
    arrow(all[1]!, 'ArrowLeft')
    expect(document.activeElement).toBe(all[0])
    arrow(all[0]!, 'ArrowLeft')
    expect(document.activeElement).toBe(all[all.length - 1])
  })

  it('Home and End reach the ends, and the tab stop follows the keyboard', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    const all = buttons()
    all[0]?.focus()
    arrow(all[0]!, 'End')
    expect(document.activeElement).toBe(all[all.length - 1])
    expect(buttons().filter((b) => b.tabIndex === 0)).toEqual([all[all.length - 1]])
    arrow(all[all.length - 1]!, 'Home')
    expect(document.activeElement).toBe(all[0])
  })

  it('keeps greyed buttons in the arrow order — ADR 0047\'s own rule for menus', () => {
    mount({
      marks: NO_SELECTION,
      anchored: NO_SELECTION,
      onLinkSourcePassage: () => undefined,
      onAddComment: () => undefined,
    })
    const all = buttons()
    expect(all).toHaveLength(11)
    all[0]?.focus()
    arrow(all[0]!, 'End')
    expect(document.activeElement).toBe(named('Add comment'))
  })
})

/**
 * PARAGRAPH DIRECTION ON THE BAR (ADR 0175) — the one Arabic control every shipping
 * product puts on a toolbar, and the only PARAGRAPH-level control on this one, which is
 * why it takes a divider of its own.
 */
const DIRECTION = { enabled: true, whyDisabled: '' }
const NO_PARAGRAPH = { enabled: false, whyDisabled: PARAGRAPH_DIRECTION_WHY }

function mountWithDirection(
  value: 'rtl' | 'ltr' | null,
  onSet: (dir: 'rtl' | 'ltr' | null) => void,
  availability = DIRECTION,
) {
  mount({
    onLinkSourcePassage: () => undefined,
    onAddComment: () => undefined,
    direction: { value, availability, onSet },
  })
}

describe('the paragraph-direction pair (ADR 0175)', () => {
  it('renders right-to-left then left-to-right, between the marks and Link', () => {
    mountWithDirection(null, () => undefined)
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Bold',
      'Italic',
      'Underline',
      'Strikethrough',
      'Emphasis mark',
      'Highlight',
      'Choose a highlight colour',
      'Text colour',
      'Choose a text colour',
      'Right-to-left text direction',
      'Left-to-right text direction',
      'Link source passage',
      'Add comment',
    ])
  })

  it('takes a divider of its own — three now, where there were two', () => {
    mountWithDirection(null, () => undefined)
    expect(host!.querySelectorAll('.pc-toolbar-sep')).toHaveLength(3)
  })

  it('does not render at all without the prop, so a bare mount is unchanged', () => {
    mount({ onLinkSourcePassage: () => undefined, onAddComment: () => undefined })
    expect(buttons().some((b) => b.getAttribute('aria-label')?.includes('direction'))).toBe(false)
  })

  it('draws the set direction as pressed, and only that one', () => {
    mountWithDirection('rtl', () => undefined)
    expect(named('Right-to-left text direction').getAttribute('aria-pressed')).toBe('true')
    expect(named('Left-to-right text direction').getAttribute('aria-pressed')).toBe('false')
  })

  it('draws neither as pressed on auto — the absence of an override, not a third value', () => {
    mountWithDirection(null, () => undefined)
    expect(named('Right-to-left text direction').getAttribute('aria-pressed')).toBe('false')
    expect(named('Left-to-right text direction').getAttribute('aria-pressed')).toBe('false')
  })

  it('sets the direction it names, and hands the paragraph back to auto on a second press', () => {
    const onSet = vi.fn()
    mountWithDirection(null, onSet)
    act(() => named('Right-to-left text direction').click())
    expect(onSet).toHaveBeenLastCalledWith('rtl')

    const second = vi.fn()
    mountWithDirection('rtl', second)
    act(() => named('Right-to-left text direction').click())
    expect(second).toHaveBeenLastCalledWith(null)
  })

  it('greys with the real reason, stays in the arrow order, and does nothing when pressed', () => {
    const onSet = vi.fn()
    mountWithDirection(null, onSet, NO_PARAGRAPH)
    const button = named('Right-to-left text direction')
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(button)).toBe(PARAGRAPH_DIRECTION_WHY)
    act(() => button.click())
    expect(onSet).not.toHaveBeenCalled()
    expect(buttons()).toHaveLength(13)
  })
})
